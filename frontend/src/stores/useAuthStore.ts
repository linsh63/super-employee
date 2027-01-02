import { create } from 'zustand';
import { services } from '@/services/registry';
import { clearTeamSession } from '@/stores/useTeamStore';
import { clearChatSession } from '@/stores/useChatStore';
import { clearBotSettingsSession } from '@/stores/useBotSettingsStore';
import { clearScheduledSession } from '@/stores/useScheduledStore';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { AuthRuntimeConfig } from '@/services/contracts/core';
import type { AuthSession, UserProfile } from '@/types/domain';

interface AuthState {
  initialized: boolean;
  token: string | null;
  currentUser: UserProfile | null;
  demoUsers: UserProfile[];
  authConfig: AuthRuntimeConfig;
  bootstrap: (preferredRoleId?: string) => Promise<void>;
  switchDemoUser: (userId: string) => Promise<void>;
  loginWithCredentials: (username: string, password: string) => Promise<void>;
  completeAuthSession: (session: AuthSession) => void;
  openRoleInNewTab: (userId: string) => void;
  logout: () => Promise<void>;
}

const DEFAULT_AUTH_CONFIG: AuthRuntimeConfig = {
  auth_mode: 'password',
  feishu_enabled: false,
  password_login_enabled: true,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  token: null,
  currentUser: null,
  demoUsers: [],
  authConfig: DEFAULT_AUTH_CONFIG,

  async bootstrap(preferredRoleId?: string) {
    clearBotSettingsSession();
    try {
      const [demoUsers, session, authConfig] = await Promise.all([
        services.core.auth.listDemoUsers(),
        services.core.auth.bootstrapSession(preferredRoleId),
        services.core.auth.getAuthConfig
          ? services.core.auth.getAuthConfig().catch(() => DEFAULT_AUTH_CONFIG)
          : Promise.resolve(DEFAULT_AUTH_CONFIG),
      ]);
      set({
        initialized: true,
        demoUsers,
        authConfig,
        token: session?.token ?? null,
        currentUser: session?.user ?? null,
      });
    } catch (error) {
      set({ initialized: true, demoUsers: [], authConfig: DEFAULT_AUTH_CONFIG, token: null, currentUser: null });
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

  completeAuthSession(session: AuthSession) {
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
