import { create } from 'zustand';
import { services } from '@/services/registry';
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

export const useAuthStore = create<AuthState>((set) => ({
  initialized: false,
  token: null,
  currentUser: null,
  demoUsers: [],

  async bootstrap(preferredRoleId?: string) {
    const [demoUsers, session] = await Promise.all([
      services.core.auth.listDemoUsers(),
      services.core.auth.bootstrapSession(preferredRoleId),
    ]);
    set({
      initialized: true,
      demoUsers,
      token: session.token,
      currentUser: session.user,
    });
  },

  async switchDemoUser(userId: string) {
    const session = await services.core.auth.switchDemoUser(userId);
    set({
      token: session.token,
      currentUser: session.user,
    });
  },

  async loginWithCredentials(username: string, password: string) {
    const session = await services.core.auth.loginWithCredentials(username, password);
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
    await services.core.auth.logout();
    set({ token: null, currentUser: null });
  },
}));
