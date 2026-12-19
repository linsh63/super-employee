import { create } from 'zustand';
import { clearBotSettingsSession } from '@/stores/useBotSettingsStore';
import type { NewExternalGroupInput } from '@/services/contracts/core';
import { services } from '@/services/registry';
import { clearSpaceSession, useSpaceStore } from '@/stores/useSpaceStore';
import type {
  ProjectDataSource,
  TeamMember,
  TeamProject,
  TeamRole,
  TeamWorkspace,
} from '@/types/domain';

export function getMemberRole(
  team: TeamWorkspace | null | undefined,
  userId?: string | null,
): TeamRole | null {
  if (!team || !userId) return null;
  return team.members.find((m) => m.userId === userId)?.role ?? null;
}

export function isTeamAdminRole(role: TeamRole | null | undefined): boolean {
  return role === 'owner' || role === 'admin';
}

/** 计算指定成员在当前团队内通过「专属单项目外部群」获得的可见 Project 名称列表 */
export function getMemberVisibleProjectNames(team: TeamWorkspace, userId: string): string[] {
  const dedicatedGroupIds = new Set(
    team.externalGroups
      .filter((g) => !g.isMultiProject && g.memberUserIds.includes(userId))
      .map((g) => g.id),
  );
  return team.projects
    .filter((proj) => proj.boundGroupIds.some((gid) => dedicatedGroupIds.has(gid)))
    .map((proj) => proj.name);
}

/** 计算指定 Project 通过其绑定的专属外部群同步到的团队成员列表 */
export function getProjectVisibleMembers(
  team: TeamWorkspace,
  project: TeamProject,
): TeamMember[] {
  const allowedUserIds = new Set<string>();
  const boundSet = new Set(project.boundGroupIds);
  for (const group of team.externalGroups) {
    if (!group.isMultiProject && boundSet.has(group.id)) {
      for (const uid of group.memberUserIds) {
        allowedUserIds.add(uid);
      }
    }
  }
  return team.members.filter((m) => allowedUserIds.has(m.userId));
}

function refreshSpaceIfActive(teamId: string) {
  const spaceState = useSpaceStore.getState();
  if (spaceState.loadedForUserId && spaceState.loadedForTeamId === teamId) {
    void spaceState.loadSpace(spaceState.loadedForUserId, teamId);
  }
}

interface TeamState {
  teams: TeamWorkspace[];
  activeTeamId: string | null;
  loadedForUserId: string | null;
  loadFailedForUserId: string | null;

  loadTeams: (userId: string) => Promise<void>;
  refreshMeetingSources: (userId: string, teamId: string, projectId: string, isCurrent?: () => boolean) => Promise<void>;
  selectTeam: (teamId: string) => void;
  createTeam: (params: {
    userId: string;
    name: string;
    description?: string;
  }) => Promise<TeamWorkspace>;
  joinTeam: (params: { userId: string; inviteCode: string }) => Promise<TeamWorkspace>;
  renameTeam: (teamId: string, name: string) => Promise<void>;
  updateMemberRole: (
    teamId: string,
    targetUserId: string,
    role: Extract<TeamRole, 'admin' | 'member'>,
  ) => Promise<void>;
  removeMember: (teamId: string, targetUserId: string) => Promise<void>;
  createProject: (
    teamId: string,
    params: {
      name: string;
      description?: string;
      boundGroupIds: string[];
      dataSources?: ProjectDataSource[];
      newExternalGroups?: NewExternalGroupInput[];
    },
  ) => Promise<TeamProject>;
  renameProject: (teamId: string, projectId: string, name: string) => Promise<void>;
  updateProject: (
    teamId: string,
    projectId: string,
    params: { name: string; description?: string },
  ) => Promise<void>;
  updateProjectGroups: (
    teamId: string,
    projectId: string,
    boundGroupIds: string[],
    newExternalGroups?: NewExternalGroupInput[],
  ) => Promise<void>;
  updateProjectDataSources: (
    teamId: string,
    projectId: string,
    dataSources: ProjectDataSource[],
    newExternalGroups?: NewExternalGroupInput[],
  ) => Promise<void>;
  deleteProject: (teamId: string, projectId: string) => Promise<void>;
}

let teamLoadSequence = 0;
let meetingLoadSequence = 0;
let teamEpoch = 0;

function teamContext(state: TeamState, userId = state.loadedForUserId) {
  return { epoch: teamEpoch, userId, activeTeamId: state.activeTeamId };
}

function acceptTeamMutation(state: TeamState, context: ReturnType<typeof teamContext>) {
  if (teamEpoch !== context.epoch || (state.loadedForUserId !== context.userId && state.loadedForUserId !== null)) return false;
  teamLoadSequence += 1;
  return true;
}

function meetingBindings(project?: TeamProject) {
  return JSON.stringify((project?.dataSources ?? []).filter(source => source.kind === 'meeting')
    .map(source => [source.id, source.provider, source.externalRefId]).sort());
}

export const useTeamStore = create<TeamState>((set, get) => ({
  teams: [],
  activeTeamId: null,
  loadedForUserId: null,
  loadFailedForUserId: null,

  async loadTeams(userId) {
    const sequence = ++teamLoadSequence;
    set({ loadFailedForUserId: null });
    let teams: TeamWorkspace[];
    try {
      teams = await services.core.team.listTeams(userId);
    } catch (error) {
      if (sequence === teamLoadSequence) set({ loadFailedForUserId: userId });
      throw error;
    }
    if (sequence !== teamLoadSequence) return;
    const currentActiveId = get().activeTeamId;
    const nextActiveId =
      currentActiveId && teams.some((t) => t.id === currentActiveId)
        ? currentActiveId
        : (teams[0]?.id ?? null);
    set({
      teams,
      activeTeamId: nextActiveId,
      loadedForUserId: userId,
    });
  },

  async refreshMeetingSources(userId, teamId, projectId, isCurrent = () => true) {
    const epoch = teamEpoch;
    const fetchStates = services.core.team.meetingSourceStates;
    if (!fetchStates || services.mode !== 'api') return;
    const project = get().teams.find(team => team.id === teamId)?.projects.find(item => item.id === projectId);
    if (!project || get().loadedForUserId !== userId) return;
    const bindings = meetingBindings(project);
    const sequence = ++meetingLoadSequence;
    const states = await fetchStates(teamId, projectId);
    const current = get().teams.find(team => team.id === teamId)?.projects.find(item => item.id === projectId);
    if (!isCurrent() || epoch !== teamEpoch || sequence !== meetingLoadSequence || get().loadedForUserId !== userId
        || get().activeTeamId !== teamId || !current || meetingBindings(current) !== bindings) return;
    if (JSON.stringify(current.meetingSourceStates ?? {}) === JSON.stringify(states)) return;
    const newlyReady = Object.entries(states).some(([id, value]) =>
      value.status === 'ready' && current.meetingSourceStates?.[id]?.status !== 'ready');
    set(state => ({ teams: state.teams.map(team => team.id !== teamId ? team : {
      ...team, projects: team.projects.map(item => item.id !== projectId ? item : { ...item, meetingSourceStates: states }),
    }) }));
    if (newlyReady) refreshSpaceIfActive(teamId);
  },

  selectTeam(teamId) {
    if (get().activeTeamId !== teamId) clearBotSettingsSession();
    if (get().teams.some((t) => t.id === teamId)) {
      set({ activeTeamId: teamId });
    }
  },

  async createTeam({ userId, name, description }) {
    const context = teamContext(get(),userId);
    const created = await services.core.team.createTeam({ userId, name, description });
    if (!acceptTeamMutation(get(),context)) return created;
    set((state) => ({
      teams: [...state.teams, created],
      activeTeamId: state.activeTeamId === context.activeTeamId ? created.id : state.activeTeamId,
      loadedForUserId: userId,
    }));
    return created;
  },

  async joinTeam({ userId, inviteCode }) {
    const context = teamContext(get(),userId);
    const joined = await services.core.team.joinTeam({ userId, inviteCode });
    if (!acceptTeamMutation(get(),context)) return joined;
    set((state) => ({
      teams: state.teams.some((t) => t.id === joined.id)
        ? state.teams.map((t) => (t.id === joined.id ? joined : t))
        : [...state.teams, joined],
      activeTeamId: state.activeTeamId === context.activeTeamId ? joined.id : state.activeTeamId,
      loadedForUserId: userId,
    }));
    return joined;
  },

  async renameTeam(teamId, name) {
    const context = teamContext(get());
    const trimmed = name.trim();
    if (!trimmed) return;
    await services.core.team.renameTeam(teamId, trimmed);
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((t) => (t.id === teamId ? { ...t, name: trimmed } : t)),
    }));
  },

  async updateMemberRole(teamId, targetUserId, role) {
    const context = teamContext(get());
    await services.core.team.updateMemberRole(teamId, targetUserId, role);
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              members: team.members.map((m) =>
                m.userId === targetUserId && m.role !== 'owner' ? { ...m, role } : m,
              ),
            }
          : team,
      ),
    }));
  },

  async removeMember(teamId, targetUserId) {
    const context = teamContext(get());
    await services.core.team.removeMember(teamId, targetUserId);
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              members: team.members.filter(
                (m) => !(m.userId === targetUserId && m.role !== 'owner'),
              ),
              externalGroups: team.externalGroups.map((g) => ({
                ...g,
                memberUserIds: g.memberUserIds.filter((uid) => uid !== targetUserId),
              })),
            }
          : team,
      ),
    }));
    refreshSpaceIfActive(teamId);
  },

  async createProject(teamId, params) {
    const context = teamContext(get());
    const created = await services.core.team.createProject(teamId, params);
    if (!acceptTeamMutation(get(),context)) return created;
    const userId = get().loadedForUserId;
    if (services.mode === 'api' && userId) {
      await get().loadTeams(userId);
      refreshSpaceIfActive(teamId);
      return created;
    }
    set((state) => ({
      teams: state.teams.map((team) => {
        if (team.id !== teamId) return team;
        const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
        const addedGroups = (params.newExternalGroups ?? [])
          .filter((g) => !existingGroupIds.has(g.id))
          .map((g) => ({
            ...g,
            memberCount: team.members.length,
            memberUserIds: team.members.map((m) => m.userId),
          }));
        return {
          ...team,
          externalGroups: [...team.externalGroups, ...addedGroups],
          projects: [...team.projects, created],
        };
      }),
    }));
    refreshSpaceIfActive(teamId);
    return created;
  },

  async renameProject(teamId, projectId, name) {
    const context = teamContext(get());
    const trimmed = name.trim();
    if (!trimmed) return;
    await services.core.team.renameProject(teamId, projectId, trimmed);
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              projects: team.projects.map((p) =>
                p.id === projectId ? { ...p, name: trimmed } : p,
              ),
            }
          : team,
      ),
    }));
    refreshSpaceIfActive(teamId);
  },

  async updateProject(teamId, projectId, { name, description }) {
    const context = teamContext(get());
    const trimmed = name.trim();
    const nextDesc = description === undefined ? undefined : description.trim();
    await services.core.team.updateProject(teamId, projectId, {
      name: trimmed,
      description: nextDesc,
    });
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              projects: team.projects.map((p) =>
                p.id === projectId ? { ...p, name: trimmed, description: nextDesc } : p,
              ),
            }
          : team,
      ),
    }));
    refreshSpaceIfActive(teamId);
  },

  async updateProjectGroups(teamId, projectId, boundGroupIds, newExternalGroups = []) {
    const context = teamContext(get());
    const expectedGroup = get().teams.find((team) => team.id === teamId)
      ?.projects.find((project) => project.id === projectId)?.boundGroupIds[0];
    await services.core.team.updateProjectGroups(
      teamId,
      projectId,
      boundGroupIds,
      newExternalGroups,
      expectedGroup,
    );
    if (!acceptTeamMutation(get(),context)) return;
    const userId = get().loadedForUserId;
    if (services.mode === 'api' && userId) {
      await get().loadTeams(userId);
      refreshSpaceIfActive(teamId);
      return;
    }
    const nextBound = boundGroupIds.slice(0, 1);
    set((state) => ({
      teams: state.teams.map((team) => {
        if (team.id !== teamId) return team;
        const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
        const addedGroups = newExternalGroups
          .filter((g) => !existingGroupIds.has(g.id))
          .map((g) => ({
            ...g,
            memberCount: team.members.length,
            memberUserIds: team.members.map((m) => m.userId),
          }));
        return {
          ...team,
          externalGroups: [...team.externalGroups, ...addedGroups],
          projects: team.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  boundGroupIds: nextBound,
                  dataSources: (p.dataSources ?? []).filter(
                    (ds) =>
                      !(
                        ds.kind === 'group_chat' &&
                        ds.externalRefId &&
                        nextBound.includes(ds.externalRefId)
                      ),
                  ),
                }
              : p,
          ),
        };
      }),
    }));
    refreshSpaceIfActive(teamId);
  },

  async updateProjectDataSources(teamId, projectId, dataSources, newExternalGroups = []) {
    const context = teamContext(get());
    const expected = get().teams.find(team => team.id === teamId)?.projects.find(project => project.id === projectId)?.dataSources ?? [];
    await services.core.team.updateProjectDataSources(
      teamId,
      projectId,
      dataSources,
      newExternalGroups,
      expected,
    );
    if (!acceptTeamMutation(get(),context)) return;
    const userId = get().loadedForUserId;
    if (services.mode === 'api' && userId) {
      await get().loadTeams(userId);
      return;
    }
    set((state) => ({
      teams: state.teams.map((team) => {
        if (team.id !== teamId) return team;
        const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
        const addedGroups = newExternalGroups
          .filter((g) => !existingGroupIds.has(g.id))
          .map((g) => ({
            ...g,
            memberCount: team.members.length,
            memberUserIds: team.members.map((m) => m.userId),
          }));
        return {
          ...team,
          externalGroups: [...team.externalGroups, ...addedGroups],
          projects: team.projects.map((p) => {
            if (p.id !== projectId) return p;
            const primarySet = new Set(p.boundGroupIds);
            const cleaned = dataSources.filter(
              (ds) =>
                !(ds.kind === 'group_chat' && ds.externalRefId && primarySet.has(ds.externalRefId)),
            );
            return { ...p, dataSources: cleaned };
          }),
        };
      }),
    }));
  },

  async deleteProject(teamId, projectId) {
    const context = teamContext(get());
    await services.core.team.deleteProject(teamId, projectId);
    if (!acceptTeamMutation(get(),context)) return;
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? { ...team, projects: team.projects.filter((p) => p.id !== projectId) }
          : team,
      ),
    }));
    refreshSpaceIfActive(teamId);
  },
}));

export function clearTeamSession() {
  teamEpoch += 1;
  teamLoadSequence += 1;
  useTeamStore.setState(useTeamStore.getInitialState());
  clearSpaceSession();
}
