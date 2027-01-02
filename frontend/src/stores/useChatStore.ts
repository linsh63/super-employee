import { create } from 'zustand';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import { useTeamStore } from '@/stores/useTeamStore';
import type { AiMessage, AiSession } from '@/types/domain';

interface ChatState {
  loadedForUserId: string | null;
  loadedForTeamId: string | null;
  historyStatus: 'idle' | 'loading' | 'ready' | 'error';
  sessions: AiSession[];
  activeSessionId: string | null;
  loadSessions: (userId: string, teamId?: string, options?: { force?: boolean; preserveVisible?: boolean }) => Promise<void>;
  selectSession: (sessionId: string | null) => void;
  startNewChat: () => void;
  renameSession: (sessionId: string, nextTitle: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (userId: string, content: string) => Promise<void>;
  stopActiveTurn: (sessionId?: string | null) => void;
}

let loadSequence = 0;
let chatEpoch = 0;
const activeTurns = new Map<string, { controller: AbortController; teamId: string | null; requestId: string }>();

function makeTurnRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `turn_${crypto.randomUUID()}`;
  }
  return `turn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function clearChatSession() {
  chatEpoch += 1;
  loadSequence += 1;
  for (const [sessionId, entry] of activeTurns) {
    entry.controller.abort();
    if (services.mode === 'api' && entry.teamId) {
      void services.core.chat.cancelQuestion?.(sessionId, entry.teamId, entry.requestId);
    }
  }
  activeTurns.clear();
  useChatStore.setState(useChatStore.getInitialState());
}

export const useChatStore = create<ChatState>((set, get) => ({
  loadedForUserId: null,
  loadedForTeamId: null,
  historyStatus: 'idle',
  sessions: [],
  activeSessionId: null,

  async loadSessions(userId, teamId, options) {
    const scope = services.mode === 'api' ? teamId ?? null : null;
    const state = get();
    const sameScope = state.loadedForUserId === userId && state.loadedForTeamId === scope;
    if (!options?.force && sameScope &&
      (state.historyStatus === 'loading' || state.historyStatus === 'ready')) return;
    const sequence = ++loadSequence;
    const selection = options?.force && sameScope ? state.activeSessionId : null;
    const background = Boolean(options?.preserveVisible && sameScope);
    // Revoked answers must disappear before the network request, including on failure.
    if (!background) set({ sessions: [], activeSessionId: selection, loadedForUserId: userId, loadedForTeamId: scope, historyStatus: 'loading' });
    if (services.mode === 'api' && !scope) {
      set({ historyStatus: 'ready' });
      return;
    }
    let list: AiSession[];
    try {
      list = await services.core.chat.listSessions(userId, scope ?? undefined);
    } catch (error) {
      if (sequence === loadSequence) set({ historyStatus: 'error' });
      console.warn('Unable to load Chat sessions', error);
      return;
    }
    if (sequence !== loadSequence) return;
    set((state) => {
      if (background) {
        const pending = state.sessions.filter(row => row.messages.some(message => message.isPending));
        const active = state.activeSessionId;
        const next = [...pending,...list.filter(row => !pending.some(current => current.id === row.id))];
        return {historyStatus:'ready',sessions:next,activeSessionId:next.some(row => row.id === active) ? active : next[0]?.id ?? null};
      }
      const liveIds = new Set(state.sessions.map((row) => row.id));
      return {
        historyStatus: 'ready',
        sessions: [...state.sessions, ...list.filter((row) => !liveIds.has(row.id))],
        activeSessionId: state.sessions.length ? state.activeSessionId
          : selection && list.some((row) => row.id === selection) ? selection : list[0]?.id ?? null,
      };
    });
  },

  selectSession(sessionId) {
    set({ activeSessionId: sessionId });
  },

  startNewChat() {
    set({ activeSessionId: null });
  },

  async renameSession(sessionId, nextTitle) {
    const epoch = chatEpoch;
    const title = nextTitle.trim();
    if (!title) return;
    const { loadedForTeamId, loadedForUserId } = get();
    await services.core.chat.renameSession(sessionId, title, loadedForTeamId ?? undefined);
    if (epoch !== chatEpoch || get().loadedForTeamId !== loadedForTeamId || get().loadedForUserId !== loadedForUserId) return;
    loadSequence += 1;
    const wasLoading = get().historyStatus === 'loading';
    set((state) => ({
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, title } : s)),
    }));
    if (wasLoading && loadedForUserId) await get().loadSessions(loadedForUserId,loadedForTeamId ?? undefined,{force:true});
  },

  async deleteSession(sessionId) {
    const epoch = chatEpoch;
    const { loadedForTeamId, loadedForUserId } = get();
    await services.core.chat.deleteSession(sessionId, loadedForTeamId ?? undefined);
    if (epoch !== chatEpoch || get().loadedForTeamId !== loadedForTeamId || get().loadedForUserId !== loadedForUserId) return;
    loadSequence += 1;
    const wasLoading = get().historyStatus === 'loading';
    set((state) => {
      const remaining = state.sessions.filter((s) => s.id !== sessionId);
      const nextActive =
        state.activeSessionId === sessionId ? (remaining[0]?.id ?? null) : state.activeSessionId;
      return {
        sessions: remaining,
        activeSessionId: nextActive,
      };
    });
    if (wasLoading && loadedForUserId) await get().loadSessions(loadedForUserId,loadedForTeamId ?? undefined,{force:true});
  },

  stopActiveTurn(sessionId) {
    const targetId = sessionId ?? get().activeSessionId;
    if (!targetId) return;
    const active = activeTurns.get(targetId);
    if (active) {
      active.controller.abort();
      if (services.mode === 'api' && active.teamId) {
        void services.core.chat.cancelQuestion?.(targetId, active.teamId, active.requestId);
      }
      activeTurns.delete(targetId);
    }
    set((state) => ({
      sessions: state.sessions.map((session) => session.id === targetId
        ? {
            ...session,
            messages: session.messages.map((message) => message.isPending
              ? {
                  ...message,
                  isPending: false,
                  content: message.content || '已停止生成。',
                  workedDuration: `Stopped after ${Math.max(1, Math.floor((Date.now() - (message.workStartedAt ?? Date.now())) / 1000))}s`,
                }
              : message),
          }
        : session),
    }));
  },

  async sendMessage(userId, rawContent) {
    const epoch = chatEpoch;
    const content = rawContent.trim();
    if (!content) return;
    const teamId = services.mode === 'api' ? useTeamStore.getState().activeTeamId : null;
    if (services.mode === 'api' && (!teamId || get().historyStatus !== 'ready' || get().loadedForTeamId !== teamId
      || get().loadedForUserId !== userId)) return;

    const nowTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    let targetSessionId = get().activeSessionId;
    if (get().sessions.some((session) => session.id === targetSessionId
      && session.messages.some((item) => item.isPending))) return;
    const userMsg: AiMessage = {
      id: `user_${Date.now().toString(36)}`,
      role: 'user',
      content,
      createdAt: nowTime,
      dateGroupLabel: !targetSessionId ? `Today ${nowTime}` : undefined,
    };

    const placeholderId = `pending_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const pendingMsg: AiMessage = {
      id: placeholderId,
      renderKey: placeholderId,
      workStartedAt: Date.now(),
      role: 'assistant',
      content: '',
      createdAt: nowTime,
      isPending: true,
    };

    const provisionalTitle = '新对话';
    if (!targetSessionId) {
      targetSessionId = `session_${Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16)).join('-')}`;
      const title = services.mode === 'api' ? provisionalTitle
        : content.length > 18 ? `${content.slice(0, 18)}…` : content;
      const newSession: AiSession = {
        id: targetSessionId,
        title,
        category: 'general',
        updatedAt: '刚刚',
        ownerUserId: userId,
        messages: [userMsg, pendingMsg],
      };
      set((state) => ({
        sessions: [newSession, ...state.sessions],
        activeSessionId: targetSessionId,
      }));
    } else {
      const sid = targetSessionId;
      set((state) => {
        const session = state.sessions.find((item) => item.id === sid);
        if (!session) return state;
        return {
          sessions: [
            { ...session, updatedAt: '刚刚', messages: [...session.messages, userMsg, pendingMsg] },
            ...state.sessions.filter((item) => item.id !== sid),
          ],
        };
      });
    }

    const sessionId = targetSessionId;
    const taskId = placeholderId;
    useAsyncTaskStore.getState().enqueueTask({
      id: taskId,
      type: 'ai_qa',
      label: '正在检索并生成回答',
      silent: true,
    });

    const patchPending = (patch: (message: AiMessage) => AiMessage) => {
      if (epoch !== chatEpoch || get().loadedForUserId !== userId || get().loadedForTeamId !== teamId) return;
      set((state) => ({
        sessions: state.sessions.map((session) => session.id === sessionId
          ? { ...session, messages: session.messages.map((message) => message.id === placeholderId ? patch(message) : message) }
          : session),
      }));
    };

    const controller = new AbortController();
    const requestId = makeTurnRequestId();
    activeTurns.set(sessionId, { controller, teamId, requestId });

    void services.core.chat.askQuestion({
      userId, sessionId, content, requestId, teamId: teamId ?? undefined, signal: controller.signal,
      onUpdate(update) {
        if (epoch !== chatEpoch || controller.signal.aborted) return;
        if (update.type === 'cancelled') return;
        if (update.type === 'title') {
          if (get().loadedForUserId !== userId || get().loadedForTeamId !== teamId) return;
          set((state) => ({
            sessions: state.sessions.map((session) => session.id === sessionId && session.title === provisionalTitle
              ? { ...session, title: update.title }
              : session),
          }));
          return;
        }
        patchPending((message) => {
          if (update.type === 'summary') return { ...message, summary: update.text };
          if (update.type === 'delta' || update.type === 'part') {
            const steps = message.progress ?? [];
            const numberedDraft = message.numberedDraft ?? (
              steps.some((step) => (step.evidence_count ?? 0) > 0)
              && !steps.some((step) => step.needs_clarification)
            );
            if (update.type === 'delta') return { ...message, numberedDraft, content: message.content + update.text };
            const citations = new Map((message.citations ?? []).map((citation) => [citation.id, citation]));
            for (const citation of update.citations) citations.set(citation.id, citation);
            const answerParts = [...(message.answerParts ?? []), {
              text: update.text, citationIds: update.citationIds, role: update.role,
            }];
            return {
              ...message, numberedDraft, answerParts, citations: [...citations.values()],
              content: answerParts.map((part) => part.text).join('\n\n'),
            };
          }
          if (update.type === 'reset') return { ...message, content: '', summary: undefined, citations: [], answerParts: [] };
          const steps = [...(message.progress ?? [])];
          const running = steps.findIndex((step) => step.stage === update.stage && step.status === 'running');
          if (running >= 0) steps[running] = update;
          else steps.push(update);
          return { ...message, progress: steps };
        });
      },
    })
      .then((finalReply) => {
        if (activeTurns.get(sessionId)?.controller === controller) activeTurns.delete(sessionId);
        if (controller.signal.aborted) return;
        useAsyncTaskStore.getState().markCompleted(taskId);
        patchPending((message) => ({
          ...finalReply, renderKey: message.renderKey, workStartedAt: message.workStartedAt,
          numberedDraft: undefined,
        }));
      })
      .catch((error: unknown) => {
        if (activeTurns.get(sessionId)?.controller === controller) activeTurns.delete(sessionId);
        const isAbort = controller.signal.aborted
          || (error instanceof DOMException && error.name === 'AbortError');
        if (isAbort) {
          useAsyncTaskStore.getState().markCompleted(taskId);
          patchPending((message) => (message.isPending ? {
            ...message,
            isPending: false,
            content: message.content || '已停止生成。',
            workedDuration: `Stopped after ${Math.max(1, Math.floor((Date.now() - (message.workStartedAt ?? Date.now())) / 1000))}s`,
          } : message));
          return;
        }
        useAsyncTaskStore.getState().markFailed(taskId);
        patchPending((message) => ({
          ...message, isPending: false, content: '请求暂时失败，请稍后重试。', citations: [], answerParts: [],
          workedDuration: `Worked for ${Math.floor((Date.now() - (message.workStartedAt ?? Date.now())) / 1000)}s`,
        }));
      });
  },
}));
