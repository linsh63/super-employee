import { create } from 'zustand';
import { ApiError } from '@/services/api/httpClient';
import { describeScheduledApiError } from '@/services/api/scheduledApi';
import { services } from '@/services/registry';
import type {
  ScheduledDecision,
  ScheduledDecisionChoice,
  ScheduledDecisionStatus,
  ScheduledDecisionVote,
  ScheduledDeliveryChannel,
  ScheduledTask,
  ScheduledTaskFrequency,
  ScheduledTaskKind,
  ScheduledTaskStatus,
  TeamMember,
} from '@/types/domain';

export interface ScheduledTeamData {
  decisions: ScheduledDecision[];
  tasks: ScheduledTask[];
}

export interface UpsertScheduledTaskInput {
  title: string;
  kind: ScheduledTaskKind;
  projectId: string | null;
  projectName: string;
  frequency: ScheduledTaskFrequency;
  weekday?: number;
  dayOfMonth?: number;
  onceDate?: string;
  intervalMinutes?: number;
  timeOfDay: string;
  prompt: string;
  deliveryChannel: ScheduledDeliveryChannel;
}

const STORAGE_KEY = 'se_scheduled_v4';
export const DEFAULT_APPROVAL_THRESHOLD = 2;

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatDateTime(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function formatIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function formatScheduledLabel(frequency: ScheduledTaskFrequency): string {
  switch (frequency) {
    case 'interval':
      return 'Interval';
    case 'daily':
      return 'Daily';
    case 'weekdays':
      return 'Weekdays';
    case 'weekly':
      return 'Weekly';
    case 'custom':
      return 'Custom';
    case 'monthly':
      return 'Monthly';
    case 'monitoring':
      return 'Monitoring';
    case 'once':
    default:
      return 'Once';
  }
}

export function formatIntervalLabel(minutes = 60): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return hours === 1 ? '1 hour' : `${hours} hours`;
}

export function formatFrequencyDetail(
  task: Pick<ScheduledTask, 'frequency' | 'weekday' | 'dayOfMonth' | 'onceDate' | 'intervalMinutes' | 'timeOfDay'>,
): string {
  const time = task.timeOfDay || '09:00';
  switch (task.frequency) {
    case 'interval': {
      const mins = task.intervalMinutes ?? 60;
      return mins < 60 ? `每 ${mins} 分钟` : `每 ${mins / 60} 小时`;
    }
    case 'daily':
      return `每天 ${time}`;
    case 'weekdays':
      return `工作日 ${time}`;
    case 'weekly': {
      const wd = WEEKDAY_LABELS[task.weekday ?? 5] ?? '周五';
      return `每${wd} ${time}`;
    }
    case 'custom':
      return task.onceDate ? `${task.onceDate} ${time}` : `自定义 ${time}`;
    case 'monthly':
      return `每月 ${task.dayOfMonth ?? 1} 日 ${time}`;
    case 'monitoring':
      return '持续监测 · 实时触发';
    case 'once':
    default:
      return task.onceDate ? `${task.onceDate} ${time}` : `单次 ${time}`;
  }
}

export function computeNextRunLabel(
  input: Pick<ScheduledTask, 'frequency' | 'weekday' | 'dayOfMonth' | 'onceDate' | 'intervalMinutes' | 'timeOfDay'>,
  status: ScheduledTaskStatus,
): string {
  if (status === 'paused') return 'Paused';
  if (status === 'completed') return 'Completed';
  const time = input.timeOfDay || '09:00';
  const [hhStr, mmStr] = time.split(':');
  const hh = Number(hhStr) || 9;
  const mm = Number(mmStr) || 0;
  const now = new Date();
  switch (input.frequency) {
    case 'monitoring':
      return 'Active';
    case 'interval': {
      const mins = Math.max(15, input.intervalMinutes ?? 60);
      const next = new Date(now.getTime() + mins * 60 * 1000);
      return formatDateTime(next);
    }
    case 'daily': {
      const next = new Date(now);
      next.setHours(hh, mm, 0, 0);
      if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
      return formatDateTime(next);
    }
    case 'weekdays': {
      const next = new Date(now);
      next.setHours(hh, mm, 0, 0);
      if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
      while (next.getDay() === 0 || next.getDay() === 6) {
        next.setDate(next.getDate() + 1);
      }
      return formatDateTime(next);
    }
    case 'weekly': {
      const targetDay = input.weekday ?? 5;
      const next = new Date(now);
      next.setHours(hh, mm, 0, 0);
      let diff = (targetDay - next.getDay() + 7) % 7;
      if (diff === 0 && next.getTime() <= now.getTime()) diff = 7;
      next.setDate(next.getDate() + diff);
      return formatDateTime(next);
    }
    case 'monthly': {
      const day = Math.min(28, Math.max(1, input.dayOfMonth ?? 1));
      const next = new Date(now.getFullYear(), now.getMonth(), day, hh, mm, 0, 0);
      if (next.getTime() <= now.getTime()) {
        next.setMonth(next.getMonth() + 1);
      }
      return formatDateTime(next);
    }
    case 'custom':
    case 'once':
    default:
      return input.onceDate ? `${input.onceDate} ${time}` : `${formatIsoDate(now)} ${time}`;
  }
}

export function countDecisionVotes(
  decision: Pick<ScheduledDecision, 'votes' | 'approvalThreshold' | 'agreeCount' | 'opposeCount' | 'netVotes'>,
) {
  let approveCount = 0;
  let rejectCount = 0;
  if (typeof decision.agreeCount === 'number' && typeof decision.opposeCount === 'number') {
    approveCount = decision.agreeCount;
    rejectCount = decision.opposeCount;
  } else {
    for (const v of decision.votes) {
      if (v.choice === 'approve') approveCount += 1;
      else rejectCount += 1;
    }
  }
  const threshold = decision.approvalThreshold || DEFAULT_APPROVAL_THRESHOLD;
  const netScore = typeof decision.netVotes === 'number' ? decision.netVotes : approveCount - rejectCount;
  const remainingToApprove = Math.max(0, threshold - netScore);
  return { approveCount, rejectCount, netScore, threshold, remainingToApprove };
}

export function getMyDecisionChoice(
  decision: Pick<ScheduledDecision, 'votes' | 'myVote'>,
  userId?: string | null,
): ScheduledDecisionChoice | null {
  if (decision.myVote !== undefined) return decision.myVote;
  if (!userId) return null;
  return decision.votes.find((v) => v.userId === userId)?.choice ?? null;
}

export function evaluateDecisionStatus(
  votes: ScheduledDecisionVote[],
  approvalThreshold = DEFAULT_APPROVAL_THRESHOLD,
): ScheduledDecisionStatus {
  let approve = 0;
  let reject = 0;
  for (const v of votes) {
    if (v.choice === 'approve') approve += 1;
    else reject += 1;
  }
  if (approve - reject >= approvalThreshold) return 'approved';
  if (reject - approve >= approvalThreshold) return 'rejected';
  return 'pending';
}

function nowStamp(): string {
  return formatDateTime(new Date());
}

export function createSeedScheduledData(teamId: string): ScheduledTeamData {
  if (teamId !== 'team-ecommerce-demo') {
    return {
      decisions: [],
      tasks: [
        {
          id: `task-welcome-${teamId}`,
          teamId,
          projectId: null,
          projectName: '通用',
          title: '团队每周进展汇总周报',
          kind: 'digest',
          frequency: 'weekly',
          weekday: 5,
          timeOfDay: '17:00',
          prompt: '汇总本周团队内各项目的文档更新、群聊决策和会议纪要，按进展、风险与下周计划输出周报。',
          deliveryChannel: 'space_doc',
          status: 'active',
          nextRunLabel: '2026-12-18 17:00',
          createdByUserId: 'user-owner',
          createdByName: '顾明远',
          createdAt: '2026-12-10 10:00',
          recentRuns: [],
        },
      ],
    };
  }

  return {
    decisions: [
      {
        id: 'dec-618-kpi-weight',
        teamId,
        projectId: 'proj-campaign-618',
        projectName: '618大促上线',
        title: '将 618 专项预算执行率 KPI 权重从 10% 调整为 20%',
        summary: '运营部在筹备会上提议将预算执行率权重由 10% 提升至 20%，机器人监测到该项尚待项目成员确认后方可计入正式考核口径。',
        sourceKind: 'meeting',
        sourceLabel: '会议纪要',
        sourceTitle: '618大促上线 · 变更前会议记录（025）.md',
        sourceSnippet: '运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。',
        sourceSpaceItemId: 'demo-source-6cf22d3f5098',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'pending',
        votes: [
          {
            userId: 'user-proj-b',
            userName: '程晓',
            avatarText: '程',
            avatarColor: 'info',
            choice: 'approve',
            votedAt: '2026-12-16 11:20',
          },
        ],
        createdAt: '2026-12-16 10:45',
      },
      {
        id: 'dec-auto-travel-standard',
        teamId,
        projectId: 'proj-campaign-finance',
        projectName: '大促预算与费控',
        title: '差旅住宿标准维持一线城市 600 元/晚，二线城市 450 元/晚',
        summary: '顾明远在群聊中同步了最新常规差旅住宿标准，命中已启用自动规则并直接生效。',
        sourceKind: 'group_chat',
        sourceLabel: '群聊记录',
        sourceTitle: '大促预算与费控 · 资料同步群',
        sourceSnippet: '常规差旅住宿标准按最新口径执行：一线城市 600 元/晚，二线城市 450 元/晚。',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'approved',
        approvalMode: 'auto_policy',
        policyId: 'demo-policy-finance-travel',
        votes: [],
        createdAt: '2026-12-17 16:10',
        resolvedAt: '2026-12-17 16:10',
      },
      {
        id: 'dec-flagship-extend',
        teamId,
        projectId: 'proj-campaign-flagship',
        projectName: '旗舰店季度推广',
        title: '10 月活动参与人数未达标，拟延长活动 7 天并追加首页弹窗曝光',
        summary: '当前活动参与人数 380 / 500（完成率 76%，差 120 人达标），群聊中提议顺延一周并配合站内弹窗引流，需成员决议是否执行。',
        sourceKind: 'document',
        sourceLabel: '文档',
        sourceTitle: '2024年10月月度硬性指标.md',
        sourceSnippet: '| 15 | 活动运营 | 活动参与人数 | 500人 | 380人 | 76.0% | 后续活动优化参与流程 |',
        sourceSpaceItemId: 'demo-source-23c8ece61fe8',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'pending',
        votes: [
          {
            userId: 'demo-member-1664ae51b533',
            userName: '林岚',
            avatarText: '林',
            avatarColor: 'danger',
            choice: 'approve',
            votedAt: '2026-12-15 18:10',
          },
          {
            userId: 'demo-member-214303487fb6',
            userName: '唐骏',
            avatarText: '唐',
            avatarColor: 'success',
            choice: 'reject',
            votedAt: '2026-12-15 19:05',
          },
        ],
        createdAt: '2026-12-15 17:30',
      },
      {
        id: 'dec-entity-api-204',
        teamId,
        projectId: 'proj-entity-api',
        projectName: '实体服务接口重构',
        title: '统一 DELETE /api/v1/entities/:id 返回 204 No Content 并移除旧版 200 兼容体',
        summary: '集成测试已将删除实体断言收敛为 204 No Content，机器人识别到新旧接口约定变更，请研发成员确认是否按此口径发布。',
        sourceKind: 'document',
        sourceLabel: '文档',
        sourceTitle: 'IntegrationTest_1.java.md',
        sourceSnippet: '.andExpect(status().isNoContent());',
        sourceSpaceItemId: 'demo-source-39ccf543f436',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'pending',
        votes: [],
        createdAt: '2026-12-15 15:20',
      },
      {
        id: 'dec-618-coupon-tiers',
        teamId,
        projectId: 'proj-campaign-618',
        projectName: '618大促上线',
        title: '确定 618 满减券每日 10:00 / 16:00 发放两档（满 300 减 50、满 500 减 100）',
        summary: '活动方案与项目群口径核对一致，限量抢购规则无异议，已达成净赞同 >= 2 自动生效并同步知识库口径。',
        sourceKind: 'document',
        sourceLabel: '文档',
        sourceTitle: '2025年618活动方案.md',
        sourceSnippet: '2. **限时折扣券**：每日10点/16点发放满减券（满300减50、满500减100），限量抢。',
        sourceSpaceItemId: 'demo-source-aaef7f8ca90e',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'approved',
        votes: [
          {
            userId: 'user-proj-b',
            userName: '程晓',
            avatarText: '程',
            avatarColor: 'info',
            choice: 'approve',
            votedAt: '2026-12-12 14:15',
          },
          {
            userId: 'demo-member-214303487fb6',
            userName: '唐骏',
            avatarText: '唐',
            avatarColor: 'success',
            choice: 'approve',
            votedAt: '2026-12-12 14:40',
          },
          {
            userId: 'demo-member-dd6ebd247558',
            userName: '沈悦',
            avatarText: '沈',
            avatarColor: 'secondary',
            choice: 'approve',
            votedAt: '2026-12-12 15:02',
          },
        ],
        createdAt: '2026-12-12 11:30',
        resolvedAt: '2026-12-12 14:40',
      },
      {
        id: 'dec-finance-extra-budget',
        teamId,
        projectId: 'proj-campaign-finance',
        projectName: '大促预算与费控',
        title: '市场部临时追加 5,000 元外部投放预算（未附分渠道 ROI 预估）',
        summary: '现有预算总盘 10,000 元已分配完毕，该笔临时增额缺少分渠道投放明细与 ROI 测算，成员多数反对后已归档未通过。',
        sourceKind: 'group_chat',
        sourceLabel: '群聊记录',
        sourceTitle: '618大促上线 · 变更前会议记录（025）.md',
        sourceSnippet: '基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。',
        sourceSpaceItemId: 'demo-source-6cf22d3f5098',
        approvalThreshold: DEFAULT_APPROVAL_THRESHOLD,
        status: 'rejected',
        votes: [
          {
            userId: 'demo-member-1664ae51b533',
            userName: '林岚',
            avatarText: '林',
            avatarColor: 'danger',
            choice: 'approve',
            votedAt: '2026-12-11 10:15',
          },
          {
            userId: 'demo-member-214303487fb6',
            userName: '唐骏',
            avatarText: '唐',
            avatarColor: 'success',
            choice: 'reject',
            votedAt: '2026-12-11 10:42',
          },
          {
            userId: 'demo-member-dd6ebd247558',
            userName: '沈悦',
            avatarText: '沈',
            avatarColor: 'secondary',
            choice: 'reject',
            votedAt: '2026-12-11 11:08',
          },
          {
            userId: 'user-proj-b',
            userName: '程晓',
            avatarText: '程',
            avatarColor: 'info',
            choice: 'reject',
            votedAt: '2026-12-11 11:25',
          },
        ],
        createdAt: '2026-12-11 09:50',
        resolvedAt: '2026-12-11 11:25',
      },
    ],
    tasks: [
      {
        id: 'task-618-daily-remind',
        teamId,
        projectId: 'proj-campaign-618',
        projectName: '618大促上线',
        title: '618 大促筹备每日晨间进度提醒',
        kind: 'reminder',
        frequency: 'daily',
        timeOfDay: '09:30',
        prompt: '每日 09:30 检查 618 大促群聊与待办清单，提醒海报设计、券池配置与演练排期负责人同步当日进度。',
        deliveryChannel: 'feishu_group',
        status: 'active',
        nextRunLabel: '2026-12-17 09:30',
        createdByUserId: 'user-owner',
        createdByName: '顾明远',
        createdAt: '2026-12-08 09:10',
        recentRuns: [
          {
            id: 'run-618-1',
            ranAt: '2026-12-16 09:30',
            status: 'succeeded',
            summary: '已向「618大促上线 · 项目群」发送晨间提醒，汇总 3 项进行中事项及 1 项待决议 KPI 权重变更。',
          },
          {
            id: 'run-618-2',
            ranAt: '2026-12-15 09:30',
            status: 'succeeded',
            summary: '已同步满减券两档配置核对完成状态，提醒设计侧确认 3 张主视觉海报终稿时间。',
          },
        ],
      },
      {
        id: 'task-flagship-weekly-digest',
        teamId,
        projectId: 'proj-campaign-flagship',
        projectName: '旗舰店季度推广',
        title: '旗舰店季度推广每周进展周报',
        kind: 'digest',
        frequency: 'weekly',
        weekday: 5,
        timeOfDay: '17:00',
        prompt: '每周五汇总旗舰店推广指标表、活动参与人数达成进度、群聊结论与下周排期，自动生成 Markdown 周报并归档至 Space。',
        deliveryChannel: 'space_doc',
        status: 'active',
        nextRunLabel: '2026-12-18 17:00',
        createdByUserId: 'user-owner',
        createdByName: '顾明远',
        createdAt: '2026-12-06 14:20',
        recentRuns: [
          {
            id: 'run-flagship-1',
            ranAt: '2026-12-12 17:00',
            status: 'succeeded',
            summary: '已生成《旗舰店季度推广周报（W50）》并写入 Space，标注活动参与人数差 120 人达标的风险项。',
          },
        ],
      },
      {
        id: 'task-618-change-monitor',
        teamId,
        projectId: 'proj-campaign-618',
        projectName: '618大促上线',
        title: '618 活动口径与预算变更监测',
        kind: 'monitor',
        frequency: 'monitoring',
        timeOfDay: '00:00',
        prompt: '持续监测 618 绑定飞书群与会议纪要，一旦识别到满减档位、预算金额或 KPI 权重调整提议，自动生成待决议条目。',
        deliveryChannel: 'in_app',
        status: 'paused',
        nextRunLabel: 'Paused',
        createdByUserId: 'user-owner',
        createdByName: '顾明远',
        createdAt: '2026-12-05 16:00',
        recentRuns: [
          {
            id: 'run-mon-1',
            ranAt: '2026-12-14 10:45',
            status: 'succeeded',
            summary: '从《变更前会议记录（025）》识别到 KPI 权重 10%→20% 提议，已自动创建 1 条待决议事项。',
          },
        ],
      },
      {
        id: 'task-api-acceptance-once',
        teamId,
        projectId: 'proj-entity-api',
        projectName: '实体服务接口重构',
        title: '实体服务集成测试状态码验收提醒',
        kind: 'reminder',
        frequency: 'once',
        onceDate: '2026-12-14',
        timeOfDay: '15:00',
        prompt: '提醒研发团队核对 POST 201 Created 与 DELETE 204 No Content 集成测试断言并确认联调通过。',
        deliveryChannel: 'feishu_group',
        status: 'completed',
        nextRunLabel: 'Completed',
        createdByUserId: 'user-owner',
        createdByName: '顾明远',
        createdAt: '2026-12-10 11:00',
        recentRuns: [
          {
            id: 'run-api-1',
            ranAt: '2026-12-14 15:00',
            status: 'succeeded',
            summary: '已发送一次性验收提醒并附 IntegrationTest_1.java.md 断言位置。',
          },
        ],
      },
      {
        id: 'task-team-weekly-risk',
        teamId,
        projectId: null,
        projectName: '通用',
        title: '跨项目周初待办与风险汇总',
        kind: 'digest',
        frequency: 'weekly',
        weekday: 1,
        timeOfDay: '10:00',
        prompt: '每周一上午汇总全团队各项目待决议项、滞后指标和本周重点会议，推送给相关成员。',
        deliveryChannel: 'in_app',
        status: 'active',
        nextRunLabel: '2026-12-21 10:00',
        createdByUserId: 'user-owner',
        createdByName: '顾明远',
        createdAt: '2026-12-04 18:00',
        recentRuns: [
          {
            id: 'run-team-1',
            ranAt: '2026-12-14 10:00',
            status: 'succeeded',
            summary: '已汇总 3 个重点项目的本周会议安排与 2 项待处理决议。',
          },
        ],
      },
    ],
  };
}

function isDecisionsApiMode(): boolean {
  return services.mode === 'api' && Boolean(services.core.scheduled);
}

function readStoredData(): Record<string, ScheduledTeamData> {
  if (isDecisionsApiMode()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<ScheduledTeamData>>;
    const normalized: Record<string, ScheduledTeamData> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== 'object') continue;
      if (Array.isArray(value.decisions) && Array.isArray(value.tasks)) {
        normalized[key] = {
          decisions: value.decisions,
          tasks: value.tasks,
        };
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeStoredData(byTeam: Record<string, ScheduledTeamData>) {
  if (isDecisionsApiMode()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(byTeam));
  } catch {
    // ignore storage errors
  }
}

interface VoterInfo {
  userId: string;
  userName: string;
  avatarText: string;
  avatarColor: TeamMember['avatarColor'];
}

export interface VoteDecisionOutcome {
  decision: ScheduledDecision | null;
  error?: string;
}

let decisionsSessionEpoch = 0;
const decisionRequestSeq = new Map<string, number>();

function bumpDecisionRequestSeq(teamId: string): number {
  const next = (decisionRequestSeq.get(teamId) ?? 0) + 1;
  decisionRequestSeq.set(teamId, next);
  return next;
}

interface ScheduledState {
  byTeam: Record<string, ScheduledTeamData>;
  decisionsLoadingByTeam: Record<string, boolean>;
  decisionsLoadedByTeam: Record<string, boolean>;
  decisionsErrorByTeam: Record<string, string | null>;
  votingIds: Record<string, boolean>;
  disputeReview: (teamId: string, reviewId: string, reason: string) => Promise<{ replacementId?: string; error?: string }>;
  ensureTeamSeed: (teamId: string) => void;
  loadDecisions: (teamId: string, options?: { silent?: boolean }) => Promise<void>;
  voteDecision: (
    teamId: string,
    decisionId: string,
    voter: VoterInfo,
    choice: ScheduledDecisionChoice,
  ) => Promise<VoteDecisionOutcome>;
  withdrawDecisionVote: (
    teamId: string,
    decisionId: string,
    userId: string,
  ) => Promise<VoteDecisionOutcome>;
  createTask: (
    teamId: string,
    input: UpsertScheduledTaskInput,
    creator: { userId: string; userName: string },
  ) => ScheduledTask;
  updateTask: (teamId: string, taskId: string, input: UpsertScheduledTaskInput) => void;
  toggleTaskStatus: (teamId: string, taskId: string) => void;
  deleteTask: (teamId: string, taskId: string) => void;
}

function getOrSeed(byTeam: Record<string, ScheduledTeamData>, teamId: string): ScheduledTeamData {
  if (byTeam[teamId]) return byTeam[teamId];
  return isDecisionsApiMode() ? { decisions: [], tasks: [] } : createSeedScheduledData(teamId);
}

export function clearScheduledSession() {
  decisionsSessionEpoch += 1;
  decisionRequestSeq.clear();
  if (!isDecisionsApiMode()) return;
  useScheduledStore.setState({
    byTeam: {},
    decisionsLoadingByTeam: {},
    decisionsLoadedByTeam: {},
    decisionsErrorByTeam: {},
    votingIds: {},
  });
}

export const useScheduledStore = create<ScheduledState>((set, get) => ({
  byTeam: readStoredData(),
  decisionsLoadingByTeam: {},
  decisionsLoadedByTeam: {},
  decisionsErrorByTeam: {},
  votingIds: {},

  async disputeReview(teamId, reviewId, reason) {
    if (!isDecisionsApiMode() || !services.core.scheduled) {
      const current = getOrSeed(get().byTeam, teamId);
      const target = current.decisions.find(d => d.id === reviewId);
      if (!target || target.status !== 'approved' || target.approvalMode !== 'auto_policy' || target.disputedAt) {
        return { error: '该记录暂不支持撤销' };
      }
      const replacementId = `recheck-${reviewId}-${Date.now().toString(36)}`;
      const reopened: ScheduledDecision = {
        ...target,
        id: replacementId,
        status: 'pending',
        approvalMode: 'manual_vote',
        policyId: null,
        disputedAt: null,
        disputeReason: null,
        votes: [],
        createdAt: nowStamp(),
        resolvedAt: undefined,
      };
      const updatedDecisions = [
        reopened,
        ...current.decisions.map(d => d.id === reviewId ? { ...d, disputedAt: nowStamp(), disputeReason: reason } : d),
      ];
      const nextByTeam = { ...get().byTeam, [teamId]: { ...current, decisions: updatedDecisions } };
      writeStoredData(nextByTeam);
      set({ byTeam: nextByTeam });
      return { replacementId };
    }
    if (get().votingIds[reviewId]) return { error: '该事项正在处理，请稍后重试' };
    const epoch = decisionsSessionEpoch;
    bumpDecisionRequestSeq(teamId);
    set(s => ({ votingIds: { ...s.votingIds, [reviewId]: true } }));
    try {
      const result = await services.core.scheduled.disputeReview(reviewId, reason);
      if (epoch !== decisionsSessionEpoch) return {};
      bumpDecisionRequestSeq(teamId);
      // Discard stale eligibility immediately; fetch both original and reopened reviews.
      set(s => ({ byTeam: { ...s.byTeam, [teamId]: { ...getOrSeed(s.byTeam, teamId),
        decisions: getOrSeed(s.byTeam, teamId).decisions.map(d => d.id === reviewId ? { ...d, disputedAt: new Date().toISOString(), disputeReason: reason } : d) } } }));
      await get().loadDecisions(teamId, { silent: true });
      if (epoch !== decisionsSessionEpoch) return {};
      return { replacementId: result.replacement_review_id };
    } catch (error) {
      if (epoch !== decisionsSessionEpoch) return {};
      const result = describeScheduledApiError(error);
      if (result.shouldReload) await get().loadDecisions(teamId, { silent: true });
      return { error: result.message };
    } finally {
      if (epoch === decisionsSessionEpoch) set(s => { const votingIds = { ...s.votingIds }; delete votingIds[reviewId]; return { votingIds }; });
    }
  },

  ensureTeamSeed(teamId) {
    if (!teamId || get().byTeam[teamId]) return;
    set((state) => {
      if (state.byTeam[teamId]) return state;
      const teamData = isDecisionsApiMode()
        ? { decisions: [], tasks: [] }
        : createSeedScheduledData(teamId);
      const next = { ...state.byTeam, [teamId]: teamData };
      writeStoredData(next);
      return { byTeam: next };
    });
  },

  async loadDecisions(teamId, options) {
    if (!teamId || !isDecisionsApiMode() || !services.core.scheduled) return;
    const epoch = decisionsSessionEpoch;
    const seq = bumpDecisionRequestSeq(teamId);
    if (!options?.silent) {
      set((state) => ({
        decisionsLoadingByTeam: { ...state.decisionsLoadingByTeam, [teamId]: true },
        decisionsErrorByTeam: { ...state.decisionsErrorByTeam, [teamId]: null },
      }));
    }
    try {
      const decisions = await services.core.scheduled.listDecisions(teamId);
      if (epoch !== decisionsSessionEpoch || decisionRequestSeq.get(teamId) !== seq) return;
      set((state) => {
        const current = getOrSeed(state.byTeam, teamId);
        return {
          byTeam: { ...state.byTeam, [teamId]: { ...current, decisions } },
          decisionsLoadingByTeam: { ...state.decisionsLoadingByTeam, [teamId]: false },
          decisionsLoadedByTeam: { ...state.decisionsLoadedByTeam, [teamId]: true },
          decisionsErrorByTeam: { ...state.decisionsErrorByTeam, [teamId]: null },
        };
      });
    } catch (error) {
      if (epoch !== decisionsSessionEpoch || decisionRequestSeq.get(teamId) !== seq) return;
      if (error instanceof ApiError && error.status === 404) {
        set((state) => {
          const current = getOrSeed(state.byTeam, teamId);
          return {
            byTeam: { ...state.byTeam, [teamId]: { ...current, decisions: [] } },
            decisionsLoadingByTeam: { ...state.decisionsLoadingByTeam, [teamId]: false },
            decisionsLoadedByTeam: { ...state.decisionsLoadedByTeam, [teamId]: true },
            decisionsErrorByTeam: { ...state.decisionsErrorByTeam, [teamId]: null },
          };
        });
        return;
      }
      set((state) => ({
        decisionsLoadingByTeam: { ...state.decisionsLoadingByTeam, [teamId]: false },
        decisionsErrorByTeam: {
          ...state.decisionsErrorByTeam,
          [teamId]: describeScheduledApiError(error).message,
        },
      }));
    }
  },

  async voteDecision(teamId, decisionId, voter, choice) {
    if (isDecisionsApiMode() && services.core.scheduled) {
      const state = get();
      if (state.votingIds[decisionId]) return { decision: null };
      const current = state.byTeam[teamId]?.decisions.find((d) => d.id === decisionId) ?? null;
      if (!current) return { decision: null, error: '该决议事项不存在或已刷新' };
      if (current.status !== 'pending') {
        return { decision: current, error: '该决议已完成并锁定，无法修改表态' };
      }
      const myChoice = getMyDecisionChoice(current, voter.userId);
      if (myChoice === choice) {
        return get().withdrawDecisionVote(teamId, decisionId, voter.userId);
      }
      const digest = current.contentDigest;
      if (!digest) {
        void get().loadDecisions(teamId, { silent: true });
        return { decision: null, error: '审单摘要缺失，正在刷新列表' };
      }
      const epoch = decisionsSessionEpoch;
      bumpDecisionRequestSeq(teamId);
      set((s) => ({ votingIds: { ...s.votingIds, [decisionId]: true } }));
      try {
        const updated = await services.core.scheduled.voteDecision(decisionId, choice, digest);
        if (epoch !== decisionsSessionEpoch) return { decision: null };
        // 使在投票前或投票期间发出的在途列表刷新失效，防止旧列表覆盖最新投票状态
        bumpDecisionRequestSeq(teamId);
        set((s) => {
          const teamEntry = getOrSeed(s.byTeam, teamId);
          const exists = teamEntry.decisions.some((d) => d.id === updated.id);
          const decisions = exists
            ? teamEntry.decisions.map((d) => (d.id === updated.id ? updated : d))
            : [updated, ...teamEntry.decisions];
          return {
            byTeam: { ...s.byTeam, [teamId]: { ...teamEntry, decisions } },
          };
        });
        return { decision: updated };
      } catch (error) {
        if (epoch !== decisionsSessionEpoch) return { decision: null };
        const { message, shouldReload } = describeScheduledApiError(error);
        if (shouldReload) void get().loadDecisions(teamId, { silent: true });
        return { decision: null, error: message };
      } finally {
        if (epoch === decisionsSessionEpoch) set((s) => {
          const next = { ...s.votingIds };
          delete next[decisionId];
          return { votingIds: next };
        });
      }
    }

    let updatedItem: ScheduledDecision | null = null;
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const stamp = nowStamp();
      const decisions = current.decisions.map((item) => {
        if (item.id !== decisionId) return item;
        if (item.status !== 'pending') {
          updatedItem = item;
          return item;
        }
        const existing = item.votes.find((v) => v.userId === voter.userId);
        // 再次点击当前已选表态则撤销；点击另一项则切换
        const nextVotes: ScheduledDecisionVote[] =
          existing && existing.choice === choice
            ? item.votes.filter((v) => v.userId !== voter.userId)
            : [
                ...item.votes.filter((v) => v.userId !== voter.userId),
                {
                  userId: voter.userId,
                  userName: voter.userName,
                  avatarText: voter.avatarText,
                  avatarColor: voter.avatarColor,
                  choice,
                  votedAt: stamp,
                },
              ];
        const nextStatus = evaluateDecisionStatus(nextVotes, item.approvalThreshold);
        updatedItem = {
          ...item,
          votes: nextVotes,
          status: nextStatus,
          resolvedAt: nextStatus === 'pending' ? undefined : (item.resolvedAt ?? stamp),
        };
        return updatedItem;
      });
      const next = { ...state.byTeam, [teamId]: { ...current, decisions } };
      writeStoredData(next);
      return { byTeam: next };
    });
    return { decision: updatedItem };
  },

  async withdrawDecisionVote(teamId, decisionId, userId) {
    if (isDecisionsApiMode() && services.core.scheduled) {
      const state = get();
      if (state.votingIds[decisionId]) return { decision: null };
      const current = state.byTeam[teamId]?.decisions.find((d) => d.id === decisionId) ?? null;
      if (!current) return { decision: null, error: '该决议事项不存在或已刷新' };
      if (current.status !== 'pending') {
        return { decision: current, error: '该决议已完成并锁定，无法撤销表态' };
      }
      const epoch = decisionsSessionEpoch;
      bumpDecisionRequestSeq(teamId);
      set((s) => ({ votingIds: { ...s.votingIds, [decisionId]: true } }));
      try {
        const updated = await services.core.scheduled.withdrawDecisionVote(
          decisionId,
          current.contentDigest,
        );
        if (epoch !== decisionsSessionEpoch) return { decision: null };
        bumpDecisionRequestSeq(teamId);
        set((s) => {
          const teamEntry = getOrSeed(s.byTeam, teamId);
          const decisions = teamEntry.decisions.map((d) => (d.id === updated.id ? updated : d));
          return { byTeam: { ...s.byTeam, [teamId]: { ...teamEntry, decisions } } };
        });
        return { decision: updated };
      } catch (error) {
        if (epoch !== decisionsSessionEpoch) return { decision: null };
        const { message, shouldReload } = describeScheduledApiError(error);
        if (shouldReload) void get().loadDecisions(teamId, { silent: true });
        return { decision: null, error: message };
      } finally {
        if (epoch === decisionsSessionEpoch) set((s) => {
          const next = { ...s.votingIds };
          delete next[decisionId];
          return { votingIds: next };
        });
      }
    }

    let updatedItem: ScheduledDecision | null = null;
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const decisions = current.decisions.map((item) => {
        if (item.id !== decisionId) return item;
        if (item.status !== 'pending') {
          updatedItem = item;
          return item;
        }
        const nextVotes = item.votes.filter((v) => v.userId !== userId);
        const nextStatus = evaluateDecisionStatus(nextVotes, item.approvalThreshold);
        updatedItem = {
          ...item,
          votes: nextVotes,
          status: nextStatus,
          resolvedAt: nextStatus === 'pending' ? undefined : item.resolvedAt,
        };
        return updatedItem;
      });
      const next = { ...state.byTeam, [teamId]: { ...current, decisions } };
      writeStoredData(next);
      return { byTeam: next };
    });
    return { decision: updatedItem };
  },

  createTask(teamId, input, creator) {
    const status: ScheduledTaskStatus = 'active';
    const created: ScheduledTask = {
      id: `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      teamId,
      projectId: input.projectId,
      projectName: input.projectName,
      title: input.title.trim(),
      kind: input.kind,
      frequency: input.frequency,
      weekday: input.frequency === 'weekly' ? (input.weekday ?? 5) : undefined,
      dayOfMonth: input.frequency === 'monthly' ? (input.dayOfMonth ?? 1) : undefined,
      onceDate:
        input.frequency === 'once' || input.frequency === 'custom' ? input.onceDate : undefined,
      intervalMinutes:
        input.frequency === 'interval' ? (input.intervalMinutes ?? 60) : undefined,
      timeOfDay: input.timeOfDay || '09:00',
      prompt: input.prompt.trim(),
      deliveryChannel: input.deliveryChannel,
      status,
      nextRunLabel: computeNextRunLabel(input, status),
      createdByUserId: creator.userId,
      createdByName: creator.userName,
      createdAt: nowStamp(),
      recentRuns: [],
    };
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const next = {
        ...state.byTeam,
        [teamId]: { ...current, tasks: [created, ...current.tasks] },
      };
      writeStoredData(next);
      return { byTeam: next };
    });
    return created;
  },

  updateTask(teamId, taskId, input) {
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const tasks = current.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus: ScheduledTaskStatus =
          task.status === 'completed' && input.frequency !== 'once' ? 'active' : task.status;
        return {
          ...task,
          title: input.title.trim(),
          kind: input.kind,
          projectId: input.projectId,
          projectName: input.projectName,
          frequency: input.frequency,
          weekday: input.frequency === 'weekly' ? (input.weekday ?? 5) : undefined,
          dayOfMonth: input.frequency === 'monthly' ? (input.dayOfMonth ?? 1) : undefined,
          onceDate:
            input.frequency === 'once' || input.frequency === 'custom' ? input.onceDate : undefined,
          intervalMinutes:
            input.frequency === 'interval' ? (input.intervalMinutes ?? 60) : undefined,
          timeOfDay: input.timeOfDay || '09:00',
          prompt: input.prompt.trim(),
          deliveryChannel: input.deliveryChannel,
          status: nextStatus,
          nextRunLabel: computeNextRunLabel(input, nextStatus),
        };
      });
      const next = { ...state.byTeam, [teamId]: { ...current, tasks } };
      writeStoredData(next);
      return { byTeam: next };
    });
  },

  toggleTaskStatus(teamId, taskId) {
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const tasks = current.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus: ScheduledTaskStatus = task.status === 'active' ? 'paused' : 'active';
        return {
          ...task,
          status: nextStatus,
          nextRunLabel: computeNextRunLabel(task, nextStatus),
        };
      });
      const next = { ...state.byTeam, [teamId]: { ...current, tasks } };
      writeStoredData(next);
      return { byTeam: next };
    });
  },

  deleteTask(teamId, taskId) {
    set((state) => {
      const current = getOrSeed(state.byTeam, teamId);
      const tasks = current.tasks.filter((t) => t.id !== taskId);
      const next = { ...state.byTeam, [teamId]: { ...current, tasks } };
      writeStoredData(next);
      return { byTeam: next };
    });
  },
}));
