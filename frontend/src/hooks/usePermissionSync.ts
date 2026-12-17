import { useEffect } from 'react';
import { services } from '@/services/registry';
import { ApiError } from '@/services/api/httpClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { clearChatSession, useChatStore } from '@/stores/useChatStore';
import { clearScheduledSession, useScheduledStore } from '@/stores/useScheduledStore';
import { clearSpaceSession, useSpaceStore } from '@/stores/useSpaceStore';
import { useTeamStore } from '@/stores/useTeamStore';
import type { UserProfile } from '@/types/domain';

/** Directory edits, content updates and revoked access require different cache actions. */
export function usePermissionSync(user: UserProfile | null) {
  useEffect(() => {
    if (services.mode !== 'api' || !user) return;
    const userId = user.id;
    let roles = new Map(user.accessibleProjectIds.map(id => [id,user.ownedProjectIds.includes(id) ? 'owner' : 'member']));
    let accessRevision = user.accessRevision, teamRevision = user.teamRevision, contentRevision = user.contentRevision, scheduleRevision = user.scheduleRevision;
    let stopped = false, busy = false;
    const refresh = async () => {
      if (stopped || busy || document.hidden) return;
      busy = true;
      try {
        const authority = services.core.auth.workspaceRevisions
          ? services.core.auth.workspaceRevisions()
          : Promise.resolve(services.core.auth.accessRevision?.()).then(access => ({access,team:undefined,content:undefined,schedule:undefined}));
        const [projects,revisions] = await Promise.all([services.core.workspace.listProjects(userId),authority]);
        const currentUser = () => !stopped && useAuthStore.getState().currentUser?.id === userId;
        if (!currentUser()) return;
        const next = new Map(projects.map(project => [project.id,project.role ?? 'member']));
        const sourceChanged = revisions.access !== undefined && accessRevision !== undefined && revisions.access !== accessRevision;
        const rolesChanged = roles.size !== next.size || [...roles].some(([id,role]) => next.get(id) !== role);
        const directoryChanged = revisions.team !== undefined && revisions.team !== teamRevision;
        const contentChanged = revisions.content !== undefined && revisions.content !== contentRevision;
        const scheduleChanged = revisions.schedule !== undefined && scheduleRevision !== undefined && revisions.schedule !== scheduleRevision;
        if (!sourceChanged && !rolesChanged && !directoryChanged && !contentChanged && !scheduleChanged) {
          accessRevision = revisions.access;
          scheduleRevision = revisions.schedule;
          return;
        }
        const revoked = sourceChanged || [...roles].some(([id,role]) => !next.has(id) || (role === 'owner' && next.get(id) !== 'owner'));
        const previousTeam = useTeamStore.getState().activeTeamId;
        if (revoked) {
          const space = useSpaceStore.getState();
          const target = {activeItemId:space.activeItemId,locateTarget:space.locateTarget,selectedProject:space.selectedProject,selectedTag:space.selectedTag};
          const selection = useChatStore.getState().activeSessionId;
          clearSpaceSession();
          useSpaceStore.setState(target);
          clearChatSession();
          useChatStore.setState({activeSessionId:selection,loadedForUserId:userId,loadedForTeamId:previousTeam});
          clearScheduledSession();
        }
        if (rolesChanged || sourceChanged || directoryChanged) await useTeamStore.getState().loadTeams(userId);
        if (!currentUser()) return;
        const teamId = useTeamStore.getState().activeTeamId;
        if (teamId && revoked) {
          await Promise.all([
            useSpaceStore.getState().loadSpace(userId,teamId),
            useChatStore.getState().loadSessions(userId,teamId,{force:true}),
            useScheduledStore.getState().loadDecisions(teamId,{silent:true}),
          ]);
          if (useChatStore.getState().historyStatus === 'error') throw new Error('Chat permission refresh needs retry');
          if (useScheduledStore.getState().decisionsErrorByTeam[teamId]) throw new Error('Scheduled decisions refresh needs retry');
        } else {
          if (teamId && contentChanged) {
            const chat = useChatStore.getState();
            const pending = chat.sessions?.some(session => session.messages.some(message => message.isPending));
            if (chat.loadedForUserId === userId && chat.loadedForTeamId === teamId && !pending) {
              await chat.loadSessions(userId,teamId,{force:true,preserveVisible:true});
              if (useChatStore.getState().historyStatus === 'error') throw new Error('Chat content refresh needs retry');
            }
          }
          if (teamId && (scheduleChanged || rolesChanged || directoryChanged)) {
            await useScheduledStore.getState().loadDecisions(teamId,{silent:true});
            if (useScheduledStore.getState().decisionsErrorByTeam[teamId]) throw new Error('Scheduled decisions refresh needs retry');
          }
        }
        if (!currentUser()) return;
        roles = next; accessRevision = revisions.access; teamRevision = revisions.team; scheduleRevision = revisions.schedule;
        if (!useChatStore.getState().sessions?.some(session => session.messages.some(message => message.isPending))) {
          contentRevision = revisions.content;
        }
        const current = useAuthStore.getState().currentUser;
        if (current?.id === userId) useAuthStore.setState({currentUser:{...current,
          accessibleProjectIds:projects.map(project => project.id),
          ownedProjectIds:projects.filter(project => project.role === 'owner').map(project => project.id),
          roleType:projects.some(project => project.role === 'owner') ? 'project_owner' : projects.length ? 'project_member' : 'new_hire',
          accessRevision,teamRevision,contentRevision,scheduleRevision,
        }});
      } catch (error) {
        if (!stopped && useAuthStore.getState().currentUser?.id === userId && error instanceof ApiError && error.status === 401) {
          await useAuthStore.getState().logout();
        } else if (!stopped) console.warn('Unable to refresh workspace state',error);
      } finally { busy = false; }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(),5000);
    const visible = () => void refresh();
    window.addEventListener('focus',visible); document.addEventListener('visibilitychange',visible);
    return () => {
      stopped = true; window.clearInterval(timer);
      window.removeEventListener('focus',visible); document.removeEventListener('visibilitychange',visible);
    };
  },[user?.id]);
}
