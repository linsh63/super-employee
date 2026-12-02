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
  SEED_USERS,
} from '@/services/mock/seed';
import type { AiMessage, AuthSession, UserProfile } from '@/types/domain';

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
      const taskId = `qa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const delayMs = 1600 + Math.round(Math.random() * 900);
      const seconds = Math.max(2, Math.round(delayMs / 1000));

      const resultPromise = new Promise<AiMessage>((resolve) => {
        window.setTimeout(() => {
          const text = content.trim();
          const nowTime = new Date().toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

          let answerStatus: AiMessage['answerStatus'] = 'answered';
          let thoughtSummary = `已回答 · 已按「${user.name}」的可见项目范围完成检索`;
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

          if (text.includes('几天') || text.includes('提前')) {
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
          });
        }, delayMs);
      });

      return { taskId, resultPromise };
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
};
