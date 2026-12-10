import { useEffect } from 'react';
import { services } from '@/services/registry';
import { ApiError } from '@/services/api/httpClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { clearChatSession, useChatStore } from '@/stores/useChatStore';
import { clearSpaceSession, useSpaceStore } from '@/stores/useSpaceStore';
import { useTeamStore } from '@/stores/useTeamStore';
import type { UserProfile } from '@/types/domain';

/** Revalidate browser caches when external membership changes on the shared server. */
export function usePermissionSync(user: UserProfile | null) {
  useEffect(() => {
    if (services.mode !== 'api' || !user) return;
    const userId = user.id;
    let roles = new Map(user.accessibleProjectIds.map((id) => [id, user.ownedProjectIds.includes(id) ? 'owner' : 'member']));
    let accessRevision = user.accessRevision;
    let stopped = false;
    let busy = false;

    const refresh = async () => {
      if (stopped || busy || document.hidden) return;
      busy = true;
      try {
        const [projects, revision] = await Promise.all([
          services.core.workspace.listProjects(userId), services.core.auth.accessRevision?.(),
        ]);
        if (stopped || useAuthStore.getState().currentUser?.id !== userId) return;
        const next = new Map(projects.map((project) => [project.id, project.role ?? 'member']));
        const sourceChanged = revision !== undefined && accessRevision !== undefined && revision !== accessRevision;
        const changed = sourceChanged || roles.size !== next.size || [...roles].some(([id, role]) => next.get(id) !== role);
        if (!changed) { accessRevision = revision; return; }
        const revoked = sourceChanged || [...roles].some(([id, role]) => !next.has(id) || (role === 'owner' && next.get(id) !== 'owner'));
        const previousTeam = useTeamStore.getState().activeTeamId;
        const loadedChat = useChatStore.getState();
        const selection = loadedChat.activeSessionId;
        if (revoked) {
          clearSpaceSession();
          // Keep only the selection ID, never a cached answer or an in-flight placeholder.
          clearChatSession();
          useChatStore.setState({ activeSessionId: selection, loadedForUserId: userId, loadedForTeamId: previousTeam });
        }
        const current = useAuthStore.getState().currentUser;
        if (current?.id === userId) useAuthStore.setState({ currentUser: {
          ...current, accessibleProjectIds: projects.map((project) => project.id),
          ownedProjectIds: projects.filter((project) => project.role === 'owner').map((project) => project.id),
          accessRevision: revision,
        } });
        await useTeamStore.getState().loadTeams(userId);
        if (stopped || useAuthStore.getState().currentUser?.id !== userId) return;
        const teamId = useTeamStore.getState().activeTeamId;
        if (teamId && revoked) await Promise.all([
          useSpaceStore.getState().loadSpace(userId, teamId),
          useChatStore.getState().loadSessions(userId, teamId, { force: true }),
        ]);
        if (teamId && revoked && useChatStore.getState().historyStatus === 'error') {
          throw new Error('Chat permission refresh needs retry');
        }
        roles = next;
        accessRevision = revision;
      } catch (error) {
        if (!stopped && useAuthStore.getState().currentUser?.id === userId
          && error instanceof ApiError && error.status === 401) {
          await useAuthStore.getState().logout();
        } else if (!stopped) console.warn('Unable to refresh project permissions', error);
      } finally {
        busy = false;
      }
    };

    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    const onVisible = () => void refresh();
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user?.id]);
}
