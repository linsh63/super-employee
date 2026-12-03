import type { ICoreServices } from '@/services/contracts/core';
import type { AiMessage, AnswerStatus, EvidenceCitation, SpaceItem, TeamWorkspace, UserProfile } from '@/types/domain';

const TEAM_ID = 'team-harness-demo';
const member: UserProfile = {
  id: 'harness-demo-member', name: '唐骏', title: '演示账号', department: '增长协同演示',
  avatarText: '唐', avatarTone: 'pine', roleType: 'project_member',
  accessibleProjectIds: [], ownedProjectIds: [],
};

interface Project {
  id: string;
  name: string;
}

interface HarnessSource {
  id: string;
  name: string;
  project_id: string;
  origin?: { container_name?: string; container_kind?: 'chat' | 'meeting' | 'document' };
  change_evidence?: { occurred_at: number };
}

interface HarnessAnswer {
  run_id: string;
  conversation_id: string;
  status: 'clarify' | 'conversational' | AnswerStatus;
  answer: string;
  citations: Array<{ id: string; source_id: string }>;
  timeline?: Array<{ time: string | null; time_source: 'source_text' | 'record_metadata' | null;
    fact: string; citation_ids: string[] }>;
  processing_steps?: Array<{ stage: string; status: string }>;
}

interface Conversation {
  id?: string;
  settled?: Promise<void>;
}

const steps: Record<string, string> = {
  request_classification: '判断工作范围',
  authorization_scope: '确认权限',
  query_contextualization: '续接问题',
  context_selection: '定位项目',
  intent_recognition: '理解问题',
  evidence_retrieval: '检索资料',
  supplemental_retrieval: '补充检索',
  change_assessment: '核对变更',
  answer_generation: '整理回答',
  citation_verification: '核对引用',
};

async function request(path: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(`/harness-demo${path}`, { ...options, cache: 'no-store' });
  if (!response.ok) throw new Error(`Harness request failed (${response.status})`);
  return response;
}

function dateLabel(value: string | null) {
  if (!value) return '时间未注明';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai',
  }).format(new Date(value));
}

async function readSource(id: string, projects: Map<string, string>): Promise<SpaceItem> {
  const path = `/sources/${encodeURIComponent(id)}`;
  const [source, content] = await Promise.all([
    request(path).then((response) => response.json() as Promise<HarnessSource>),
    request(`${path}/raw`).then((response) => response.text()),
  ]);
  const origin = source.origin;
  const type = origin?.container_kind === 'chat' ? 'group_chat' : (origin?.container_kind ?? 'document');
  const project = source.project_id === 'shared' ? '通用' : projects.get(source.project_id);
  const timestamp = source.change_evidence?.occurred_at;
  return {
    id, teamId: TEAM_ID, type, title: origin?.container_name || source.name, content,
    projectId: source.project_id, tags: project ? [project] : [], personalTags: [],
    sourceKind: 'upload', authorName: '', authorAvatarText: '', authorAvatarColor: 'primary',
    sourceDetail: source.name, sizeLabel: '', ingestState: 'ready',
    updatedAt: timestamp ? dateLabel(new Date(timestamp * 1000).toISOString()) : '',
    updatedOrder: timestamp ?? 0,
  };
}

function toMessage(result: HarnessAnswer, citations: EvidenceCitation[], elapsed: number): AiMessage {
  const visible = new Set(citations.map((citation) => citation.id));
  const timeline = result.timeline?.filter((event) => event.citation_ids.some((id) => visible.has(id)));
  const completed = result.processing_steps
    ?.filter((step) => step.status === 'completed' && steps[step.stage])
    .map((step) => steps[step.stage]);
  return {
    id: result.run_id,
    role: 'assistant',
    content: result.answer,
    createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    answerStatus: result.status === 'clarify' ? 'needs_clarification'
      : result.status === 'conversational' ? undefined : result.status,
    citations,
    ...(completed?.length ? {
      workedDuration: `Worked for ${Math.max(1, Math.round(elapsed / 1000))}s`,
      thoughtSummary: completed.join(' → '),
    } : {}),
    ...(timeline?.some((event) => event.time) ? { timeline: {
      title: '时间线',
      events: timeline.map((event, index) => ({
        id: `${result.run_id}-${index}`,
        date: dateLabel(event.time),
        title: event.fact,
        subtitle: event.time_source === 'record_metadata' ? '记录时间' : undefined,
        citationId: event.citation_ids.find((id) => visible.has(id)),
      })),
    } } : {}),
  };
}

export function withHarnessChatDemo(core: ICoreServices): ICoreServices {
  const session = { token: 'local-harness-demo', user: member };
  const conversations = new Map<string, Conversation>();
  const citedSources = new Set<string>();
  const projects = new Map<string, string>();
  const isDemo = (userId: string, teamId: string) => userId === member.id && teamId === TEAM_ID;

  async function loadSources(ids: string[]) {
    const sources = new Map<string, SpaceItem>();
    const results = await Promise.allSettled(ids.map((id) => readSource(id, projects)));
    for (const result of results) {
      if (result.status === 'fulfilled') sources.set(result.value.id, result.value);
    }
    return sources;
  }

  function checkWrite(itemId: string) {
    if (citedSources.has(itemId)) throw new Error('The demo only reads Harness sources');
  }

  return {
    ...core,
    auth: {
      ...core.auth,
      async listDemoUsers() { return [member]; },
      async bootstrapSession() { return session; },
      async loginWithCredentials() { return session; },
      async switchDemoUser() { return session; },
    },
    team: {
      ...core.team,
      async listTeams(userId) {
        if (userId !== member.id) return [];
        const response = await request('/projects');
        const authorized = await response.json() as Project[];
        for (const row of authorized) projects.set(row.id, row.name);
        const specific = authorized.filter((item) => item.id !== 'shared');
        const team: TeamWorkspace = {
          id: TEAM_ID, name: member.department, inviteCode: '', createdAt: '',
          members: [{ userId, name: member.name, title: member.title, role: 'member',
            avatarText: member.avatarText, avatarColor: 'primary', joinedAt: '' }],
          projects: specific.map((item) => ({
            ...item, teamId: TEAM_ID, boundGroupIds: [item.id], createdAt: '',
          })),
          externalGroups: specific.map((item) => ({
            id: item.id, groupName: item.name, platform: 'internal', platformLabel: '演示',
            memberCount: 1, memberUserIds: [userId], isMultiProject: false,
          })),
        };
        return [team];
      },
    },
    chat: {
      ...core.chat,
      async listSessions() { return []; },
      async renameSession() {},
      async deleteSession(sessionId) { conversations.delete(sessionId); },
      async askQuestion({ userId, sessionId, content }) {
        const { useTeamStore } = await import('@/stores/useTeamStore');
        if (!isDemo(userId, useTeamStore.getState().activeTeamId ?? '')) {
          throw new Error('The active team is not connected to the Harness demo');
        }
        const turn = conversations.get(sessionId) ?? {};
        conversations.set(sessionId, turn);
        const answer = (turn.settled ?? Promise.resolve()).then(async () => {
          const started = performance.now();
          const response = await request('/qa/ask', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: content, conversation_id: turn.id,
              evidence_mode: 'records', include_steps: true, include_timeline: true }),
          });
          const result = await response.json() as HarnessAnswer;
          turn.id = result.conversation_id;
          const elapsed = performance.now() - started;
          const sources = await loadSources([...new Set(result.citations.map((item) => item.source_id))]);
          const citations = result.citations.flatMap((item): EvidenceCitation[] => {
            const source = sources.get(item.source_id);
            if (!source) return [];
            citedSources.add(source.id);
            return [{
              id: item.id, targetId: source.id,
              targetType: source.type === 'group_chat' ? 'group_message' : source.type,
              sourceTitle: source.title, projectName: source.tags[0], snippet: source.content.trim().slice(0, 240),
            }];
          });
          return toMessage(result, citations, elapsed);
        });
        turn.settled = answer.then(() => undefined, () => undefined);
        return answer;
      },
    },
    space: {
      ...core.space,
      async listTags(userId, teamId) {
        if (!isDemo(userId, teamId)) return core.space.listTags(userId, teamId);
        return { team: [...projects].filter(([id]) => id !== 'shared').map(([, name]) => name), personal: [] };
      },
      async listItems(userId, teamId) {
        if (!isDemo(userId, teamId)) return core.space.listItems(userId, teamId);
        return [...(await loadSources([...citedSources])).values()].sort((a, b) => b.updatedOrder - a.updatedOrder);
      },
      async findItemTeamId(itemId) {
        if (!citedSources.has(itemId)) return core.space.findItemTeamId(itemId);
        const { useSpaceStore } = await import('@/stores/useSpaceStore');
        const space = useSpaceStore.getState();
        if (space.loadedForTeamId === TEAM_ID && space.loadedForUserId === member.id) {
          await space.loadSpace(member.id, TEAM_ID);
        }
        return TEAM_ID;
      },
      async updateDocument(input) { checkWrite(input.itemId); return core.space.updateDocument(input); },
      async renameItem(id, title) { checkWrite(id); return core.space.renameItem(id, title); },
      async updateItemTags(id, tags) { checkWrite(id); return core.space.updateItemTags(id, tags); },
      async deleteItem(id) { checkWrite(id); return core.space.deleteItem(id); },
    },
  };
}
