import type { ICoreServices } from '@/services/contracts/core';
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUserId,
  setStoredAuth,
} from '@/services/api/httpClient';
import {
  SEED_AI_SESSIONS,
  SEED_DECISIONS,
  SEED_DOCUMENTS,
  SEED_FOLDERS,
  SEED_GROUPS,
  SEED_MEETINGS,
  SEED_ONBOARDING_PROMPTS,
  SEED_PROJECTS,
  SEED_SPACE_ITEMS,
  SEED_TEAMS,
  SEED_USERS,
} from '@/services/mock/seed';
import { DEMO_REPLAYS } from '@/services/mock/seed/demoReplays';
import { DEMO_CALENDAR_MEETINGS } from '@/services/mock/seed/sourceOptions';
import type { ChatStreamUpdate } from '@/types/domain';
import type {
  AiMessage,
  AiSession,
  AuthSession,
  SpaceItem,
  SpaceTagScope,
  TeamProject,
  TeamWorkspace,
  UserProfile,
} from '@/types/domain';

let mockTeams: TeamWorkspace[] = SEED_TEAMS.map(cloneTeam);
let mockSpaceItems: SpaceItem[] = SEED_SPACE_ITEMS.map((item) => ({
  ...item,
  tags: [...item.tags],
  personalTags: [...item.personalTags],
}));
/** 仅存放用户在侧边栏主动新建的空个人标签 */
let userCreatedPersonalTags: string[] = [];

function cloneTeam(team: TeamWorkspace): TeamWorkspace {
  return {
    ...team,
    members: team.members.map((m) => ({ ...m })),
    projects: team.projects.map((p) => ({
      ...p,
      boundGroupIds: [...p.boundGroupIds],
      dataSources: (p.dataSources ?? []).map((ds) => ({ ...ds })),
    })),
    externalGroups: team.externalGroups.map((g) => ({
      ...g,
      memberUserIds: [...g.memberUserIds],
    })),
  };
}

function getUserVisibleProjectNames(team: TeamWorkspace, userId: string): string[] {
  const dedicatedGroupIds = new Set(
    team.externalGroups
      .filter((g) => !g.isMultiProject && g.memberUserIds.includes(userId))
      .map((g) => g.id),
  );
  return team.projects
    .filter((proj) => proj.boundGroupIds.some((gid) => dedicatedGroupIds.has(gid)))
    .map((proj) => proj.name);
}

function visibleSpaceItems(teamId: string, projects: Set<string>) {
  return mockSpaceItems.filter((item) =>
    item.teamId === teamId && (item.tags.length === 0 || item.tags.includes('通用') ||
      item.tags.some((project) => projects.has(project))),
  );
}

function visibleDemoSessions(userId: string, teamId = SEED_TEAMS[0].id): AiSession[] {
  const demoTeam = mockTeams.find((team) => team.id === SEED_TEAMS[0].id);
  if (!demoTeam || teamId !== demoTeam.id || !demoTeam.members.some((member) => member.userId === userId)) {
    return [];
  }
  const projects = new Set(getUserVisibleProjectNames(demoTeam, userId));
  const visible = new Set(visibleSpaceItems(teamId, projects).map((item) => item.id));
  return SEED_AI_SESSIONS.filter((session) => session.messages.every((message) =>
    message.citations?.every((citation) => visible.has(citation.targetId)) ?? true,
  ));
}

function normalizeDemoQuestion(content: string) {
  return content.normalize('NFKC').toLowerCase().replace(/[\s，,。？?！!]+/g, '');
}

function getRecordedDemoAnswer(content: string, sessions: AiSession[]): AiMessage | null {
  const question = normalizeDemoQuestion(content);
  for (const { messages } of sessions) {
    // For repeated questions in a recorded session, replay its latest saved answer.
    for (let index = messages.length - 2; index >= 0; index -= 1) {
      const prompt = messages[index];
      const answer = messages[index + 1];
      if (prompt.role === 'user' && answer.role === 'assistant' &&
          normalizeDemoQuestion(prompt.content) === question) {
        return answer;
      }
    }
  }
  return null;
}

async function replayDemoAnswer(message: AiMessage, onUpdate?: (update: ChatStreamUpdate) => void) {
  if (!onUpdate) return;
  const recording = DEMO_REPLAYS[message.id];
  if (recording) {
    let previous = 0;
    for (const frame of recording.frames) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, Math.max(0, frame.ms - previous) / 4));
      onUpdate(structuredClone(frame.update));
      previous = frame.ms;
    }
    return;
  }
  for (const step of message.progress ?? []) onUpdate({ type: 'progress', ...step });
  if (message.summary) onUpdate({ type: 'summary', text: message.summary });
  if (message.answerParts?.length) {
    for (const part of message.answerParts) {
      onUpdate({
        type: 'part', ...part,
        citations: (message.citations ?? []).filter((citation) => part.citationIds.includes(citation.id)),
      });
    }
  } else onUpdate({ type: 'delta', text: message.content });
}

function todayDateLabel(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatSizeLabel(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function nowLabel(): string {
  const time = new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `今天 ${time}`;
}

function userAvatarColor(user: UserProfile): SpaceItem['authorAvatarColor'] {
  if (user.avatarTone === 'terracotta') return 'danger';
  if (user.avatarTone === 'slate') return 'secondary';
  return 'primary';
}

function userContactInfo(userId: string) {
  for (const team of SEED_TEAMS) {
    const matched = team.members.find((m) => m.userId === userId);
    if (matched) {
      return {
        gender: matched.gender,
        phone: matched.phone,
        email: matched.email,
        feishuId: matched.feishuId,
        wechatId: matched.wechatId,
      };
    }
  }
  return {
    gender: 'male' as const,
    phone: '138-0000-0000',
    email: `${userId}@superemployee.cn`,
    feishuId: `ou_${userId.slice(-8)}`,
    wechatId: `wxid_${userId.slice(-6)}`,
  };
}

function findUserOrFallback(userId?: string | null): UserProfile {
  if (userId) {
    const matched = SEED_USERS.find((u) => u.id === userId || u.roleType === userId);
    if (matched) return matched;
  }
  return SEED_USERS[0];
}

function issueMockSession(user: UserProfile): AuthSession {
  const token = `tp_mock_${user.id}_${Date.now().toString(36)}`;
  setStoredAuth(token, user.id);
  return { token, user };
}

export const coreMockService: ICoreServices = {
  auth: {
    async listDemoUsers() {
      return SEED_USERS;
    },
    async bootstrapSession(preferredRoleId?: string) {
      if (preferredRoleId) {
        return issueMockSession(findUserOrFallback(preferredRoleId));
      }
      const existingToken = getStoredToken();
      const existingUserId = getStoredUserId();
      if (existingToken && existingUserId) {
        return {
          token: existingToken,
          user: findUserOrFallback(existingUserId),
        };
      }
      return issueMockSession(SEED_USERS[0]);
    },
    async switchDemoUser(userId: string) {
      return issueMockSession(findUserOrFallback(userId));
    },
    async loginWithCredentials(username: string, _password: string) {
      const normalized = username.trim().toLowerCase();
      const matched =
        SEED_USERS.find(
          (u) =>
            u.name.toLowerCase() === normalized ||
            u.id.toLowerCase() === normalized ||
            u.roleType.toLowerCase() === normalized,
        ) ?? SEED_USERS[0];
      return issueMockSession(matched);
    },
    async logout() {
      clearStoredAuth();
    },
  },
  workspace: {
    async listProjects(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_PROJECTS.filter((p) => user.accessibleProjectIds.includes(p.id));
    },
  },
  team: {
    async listTeams(userId: string) {
      const user = findUserOrFallback(userId);
      return mockTeams
        .filter((team) => team.members.some((m) => m.userId === user.id))
        .map(cloneTeam);
    },
    async listFeishuGroups(teamId) {
      const user = findUserOrFallback(getStoredUserId());
      const team = mockTeams.find((entry) => entry.id === teamId);
      const groups = team?.externalGroups
        .filter((group) => group.platform === 'feishu' && group.memberUserIds.includes(user.id))
        .map(({ id, groupName, memberCount, isMultiProject }) => ({ id, groupName, memberCount, isMultiProject })) ?? [];
      return { appId: 'demo-superemployee', ready: true, groups };
    },
    async listFeishuCalendarMeetings(teamId) {
      const user = findUserOrFallback(getStoredUserId());
      const team = mockTeams.find((entry) => entry.id === teamId);
      const names = new Set(team ? getUserVisibleProjectNames(team, user.id) : []);
      const projects = new Set(team?.projects.filter((project) => names.has(project.name)).map((project) => project.id));
      return {
        status: 'ready',
        meetings: DEMO_CALENDAR_MEETINGS.filter((meeting) => projects.has(meeting.projectId))
          .map(({ meetingNumber, name, startsAt }) => ({ meetingNumber, name, startsAt })),
      };
    },
    async queueProjectSources(teamId, projectId, sources, newExternalGroups) {
      const project = mockTeams.find((team) => team.id === teamId)?.projects.find((entry) => entry.id === projectId);
      if (!project) throw new Error('未找到对应项目');
      const combined = new Map((project.dataSources ?? []).map((source) => [source.externalRefId ?? source.id, source]));
      for (const source of sources) combined.set(source.externalRefId ?? source.id, source);
      await coreMockService.team.updateProjectDataSources(teamId, projectId, [...combined.values()], newExternalGroups);
      return { id: `mock-source-${Date.now()}`, status: 'ready', project_id: projectId, error: null };
    },
    async createTeam({ userId, name, description }) {
      const user = findUserOrFallback(userId);
      const trimmed = name.trim();
      if (!trimmed) {
        throw new Error('请输入团队名称');
      }
      const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
      const teamId = `team_${Date.now().toString(36)}_${suffix.toLowerCase()}`;
      const created: TeamWorkspace = {
        id: teamId,
        name: trimmed,
        inviteCode: `SE-${suffix}-2026`,
        description: description?.trim() || '多项目并行协作团队',
        createdAt: todayDateLabel(),
        members: [
          {
            userId: user.id,
            name: user.name,
            title: user.title,
            avatarText: user.avatarText,
            avatarColor: userAvatarColor(user),
            role: 'owner',
            joinedAt: todayDateLabel(),
            ...userContactInfo(user.id),
          },
        ],
        projects: [],
        externalGroups: [
          {
            id: `ext_grp_ded_${suffix.toLowerCase()}`,
            platform: 'feishu',
            platformLabel: '飞书',
            groupName: `${trimmed} · 专项权限群`,
            memberCount: 1,
            memberUserIds: [user.id],
            isMultiProject: false,
          },
          {
            id: `ext_grp_multi_${suffix.toLowerCase()}`,
            platform: 'feishu',
            platformLabel: '飞书',
            groupName: `${trimmed} · 跨项目沟通群`,
            memberCount: 1,
            memberUserIds: [user.id],
            isMultiProject: true,
          },
        ],
      };
      mockTeams = [...mockTeams, created];
      return cloneTeam(created);
    },
    async joinTeam({ userId, inviteCode }) {
      const user = findUserOrFallback(userId);
      const code = inviteCode.trim().toUpperCase();
      if (!code) {
        throw new Error('请输入团队邀请码');
      }
      const target = mockTeams.find((t) => t.inviteCode.toUpperCase() === code);
      if (!target) {
        throw new Error('未找到对应邀请码的团队，请核对后重试');
      }
      if (target.members.some((m) => m.userId === user.id)) {
        throw new Error('你已加入该团队');
      }
      const nextMember = {
        userId: user.id,
        name: user.name,
        title: user.title,
        avatarText: user.avatarText,
        avatarColor: userAvatarColor(user),
        role: 'member' as const,
        joinedAt: todayDateLabel(),
        ...userContactInfo(user.id),
      };
      mockTeams = mockTeams.map((t) =>
        t.id === target.id ? { ...t, members: [...t.members, nextMember] } : t,
      );
      const updated = mockTeams.find((t) => t.id === target.id)!;
      return cloneTeam(updated);
    },
    async renameTeam(teamId: string, name: string) {
      const trimmed = name.trim();
      if (!trimmed) return;
      mockTeams = mockTeams.map((t) => (t.id === teamId ? { ...t, name: trimmed } : t));
    },
    async updateMemberRole(teamId, targetUserId, role) {
      mockTeams = mockTeams.map((team) => {
        if (team.id !== teamId) return team;
        return {
          ...team,
          members: team.members.map((m) =>
            m.userId === targetUserId && m.role !== 'owner' ? { ...m, role } : m,
          ),
        };
      });
    },
    async removeMember(teamId, targetUserId) {
      mockTeams = mockTeams.map((team) => {
        if (team.id !== teamId) return team;
        return {
          ...team,
          members: team.members.filter((m) => !(m.userId === targetUserId && m.role !== 'owner')),
          externalGroups: team.externalGroups.map((g) => ({
            ...g,
            memberUserIds: g.memberUserIds.filter((uid) => uid !== targetUserId),
          })),
        };
      });
    },
    async createProject(
      teamId,
      { name, description, boundGroupIds, dataSources = [], newExternalGroups = [] },
    ) {
      const trimmed = name.trim();
      if (!trimmed) {
        throw new Error('请输入项目名称');
      }
      const team = mockTeams.find((t) => t.id === teamId);
      if (!team) {
        throw new Error('团队不存在');
      }
      if (team.projects.some((p) => p.name === trimmed)) {
        throw new Error('团队内已存在同名项目');
      }

      const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
      const addedGroups = newExternalGroups
        .filter((g) => !existingGroupIds.has(g.id))
        .map((g) => ({
          ...g,
          memberCount: team.members.length,
          memberUserIds: team.members.map((m) => m.userId),
        }));
      const allGroups = [...team.externalGroups, ...addedGroups];

      const allowedPrimaryIds = new Set(
        allGroups.filter((g) => !g.isMultiProject).map((g) => g.id),
      );
      const validPrimaryIds = Array.from(
        new Set(boundGroupIds.filter((gid) => allowedPrimaryIds.has(gid))),
      ).slice(0, 1);
      if (validPrimaryIds.length === 0) {
        throw new Error('请关联一个 1 对 1 的项目主群聊');
      }

      const validDataSources = dataSources
        .filter((ds) => !(ds.kind === 'group_chat' && ds.externalRefId && validPrimaryIds.includes(ds.externalRefId)))
        .map((ds) => ({ ...ds }));

      const created: TeamProject = {
        id: `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        teamId,
        name: trimmed,
        description: description?.trim() || undefined,
        boundGroupIds: validPrimaryIds,
        dataSources: validDataSources,
        createdAt: todayDateLabel(),
      };
      mockTeams = mockTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              externalGroups: allGroups,
              projects: [...t.projects, created],
            }
          : t,
      );
      return {
        ...created,
        boundGroupIds: [...created.boundGroupIds],
        dataSources: (created.dataSources ?? []).map((ds) => ({ ...ds })),
      };
    },
    async renameProject(teamId, projectId, name) {
      const trimmed = name.trim();
      if (!trimmed) return;
      const team = mockTeams.find((t) => t.id === teamId);
      const target = team?.projects.find((p) => p.id === projectId);
      if (!team || !target || target.name === trimmed) return;
      const oldName = target.name;
      mockTeams = mockTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              projects: t.projects.map((p) =>
                p.id === projectId ? { ...p, name: trimmed } : p,
              ),
            }
          : t,
      );
      mockSpaceItems = mockSpaceItems.map((item) =>
        item.teamId === teamId && item.tags.includes(oldName)
          ? {
              ...item,
              tags: Array.from(new Set(item.tags.map((tag) => (tag === oldName ? trimmed : tag)))),
            }
          : item,
      );
    },
    async updateProject(teamId, projectId, { name, description }) {
      const trimmed = name.trim();
      if (!trimmed) {
        throw new Error('请输入项目名称');
      }
      const team = mockTeams.find((t) => t.id === teamId);
      const target = team?.projects.find((p) => p.id === projectId);
      if (!team || !target) {
        throw new Error('项目不存在');
      }
      if (team.projects.some((p) => p.id !== projectId && p.name === trimmed)) {
        throw new Error('团队内已存在同名项目');
      }
      const oldName = target.name;
      const nextDesc = description?.trim() || undefined;
      mockTeams = mockTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              projects: t.projects.map((p) =>
                p.id === projectId ? { ...p, name: trimmed, description: nextDesc } : p,
              ),
            }
          : t,
      );
      if (oldName !== trimmed) {
        mockSpaceItems = mockSpaceItems.map((item) =>
          item.teamId === teamId && item.tags.includes(oldName)
            ? {
                ...item,
                tags: Array.from(
                  new Set(item.tags.map((tag) => (tag === oldName ? trimmed : tag))),
                ),
              }
            : item,
        );
      }
    },
    async updateProjectGroups(teamId, projectId, boundGroupIds, newExternalGroups = []) {
      const team = mockTeams.find((t) => t.id === teamId);
      if (!team) return;
      const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
      const addedGroups = newExternalGroups
        .filter((g) => !existingGroupIds.has(g.id))
        .map((g) => ({
          ...g,
          memberCount: team.members.length,
          memberUserIds: team.members.map((m) => m.userId),
        }));
      const allGroups = [...team.externalGroups, ...addedGroups];
      const allowedGroupIds = new Set(
        allGroups.filter((g) => !g.isMultiProject).map((g) => g.id),
      );
      const validBoundIds = Array.from(
        new Set(boundGroupIds.filter((gid) => allowedGroupIds.has(gid))),
      ).slice(0, 1);
      if (validBoundIds.length === 0) return;

      mockTeams = mockTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              externalGroups: allGroups,
              projects: t.projects.map((p) =>
                p.id === projectId
                  ? {
                      ...p,
                      boundGroupIds: validBoundIds,
                      dataSources: (p.dataSources ?? []).filter(
                        (ds) =>
                          !(
                            ds.kind === 'group_chat' &&
                            ds.externalRefId &&
                            validBoundIds.includes(ds.externalRefId)
                          ),
                      ),
                    }
                  : p,
              ),
            }
          : t,
      );
    },
    async updateProjectDataSources(teamId, projectId, dataSources, newExternalGroups = []) {
      const team = mockTeams.find((t) => t.id === teamId);
      const project = team?.projects.find((p) => p.id === projectId);
      if (!team || !project) return;
      const existingGroupIds = new Set(team.externalGroups.map((g) => g.id));
      const addedGroups = newExternalGroups
        .filter((g) => !existingGroupIds.has(g.id))
        .map((g) => ({
          ...g,
          memberCount: team.members.length,
          memberUserIds: team.members.map((m) => m.userId),
        }));
      const allGroups = [...team.externalGroups, ...addedGroups];
      const primarySet = new Set(project.boundGroupIds);
      const validSources = dataSources
        .filter(
          (ds) => !(ds.kind === 'group_chat' && ds.externalRefId && primarySet.has(ds.externalRefId)),
        )
        .map((ds) => ({ ...ds }));

      mockTeams = mockTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              externalGroups: allGroups,
              projects: t.projects.map((p) =>
                p.id === projectId ? { ...p, dataSources: validSources } : p,
              ),
            }
          : t,
      );
    },
    async deleteProject(teamId, projectId) {
      const team = mockTeams.find((t) => t.id === teamId);
      const target = team?.projects.find((p) => p.id === projectId);
      if (!team || !target) return;
      const removedName = target.name;
      mockTeams = mockTeams.map((t) =>
        t.id === teamId ? { ...t, projects: t.projects.filter((p) => p.id !== projectId) } : t,
      );
      mockSpaceItems = mockSpaceItems.map((item) =>
        item.teamId === teamId && item.tags.includes(removedName)
          ? { ...item, tags: item.tags.filter((tag) => tag !== removedName) }
          : item,
      );
    },
  },
  chat: {
    async listSessions(userId: string, teamId?: string) {
      return structuredClone(visibleDemoSessions(userId, teamId));
    },
    async listOnboardingPrompts(userId) {
      const visible = new Set(visibleDemoSessions(userId).map((session) => session.id));
      return SEED_ONBOARDING_PROMPTS.filter((prompt) => visible.has(prompt.id));
    },
    async askQuestion({ userId, teamId, sessionId, content, onUpdate }) {
      const sessions = visibleDemoSessions(userId, teamId);
      const selected = sessions.find((session) => session.id === sessionId);
      const preferred = selected ? [selected, ...sessions.filter((session) => session !== selected)] : [...sessions].reverse();
      const sample = getRecordedDemoAnswer(content, preferred);
      const createdAt = new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const id = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      if (sample) {
        await replayDemoAnswer(sample, onUpdate);
        return { ...structuredClone(sample), id, createdAt };
      }
      return {
        id,
        role: 'assistant',
        content: '当前是离线演示，尚未收录这个问题的回答。可以试试 Chat 历史里的示例问题。',
        createdAt,
        answerStatus: 'insufficient_evidence',
      };
    },
    async renameSession() {
      // 原型状态已由 Zustand Store 实时更新
    },
    async deleteSession() {
      // 原型状态已由 Zustand Store 实时更新
    },
  },
  messages: {
    async listGroups(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_GROUPS.filter((g) => g.memberIds.includes(user.id));
    },
  },
  decisions: {
    async listDecisions(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_DECISIONS.filter((d) => d.targetUserIds.includes(user.id));
    },
  },
  documents: {
    async listFolders(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_FOLDERS.filter((f) => user.accessibleProjectIds.includes(f.projectId));
    },
    async listDocuments(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_DOCUMENTS.filter((d) => user.accessibleProjectIds.includes(d.projectId));
    },
  },
  meetings: {
    async listMeetings(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_MEETINGS.filter((m) => user.accessibleProjectIds.includes(m.projectId));
    },
  },
  space: {
    async listItems(userId: string, teamId: string) {
      const user = findUserOrFallback(userId);
      const team = mockTeams.find((t) => t.id === teamId);
      if (!team || !team.members.some((m) => m.userId === user.id)) {
        return [];
      }
      const visibleProjects = new Set(getUserVisibleProjectNames(team, user.id));
      return visibleSpaceItems(teamId, visibleProjects)
        .sort((a, b) => b.updatedOrder - a.updatedOrder)
        .map((item) => ({
          ...item,
          tags: [...item.tags],
          personalTags: [...item.personalTags],
        }));
    },
    async listTags(userId: string, teamId: string) {
      const user = findUserOrFallback(userId);
      const team = mockTeams.find((t) => t.id === teamId);
      if (!team || !team.members.some((m) => m.userId === user.id)) {
        return { team: [], personal: [] };
      }
      const visibleProjectNames = getUserVisibleProjectNames(team, user.id);
      const visibleItems = visibleSpaceItems(teamId, new Set(visibleProjectNames));
      const personalSet = new Set<string>();
      for (const item of visibleItems) {
        for (const tag of item.personalTags) personalSet.add(tag);
      }
      for (const tag of userCreatedPersonalTags) personalSet.add(tag);
      return {
        team: visibleProjectNames,
        personal: Array.from(personalSet),
      };
    },
    async findItemTeamId(itemId: string) {
      const matched = mockSpaceItems.find((item) => item.id === itemId);
      return matched ? matched.teamId : null;
    },
    async createTag(tag: string, scope: SpaceTagScope) {
      const normalized = tag.trim().replace(/^#/, '');
      if (!normalized) return '';
      if (scope === 'personal') {
        if (!userCreatedPersonalTags.includes(normalized)) {
          userCreatedPersonalTags = [...userCreatedPersonalTags, normalized];
        }
      }
      return normalized;
    },
    async renameTag(oldTag: string, newTag: string, scope: SpaceTagScope) {
      const next = newTag.trim().replace(/^#/, '');
      if (!next || next === oldTag) return;
      if (scope === 'personal') {
        userCreatedPersonalTags = Array.from(
          new Set(userCreatedPersonalTags.map((t) => (t === oldTag ? next : t))),
        );
        mockSpaceItems = mockSpaceItems.map((item) =>
          item.personalTags.includes(oldTag)
            ? {
                ...item,
                personalTags: Array.from(
                  new Set(item.personalTags.map((t) => (t === oldTag ? next : t))),
                ),
              }
            : item,
        );
      }
    },
    async deleteTag(tag: string, scope: SpaceTagScope) {
      if (scope === 'personal') {
        userCreatedPersonalTags = userCreatedPersonalTags.filter((t) => t !== tag);
        mockSpaceItems = mockSpaceItems.map((item) =>
          item.personalTags.includes(tag)
            ? { ...item, personalTags: item.personalTags.filter((t) => t !== tag) }
            : item,
        );
      }
    },
    async createDocument({ userId, teamId, title, content, tags = [], personalTags = [] }) {
      const user = findUserOrFallback(userId);
      const team = mockTeams.find((t) => t.id === teamId);
      const validScopes = new Set(['通用', ...(team?.projects.map((p) => p.name) ?? [])]);
      const cleanTags = tags
        .map((t) => t.trim().replace(/^#/, ''))
        .filter((t) => Boolean(t) && validScopes.has(t));
      const cleanPersonal = personalTags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean);
      const nextOrder =
        mockSpaceItems.reduce((max, item) => Math.max(max, item.updatedOrder), 100) + 1;
      const bytes = new TextEncoder().encode(content).length;
      const created: SpaceItem = {
        id: `doc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        teamId,
        type: 'document',
        title: title.trim() || '未命名文档.md',
        content,
        projectId: 'general',
        tags: cleanTags,
        personalTags: cleanPersonal,
        sourceKind: 'manual',
        authorName: user.name,
        authorAvatarText: user.avatarText,
        authorAvatarColor: userAvatarColor(user),
        sourceDetail: '团队文档 · 手动创建',
        sizeLabel: formatSizeLabel(bytes),
        updatedAt: nowLabel(),
        updatedOrder: nextOrder,
        ingestState: 'ready',
      };
      mockSpaceItems = [created, ...mockSpaceItems];
      return { ...created, tags: [...created.tags], personalTags: [...created.personalTags] };
    },
    async uploadFile({
      userId,
      teamId,
      fileName,
      content,
      sizeBytes,
      tags = [],
      personalTags = [],
    }) {
      const user = findUserOrFallback(userId);
      const team = mockTeams.find((t) => t.id === teamId);
      const validScopes = new Set(['通用', ...(team?.projects.map((p) => p.name) ?? [])]);
      const cleanTags = tags
        .map((t) => t.trim().replace(/^#/, ''))
        .filter((t) => Boolean(t) && validScopes.has(t));
      const cleanPersonal = personalTags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean);
      const nextOrder =
        mockSpaceItems.reduce((max, item) => Math.max(max, item.updatedOrder), 100) + 1;
      const item: SpaceItem = {
        id: `doc_up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        teamId,
        type: 'document',
        title: fileName.trim() || '上传文档.md',
        content,
        projectId: 'general',
        tags: cleanTags,
        personalTags: cleanPersonal,
        sourceKind: 'upload',
        authorName: user.name,
        authorAvatarText: user.avatarText,
        authorAvatarColor: userAvatarColor(user),
        sourceDetail: '本地上传 · 文件收录',
        sizeLabel: formatSizeLabel(sizeBytes || new TextEncoder().encode(content).length),
        updatedAt: nowLabel(),
        updatedOrder: nextOrder,
        ingestState: 'processing',
      };
      mockSpaceItems = [item, ...mockSpaceItems];

      const readyPromise = new Promise<SpaceItem>((resolve) => {
        window.setTimeout(() => {
          const completed: SpaceItem = { ...item, ingestState: 'ready' };
          mockSpaceItems = mockSpaceItems.map((it) => (it.id === item.id ? completed : it));
          resolve({
            ...completed,
            tags: [...completed.tags],
            personalTags: [...completed.personalTags],
          });
        }, 1100);
      });

      return {
        item: { ...item, tags: [...item.tags], personalTags: [...item.personalTags] },
        readyPromise,
      };
    },
    async updateDocument({ itemId, userId, title, content }) {
      const user = findUserOrFallback(userId);
      const bytes = new TextEncoder().encode(content).length;
      const nextOrder =
        mockSpaceItems.reduce((max, item) => Math.max(max, item.updatedOrder), 100) + 1;
      let updatedItem: SpaceItem | null = null;
      mockSpaceItems = mockSpaceItems.map((item) => {
        if (item.id !== itemId) return item;
        updatedItem = {
          ...item,
          title: title.trim() || item.title,
          content,
          authorName: user.name,
          authorAvatarText: user.avatarText,
          authorAvatarColor: userAvatarColor(user),
          sizeLabel: formatSizeLabel(bytes),
          updatedAt: nowLabel(),
          updatedOrder: nextOrder,
        };
        return updatedItem;
      });
      if (!updatedItem) {
        throw new Error('文档不存在');
      }
      const result: SpaceItem = updatedItem;
      return { ...result, tags: [...result.tags], personalTags: [...result.personalTags] };
    },
    async renameItem(itemId: string, title: string) {
      const trimmed = title.trim();
      if (!trimmed) return;
      mockSpaceItems = mockSpaceItems.map((item) =>
        item.id === itemId ? { ...item, title: trimmed } : item,
      );
    },
    async updateItemTags(itemId: string, { tags, personalTags }) {
      const existing = mockSpaceItems.find((it) => it.id === itemId);
      if (!existing) return;
      const team = mockTeams.find((t) => t.id === existing.teamId);
      const validScopes = new Set(['通用', ...(team?.projects.map((p) => p.name) ?? [])]);
      const cleanTags =
        tags !== undefined
          ? Array.from(
              new Set(
                tags
                  .map((t) => t.trim().replace(/^#/, ''))
                  .filter((t) => Boolean(t) && validScopes.has(t)),
              ),
            )
          : undefined;
      const cleanPersonal =
        personalTags !== undefined
          ? Array.from(
              new Set(personalTags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)),
            )
          : undefined;
      mockSpaceItems = mockSpaceItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              tags: cleanTags ?? item.tags,
              personalTags: cleanPersonal ?? item.personalTags,
            }
          : item,
      );
    },
    async deleteItem(itemId: string) {
      mockSpaceItems = mockSpaceItems.filter((item) => item.id !== itemId);
    },
  },
};
