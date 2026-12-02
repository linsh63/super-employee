import { create } from 'zustand';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { AiMessage, AiSession } from '@/types/domain';

interface ChatState {
  loadedForUserId: string | null;
  sessions: AiSession[];
  activeSessionId: string | null;
  loadSessions: (userId: string) => Promise<void>;
  selectSession: (sessionId: string | null) => void;
  startNewChat: () => void;
  renameSession: (sessionId: string, nextTitle: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (userId: string, content: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  loadedForUserId: null,
  sessions: [],
  activeSessionId: null,

  async loadSessions(userId) {
    if (get().loadedForUserId === userId) return;
    const list = await services.core.chat.listSessions(userId);
    set({
      loadedForUserId: userId,
      sessions: list,
      activeSessionId: list[0]?.id ?? null,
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
    set((state) => ({
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, title } : s)),
    }));
    await services.core.chat.renameSession(sessionId, title);
  },

  async deleteSession(sessionId) {
    set((state) => {
      const remaining = state.sessions.filter((s) => s.id !== sessionId);
      const nextActive =
        state.activeSessionId === sessionId ? (remaining[0]?.id ?? null) : state.activeSessionId;
      return {
        sessions: remaining,
        activeSessionId: nextActive,
      };
    });
    await services.core.chat.deleteSession(sessionId);
  },

  async sendMessage(userId, rawContent) {
    const content = rawContent.trim();
    if (!content) return;

    const nowTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    let targetSessionId = get().activeSessionId;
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
      targetSessionId = `session_${Date.now().toString(36)}`;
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

    // 非阻塞提交异步问答任务：输入框已立即可用，切会话也不会丢失回填
    const { taskId, resultPromise } = await services.core.chat.askQuestion({
      userId,
      sessionId: targetSessionId,
      content,
    });

    useAsyncTaskStore.getState().enqueueTask({
      id: taskId,
      type: 'ai_qa',
      label: '正在检索并生成回答',
      silent: true,
    });

    const sidForReply = targetSessionId;
    resultPromise
      .then((finalReply) => {
        useAsyncTaskStore.getState().markCompleted(taskId);
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sidForReply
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
            s.id === sidForReply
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
