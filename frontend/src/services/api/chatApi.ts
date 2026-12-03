import type { IChatService } from '@/services/contracts/core';
import type { AiMessage, EvidenceCitation, SpaceItem } from '@/types/domain';
import { ApiError, apiRequest } from '@/services/api/httpClient';
import { toMessage, type HarnessAnswer } from '@/services/api/chatMessage';

type ChatReply = Omit<HarnessAnswer, 'conversation_id'> & { elapsed_ms: number | null };
type ChatTurn = { question: string; created_at: number; reply: ChatReply };
type Session = { id: string; title: string; updated_at: number; turns: ChatTurn[] };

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
    const source = await lookup(reference.source_id);
    if (!source) return null;
    return {
      id: reference.id, targetId: reference.source_id,
      targetType: source.type === 'group_chat' ? 'group_message' : source.type,
      sourceTitle: source.title, projectName: source.tags[0],
      snippet: source.content.trim().slice(0, 240),
    };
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
  async askQuestion({ teamId, sessionId, content }) {
    if (!teamId) throw new Error('请选择团队');
    const started = performance.now();
    const response = await apiRequest<ChatReply>('/chat/ask', {
      method: 'POST', body: JSON.stringify({ team_id: teamId, session_id: sessionId, content }),
    });
    return message(response, sourceLookup(), performance.now() - started);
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
