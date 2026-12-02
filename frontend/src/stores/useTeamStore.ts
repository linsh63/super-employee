import { create } from 'zustand';
import { services } from '@/services/registry';
import { useSpaceStore } from '@/stores/useSpaceStore';
import type { TeamMember, TeamProject, TeamRole, TeamWorkspace } from '@/types/domain';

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
    params: { name: string; description?: string; boundGroupIds: string[] },
  ) => Promise<TeamProject>;
  renameProject: (teamId: string, projectId: string, name: string) => Promise<void>;
  updateProjectGroups: (
    teamId: string,
    projectId: string,
    boundGroupIds: string[],
  ) => Promise<void>;
  deleteProject: (teamId: string, projectId: string) => Promise<void>;
}

export const useTeamStore = create<TeamState>((set, get) => ({
  teams: [],
  activeTeamId: null,
  loadedForUserId: null,

  async loadTeams(userId) {
    const teams = await services.core.team.listTeams(userId);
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
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId ? { ...team, projects: [...team.projects, created] } : team,
      ),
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

  async updateProjectGroups(teamId, projectId, boundGroupIds) {
    await services.core.team.updateProjectGroups(teamId, projectId, boundGroupIds);
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              projects: team.projects.map((p) =>
                p.id === projectId ? { ...p, boundGroupIds: [...boundGroupIds] } : p,
              ),
            }
          : team,
      ),
    }));
    refreshSpaceIfActive(teamId);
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
