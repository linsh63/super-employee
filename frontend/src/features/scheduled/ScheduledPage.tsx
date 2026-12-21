import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Bell,
  Bolt,
  Chat,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  Clock,
  CloseBold,
  DotsHorizontal,
  EditPencil,
  ExternalLink,
  FileDocument,
  Filter,
  Folder,
  Globe,
  Pause,
  Play,
  Plus,
  Search,
  ThumbDown,
  ThumbDownFilled,
  ThumbUp,
  ThumbUpFilled,
  Trash,
  Video,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { SidebarListSearch } from '@/components/sidebar/SidebarListSearch';
import { TeamSwitcherMenu } from '@/components/team/TeamSwitcherMenu';
import { services } from '@/services/registry';
import type { ProjectPolicy } from '@/services/api/botSettingsApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { useBotSettingsStore } from '@/stores/useBotSettingsStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import {
  countDecisionVotes,
  createSeedScheduledData,
  formatFrequencyDetail,
  formatIntervalLabel,
  formatScheduledLabel,
  getMyDecisionChoice,
  useScheduledStore,
  type UpsertScheduledTaskInput,
} from '@/stores/useScheduledStore';
import { GENERAL_SCOPE_TAG, useSpaceStore } from '@/stores/useSpaceStore';
import {
  getMemberRole,
  getMemberVisibleProjectNames,
  isTeamAdminRole,
  useTeamStore,
} from '@/stores/useTeamStore';
import type {
  ScheduledDecision,
  ScheduledDecisionSourceKind,
  ScheduledDeliveryChannel,
  ScheduledTask,
  ScheduledTaskFrequency,
  ScheduledTaskKind,
  ScheduledTaskStatus,
  TeamMember,
} from '@/types/domain';

type ScheduledNavSection = 'decisions' | 'tasks';
type DecisionTab = 'pending' | 'resolved';
type DecisionSourceFilter = 'all' | ScheduledDecisionSourceKind;
type TaskStatusFilter = 'all' | ScheduledTaskStatus;
type TaskKindFilter = 'all' | ScheduledTaskKind;

const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
] as const;

const INTERVAL_OPTIONS = [
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hour' },
  { value: 120, label: '2 hours' },
  { value: 240, label: '4 hours' },
  { value: 360, label: '6 hours' },
  { value: 720, label: '12 hours' },
] as const;

const TASK_KIND_LABEL: Record<ScheduledTaskKind, string> = {
  reminder: '定时提醒',
  digest: '定时周报',
  monitor: '变更监测',
  custom: '自定义',
};

const TIME_PRESETS = [
  '08:00',
  '09:00',
  '09:30',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '17:00',
  '18:00',
  '20:00',
  '21:00',
] as const;

const REPEAT_OPTIONS: Array<{ value: ScheduledTaskFrequency; label: string }> = [
  { value: 'interval', label: 'Interval' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'custom', label: 'Custom' },
];

function deriveTaskTitle(prompt: string, explicitTitle?: string): string {
  const manual = (explicitTitle ?? '').trim();
  if (manual) return manual;
  const firstLine = prompt.trim().split(/\r?\n/)[0]?.trim() ?? '';
  const cleaned = firstLine.replace(/^[#*\-\s]+/, '').replace(/[。！？.!?]+$/, '');
  if (!cleaned) return '未命名定时任务';
  return cleaned.length > 26 ? `${cleaned.slice(0, 26)}…` : cleaned;
}

function inferTaskKind(frequency: ScheduledTaskFrequency, prompt: string): ScheduledTaskKind {
  if (frequency === 'monitoring') return 'monitor';
  if (/周报|日报|汇总|总结|digest/i.test(prompt)) return 'digest';
  if (/提醒|通知|check|remind/i.test(prompt)) return 'reminder';
  return 'custom';
}

function deliveryLabel(channel: ScheduledDeliveryChannel): string {
  if (channel === 'feishu_group') return '飞书项目群';
  if (channel === 'space_doc') return '归档至 Space';
  return '站内通知';
}

function TaskKindIcon({ kind, className = 'size-[16px]' }: { kind: ScheduledTaskKind; className?: string }) {
  if (kind === 'digest') return <FileDocument className={className} />;
  if (kind === 'reminder') return <Bell className={className} />;
  if (kind === 'monitor') return <Bolt className={className} />;
  return <Clock className={className} />;
}

function sourceKindLabel(kind: ScheduledDecisionSourceKind): string {
  if (kind === 'meeting') return '会议纪要';
  if (kind === 'group_chat') return '群聊记录';
  if (kind === 'auto_rule') return '自动规则';
  return '文档';
}

function SourceKindIcon({
  kind,
  className = 'size-[14px]',
}: {
  kind: ScheduledDecisionSourceKind;
  className?: string;
}) {
  if (kind === 'meeting') return <Video className={className} />;
  if (kind === 'group_chat') return <Chat className={className} />;
  if (kind === 'auto_rule') return <Bolt className={className} />;
  return <FileDocument className={className} />;
}

function IosSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      style={{
        backgroundColor: checked ? 'var(--se-switch-on)' : 'var(--se-switch-off)',
      }}
      className="relative inline-flex h-[25px] w-[42px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200 ease-out cursor-pointer outline-none"
    >
      <span
        style={{
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.28), 0 0 1px rgba(0, 0, 0, 0.08)',
        }}
        className={`pointer-events-none block size-[21px] rounded-full bg-white transition-transform duration-200 ease-out ${
          checked ? 'translate-x-[17px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function resolveVoterAvatarColor(tone?: string): TeamMember['avatarColor'] {
  if (tone === 'terracotta') return 'danger';
  if (tone === 'pine') return 'success';
  return 'primary';
}

function ModalDropdown<T extends string | number>({
  open,
  onToggle,
  onClose,
  label,
  options,
  value,
  onSelect,
  width = 176,
  maxHeight,
  tabular = false,
}: {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onSelect: (value: T) => void;
  width?: number;
  maxHeight?: number;
  tabular?: boolean;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13.5px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer ${
          tabular ? 'tabular-nums' : ''
        }`}
      >
        <span>{label}</span>
        <ChevronDown className="size-[13px] text-tertiary" />
      </button>

      {open && (
        <div
          role="listbox"
          onClick={(e) => e.stopPropagation()}
          style={{
            width,
            maxHeight,
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--se-divider)',
            boxShadow: 'var(--se-popover-shadow)',
          }}
          className={`absolute right-0 top-full z-30 mt-1.5 rounded-[14px] border p-1.5 ${
            maxHeight ? 'overflow-y-auto' : ''
          }`}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onSelect(opt.value);
                  onClose();
                }}
                style={{
                  backgroundColor: selected
                    ? 'var(--menu-item-background-color, var(--alpha-10))'
                    : undefined,
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-[9px] px-2.5 py-[7px] text-left text-[13.5px] text-primary transition-colors cursor-pointer ${
                  selected ? '' : 'hover:bg-[var(--alpha-08)]'
                } ${tabular ? 'tabular-nums' : ''}`}
              >
                <span className="truncate">{opt.label}</span>
                {selected && <Check className="size-[14px] shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface TaskFormDraft {
  editingId: string | null;
  title: string;
  projectName: string;
  frequency: ScheduledTaskFrequency;
  weekday: number;
  dayOfMonth: number;
  onceDate: string;
  intervalMinutes: number;
  timeOfDay: string;
  prompt: string;
  deliveryChannel: ScheduledDeliveryChannel;
}

function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function upcomingIsoDates(count = 14): string[] {
  const base = new Date();
  const list: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    list.push(`${y}-${m}-${day}`);
  }
  return list;
}

function reviewStatusLabel(decision: ScheduledDecision): string {
  if (decision.rulePolicy) {
    if (decision.rulePolicy.status === 'active') return '已生效';
    if (decision.rulePolicy.status === 'proposed') return '待处理';
    if (decision.rulePolicy.status === 'rejected') return '未通过';
    return '已取消';
  }
  if (decision.disputedAt) return '已撤销';
  if (decision.status === 'approved' && decision.approvalMode === 'auto_policy') return '自动生效';
  return decision.status === 'approved' ? '已通过' : decision.status === 'rejected' ? '未通过' : decision.status === 'superseded' ? '已失效' : '待处理';
}

function reviewStatusTone(decision: ScheduledDecision): { backgroundColor: string; color: string } {
  if (decision.rulePolicy) {
    if (decision.rulePolicy.status === 'active') {
      return { backgroundColor: 'var(--se-tl-green-bg)', color: 'var(--se-tl-green-accent)' };
    }
    if (decision.rulePolicy.status === 'rejected') {
      return { backgroundColor: 'var(--se-tl-coral-bg)', color: 'var(--se-tl-coral-accent)' };
    }
    return { backgroundColor: 'var(--se-row-active)', color: 'var(--color-text-secondary)' };
  }
  if (decision.disputedAt || decision.status === 'rejected') {
    return { backgroundColor: 'var(--se-tl-coral-bg)', color: 'var(--se-tl-coral-accent)' };
  }
  if (decision.status === 'approved') {
    return { backgroundColor: 'var(--se-tl-green-bg)', color: 'var(--se-tl-green-accent)' };
  }
  return { backgroundColor: 'var(--se-row-active)', color: 'var(--color-text-secondary)' };
}

function ImpactWarnings({ decision }: { decision: ScheduledDecision }) {
  if (!decision.impactWarnings?.length) return null;
  return (
    <div className="space-y-1 text-[12.5px] leading-relaxed text-secondary">
      <p className="text-tertiary">关联影响文档</p>
      {decision.impactWarnings.map((w) => (
        <p key={w.sourceId}>
          <span className="text-primary">{w.name ?? '关联文档'}</span>
          {w.summary ? ` · ${w.summary}` : ''}
        </p>
      ))}
    </div>
  );
}

export function ScheduledPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { teams, activeTeamId, loadedForUserId, loadTeams } = useTeamStore();
  const bot = useBotSettingsStore();
  const {
    byTeam,
    decisionsLoadingByTeam,
    decisionsLoadedByTeam,
    decisionsErrorByTeam,
    votingIds,
    ensureTeamSeed,
    loadDecisions,
    voteDecision,
    disputeReview,
    createTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
  } = useScheduledStore();
  const isDecisionsApi = services.mode === 'api' && Boolean(services.core.scheduled);
  const {
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
  } = useLayoutStore();

  const [section, setSection] = useState<ScheduledNavSection>('decisions');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [projectQuery, setProjectQuery] = useState<string | null>(null);
  const [decisionTab, setDecisionTab] = useState<DecisionTab>('pending');
  const [decisionSourceFilter, setDecisionSourceFilter] = useState<DecisionSourceFilter>('all');
  const [taskStatusFilter, setTaskStatusFilter] = useState<TaskStatusFilter>('all');
  const [taskKindFilter, setTaskKindFilter] = useState<TaskKindFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeDecisionId, setActiveDecisionId] = useState<string | null>(null);
  const [decisionDetailsById, setDecisionDetailsById] = useState<Record<string, ScheduledDecision>>({});
  const [disputing, setDisputing] = useState<ScheduledDecision | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeError, setDisputeError] = useState<string | null>(null);
  const [disputeBusy, setDisputeBusy] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [taskModal, setTaskModal] = useState<TaskFormDraft | null>(null);
  const [openModalMenu, setOpenModalMenu] = useState<'repeat' | 'sub' | 'time' | null>(null);
  const onceDateOptions = useMemo(
    () => upcomingIsoDates(14).map((d) => ({ value: d, label: d })),
    [],
  );
  const timePresetOptions = useMemo(
    () => TIME_PRESETS.map((t) => ({ value: t, label: `${t} China Time` })),
    [],
  );
  const dayOfMonthOptions = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({ value: i + 1, label: `Day ${i + 1}` })),
    [],
  );
  const [deletingTask, setDeletingTask] = useState<ScheduledTask | null>(null);
  const [toastNotice, setToastNotice] = useState<{
    text: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  useEffect(() => {
    if (!taskModal && !deletingTask) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openModalMenu) {
        setOpenModalMenu(null);
      } else {
        setTaskModal(null);
        setDeletingTask(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [taskModal, deletingTask, openModalMenu]);

  useEffect(() => {
    if (currentUser && loadedForUserId !== currentUser.id) {
      void loadTeams(currentUser.id).catch(console.warn);
    }
  }, [currentUser, loadedForUserId, loadTeams]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );
  const teamKey = activeTeam?.id ?? (isDecisionsApi ? '' : 'team-ecommerce-demo');
  const canEditBot = isTeamAdminRole(getMemberRole(activeTeam, currentUser?.id));
  const ownerProjectIds = currentUser?.ownedProjectIds ?? [];
  const botProjectKey = activeTeam?.projects.map((p) => p.id).sort().join(',') ?? '';
  const botOwnerKey = ownerProjectIds.slice().sort().join(',');
  const botScopeReady = bot.userId === currentUser?.id && bot.teamId === teamKey && bot.ready;

  useEffect(() => {
    if (!teamKey) return;
    ensureTeamSeed(teamKey);
    if (isDecisionsApi) {
      void loadDecisions(teamKey);
    }
  }, [teamKey, ensureTeamSeed, isDecisionsApi, loadDecisions]);

  useEffect(() => {
    if (!currentUser || !teamKey || loadedForUserId !== currentUser.id) return;
    void useBotSettingsStore
      .getState()
      .load(
        currentUser.id,
        teamKey,
        canEditBot,
        botProjectKey ? botProjectKey.split(',') : [],
        botOwnerKey ? botOwnerKey.split(',') : [],
      );
  }, [
    currentUser?.id,
    teamKey,
    canEditBot,
    botProjectKey,
    botOwnerKey,
    loadedForUserId,
    currentUser?.accessRevision,
    currentUser?.teamRevision,
  ]);

  useEffect(() => {
    setSelectedProject(null);
    setProjectQuery(null);
    setDisputing(null); setDisputeReason(''); setDisputeError(null); setDisputeBusy(false);
    setActiveDecisionId(null);
    setActiveTaskId(null);
  }, [teamKey, currentUser?.id]);

  useEffect(() => {
    if (!toastNotice) return;
    const timer = window.setTimeout(() => setToastNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastNotice]);

  const teamData = useMemo(() => {
    if (!teamKey) return { decisions: [], tasks: [] };
    if (byTeam[teamKey]) return byTeam[teamKey];
    return isDecisionsApi ? { decisions: [], tasks: [] } : createSeedScheduledData(teamKey);
  }, [byTeam, teamKey, isDecisionsApi]);

  const decisionsLoading = Boolean(teamKey && decisionsLoadingByTeam[teamKey]);
  const decisionsLoaded = Boolean(teamKey && decisionsLoadedByTeam[teamKey]);
  const decisionsError = teamKey ? decisionsErrorByTeam[teamKey] ?? null : null;

  const visibleProjectNames = useMemo(() => {
    if (!activeTeam || !currentUser) return [];
    const role = getMemberRole(activeTeam, currentUser.id);
    if (isTeamAdminRole(role)) return activeTeam.projects.map((p) => p.name);
    return getMemberVisibleProjectNames(activeTeam, currentUser.id);
  }, [activeTeam, currentUser]);

  const visibleProjectSet = useMemo(() => new Set(visibleProjectNames), [visibleProjectNames]);
  const projectKeyword = (projectQuery ?? '').trim().toLowerCase();
  const filteredSidebarProjects = useMemo(
    () =>
      projectKeyword
        ? visibleProjectNames.filter((name) => name.toLowerCase().includes(projectKeyword))
        : visibleProjectNames,
    [visibleProjectNames, projectKeyword],
  );
  const showSidebarGeneralScope = !projectKeyword || '通用'.includes(projectKeyword);

  const policyById = useMemo(() => {
    const map = new Map<string, ProjectPolicy>();
    if (!botScopeReady) return map;
    for (const p of bot.policies) map.set(p.id, p);
    return map;
  }, [botScopeReady, bot.policies]);

  const visibleDecisions = useMemo(() => {
    if (!activeTeam || !currentUser) return [];
    // API 模式下后端已严格按当前登录成员的真实项目/来源读权过滤，前端不再二次丢弃
    const base = isDecisionsApi
      ? teamData.decisions
      : teamData.decisions.filter(
          (d) => d.projectName === GENERAL_SCOPE_TAG || visibleProjectSet.has(d.projectName),
        );

    const existingRulePolicyIds = new Set(
      base
        .filter((d) => d.sourceKind === 'auto_rule' && d.policyId)
        .map((d) => d.policyId as string),
    );
    const projectNames: Record<string, string> = {};
    if (activeTeam.sharedProjectId) projectNames[activeTeam.sharedProjectId] = GENERAL_SCOPE_TAG;
    for (const p of activeTeam.projects) projectNames[p.id] = p.name;
    const memberNames = Object.fromEntries(activeTeam.members.map((m) => [m.userId, m.name]));

    const policyDecisions: ScheduledDecision[] = (botScopeReady ? bot.policies : [])
      .filter((p) => !existingRulePolicyIds.has(p.id))
      .map((p): ScheduledDecision => {
        const projectName = projectNames[p.project_id] ?? GENERAL_SCOPE_TAG;
        const memberName = memberNames[p.authorized_user_id] ?? p.authorized_user_id;
        const mappedStatus: ScheduledDecision['status'] =
          p.status === 'proposed'
            ? 'pending'
            : p.status === 'active'
              ? 'approved'
              : p.status === 'rejected'
                ? 'rejected'
                : 'superseded';
        const policyVotes = (p.votes ?? []).map((v) => ({
          userId: v.user_id,
          userName: v.user_name,
          avatarText: v.avatar_text || v.user_name.slice(0, 1) || '?',
          avatarColor: (['primary', 'secondary', 'success', 'info', 'discovery', 'danger'].includes(v.avatar_color)
            ? v.avatar_color
            : 'primary') as TeamMember['avatarColor'],
          choice: (v.vote === 'agree' ? 'approve' : 'reject') as 'approve' | 'reject',
          votedAt: v.voted_at,
        }));
        return {
          id: `policy:${p.id}`,
          teamId: teamKey,
          projectId: p.project_id,
          projectName,
          title: p.scope_label,
          summary: p.summary,
          sourceKind: 'auto_rule',
          sourceLabel: '自动规则',
          sourceTitle: `仅放行 ${memberName}`,
          sourceSnippet: p.summary,
          approvalThreshold: p.required_net_votes ?? 2,
          status: mappedStatus,
          votes: policyVotes,
          agreeCount: p.agree_count ?? policyVotes.filter((v) => v.choice === 'approve').length,
          opposeCount: p.oppose_count ?? policyVotes.filter((v) => v.choice === 'reject').length,
          netVotes: p.net_votes ?? (policyVotes.filter((v) => v.choice === 'approve').length - policyVotes.filter((v) => v.choice === 'reject').length),
          myVote: p.my_vote === 'agree' ? 'approve' : p.my_vote === 'oppose' ? 'reject' : null,
          createdAt: '',
          policyId: p.id,
          rulePolicy: {
            id: p.id,
            projectId: p.project_id,
            authorizedUserName: memberName,
            status: p.status,
            live: p.live,
            replayTruePositive: p.replay_metrics?.replay_true_positive,
          },
        };
      })
      .filter(
        (d) =>
          isDecisionsApi ||
          d.projectName === GENERAL_SCOPE_TAG ||
          visibleProjectSet.has(d.projectName),
      );

    return [...policyDecisions, ...base];
  }, [
    activeTeam,
    currentUser,
    isDecisionsApi,
    teamData.decisions,
    visibleProjectSet,
    botScopeReady,
    bot.policies,
    teamKey,
  ]);

  const visibleTasks = useMemo(() => {
    if (!activeTeam || !currentUser) return [];
    return teamData.tasks.filter(
      (t) =>
        (!isDecisionsApi || t.createdByUserId === currentUser.id) &&
        (t.projectName === GENERAL_SCOPE_TAG || visibleProjectSet.has(t.projectName)),
    );
  }, [activeTeam, currentUser, isDecisionsApi, teamData.tasks, visibleProjectSet]);

  const pendingDecisionCount = useMemo(
    () => visibleDecisions.filter((d) => d.status === 'pending').length,
    [visibleDecisions],
  );

  const activeTaskCount = useMemo(
    () => visibleTasks.filter((t) => t.status === 'active').length,
    [visibleTasks],
  );

  const scopedDecisions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleDecisions.filter((d) => {
      if (selectedProject && d.projectName !== selectedProject) return false;
      if (decisionSourceFilter !== 'all') {
        if (decisionSourceFilter === 'auto_rule') {
          if (d.sourceKind !== 'auto_rule' && d.approvalMode !== 'auto_policy') return false;
        } else if (d.sourceKind !== decisionSourceFilter) {
          return false;
        }
      }
      if (q) {
        const hay = `${d.title} ${d.summary} ${d.projectName} ${d.sourceTitle} ${d.rulePolicy?.authorizedUserName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleDecisions, selectedProject, decisionSourceFilter, searchQuery]);

  const pendingDecisions = useMemo(
    () => scopedDecisions.filter((d) => d.status === 'pending'),
    [scopedDecisions],
  );
  const resolvedDecisions = useMemo(
    () => scopedDecisions.filter((d) => d.status !== 'pending'),
    [scopedDecisions],
  );
  const displayedDecisions = decisionTab === 'pending' ? pendingDecisions : resolvedDecisions;

  const displayedTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleTasks.filter((t) => {
      if (selectedProject && t.projectName !== selectedProject) return false;
      if (taskStatusFilter !== 'all' && t.status !== taskStatusFilter) return false;
      if (taskKindFilter !== 'all' && t.kind !== taskKindFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.prompt} ${t.projectName} ${t.nextRunLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleTasks, selectedProject, taskStatusFilter, taskKindFilter, searchQuery]);

  const baseActiveDecision = useMemo(
    () => (activeDecisionId ? visibleDecisions.find((d) => d.id === activeDecisionId) ?? null : null),
    [activeDecisionId, visibleDecisions],
  );

  useEffect(() => {
    setDecisionDetailsById({});
  }, [teamKey, currentUser?.id]);

  const baseActiveDecisionId = baseActiveDecision?.id ?? null;
  const baseActiveDecisionIsRule = Boolean(baseActiveDecision?.rulePolicy);
  const baseActiveDecisionStatus = baseActiveDecision?.status ?? null;
  const baseActiveDecisionDigest = baseActiveDecision?.contentDigest ?? null;

  useEffect(() => {
    const api = services.core.scheduled;
    if (!isDecisionsApi || !api || !baseActiveDecisionId || baseActiveDecisionIsRule) return;
    let cancelled = false;
    void api
      .getDecision(baseActiveDecisionId)
      .then((detail) => {
        if (cancelled) return;
        setDecisionDetailsById((prev) => ({ ...prev, [detail.id]: detail }));
      })
      .catch(() => {
        // Keep list summary safely visible if detail lookup fails transiently.
      });
    return () => {
      cancelled = true;
    };
  }, [
    isDecisionsApi,
    teamKey,
    currentUser?.id,
    baseActiveDecisionId,
    baseActiveDecisionIsRule,
    baseActiveDecisionStatus,
    baseActiveDecisionDigest,
  ]);

  const activeDecision = useMemo(() => {
    if (!baseActiveDecision) return null;
    if (baseActiveDecision.rulePolicy) return baseActiveDecision;
    const detail = decisionDetailsById[baseActiveDecision.id];
    if (!detail) return baseActiveDecision;
    return {
      ...baseActiveDecision,
      impactWarnings: detail.impactWarnings ?? baseActiveDecision.impactWarnings,
    };
  }, [baseActiveDecision, decisionDetailsById]);

  const activeTask = useMemo(
    () => (activeTaskId ? visibleTasks.find((t) => t.id === activeTaskId) ?? null : null),
    [activeTaskId, visibleTasks],
  );

  const currentMember = useMemo(
    () => activeTeam?.members.find((m) => m.userId === currentUser?.id) ?? null,
    [activeTeam, currentUser],
  );

  const handleVote = async (decision: ScheduledDecision, choice: 'approve' | 'reject') => {
    if (!currentUser || !teamKey) return;
    const voter = {
      userId: currentUser.id,
      userName: currentMember?.name ?? currentUser.name,
      avatarText: currentMember?.avatarText ?? currentUser.avatarText,
      avatarColor: currentMember?.avatarColor ?? resolveVoterAvatarColor(currentUser.avatarTone),
    };
    if (decision.rulePolicy) {
      const policy = policyById.get(decision.rulePolicy.id);
      if (!policy) return;
      const updated = await bot.votePolicy(policy, choice === 'approve' ? 'agree' : 'oppose', voter);
      const err = useBotSettingsStore.getState().policyError;
      if (err) {
        setToastNotice({ text: err });
        return;
      }
      if (updated && updated.status !== 'proposed') {
        setToastNotice({
          text: updated.status === 'active' ? '已通过，自动规则已生效' : '未通过，自动规则已拒绝',
          actionLabel: '查看',
          onAction: () => {
            setActiveDecisionId(null);
            setDecisionTab('resolved');
            setToastNotice(null);
          },
        });
      }
      return;
    }
    const prevStatus = decision.status;
    const outcome = await voteDecision(teamKey, decision.id, voter, choice);
    if (outcome.error) {
      setToastNotice({ text: outcome.error });
      return;
    }
    const updated = outcome.decision;
    if (updated && prevStatus === 'pending' && updated.status !== 'pending') {
      const passed = updated.status === 'approved';
      setToastNotice({
        text: passed
          ? '已通过，已归入「已处理」'
          : updated.status === 'rejected'
            ? '未通过，已归入「已处理」'
            : '已归入「已处理」',
        actionLabel: '查看',
        onAction: () => {
          setActiveDecisionId(null);
          setDecisionTab('resolved');
          setToastNotice(null);
        },
      });
    }
  };

  const handleOpenSourceInSpace = (decision: ScheduledDecision) => {
    if (!decision.sourceSpaceItemId) return;
    useSpaceStore.getState().openItemWithLocate(decision.sourceSpaceItemId, decision.sourceSnippet);
    navigate('/space');
  };

  const openCreateTaskModal = () => {
    const defaultProj = selectedProject ?? (visibleProjectNames[0] || GENERAL_SCOPE_TAG);
    setOpenModalMenu(null);
    setTaskModal({
      editingId: null,
      title: '',
      projectName: defaultProj,
      frequency: 'daily',
      weekday: 5,
      dayOfMonth: 1,
      onceDate: todayIsoDate(),
      intervalMinutes: 60,
      timeOfDay: '09:00',
      prompt: '',
      deliveryChannel: 'feishu_group',
    });
  };

  const openEditTaskModal = (task: ScheduledTask) => {
    setOpenModalMenu(null);
    setTaskModal({
      editingId: task.id,
      title: task.title,
      projectName: task.projectName,
      frequency: task.frequency,
      weekday: task.weekday ?? 5,
      dayOfMonth: task.dayOfMonth ?? 1,
      onceDate: task.onceDate ?? todayIsoDate(),
      intervalMinutes: task.intervalMinutes ?? 60,
      timeOfDay: task.timeOfDay || '09:00',
      prompt: task.prompt,
      deliveryChannel: task.deliveryChannel,
    });
  };

  const handleSubmitTaskModal = () => {
    if (!taskModal || !currentUser || !taskModal.prompt.trim()) return;
    const matchedProj = activeTeam?.projects.find((p) => p.name === taskModal.projectName) ?? null;
    const resolvedTitle = deriveTaskTitle(taskModal.prompt, taskModal.title);
    const payload: UpsertScheduledTaskInput = {
      title: resolvedTitle,
      kind: inferTaskKind(taskModal.frequency, taskModal.prompt),
      projectId: matchedProj?.id ?? null,
      projectName: taskModal.projectName || GENERAL_SCOPE_TAG,
      frequency: taskModal.frequency,
      weekday: taskModal.weekday,
      dayOfMonth: taskModal.dayOfMonth,
      onceDate: taskModal.onceDate,
      intervalMinutes: taskModal.intervalMinutes,
      timeOfDay: taskModal.timeOfDay,
      prompt: taskModal.prompt,
      deliveryChannel: taskModal.deliveryChannel,
    };
    if (taskModal.editingId) {
      updateTask(teamKey, taskModal.editingId, payload);
      setToastNotice({ text: `已更新「${resolvedTitle}」` });
    } else {
      createTask(teamKey, payload, { userId: currentUser.id, userName: currentUser.name });
      setSection('tasks');
      setToastNotice({ text: `已创建「${resolvedTitle}」` });
    }
    setOpenModalMenu(null);
    setTaskModal(null);
  };

  const sidebarDocked = !isNarrow && desktopSidebarOpen;
  const showOverlayDrawer = isNarrow && mobileDrawerOpen;

  const startSidebarResize = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    setIsResizingSidebar(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent: MouseEvent) => {
      setSidebarWidth(startWidth + (moveEvent.clientX - startX));
    };

    const onMouseUp = () => {
      setIsResizingSidebar(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const sidebarContent = (
    <div
      style={{
        width: sidebarDocked ? sidebarWidth : 248,
        backgroundColor: 'var(--se-sidebar-bg)',
        borderColor: 'var(--se-divider)',
      }}
      className="relative flex h-full shrink-0 flex-col border-r select-none"
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Scheduled
        </span>
        <TeamSwitcherMenu onSelectTeam={closeMobileDrawer} />
      </div>

      {/* 主导航：Decisions / Tasks */}
      <div className="space-y-0.5 px-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            setSection('decisions');
            setActiveDecisionId(null);
            setActiveTaskId(null);
            closeMobileDrawer();
          }}
          style={{
            backgroundColor: section === 'decisions' ? 'var(--se-row-active)' : undefined,
            color: section === 'decisions' ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between gap-2 rounded-[10px] px-2.5 text-left text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <CheckCircle
              className={`size-[15px] shrink-0 ${
                section === 'decisions' ? 'text-primary' : 'text-secondary'
              }`}
            />
            <span className="truncate font-medium">Decisions</span>
          </span>
          {pendingDecisionCount > 0 && (
            <span
              className={`text-[12px] tabular-nums ${
                section === 'decisions' ? 'text-secondary' : 'text-tertiary'
              }`}
            >
              {pendingDecisionCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setSection('tasks');
            setActiveDecisionId(null);
            setActiveTaskId(null);
            closeMobileDrawer();
          }}
          style={{
            backgroundColor: section === 'tasks' ? 'var(--se-row-active)' : undefined,
            color: section === 'tasks' ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between gap-2 rounded-[10px] px-2.5 text-left text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Clock
              className={`size-[15px] shrink-0 ${
                section === 'tasks' ? 'text-primary' : 'text-secondary'
              }`}
            />
            <span className="truncate font-medium">Tasks</span>
          </span>
          {activeTaskCount > 0 && (
            <span
              className={`text-[12px] tabular-nums ${
                section === 'tasks' ? 'text-secondary' : 'text-tertiary'
              }`}
            >
              {activeTaskCount}
            </span>
          )}
        </button>
      </div>

      {/* 按项目筛选（与 Space / Team 侧边栏保持一致） */}
      <div className="flex-1 overflow-y-auto pt-4 pb-4">
        <div className="flex items-center px-4 pb-1.5">
          <SidebarListSearch
            label="Project"
            searchLabel="搜索项目"
            query={projectQuery}
            onChange={setProjectQuery}
          />
        </div>
        <div className="space-y-0.5 px-2">
          {showSidebarGeneralScope && (
            <>
              <button
                type="button"
                onClick={() => {
                  setSelectedProject((prev) => (prev === GENERAL_SCOPE_TAG ? null : GENERAL_SCOPE_TAG));
                  setActiveDecisionId(null);
                  setActiveTaskId(null);
                  closeMobileDrawer();
                }}
                style={{
                  backgroundColor: selectedProject === GENERAL_SCOPE_TAG ? 'var(--se-row-active)' : undefined,
                  color: selectedProject === GENERAL_SCOPE_TAG ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
              >
                <Globe
                  className={`size-[14px] shrink-0 ${
                    selectedProject === GENERAL_SCOPE_TAG ? 'text-primary' : 'text-secondary'
                  }`}
                />
                <span className="truncate font-medium">通用</span>
              </button>

              {filteredSidebarProjects.length > 0 && (
                <div
                  aria-hidden="true"
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mx-2.5 my-1.5 border-t border-dashed"
                />
              )}
            </>
          )}

          {filteredSidebarProjects.map((projName) => {
            const isSelected = selectedProject === projName;
            return (
              <button
                key={projName}
                type="button"
                onClick={() => {
                  setSelectedProject((prev) => (prev === projName ? null : projName));
                  setActiveDecisionId(null);
                  setActiveTaskId(null);
                  closeMobileDrawer();
                }}
                style={{
                  backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                  color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
              >
                <Folder
                  className={`size-[14px] shrink-0 ${
                    isSelected ? 'text-primary' : 'text-secondary'
                  }`}
                />
                <span className="truncate">{projName}</span>
              </button>
            );
          })}

          {projectKeyword && !showSidebarGeneralScope && filteredSidebarProjects.length === 0 && (
            <div className="px-2.5 py-1.5 text-[12px] text-tertiary">未找到匹配项目</div>
          )}
        </div>
      </div>
    </div>
  );

  const hasActiveDecisionFilter = decisionSourceFilter !== 'all';
  const hasActiveTaskFilter = taskStatusFilter !== 'all' || taskKindFilter !== 'all';

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* 停靠侧边栏 + 调宽手柄 */}
      {sidebarDocked && (
        <div className="relative flex h-full shrink-0">
          {sidebarContent}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="拖拽调整侧边栏宽度（双击恢复默认）"
            title="拖拽调整宽度，双击重置"
            onMouseDown={startSidebarResize}
            onDoubleClick={resetSidebarWidth}
            className="group absolute top-0 -right-[3px] bottom-0 z-20 flex w-[7px] cursor-col-resize items-stretch justify-center"
          >
            <span
              style={{
                backgroundColor: isResizingSidebar ? 'var(--alpha-30)' : undefined,
              }}
              className="w-[2px] transition-colors group-hover:bg-[var(--alpha-25)]"
            />
          </div>
        </div>
      )}

      {/* 窄屏抽屉 */}
      {showOverlayDrawer && (
        <div className="absolute inset-0 z-40 flex">
          {sidebarContent}
          <div
            className="flex-1 bg-black/45"
            onClick={closeMobileDrawer}
            aria-hidden="true"
          />
        </div>
      )}

      {/* 右侧主画布 */}
      <section
        style={{ backgroundColor: 'var(--se-canvas-bg)' }}
        className="relative flex min-w-0 flex-1 flex-col overflow-hidden"
      >
        {/* 顶部轻量反馈条 */}
        {toastNotice && (
          <div className="pointer-events-none absolute top-3 right-6 left-6 z-30 flex justify-center">
            <div
              style={{
                backgroundColor: 'var(--se-popover-card-bg)',
                borderColor: 'var(--se-divider)',
                boxShadow: 'var(--se-popover-shadow)',
              }}
              className="pointer-events-auto flex items-center gap-3 rounded-full border px-4 py-2 text-[12.5px] text-primary backdrop-blur-md"
            >
              <span>{toastNotice.text}</span>
              {toastNotice.actionLabel && toastNotice.onAction && (
                <button
                  type="button"
                  onClick={toastNotice.onAction}
                  style={{ color: 'var(--se-link-color)' }}
                  className="shrink-0 font-medium hover:underline cursor-pointer"
                >
                  {toastNotice.actionLabel}
                </button>
              )}
              <button
                type="button"
                aria-label="关闭提示"
                onClick={() => setToastNotice(null)}
                className="text-tertiary hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[11px]" />
              </button>
            </div>
          </div>
        )}

        {/* ===================== 详情页：待决议事项 ===================== */}
        {section === 'decisions' && activeDecision ? (
          (() => {
            const stats = countDecisionVotes(activeDecision);
            const myChoice = getMyDecisionChoice(activeDecision, currentUser?.id);
            const isVoting = Boolean(votingIds[activeDecision.id]);
            return (
              <div className="flex h-full flex-col">
                <header
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Button
                      variant="ghost"
                      color="secondary"
                      size="sm"
                      uniform
                      pill={false}
                      aria-label="返回待决议列表"
                      title="返回列表"
                      onClick={() => setActiveDecisionId(null)}
                      className="-ml-1 rounded-lg text-secondary hover:text-primary"
                    >
                      <ChevronLeft className="size-[16px]" />
                    </Button>
                    <h1 className="truncate text-[14px] font-medium text-primary">
                      {activeDecision.title}
                    </h1>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {activeDecision.rulePolicy?.status === 'active' &&
                      ownerProjectIds.includes(activeDecision.rulePolicy.projectId) && (
                        <Button
                          variant="ghost"
                          color="secondary"
                          size="sm"
                          disabled={bot.policyBusy}
                          onClick={async () => {
                            const policy = policyById.get(activeDecision.rulePolicy!.id);
                            if (!policy) return;
                            await bot.decide(policy, 'revoke');
                            const err = useBotSettingsStore.getState().policyError;
                            setToastNotice({ text: err ?? '已取消该自动规则' });
                          }}
                        >
                          取消规则
                        </Button>
                      )}
                    {activeDecision.status === 'approved' &&
                      activeDecision.approvalMode === 'auto_policy' &&
                      !activeDecision.disputedAt && (
                        <Button
                          variant="ghost"
                          color="secondary"
                          size="sm"
                          disabled={isVoting}
                          onClick={() => {
                            setDisputing(activeDecision);
                            setDisputeReason('');
                            setDisputeError(null);
                          }}
                        >
                          撤销
                        </Button>
                      )}
                    <span
                      style={reviewStatusTone(activeDecision)}
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-medium"
                    >
                      {reviewStatusLabel(activeDecision)}
                    </span>
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto">
                  <div className="mx-auto w-full max-w-[700px] space-y-6 px-6 py-8 sm:px-10">
                    {/* 标题与元信息 */}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-tertiary">
                        <span
                          style={{ backgroundColor: 'var(--se-row-active)' }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-secondary"
                        >
                          {activeDecision.projectName === GENERAL_SCOPE_TAG ? (
                            <Globe className="size-[11px]" />
                          ) : (
                            <Folder className="size-[11px]" />
                          )}
                          <span>{activeDecision.projectName}</span>
                        </span>
                        <span>·</span>
                        <span>{sourceKindLabel(activeDecision.sourceKind)}</span>
                        {activeDecision.rulePolicy && (
                          <>
                            <span>·</span>
                            <span>仅放行 {activeDecision.rulePolicy.authorizedUserName}</span>
                          </>
                        )}
                        {activeDecision.createdAt && (
                          <>
                            <span>·</span>
                            <span>{activeDecision.createdAt}</span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-3 text-[20px] font-semibold leading-snug text-primary">
                        {activeDecision.title}
                      </h2>
                      {activeDecision.summary && (
                        <p className="mt-2.5 text-[14px] leading-[1.7] text-secondary">
                          {activeDecision.summary}
                        </p>
                      )}
                    </div>

                    <ImpactWarnings decision={activeDecision} />
                    {activeDecision.disputedAt && (
                      <p className="text-[12.5px] text-tertiary">
                        已撤销{activeDecision.disputeReason ? ` · ${activeDecision.disputeReason}` : ''}
                      </p>
                    )}
                    {/* 表决操作区 */}
                    {(() => {
                      const isAutoApplied =
                        activeDecision.approvalMode === 'auto_policy' &&
                        stats.approveCount === 0 &&
                        stats.rejectCount === 0;
                      const rule = activeDecision.rulePolicy;
                      const statusLine = rule
                        ? rule.status === 'proposed'
                          ? `${stats.approveCount} 赞成 · ${stats.rejectCount} 反对`
                          : rule.status === 'active'
                            ? '自动规则生效中'
                            : rule.status === 'rejected'
                              ? '自动规则未通过'
                              : '自动规则已取消'
                        : isAutoApplied
                          ? activeDecision.disputedAt
                            ? '自动规则已撤销'
                            : '自动规则生效'
                          : `${stats.approveCount} 赞成 · ${stats.rejectCount} 反对`;
                      return (
                        <div
                          style={{
                            backgroundColor: 'var(--se-card-bg)',
                            borderColor: 'var(--se-divider)',
                          }}
                          className="rounded-[14px] border p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <div className="text-[13.5px] font-medium text-primary tabular-nums">
                                {statusLine}
                              </div>
                              {activeDecision.resolvedAt && (
                                <div className="mt-1 text-[12px] text-tertiary tabular-nums">
                                  {activeDecision.resolvedAt}
                                </div>
                              )}
                            </div>

                        {activeDecision.status === 'pending' && (
                          <div className="flex items-center gap-2">
                            <Button
                              variant={myChoice === 'approve' ? 'solid' : 'soft'}
                              color={myChoice === 'approve' ? 'primary' : 'secondary'}
                              size="sm"
                              pill={false}
                              disabled={isVoting || bot.policyBusy || Boolean(rule && !rule.live)}
                              className="rounded-lg"
                              onClick={() => void handleVote(activeDecision, 'approve')}
                            >
                              {myChoice === 'approve' ? (
                                <ThumbUpFilled className="size-[14px]" />
                              ) : (
                                <ThumbUp className="size-[14px]" />
                              )}
                              <span>{myChoice === 'approve' ? '已赞成' : '赞成'}</span>
                            </Button>
                            <Button
                              variant={myChoice === 'reject' ? 'solid' : 'soft'}
                              color={myChoice === 'reject' ? 'danger' : 'secondary'}
                              size="sm"
                              pill={false}
                              disabled={isVoting || bot.policyBusy}
                              className="rounded-lg"
                              onClick={() => void handleVote(activeDecision, 'reject')}
                            >
                              {myChoice === 'reject' ? (
                                <ThumbDownFilled className="size-[14px]" />
                              ) : (
                                <ThumbDown className="size-[14px]" />
                              )}
                              <span>{myChoice === 'reject' ? '已反对' : '反对'}</span>
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                      );
                    })()}

                    {/* 触发依据原文 */}
                    <div>
                      <div className="mb-2 text-[13px] font-medium text-primary">
                        {activeDecision.rulePolicy ? '规则说明' : '识别依据'}
                      </div>
                      <div
                        style={{
                          backgroundColor: 'var(--se-card-bg)',
                          borderColor: 'var(--se-divider)',
                        }}
                        className="rounded-[14px] border p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-primary">
                            <SourceKindIcon
                              kind={activeDecision.sourceKind}
                              className="size-[14px] shrink-0 text-secondary"
                            />
                            <span className="truncate">{activeDecision.sourceTitle}</span>
                          </div>
                          {activeDecision.rulePolicy ? (
                            <button
                              type="button"
                              onClick={() => navigate('/bot?view=rules')}
                              style={{ color: 'var(--se-link-color)' }}
                              className="inline-flex shrink-0 items-center gap-1 text-[12px] hover:underline cursor-pointer"
                            >
                              <span>在 Bot 中管理规则</span>
                              <ExternalLink className="size-[12px]" />
                            </button>
                          ) : activeDecision.sourceSpaceItemId ? (
                            <button
                              type="button"
                              onClick={() => handleOpenSourceInSpace(activeDecision)}
                              style={{ color: 'var(--se-link-color)' }}
                              className="inline-flex shrink-0 items-center gap-1 text-[12px] hover:underline cursor-pointer"
                            >
                              <span>在 Space 中查看原文</span>
                              <ExternalLink className="size-[12px]" />
                            </button>
                          ) : null}
                        </div>
                        <p className="mt-2.5 text-[13px] leading-[1.65] text-secondary">
                          {activeDecision.sourceSnippet}
                        </p>
                      </div>
                    </div>

                    {/* 成员表态记录 */}
                    {!(
                      (activeDecision.approvalMode === 'auto_policy' ||
                        (activeDecision.rulePolicy && activeDecision.status !== 'pending')) &&
                      activeDecision.votes.length === 0
                    ) && (
                      <div>
                        <div className="mb-2 text-[13px] font-medium text-primary">
                          成员表态记录（{activeDecision.votes.length}）
                        </div>
                        <div
                          style={{
                            backgroundColor: 'var(--se-card-bg)',
                            borderColor: 'var(--se-divider)',
                          }}
                          className="overflow-hidden rounded-[14px] border"
                        >
                          {activeDecision.votes.length === 0 ? (
                            <div className="px-4 py-6 text-center text-[13px] text-tertiary">
                              暂无成员表态，点击上方「赞成」或「反对」参与决议
                            </div>
                          ) : (
                            activeDecision.votes.map((vote, idx) => (
                              <div
                                key={vote.userId}
                                style={{
                                  borderColor: 'var(--se-divider)',
                                }}
                                className={`flex items-center justify-between gap-3 px-4 py-3 ${
                                  idx < activeDecision.votes.length - 1 ? 'border-b' : ''
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <Avatar
                                    name={vote.avatarText}
                                    size={24}
                                    variant="solid"
                                    color={vote.avatarColor}
                                  />
                                  <span className="truncate text-[13.5px] font-medium text-primary">
                                    {vote.userName}
                                    {vote.userId === currentUser?.id && (
                                      <span className="ml-1.5 text-[11.5px] font-normal text-tertiary">
                                        (我)
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-3 text-[12px]">
                                  <span
                                    style={{
                                      color:
                                        vote.choice === 'approve'
                                          ? 'var(--se-tl-green-accent)'
                                          : 'var(--se-tl-coral-accent)',
                                    }}
                                    className="inline-flex items-center gap-1 font-medium"
                                  >
                                    {vote.choice === 'approve' ? (
                                      <ThumbUp className="size-[13px]" />
                                    ) : (
                                      <ThumbDown className="size-[13px]" />
                                    )}
                                    <span>{vote.choice === 'approve' ? '赞成' : '反对'}</span>
                                  </span>
                                  <span className="text-tertiary tabular-nums">{vote.votedAt}</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()
        ) : section === 'tasks' && activeTask ? (
          /* ===================== 详情页：定时任务 ===================== */
          <div className="flex h-full flex-col">
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Button
                  variant="ghost"
                  color="secondary"
                  size="sm"
                  uniform
                  pill={false}
                  aria-label="返回定时任务列表"
                  title="返回列表"
                  onClick={() => setActiveTaskId(null)}
                  className="-ml-1 rounded-lg text-secondary hover:text-primary"
                >
                  <ChevronLeft className="size-[16px]" />
                </Button>
                <h1 className="truncate text-[14px] font-medium text-primary">{activeTask.title}</h1>
              </div>

              <Menu>
                <Menu.Trigger>
                  <button
                    type="button"
                    aria-label="更多操作"
                    className="flex size-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                  >
                    <DotsHorizontal className="size-[16px]" />
                  </button>
                </Menu.Trigger>
                <Menu.Content
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  width={136}
                  minWidth={136}
                >
                  <Menu.Item onSelect={() => openEditTaskModal(activeTask)}>
                    <div className="flex items-center gap-2 text-[13px]">
                      <EditPencil className="size-4 text-secondary" />
                      <span>编辑任务</span>
                    </div>
                  </Menu.Item>
                  <Menu.Item onSelect={() => setDeletingTask(activeTask)}>
                    <div className="flex items-center gap-2 text-[13px] text-danger">
                      <Trash className="size-4 text-danger" />
                      <span>删除</span>
                    </div>
                  </Menu.Item>
                </Menu.Content>
              </Menu>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[700px] space-y-6 px-6 py-8 sm:px-10">
                {/* 配置摘要卡片 */}
                <div
                  style={{
                    backgroundColor: 'var(--se-card-bg)',
                    borderColor: 'var(--se-divider)',
                  }}
                  className="overflow-hidden rounded-[14px] border"
                >
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="flex items-center justify-between gap-4 border-b px-4 py-3.5"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-primary">启用状态</div>
                      <div className="mt-0.5 text-[12px] text-tertiary">
                        {activeTask.status === 'active'
                          ? activeTask.nextRunLabel
                          : activeTask.status === 'paused'
                            ? 'Paused'
                            : 'Completed'}
                      </div>
                    </div>
                    <IosSwitch
                      checked={activeTask.status === 'active'}
                      label="切换定时任务启停"
                      onChange={() => toggleTaskStatus(teamKey, activeTask.id)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 px-4 py-3.5 text-[13px] sm:grid-cols-4">
                    <div>
                      <div className="text-[11.5px] text-tertiary">关联项目</div>
                      <div className="mt-1 truncate font-medium text-primary">
                        {activeTask.projectName}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] text-tertiary">任务类型</div>
                      <div className="mt-1 font-medium text-primary">
                        {TASK_KIND_LABEL[activeTask.kind]}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] text-tertiary">执行计划</div>
                      <div className="mt-1 font-medium text-primary">
                        {formatFrequencyDetail(activeTask)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] text-tertiary">投递方式</div>
                      <div className="mt-1 font-medium text-primary">
                        {deliveryLabel(activeTask.deliveryChannel)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 执行指令 */}
                <div>
                  <div className="mb-2 text-[13px] font-medium text-primary">任务指令</div>
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="rounded-[14px] border px-4 py-3.5 text-[13.5px] leading-[1.7] text-secondary whitespace-pre-wrap"
                  >
                    {activeTask.prompt}
                  </div>
                </div>

                {/* 最近运行记录 */}
                <div>
                  <div className="mb-2 text-[13px] font-medium text-primary">
                    最近运行记录（{activeTask.recentRuns.length}）
                  </div>
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="overflow-hidden rounded-[14px] border"
                  >
                    {activeTask.recentRuns.length === 0 ? (
                      <div className="px-4 py-6 text-center text-[13px] text-tertiary">
                        尚无执行记录
                      </div>
                    ) : (
                      activeTask.recentRuns.map((run, idx) => (
                        <div
                          key={run.id}
                          style={{ borderColor: 'var(--se-divider)' }}
                          className={`px-4 py-3.5 ${
                            idx < activeTask.recentRuns.length - 1 ? 'border-b' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[12px]">
                            <span
                              style={{ color: 'var(--se-tl-green-accent)' }}
                              className="inline-flex items-center gap-1.5 font-medium"
                            >
                              <span
                                style={{ backgroundColor: 'var(--se-tl-green-accent)' }}
                                className="size-1.5 rounded-full"
                              />
                              <span>执行成功</span>
                            </span>
                            <span className="text-tertiary tabular-nums">{run.ranAt}</span>
                          </div>
                          <p className="mt-1.5 text-[13px] leading-[1.6] text-secondary">
                            {run.summary}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : section === 'decisions' ? (
          /* ===================== 主列表：项目待决议 ===================== */
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1040px] px-6 pt-8 pb-12 sm:px-10">
              {/* 顶栏 */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <h1 className="shrink-0 text-[24px] font-semibold tracking-tight text-primary">
                    Decisions
                  </h1>
                  {selectedProject && (
                    <span
                      style={{
                        backgroundColor: 'var(--se-row-active)',
                        color: 'var(--se-sidebar-title)',
                      }}
                      className="inline-flex h-7 max-w-[260px] items-center gap-1.5 rounded-full pl-2.5 pr-1.5 text-[13px] font-medium"
                    >
                      {selectedProject === GENERAL_SCOPE_TAG ? (
                        <Globe className="size-[13px] shrink-0 text-secondary" />
                      ) : (
                        <Folder className="size-[13px] shrink-0 text-secondary" />
                      )}
                      <span className="truncate">{selectedProject}</span>
                      <button
                        type="button"
                        aria-label="取消项目筛选"
                        onClick={() => setSelectedProject(null)}
                        className="flex size-4 shrink-0 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <CloseBold className="size-[10px]" />
                      </button>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <Menu>
                    <Menu.Trigger>
                      <button
                        type="button"
                        aria-label="按来源筛选"
                        title="按来源筛选"
                        style={{
                          backgroundColor: hasActiveDecisionFilter ? 'var(--se-row-active)' : undefined,
                          color: hasActiveDecisionFilter
                            ? 'var(--se-sidebar-title)'
                            : 'var(--color-text-secondary)',
                        }}
                        className="relative flex size-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <Filter className="size-[15px]" />
                        {hasActiveDecisionFilter && (
                          <span
                            style={{ backgroundColor: 'var(--se-link-color)' }}
                            className="absolute top-1.5 right-1.5 size-1.5 rounded-full"
                          />
                        )}
                      </button>
                    </Menu.Trigger>
                    <Menu.Content align="end" sideOffset={6} width={164} minWidth={164}>
                      {(
                        [
                          { value: 'all', label: 'All' },
                          { value: 'document', label: '文档' },
                          { value: 'meeting', label: '会议纪要' },
                          { value: 'group_chat', label: '群聊记录' },
                          { value: 'auto_rule', label: '自动规则' },
                        ] as Array<{ value: DecisionSourceFilter; label: string }>
                      ).map((opt) => (
                        <Menu.Item
                          key={opt.value}
                          onSelect={() => setDecisionSourceFilter(opt.value)}
                        >
                          <div className="flex w-full items-center justify-between text-[13px]">
                            <span>{opt.label}</span>
                            {decisionSourceFilter === opt.value && <Check className="size-3.5" />}
                          </div>
                        </Menu.Item>
                      ))}
                    </Menu.Content>
                  </Menu>

                  <div className="w-[210px] sm:w-[250px]">
                    <Input
                      pill
                      size="lg"
                      variant="outline"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search"
                      startAdornment={<Search className="size-[15px] text-tertiary" />}
                      endAdornment={
                        searchQuery ? (
                          <button
                            type="button"
                            aria-label="清空搜索"
                            onClick={() => setSearchQuery('')}
                            className="flex items-center text-tertiary hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[12px]" />
                          </button>
                        ) : undefined
                      }
                    />
                  </div>
                </div>
              </div>

              {/* 状态切换：待处理 / 已处理 */}
              <div className="mt-5 flex items-center gap-1 select-none">
                {(
                  [
                    { key: 'pending', label: '待处理', count: pendingDecisions.length },
                    { key: 'resolved', label: '已处理', count: resolvedDecisions.length },
                  ] as Array<{ key: DecisionTab; label: string; count: number }>
                ).map((tab) => {
                  const active = decisionTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setDecisionTab(tab.key)}
                      style={{
                        backgroundColor: active ? 'var(--se-row-active)' : 'transparent',
                        color: active ? 'var(--se-sidebar-title)' : 'var(--color-text-secondary)',
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                    >
                      <span>{tab.label}</span>
                      <span className="text-[12px] text-tertiary tabular-nums">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              {/* 平铺决议列表 */}
              <div className="mt-5">
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="hidden items-center gap-6 border-b pb-2.5 text-[12px] font-medium text-tertiary md:flex"
                >
                  <div className="min-w-0 flex-1">Decision</div>
                  <div className="w-[164px] shrink-0">Votes</div>
                  <div className="w-[164px] shrink-0 text-right">
                    {decisionTab === 'pending' ? 'Action' : 'Status'}
                  </div>
                </div>

                {isDecisionsApi && decisionsLoading && !decisionsLoaded ? (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="mt-6 rounded-[16px] border border-dashed py-14 text-center"
                  >
                    <p className="text-[14px] text-tertiary">正在加载决议事项…</p>
                  </div>
                ) : isDecisionsApi && decisionsError && displayedDecisions.length === 0 ? (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="mt-6 rounded-[16px] border border-dashed py-14 text-center"
                  >
                    <p className="text-[14px] text-secondary">{decisionsError}</p>
                    <Button
                      variant="soft"
                      color="secondary"
                      size="sm"
                      pill={false}
                      className="mt-3 rounded-lg"
                      onClick={() => teamKey && void loadDecisions(teamKey)}
                    >
                      重新加载
                    </Button>
                  </div>
                ) : displayedDecisions.length === 0 ? (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="mt-6 rounded-[16px] border border-dashed py-14 text-center"
                  >
                    <p className="text-[14px] text-secondary">
                      {decisionTab === 'pending' ? '当前暂无待处理决议事项' : '暂无已处理的历史决议记录'}
                    </p>
                  </div>
                ) : (
                  <div>
                    {displayedDecisions.map((decision) => {
                      const stats = countDecisionVotes(decision);
                      const myChoice = getMyDecisionChoice(decision, currentUser?.id);
                      const isVoting = Boolean(votingIds[decision.id]);
                      const isAutoApplied =
                        decision.approvalMode === 'auto_policy' &&
                        stats.approveCount === 0 &&
                        stats.rejectCount === 0;
                      const rule = decision.rulePolicy;
                      return (
                        <div
                          key={decision.id}
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="border-b py-1 last:border-b-0"
                        >
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setActiveDecisionId(decision.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setActiveDecisionId(decision.id);
                              }
                            }}
                            className="group -mx-2.5 flex flex-col gap-3 rounded-[10px] px-2.5 py-2.5 transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer outline-none md:flex-row md:items-center md:gap-6"
                          >
                            {/* 决议标题与摘要 */}
                            <div className="flex min-w-0 flex-1 items-center gap-3.5">
                              <div
                                style={{
                                  backgroundColor: 'var(--se-card-bg)',
                                  borderColor: 'var(--se-divider)',
                                }}
                                className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border text-secondary"
                              >
                                <SourceKindIcon kind={decision.sourceKind} className="size-[16px]" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[14px] font-medium leading-snug text-primary">
                                  {decision.title}
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-tertiary">
                                  <span className="tabular-nums">
                                    {decision.createdAt ? `${decision.createdAt} · ` : ''}
                                    {sourceKindLabel(decision.sourceKind)}
                                    {rule ? ` · 仅放行 ${rule.authorizedUserName}` : ''}
                                  </span>
                                  <span
                                    style={{ backgroundColor: 'var(--se-row-active)' }}
                                    className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[11px] text-secondary"
                                  >
                                    {decision.projectName === GENERAL_SCOPE_TAG ? (
                                      <Globe className="size-[9.5px] text-tertiary" />
                                    ) : (
                                      <Folder className="size-[9.5px] text-tertiary" />
                                    )}
                                    <span>{decision.projectName}</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Votes 列 */}
                            <div className="w-full shrink-0 pl-[50px] md:w-[164px] md:pl-0">
                              <div className="text-[13px] text-secondary tabular-nums">
                                {rule && decision.status !== 'pending' && stats.approveCount === 0 && stats.rejectCount === 0
                                  ? rule.replayTruePositive
                                    ? `连续 ${rule.replayTruePositive} 次无误`
                                    : '自动规则'
                                  : isAutoApplied
                                    ? '自动规则'
                                    : `${stats.approveCount} 赞成 · ${stats.rejectCount} 反对`}
                              </div>
                              {decision.status !== 'pending' && decision.resolvedAt && (
                                <div className="mt-0.5 text-[11.5px] text-tertiary tabular-nums">
                                  {decision.resolvedAt}
                                </div>
                              )}
                            </div>

                            {/* 操作 / 结果列 */}
                            <div className="flex shrink-0 items-center justify-end gap-1.5 pl-[50px] md:w-[164px] md:pl-0">
                              {decision.status === 'pending' ? (
                                <>
                                  <Button
                                    variant={myChoice === 'approve' ? 'solid' : 'soft'}
                                    color={myChoice === 'approve' ? 'primary' : 'secondary'}
                                    size="xs"
                                    pill={false}
                                    disabled={isVoting || bot.policyBusy || Boolean(rule && !rule.live)}
                                    className="rounded-lg"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void handleVote(decision, 'approve');
                                    }}
                                  >
                                    {myChoice === 'approve' ? (
                                      <ThumbUpFilled className="size-[13px]" />
                                    ) : (
                                      <ThumbUp className="size-[13px]" />
                                    )}
                                    <span>{myChoice === 'approve' ? '已赞成' : '赞成'}</span>
                                  </Button>
                                  <Button
                                    variant={myChoice === 'reject' ? 'solid' : 'soft'}
                                    color={myChoice === 'reject' ? 'danger' : 'secondary'}
                                    size="xs"
                                    pill={false}
                                    disabled={isVoting || bot.policyBusy}
                                    className="rounded-lg"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void handleVote(decision, 'reject');
                                    }}
                                  >
                                    {myChoice === 'reject' ? (
                                      <ThumbDownFilled className="size-[13px]" />
                                    ) : (
                                      <ThumbDown className="size-[13px]" />
                                    )}
                                    <span>{myChoice === 'reject' ? '已反对' : '反对'}</span>
                                  </Button>
                                </>
                              ) : (
                                <span
                                  style={reviewStatusTone(decision)}
                                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium"
                                >
                                  {reviewStatusLabel(decision)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ===================== 主列表：定时任务（对标 Codex Scheduled 截图） ===================== */
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1040px] px-6 pt-8 pb-12 sm:px-10">
              {/* 顶栏：Scheduled + Filter + Search + + Add */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <h1 className="shrink-0 text-[24px] font-semibold tracking-tight text-primary">
                    Tasks
                  </h1>
                  {selectedProject && (
                    <span
                      style={{
                        backgroundColor: 'var(--se-row-active)',
                        color: 'var(--se-sidebar-title)',
                      }}
                      className="inline-flex h-7 max-w-[260px] items-center gap-1.5 rounded-full pl-2.5 pr-1.5 text-[13px] font-medium"
                    >
                      {selectedProject === GENERAL_SCOPE_TAG ? (
                        <Globe className="size-[13px] shrink-0 text-secondary" />
                      ) : (
                        <Folder className="size-[13px] shrink-0 text-secondary" />
                      )}
                      <span className="truncate">{selectedProject}</span>
                      <button
                        type="button"
                        aria-label="取消项目筛选"
                        onClick={() => setSelectedProject(null)}
                        className="flex size-4 shrink-0 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <CloseBold className="size-[10px]" />
                      </button>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <Menu>
                    <Menu.Trigger>
                      <button
                        type="button"
                        aria-label="筛选定时任务"
                        title="筛选"
                        style={{
                          backgroundColor: hasActiveTaskFilter ? 'var(--se-row-active)' : undefined,
                          color: hasActiveTaskFilter
                            ? 'var(--se-sidebar-title)'
                            : 'var(--color-text-secondary)',
                        }}
                        className="relative flex size-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <Filter className="size-[15px]" />
                        {hasActiveTaskFilter && (
                          <span
                            style={{ backgroundColor: 'var(--se-link-color)' }}
                            className="absolute top-1.5 right-1.5 size-1.5 rounded-full"
                          />
                        )}
                      </button>
                    </Menu.Trigger>
                    <Menu.Content align="end" sideOffset={6} width={176} minWidth={176}>
                      <div className="px-2.5 py-1 text-[11px] font-medium text-tertiary">状态</div>
                      {(
                        [
                          { value: 'all', label: '全部状态' },
                          { value: 'active', label: '运行中' },
                          { value: 'paused', label: '已暂停 (Paused)' },
                          { value: 'completed', label: '已完成 (Completed)' },
                        ] as Array<{ value: TaskStatusFilter; label: string }>
                      ).map((opt) => (
                        <Menu.Item
                          key={opt.value}
                          onSelect={() => setTaskStatusFilter(opt.value)}
                        >
                          <div className="flex w-full items-center justify-between text-[13px]">
                            <span>{opt.label}</span>
                            {taskStatusFilter === opt.value && <Check className="size-3.5" />}
                          </div>
                        </Menu.Item>
                      ))}
                      <Menu.Separator />
                      <div className="px-2.5 py-1 text-[11px] font-medium text-tertiary">类型</div>
                      {(
                        [
                          { value: 'all', label: '全部类型' },
                          { value: 'reminder', label: '定时提醒' },
                          { value: 'digest', label: '定时周报' },
                          { value: 'monitor', label: '变更监测' },
                          { value: 'custom', label: '自定义' },
                        ] as Array<{ value: TaskKindFilter; label: string }>
                      ).map((opt) => (
                        <Menu.Item key={opt.value} onSelect={() => setTaskKindFilter(opt.value)}>
                          <div className="flex w-full items-center justify-between text-[13px]">
                            <span>{opt.label}</span>
                            {taskKindFilter === opt.value && <Check className="size-3.5" />}
                          </div>
                        </Menu.Item>
                      ))}
                    </Menu.Content>
                  </Menu>

                  <div className="w-[200px] sm:w-[250px]">
                    <Input
                      pill
                      size="lg"
                      variant="outline"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search"
                      startAdornment={<Search className="size-[15px] text-tertiary" />}
                      endAdornment={
                        searchQuery ? (
                          <button
                            type="button"
                            aria-label="清空搜索"
                            onClick={() => setSearchQuery('')}
                            className="flex items-center text-tertiary hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[12px]" />
                          </button>
                        ) : undefined
                      }
                    />
                  </div>

                  <Button
                    variant="solid"
                    color="primary"
                    size="lg"
                    pill
                    disabled={isDecisionsApi}
                    title={isDecisionsApi ? '定时任务暂未接入真实后台执行' : '新建定时任务'}
                    onClick={openCreateTaskModal}
                  >
                    <Plus className="size-[15px]" />
                    <span>Add</span>
                  </Button>
                </div>
              </div>

              {/* 极简三列平铺表：Task | Next run | Scheduled */}
              <div className="mt-7">
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex items-center gap-6 border-b pb-2.5 text-[12px] font-medium text-tertiary"
                >
                  <div className="min-w-0 flex-1">Task</div>
                  <div className="w-[152px] shrink-0 sm:w-[176px]">Next run</div>
                  <div className="hidden w-[112px] shrink-0 sm:block">Scheduled</div>
                  <div className="w-8 shrink-0" />
                </div>

                {displayedTasks.length === 0 ? (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="mt-6 rounded-[16px] border border-dashed py-14 text-center"
                  >
                    <p className="text-[14px] text-secondary">
                      {isDecisionsApi ? '定时任务暂未接入真实后台执行' : '暂无匹配的定时任务'}
                    </p>
                    {!isDecisionsApi && (
                      <div className="mt-3">
                        <Button
                          variant="soft"
                          color="secondary"
                          size="sm"
                          pill
                          onClick={openCreateTaskModal}
                        >
                          <Plus className="size-[14px]" />
                          <span>新建定时任务</span>
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {displayedTasks.map((task) => {
                      const isActive = task.status === 'active';
                      const isMenuOpen = openRowMenuId === `task:${task.id}`;
                      return (
                        <div
                          key={task.id}
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="border-b py-1 last:border-b-0"
                        >
                          <div
                            style={{
                              backgroundColor: isMenuOpen ? 'var(--se-row-hover)' : undefined,
                            }}
                            className="group -mx-2.5 flex items-center gap-6 rounded-[10px] px-2.5 py-2.5 transition-[background-color] hover:bg-[var(--se-row-hover)]"
                          >
                            {/* Task 列 */}
                            <button
                              type="button"
                              onClick={() => setActiveTaskId(task.id)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer outline-none"
                            >
                              <span
                                className={`shrink-0 ${
                                  isActive ? 'text-primary' : 'text-secondary opacity-75'
                                }`}
                              >
                                <TaskKindIcon kind={task.kind} className="size-[17px]" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[14px] font-medium text-primary">
                                  {task.title}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[12px] text-tertiary">
                                  <span
                                    style={{ backgroundColor: 'var(--se-row-active)' }}
                                    className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[11px] text-secondary"
                                  >
                                    {task.projectName === GENERAL_SCOPE_TAG ? (
                                      <Globe className="size-[9.5px] text-tertiary" />
                                    ) : (
                                      <Folder className="size-[9.5px] text-tertiary" />
                                    )}
                                    <span>{task.projectName}</span>
                                  </span>
                                  <span className="truncate">{deliveryLabel(task.deliveryChannel)}</span>
                                </div>
                              </div>
                            </button>

                            {/* Next run 列 */}
                            <div
                              className={`w-[152px] shrink-0 truncate text-[13px] tabular-nums sm:w-[176px] ${
                                isActive ? 'text-secondary' : 'text-tertiary'
                              }`}
                            >
                              {task.nextRunLabel}
                            </div>

                            {/* Scheduled 列 */}
                            <div className="hidden w-[112px] shrink-0 truncate text-[13px] text-tertiary sm:block">
                              {formatScheduledLabel(task.frequency)}
                            </div>

                            {/* 行操作菜单（悬停显现，对齐 Space / Team 列表） */}
                            <div
                              className={`flex w-8 shrink-0 justify-end transition-opacity ${
                                isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              <Menu
                                onOpen={() => setOpenRowMenuId(`task:${task.id}`)}
                                onClose={() =>
                                  setOpenRowMenuId((prev) =>
                                    prev === `task:${task.id}` ? null : prev,
                                  )
                                }
                              >
                                <Menu.Trigger>
                                  <button
                                    type="button"
                                    aria-label={`更多操作：${task.title}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-active)] hover:text-primary cursor-pointer outline-none"
                                  >
                                    <DotsHorizontal className="size-[15px]" />
                                  </button>
                                </Menu.Trigger>
                                <Menu.Content
                                  side="bottom"
                                  align="end"
                                  sideOffset={6}
                                  width={136}
                                  minWidth={136}
                                >
                                  {task.status !== 'completed' && (
                                    <Menu.Item onSelect={() => toggleTaskStatus(teamKey, task.id)}>
                                      <div className="flex items-center gap-2 text-[13px]">
                                        {isActive ? (
                                          <Pause className="size-4 text-secondary" />
                                        ) : (
                                          <Play className="size-4 text-secondary" />
                                        )}
                                        <span>{isActive ? '暂停任务' : '恢复运行'}</span>
                                      </div>
                                    </Menu.Item>
                                  )}
                                  <Menu.Item onSelect={() => openEditTaskModal(task)}>
                                    <div className="flex items-center gap-2 text-[13px]">
                                      <EditPencil className="size-4 text-secondary" />
                                      <span>编辑任务</span>
                                    </div>
                                  </Menu.Item>
                                  <Menu.Item onSelect={() => setDeletingTask(task)}>
                                    <div className="flex items-center gap-2 text-[13px] text-danger">
                                      <Trash className="size-4 text-danger" />
                                      <span>删除</span>
                                    </div>
                                  </Menu.Item>
                                </Menu.Content>
                              </Menu>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===================== 弹窗：Schedule a task（固定尺寸，对齐原版设计） ===================== */}
      {taskModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => {
            setOpenModalMenu(null);
            setTaskModal(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scheduled-task-modal-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="relative flex h-[364px] max-h-[calc(100dvh-2rem)] w-full max-w-[500px] flex-col rounded-[20px] border p-5"
            onClick={(e) => {
              e.stopPropagation();
              setOpenModalMenu(null);
            }}
          >
            {/* 顶栏 */}
            <div className="flex shrink-0 items-center justify-between gap-3">
              <h2
                id="scheduled-task-modal-title"
                className="text-[15.5px] font-semibold text-primary"
              >
                {taskModal.editingId ? 'Edit task' : 'Schedule a task'}
              </h2>
              <Button
                variant="ghost"
                color="secondary"
                size="xs"
                uniform
                pill={false}
                aria-label="关闭弹窗"
                onClick={() => {
                  setOpenModalMenu(null);
                  setTaskModal(null);
                }}
                className="-mr-1 rounded-md text-secondary hover:text-primary"
              >
                <CloseBold className="size-[13px]" />
              </Button>
            </div>

            {/* 主体内容：不裁剪内部弹层，保持固定弹窗尺寸 */}
            <div className="mt-4 flex flex-1 flex-col">
              {/* Instructions 输入框 */}
              <textarea
                autoFocus
                aria-label="Instructions"
                value={taskModal.prompt}
                onChange={(e) =>
                  setTaskModal((prev) => (prev ? { ...prev, prompt: e.target.value } : null))
                }
                placeholder="Instructions..."
                style={{
                  borderColor: 'var(--se-divider)',
                }}
                className="block h-[120px] w-full resize-none rounded-[14px] border bg-transparent px-3.5 py-3 text-[14px] leading-[1.6] text-primary outline-none placeholder:text-tertiary focus:border-[var(--alpha-30)]"
              />

              {/* Repeat / Time 分组设置卡 */}
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="mt-3.5 rounded-[14px] border"
              >
                {/* Repeat 行 */}
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex h-[46px] items-center justify-between gap-3 border-b px-4"
                >
                  <span className="text-[13.5px] text-primary">Repeat</span>
                  <ModalDropdown
                    open={openModalMenu === 'repeat'}
                    onToggle={() =>
                      setOpenModalMenu((cur) => (cur === 'repeat' ? null : 'repeat'))
                    }
                    onClose={() => setOpenModalMenu(null)}
                    label={formatScheduledLabel(taskModal.frequency)}
                    options={REPEAT_OPTIONS}
                    value={taskModal.frequency}
                    onSelect={(val) =>
                      setTaskModal((prev) => (prev ? { ...prev, frequency: val } : null))
                    }
                    width={176}
                  />
                </div>

                {/* Time / Every 行（所有频率保持同一 46px 高度） */}
                <div className="flex h-[46px] items-center justify-between gap-3 px-4">
                  <span className="text-[13.5px] text-primary">
                    {taskModal.frequency === 'interval' ? 'Every' : 'Time'}
                  </span>
                  {taskModal.frequency === 'monitoring' ? (
                    <span className="px-1.5 text-[13.5px] text-tertiary">Realtime</span>
                  ) : taskModal.frequency === 'interval' ? (
                    <ModalDropdown
                      open={openModalMenu === 'time'}
                      onToggle={() => setOpenModalMenu((cur) => (cur === 'time' ? null : 'time'))}
                      onClose={() => setOpenModalMenu(null)}
                      label={formatIntervalLabel(taskModal.intervalMinutes)}
                      options={INTERVAL_OPTIONS}
                      value={taskModal.intervalMinutes}
                      onSelect={(val) =>
                        setTaskModal((prev) => (prev ? { ...prev, intervalMinutes: val } : null))
                      }
                      width={168}
                    />
                  ) : (
                    <div className="flex items-center gap-1.5">
                      {taskModal.frequency === 'weekly' && (
                        <ModalDropdown
                          open={openModalMenu === 'sub'}
                          onToggle={() =>
                            setOpenModalMenu((cur) => (cur === 'sub' ? null : 'sub'))
                          }
                          onClose={() => setOpenModalMenu(null)}
                          label={
                            WEEKDAYS.find((w) => w.value === taskModal.weekday)?.label ?? 'Friday'
                          }
                          options={WEEKDAYS}
                          value={taskModal.weekday}
                          onSelect={(val) =>
                            setTaskModal((prev) => (prev ? { ...prev, weekday: val } : null))
                          }
                          width={156}
                        />
                      )}

                      {taskModal.frequency === 'monthly' && (
                        <ModalDropdown
                          open={openModalMenu === 'sub'}
                          onToggle={() =>
                            setOpenModalMenu((cur) => (cur === 'sub' ? null : 'sub'))
                          }
                          onClose={() => setOpenModalMenu(null)}
                          label={`Day ${taskModal.dayOfMonth}`}
                          options={dayOfMonthOptions}
                          value={taskModal.dayOfMonth}
                          onSelect={(val) =>
                            setTaskModal((prev) => (prev ? { ...prev, dayOfMonth: val } : null))
                          }
                          width={140}
                          maxHeight={212}
                          tabular
                        />
                      )}

                      {(taskModal.frequency === 'custom' || taskModal.frequency === 'once') && (
                        <ModalDropdown
                          open={openModalMenu === 'sub'}
                          onToggle={() =>
                            setOpenModalMenu((cur) => (cur === 'sub' ? null : 'sub'))
                          }
                          onClose={() => setOpenModalMenu(null)}
                          label={taskModal.onceDate}
                          options={onceDateOptions}
                          value={taskModal.onceDate}
                          onSelect={(val) =>
                            setTaskModal((prev) => (prev ? { ...prev, onceDate: val } : null))
                          }
                          width={164}
                          maxHeight={212}
                          tabular
                        />
                      )}

                      <ModalDropdown
                        open={openModalMenu === 'time'}
                        onToggle={() =>
                          setOpenModalMenu((cur) => (cur === 'time' ? null : 'time'))
                        }
                        onClose={() => setOpenModalMenu(null)}
                        label={`${taskModal.timeOfDay} China Time`}
                        options={timePresetOptions}
                        value={taskModal.timeOfDay}
                        onSelect={(val) =>
                          setTaskModal((prev) => (prev ? { ...prev, timeOfDay: val } : null))
                        }
                        width={192}
                        maxHeight={212}
                        tabular
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 底部操作行（胶囊按钮，与原版截图一致） */}
            <div className="mt-auto flex shrink-0 items-center justify-end gap-2.5">
              <Button
                variant="soft"
                color="secondary"
                size="md"
                pill
                onClick={() => {
                  setOpenModalMenu(null);
                  setTaskModal(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="md"
                pill
                disabled={!taskModal.prompt.trim()}
                onClick={handleSubmitTaskModal}
              >
                {taskModal.editingId ? 'Save' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {disputing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => { if (!disputeBusy) setDisputing(null); }}>
        <form role="dialog" aria-modal="true" aria-labelledby="dispute-title" className="w-full max-w-[400px] rounded-[16px] border p-5" style={{ backgroundColor: 'var(--se-card-bg)', borderColor: 'var(--se-divider)' }} onClick={e => e.stopPropagation()} onSubmit={async e => {
          e.preventDefault();
          if (disputeBusy || !disputeReason.trim() || !currentUser) return;
          const userId = currentUser.id; const requestedTeam = teamKey;
          setDisputeBusy(true); setDisputeError(null);
          const result = await disputeReview(requestedTeam, disputing.id, disputeReason.trim());
          if (useAuthStore.getState().currentUser?.id !== userId || useTeamStore.getState().activeTeamId !== requestedTeam) return;
          setDisputeBusy(false);
          if (result.error) { setDisputeError(result.error); return; }
          setDisputing(null); setActiveDecisionId(null); setDecisionTab('pending');
          setToastNotice({ text: '已撤销生效并转回待处理核验' });
        }}>
          <h2 id="dispute-title" className="text-[15px] font-semibold text-primary">撤销自动生效</h2>
          <p className="mt-1.5 text-[12.5px] text-secondary">撤销后恢复原规定、暂停该自动规则，并转回待处理重新核验。</p>
          <textarea aria-label="撤销原因" placeholder="补充原因" value={disputeReason} maxLength={1200} required disabled={disputeBusy} onChange={e => setDisputeReason(e.target.value)} className="mt-3.5 w-full rounded-lg border bg-transparent p-3 text-[13px] text-primary placeholder:text-tertiary outline-none" style={{ borderColor: 'var(--se-divider)' }} rows={3} />
          {disputeError && <p role="alert" className="mt-2 text-[12px] text-secondary">{disputeError}</p>}
          <div className="mt-4 flex justify-end gap-2.5"><Button type="button" variant="ghost" color="secondary" disabled={disputeBusy} onClick={() => setDisputing(null)}>取消</Button><Button type="submit" variant="solid" color="primary" disabled={disputeBusy || !disputeReason.trim()}>{disputeBusy ? '处理中…' : '确认撤销'}</Button></div>
        </form>
      </div>}
      {/* ===================== 弹窗：删除定时任务确认 ===================== */}
      {deletingTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDeletingTask(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-primary">Delete task?</h2>
              <Button
                variant="ghost"
                color="secondary"
                size="xs"
                uniform
                pill={false}
                aria-label="关闭弹窗"
                onClick={() => setDeletingTask(null)}
                className="-mr-1 rounded-md text-secondary hover:text-primary"
              >
                <CloseBold className="size-[13px]" />
              </Button>
            </div>
            <p className="mt-2.5 text-[13.5px] leading-[1.6] text-secondary">
              确定删除定时任务 <span className="text-primary">{deletingTask.title}</span> 吗？此操作无法撤销。
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="md"
                pill={false}
                className="rounded-lg"
                onClick={() => setDeletingTask(null)}
              >
                Cancel
              </Button>
              <Button
                variant="soft"
                color="danger"
                size="md"
                pill={false}
                className="rounded-lg"
                onClick={() => {
                  const id = deletingTask.id;
                  deleteTask(teamKey, id);
                  if (activeTaskId === id) setActiveTaskId(null);
                  setDeletingTask(null);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
