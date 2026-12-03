import { create } from 'zustand';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import { useTeamStore } from '@/stores/useTeamStore';
import type { AiMessage, AiSession } from '@/types/domain';

interface ChatState {
  loadedForUserId: string | null;
  loadedForTeamId: string | null;
  sessions: AiSession[];
  activeSessionId: string | null;
  loadSessions: (userId: string, teamId?: string) => Promise<void>;
  selectSession: (sessionId: string | null) => void;
  startNewChat: () => void;
  renameSession: (sessionId: string, nextTitle: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (userId: string, content: string) => Promise<void>;
}

let loadSequence = 0;

export function clearChatSession() {
  loadSequence += 1;
  useChatStore.setState(useChatStore.getInitialState());
}

export const useChatStore = create<ChatState>((set, get) => ({
  loadedForUserId: null,
  loadedForTeamId: null,
  sessions: [],
  activeSessionId: null,

  async loadSessions(userId, teamId) {
    const scope = services.mode === 'api' ? teamId ?? null : null;
    if (get().loadedForUserId === userId && get().loadedForTeamId === scope) return;
    const sequence = ++loadSequence;
    set({ sessions: [], activeSessionId: null, loadedForUserId: userId, loadedForTeamId: scope });
    let list: AiSession[];
    try {
      list = await services.core.chat.listSessions(userId, scope ?? undefined);
    } catch (error) {
      if (sequence === loadSequence) set({ loadedForUserId: null });
      console.warn('Unable to load Chat sessions', error);
      return;
    }
    if (sequence !== loadSequence) return;
    set((state) => {
      const liveIds = new Set(state.sessions.map((row) => row.id));
      return {
        sessions: [...state.sessions, ...list.filter((row) => !liveIds.has(row.id))],
        activeSessionId: state.sessions.length ? state.activeSessionId : list[0]?.id ?? null,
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
    const title = nextTitle.trim();
    if (!title) return;
    const { loadedForTeamId, loadedForUserId } = get();
    await services.core.chat.renameSession(sessionId, title, loadedForTeamId ?? undefined);
    if (get().loadedForTeamId !== loadedForTeamId || get().loadedForUserId !== loadedForUserId) return;
    set((state) => ({
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, title } : s)),
    }));
  },

  async deleteSession(sessionId) {
    const { loadedForTeamId, loadedForUserId } = get();
    await services.core.chat.deleteSession(sessionId, loadedForTeamId ?? undefined);
    if (get().loadedForTeamId !== loadedForTeamId || get().loadedForUserId !== loadedForUserId) return;
    set((state) => {
      const remaining = state.sessions.filter((s) => s.id !== sessionId);
      const nextActive =
        state.activeSessionId === sessionId ? (remaining[0]?.id ?? null) : state.activeSessionId;
      return {
        sessions: remaining,
        activeSessionId: nextActive,
      };
    });
  },

  async sendMessage(userId, rawContent) {
    const content = rawContent.trim();
    if (!content) return;
    const teamId = services.mode === 'api' ? useTeamStore.getState().activeTeamId : null;
    if (services.mode === 'api' && (!teamId || get().loadedForTeamId !== teamId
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
      role: 'assistant',
      content: '',
      createdAt: nowTime,
      isPending: true,
    };

    if (!targetSessionId) {
      targetSessionId = `session_${Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16)).join('-')}`;
      const title = content.length > 18 ? `${content.slice(0, 18)}…` : content;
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
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s.id === sid
            ? { ...s, updatedAt: '刚刚', messages: [...s.messages, userMsg, pendingMsg] }
            : s,
        ),
      }));
    }

    const sessionId = targetSessionId;
    const taskId = placeholderId;
    useAsyncTaskStore.getState().enqueueTask({
      id: taskId,
      type: 'ai_qa',
      label: '正在检索并生成回答',
      silent: true,
    });

    void services.core.chat.askQuestion({ userId, sessionId, content, teamId: teamId ?? undefined })
      .then((finalReply) => {
        useAsyncTaskStore.getState().markCompleted(taskId);
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) => (m.id === placeholderId ? finalReply : m)),
                }
              : s,
          ),
        }));
      })
      .catch(() => {
        useAsyncTaskStore.getState().markFailed(taskId);
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === placeholderId
                      ? {
                          ...m,
                          isPending: false,
                          content: '请求暂时失败，请稍后重试。',
                        }
                      : m,
                  ),
                }
              : s,
          ),
        }));
      });
  },
}));
