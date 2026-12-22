import { create } from 'zustand';
import { services } from '@/services/registry';
import { clearTeamSession } from '@/stores/useTeamStore';
import { clearChatSession } from '@/stores/useChatStore';
import { clearBotSettingsSession } from '@/stores/useBotSettingsStore';
import { clearScheduledSession } from '@/stores/useScheduledStore';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { UserProfile } from '@/types/domain';

interface AuthState {
  initialized: boolean;
  token: string | null;
  currentUser: UserProfile | null;
  demoUsers: UserProfile[];
  bootstrap: (preferredRoleId?: string) => Promise<void>;
  switchDemoUser: (userId: string) => Promise<void>;
  loginWithCredentials: (username: string, password: string) => Promise<void>;
  openRoleInNewTab: (userId: string) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  token: null,
  currentUser: null,
  demoUsers: [],

  async bootstrap(preferredRoleId?: string) {
    clearBotSettingsSession();
    try {
      const [demoUsers, session] = await Promise.all([
        services.core.auth.listDemoUsers(),
        services.core.auth.bootstrapSession(preferredRoleId),
      ]);
      set({ initialized: true, demoUsers, token: session?.token ?? null, currentUser: session?.user ?? null });
    } catch (error) {
      set({ initialized: true, demoUsers: [], token: null, currentUser: null });
      console.error('Unable to restore the session', error);
    }
  },

  async switchDemoUser(userId: string) {
    const session = await services.core.auth.switchDemoUser(userId);
    clearBotSettingsSession();
    clearTeamSession(); clearChatSession(); clearScheduledSession();
    useAsyncTaskStore.setState(useAsyncTaskStore.getInitialState());
    set({
      token: session.token,
      currentUser: session.user,
    });
  },

  async loginWithCredentials(username: string, password: string) {
    const session = await services.core.auth.loginWithCredentials(username, password);
    clearBotSettingsSession();
    clearTeamSession();
    clearChatSession();
    clearScheduledSession();
    useAsyncTaskStore.setState(useAsyncTaskStore.getInitialState());
    set({
      initialized: true,
      token: session.token,
      currentUser: session.user,
    });
  },

  openRoleInNewTab(userId: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('role', userId);
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  },

  async logout() {
    clearBotSettingsSession();
    clearTeamSession();
    set({ token: null, currentUser: null });
    try {
      await services.core.auth.logout();
    } finally {
      if (get().currentUser !== null) return;
      clearBotSettingsSession();
      clearTeamSession();
      clearChatSession();
      clearScheduledSession();
      useAsyncTaskStore.setState(useAsyncTaskStore.getInitialState());
      set({ token: null, currentUser: null });
    }
  },
}));
