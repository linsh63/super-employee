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
import type {
  AiMessage,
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
    async listSessions(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_AI_SESSIONS.filter(
        (s) => s.category !== 'private_delivery' || s.ownerUserId === user.id,
      );
    },
    async listOnboardingPrompts() {
      return SEED_ONBOARDING_PROMPTS;
    },
    async askQuestion({ userId, content }) {
      const user = findUserOrFallback(userId);
      const delayMs = 1600 + Math.round(Math.random() * 900);
      const seconds = Math.max(2, Math.round(delayMs / 1000));

      return new Promise<AiMessage>((resolve) => {
        window.setTimeout(() => {
          const text = content.trim();
          const nowTime = new Date().toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

          let answerStatus: AiMessage['answerStatus'] = 'answered';
          let thoughtSummary = `已回答 · 已按「${user.name}」的可见范围完成事实检索`;
          let timeline: AiMessage['timeline'];
          let replyContent = `已根据你当前有权限访问的项目资料核对完「${text}」：\n\n目前该事项以现行生效规范为准。如需我继续细查某个具体项目（如 \`星河会员体系\` 或 \`极光增长活动\`），直接告诉我项目名称即可。`;
          let citations: AiMessage['citations'] = [
            {
              id: `cit_${Date.now().toString(36)}`,
              targetType: 'document',
              targetId: 'doc-gen-onboarding',
              sourceTitle: '新员工协作与提单手册 (v3)',
              snippet: '不确定规则归属哪个项目时，可直接在 SuperE 核对现行生效口径。',
              projectName: '通用知识',
              docVersion: 'v3',
            },
          ];

          if (
            text.includes('时间线') ||
            text.includes('演进') ||
            text.includes('历史') ||
            text.includes('不区分颜色')
          ) {
            const monochrome = text.includes('不区分颜色') || text.includes('单色');
            answerStatus = 'answered';
            thoughtSummary = monochrome
              ? '已按时间顺序汇总关键事实（单色模式）'
              : '已按时间顺序汇总关键事实（按信息来源类型着色）';
            timeline = {
              title: '星河会员规则演进 · 2026.11—12',
              legend: monochrome
                ? undefined
                : [
                    { key: 'document', label: '文档', tone: 'blue' },
                    { key: 'meeting', label: '会议纪要', tone: 'green' },
                    { key: 'group_chat', label: '群聊记录', tone: 'coral' },
                  ],
              events: [
                {
                  id: 'dyn-ev-1',
                  date: '2026.11.10',
                  title: '黑卡权益手册发布',
                  subtitle: '生日券支持叠加满减',
                  categoryKey: monochrome ? undefined : 'document',
                  citationId: 'cit-dyn-vip',
                },
                {
                  id: 'dyn-ev-2',
                  date: '2026.11.18',
                  title: '补贴审批规范入库',
                  subtitle: '单笔超 ¥1,000 总监审批',
                  categoryKey: monochrome ? undefined : 'document',
                  citationId: 'cit-dyn-sub',
                },
                {
                  id: 'dyn-ev-3',
                  date: '2026.11.24',
                  title: '策略双周会复盘',
                  subtitle: '维持 ¥1,000 审批线至月末',
                  categoryKey: monochrome ? undefined : 'meeting',
                  citationId: 'cit-dyn-q4',
                },
                {
                  id: 'dyn-ev-4',
                  date: '2026.12.02 10:30',
                  title: '12月风控对齐会',
                  subtitle: '黑卡拟改发 ¥200 无门槛券',
                  categoryKey: monochrome ? undefined : 'meeting',
                  citationId: 'cit-dyn-mtg12',
                },
                {
                  id: 'dyn-ev-5',
                  date: '2026.12.02 14:10',
                  title: '策略群提出收紧门槛',
                  subtitle: '单笔超 ¥500 拟走总监审批',
                  categoryKey: monochrome ? undefined : 'group_chat',
                  citationId: 'cit-dyn-grp',
                },
              ],
            };
            replyContent = monochrome
              ? '已切换为**无颜色区分的单色横向时间轴**，按时间顺序展示 5 条关键事实。节点等距分布，点击卡片可在右侧查看原文出处。'
              : '已整理为横向时间轴（按**文档 / 会议纪要 / 群聊记录**分色），节点等距分布，点击任意卡片可直接在右侧 Sources 核对原文。';
            citations = [
              {
                id: 'cit-dyn-vip',
                targetType: 'document',
                targetId: 'doc-xh-vip',
                sourceTitle: '星河黑卡权益手册.md',
                snippet: '黑卡会员生日当月可享 1 张专属礼遇券，支持与平台常规满减活动叠加使用。',
              },
              {
                id: 'cit-dyn-sub',
                targetType: 'document',
                targetId: 'doc-xh-subsidy',
                sourceTitle: '星河会员补贴与审批规范.md',
                snippet: '第三条：单笔用户补贴金额超过 ¥1,000（不含）时，须经业务总监线上审批后方可发放。',
              },
              {
                id: 'cit-dyn-q4',
                targetType: 'meeting',
                targetId: 'mtg-xh-q4',
                sourceTitle: '11月星河会员策略双周会纪要',
                snippet: '单笔补贴 ¥1,000 总监审批门槛继续沿用至本月末。',
              },
              {
                id: 'cit-dyn-mtg12',
                targetType: 'meeting',
                targetId: 'mtg-xh-pending',
                sourceTitle: '星河 12 月会员权益与风控对齐会',
                snippet: '下周一起倾向改为发一张 200 元无门槛专属券，不再叠加满减。',
              },
              {
                id: 'cit-dyn-grp',
                targetType: 'group_message',
                targetId: 'grp-xinghe',
                sourceTitle: '星河会员策略群 · 12月2日讨论归档',
                snippet: '下周起星河单笔补贴超过 ¥500 就需要总监审批，原来 ¥1,000 的老标准准备调整。',
              },
            ];
          } else if (text.includes('几天') || text.includes('提前')) {
            answerStatus = 'needs_clarification';
            thoughtSummary = '需要澄清 · 命中多个并行项目的差异口径';
            replyContent =
              '不同项目的审批提前量口径不同，请确认你需要查询的项目范围：\n\n- `星河会员体系`（常规补贴审批）\n- `极光增长活动`（大促加急预算审批）\n\n确认后我直接返回对应的最新生效 SLA。';
            citations = undefined;
          } else if (text.includes('黑卡') || text.includes('叠加') || text.includes('冲突')) {
            answerStatus = 'pending_confirmation';
            thoughtSummary = '待确认（存在冲突） · 现行文档与最新群聊讨论存在差异';
            replyContent =
              '检测到新旧规则口径冲突，当前尚未完成 Owner 确认：\n\n- 现行生效文档（`v1`）：允许叠加满减券\n- 近期群聊提议：取消叠加，改为 `¥200` 无门槛券\n\n在正式确认前请暂按 `v1` 口径执行。';
            citations = [
              {
                id: `cit_vip_${Date.now().toString(36)}`,
                targetType: 'document',
                targetId: 'doc-xh-vip',
                sourceTitle: '星河黑卡权益手册 (v1)',
                snippet: '黑卡会员生日当月可享 1 张专属礼遇券，当前版本支持与常规满减活动叠加使用。',
                projectName: '星河会员体系',
                docVersion: 'v1',
              },
              {
                id: `cit_grp_${Date.now().toString(36)}`,
                targetType: 'group_message',
                targetId: 'grp-xinghe',
                sourceTitle: '星河会员策略群 · 昨日讨论',
                snippet: '下周起建议取消黑卡生日券叠加满减，统一换成 200 元无门槛券，等明远拍板。',
                projectName: '星河会员体系',
              },
            ];
          } else if (text.includes('海外') || text.includes('返利')) {
            answerStatus = 'insufficient_evidence';
            thoughtSummary = '证据不足 · 当前可见知识库无确切结论';
            replyContent =
              '当前知识库与你可访问的项目记录中未检索到该问题的明确结论。为防止编造，暂不提供推测数据。';
            citations = undefined;
          } else if (text.includes('补贴') || text.includes('门槛')) {
            answerStatus = 'answered';
            thoughtSummary = '已回答 · 命中星河会员补贴与审批规范 v1';
            replyContent =
              '当前星河会员体系单笔补贴超过 **`¥1,000`** 需提交总监审批，`¥1,000` 及以下由项目组长直接审批通过。';
            citations = [
              {
                id: `cit_sub_${Date.now().toString(36)}`,
                targetType: 'document',
                targetId: 'doc-xh-subsidy',
                sourceTitle: '星河会员补贴与审批规范 (v1)',
                snippet: '第三条：单笔用户补贴金额超过 ¥1,000（不含）时，须经业务总监线上审批后方可发放。',
                projectName: '星河会员体系',
                docVersion: 'v1',
              },
            ];
          }

          resolve({
            id: `msg_${Date.now().toString(36)}`,
            role: 'assistant',
            content: replyContent,
            createdAt: nowTime,
            workedDuration: `Worked for ${seconds}s`,
            thoughtSummary,
            answerStatus,
            citations,
            timeline,
          });
        }, delayMs);
      });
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
      return mockSpaceItems
        .filter((item) => {
          if (item.teamId !== team.id) return false;
          // 空数组表示未设置范围（原型保留可见便于继续分配）；「通用」全员可见；指定项目时参与任一项目可见
          if (item.tags.length === 0 || item.tags.includes('通用')) return true;
          return item.tags.some((projName) => visibleProjects.has(projName));
        })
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
      const visibleProjectSet = new Set(visibleProjectNames);
      const visibleItems = mockSpaceItems.filter(
        (item) =>
          item.teamId === team.id &&
          (item.tags.length === 0 ||
            item.tags.includes('通用') ||
            item.tags.some((p) => visibleProjectSet.has(p))),
      );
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
