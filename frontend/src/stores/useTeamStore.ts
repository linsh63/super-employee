import { create } from 'zustand';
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

  selectTeam(teamId) {
    if (get().teams.some((t) => t.id === teamId)) {
      set({ activeTeamId: teamId });
    }
  },

  async createTeam({ userId, name, description }) {
    const created = await services.core.team.createTeam({ userId, name, description });
    set((state) => ({
      teams: [...state.teams, created],
      activeTeamId: created.id,
    }));
    return created;
  },

  async joinTeam({ userId, inviteCode }) {
    const joined = await services.core.team.joinTeam({ userId, inviteCode });
    set((state) => ({
      teams: state.teams.some((t) => t.id === joined.id)
        ? state.teams.map((t) => (t.id === joined.id ? joined : t))
        : [...state.teams, joined],
      activeTeamId: joined.id,
    }));
    return joined;
  },

  async renameTeam(teamId, name) {
    const trimmed = name.trim();
    if (!trimmed) return;
    await services.core.team.renameTeam(teamId, trimmed);
    set((state) => ({
      teams: state.teams.map((t) => (t.id === teamId ? { ...t, name: trimmed } : t)),
    }));
  },

  async updateMemberRole(teamId, targetUserId, role) {
    await services.core.team.updateMemberRole(teamId, targetUserId, role);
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
    await services.core.team.removeMember(teamId, targetUserId);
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
    const created = await services.core.team.createProject(teamId, params);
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
    const trimmed = name.trim();
    if (!trimmed) return;
    await services.core.team.renameProject(teamId, projectId, trimmed);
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
    const trimmed = name.trim();
    const nextDesc = description?.trim() || undefined;
    await services.core.team.updateProject(teamId, projectId, {
      name: trimmed,
      description: nextDesc,
    });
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
    const expectedGroup = get().teams.find((team) => team.id === teamId)
      ?.projects.find((project) => project.id === projectId)?.boundGroupIds[0];
    await services.core.team.updateProjectGroups(
      teamId,
      projectId,
      boundGroupIds,
      newExternalGroups,
      expectedGroup,
    );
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
    await services.core.team.updateProjectDataSources(
      teamId,
      projectId,
      dataSources,
      newExternalGroups,
    );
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
    await services.core.team.deleteProject(teamId, projectId);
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
  teamLoadSequence += 1;
  useTeamStore.setState(useTeamStore.getInitialState());
  clearSpaceSession();
}
