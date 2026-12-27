import type { IChatService } from '@/services/contracts/core';
import type { AiMessage, AnswerPartRole, ChatStreamUpdate, EvidenceCitation, SpaceItem } from '@/types/domain';
import { ApiError, apiRequest, apiResponse } from '@/services/api/httpClient';
import { toMessage, type HarnessAnswer } from '@/services/api/chatMessage';

type ChatReply = Omit<HarnessAnswer, 'conversation_id'> & { elapsed_ms: number | null };
type ChatTurn = { question: string; created_at: number; reply: ChatReply };
type Session = { id: string; title: string; updated_at: number; turns: ChatTurn[] };
type WireCitation = HarnessAnswer['citations'][number];
type ChatFrame = Exclude<ChatStreamUpdate, { type: 'part' }>
  | { type: 'part'; text: string; citation_ids: string[]; citations: WireCitation[];
      presentation_role?: AnswerPartRole; finalized?: boolean }
  | { type: 'done'; answer: ChatReply } | { type: 'cancelled'; reason?: string } | { type: 'error'; code: string };

function displayCitation(reference: WireCitation): EvidenceCitation | null {
  const { display } = reference;
  if (!display) return null;
  return {
    id: reference.id, targetId: reference.source_id,
    targetType: display.kind === 'group_chat' ? 'group_message' : display.kind,
    sourceTitle: display.title, projectName: display.project_name ?? undefined,
    snippet: reference.snippet ?? '',
  };
}

function readChatStream(body: ReadableStream<Uint8Array>, onUpdate?: (update: ChatStreamUpdate) => void) {
  return new Promise<ChatReply>((resolve, reject) => {
    void consumeChatStream(body, resolve, onUpdate).catch(reject);
  });
}

async function consumeChatStream(
  body: ReadableStream<Uint8Array>, onAnswer: (reply: ChatReply) => void,
  onUpdate?: (update: ChatStreamUpdate) => void,
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answered = false;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) {
        if (!answered) throw new Error('回答连接提前结束');
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      let newline = buffer.indexOf('\n');
      while (newline >= 0) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf('\n');
        if (!line.startsWith('data:')) continue;
        const frame = JSON.parse(line.slice(5)) as ChatFrame;
        if (frame.type === 'cancelled') throw new DOMException('Cancelled', 'AbortError');
        if (frame.type === 'error') throw new Error(frame.code);
        if (frame.type === 'done') {
          answered = true;
          onAnswer(frame.answer);
          continue;
        }
        if (frame.type === 'part') {
          const citations = frame.citations.flatMap((item) => {
            const citation = displayCitation(item);
            return citation ? [citation] : [];
          });
          onUpdate?.({
            type: 'part', text: frame.text, citationIds: frame.citation_ids, citations, role: frame.presentation_role,
          });
        } else {
          onUpdate?.(frame);
        }
        if (frame.type === 'summary' || (frame.type === 'part' && frame.finalized)) {
          // Completed blocks may share one network chunk. Give each block a frame to paint.
          await new Promise<void>((resolve) => window.setTimeout(resolve, 35));
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function timeLabel(seconds: number) {
  return new Date(seconds * 1000).toLocaleTimeString('zh-CN', {
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

function scope(teamId: string) {
  return `?team_id=${encodeURIComponent(teamId)}`;
}

function sourceLookup() {
  const sources = new Map<string, Promise<SpaceItem | null>>();
  return (id: string) => {
    let source = sources.get(id);
    if (!source) {
      source = apiRequest<SpaceItem>(`/space/items/${encodeURIComponent(id)}`).catch((error) => {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      });
      sources.set(id, source);
    }
    return source;
  };
}

async function message(reply: ChatReply, lookup: ReturnType<typeof sourceLookup>, elapsed: number) {
  const refs = await Promise.allSettled(reply.citations.map(async (reference): Promise<EvidenceCitation | null> => {
    let display = reference.display;
    if (display === undefined) {
      const source = await lookup(reference.source_id);
      if (source) display = { title: source.title, kind: source.type, project_name: source.tags[0] ?? null };
    }
    return displayCitation({ ...reference, display });
  }));
  const citations = refs.flatMap((ref) => ref.status === 'fulfilled' && ref.value ? [ref.value] : []);
  return toMessage(reply, citations, reply.elapsed_ms ?? elapsed);
}

export const chatApi: IChatService = {
  async listSessions(userId, teamId) {
    if (!teamId) return [];
    const list = await apiRequest<Session[]>(`/chat/sessions${scope(teamId)}`);
    const lookup = sourceLookup();
    return Promise.all(list.map(async (session) => ({
      id: session.id, title: session.title, category: 'general', ownerUserId: userId,
      updatedAt: timeLabel(session.updated_at),
      messages: (await Promise.all(session.turns.map(async ({ question, created_at, reply }, index): Promise<AiMessage[]> => {
        const time = timeLabel(created_at);
        return [
          { id: `${reply.run_id}-question`, role: 'user', content: question, createdAt: time,
            dateGroupLabel: index === 0 ? new Date(created_at * 1000).toLocaleDateString('zh-CN') : undefined },
          { ...await message(reply, lookup, 0), createdAt: time },
        ];
      }))).flat(),
    })));
  },
  async listOnboardingPrompts() {
    return [];
  },
  async askQuestion({ teamId, sessionId, content, requestId, signal, onUpdate }) {
    if (!teamId) throw new Error('请选择团队');
    const started = performance.now();
    const response = await apiResponse('/chat/ask/stream', {
      method: 'POST',
      body: JSON.stringify({
        team_id: teamId,
        session_id: sessionId,
        content,
        ...(requestId ? { request_id: requestId } : {}),
      }),
      headers: { Accept: 'text/event-stream' },
      signal,
    });
    if (!response.body) throw new Error('回答连接不可用');
    const reply = await readChatStream(response.body, onUpdate);
    return message(reply, sourceLookup(), performance.now() - started);
  },
  async cancelQuestion(sessionId, teamId, requestId) {
    if (!teamId) return;
    await apiRequest(`/chat/sessions/${encodeURIComponent(sessionId)}/cancel${scope(teamId)}`, {
      method: 'POST',
      body: JSON.stringify(requestId ? { request_id: requestId } : {}),
    }).catch(() => {});
  },
  async renameSession(sessionId, title, teamId) {
    if (!teamId) throw new Error('请选择团队');
    await apiRequest(`/chat/sessions/${encodeURIComponent(sessionId)}${scope(teamId)}`, {
      method: 'PATCH', body: JSON.stringify({ title }),
    });
  },
  async deleteSession(sessionId, teamId) {
    if (!teamId) throw new Error('请选择团队');
    await apiRequest(`/chat/sessions/${encodeURIComponent(sessionId)}${scope(teamId)}`, { method: 'DELETE' });
  },
};
