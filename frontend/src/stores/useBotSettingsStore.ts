import { create } from 'zustand';
import {
  botSettingsApi,
  type BotSettingsPatch,
  type PolicyAction,
  type PolicyVoteRecord,
  type ProjectPolicy,
} from '@/services/api/botSettingsApi';
import { ApiError } from '@/services/api/httpClient';
import { services } from '@/services/registry';

export type BotAutonomyLevel = 'manual' | 'auto' | 'full_access';

export interface BotCapabilities {
  groupQaZeroLeak: boolean;
  silentChangeMonitor: boolean;
  autoArchiveMeetings: boolean;
  permissionedFileSend: boolean;
  teamMemory: boolean;
  scheduledDigest: boolean;
}

export interface BotTeamSettings {
  autonomyLevel: BotAutonomyLevel;
  capabilities: BotCapabilities;
}

export const DEFAULT_BOT_SETTINGS: BotTeamSettings = {
  autonomyLevel: 'manual',
  capabilities: {
    groupQaZeroLeak: true,
    silentChangeMonitor: true,
    autoArchiveMeetings: true,
    permissionedFileSend: true,
    teamMemory: false,
    scheduledDigest: false,
  },
};

interface BotSettingsState {
  userId: string | null;
  teamId: string | null;
  byTeam: Record<string, BotTeamSettings>;
  revision: number;
  loading: boolean;
  saving: boolean;
  ready: boolean;
  canEdit: boolean;
  ownerProjectIds: string[];
  projectIds: string[];
  notice: string | null;
  policies: ProjectPolicy[];
  policyBusy: boolean;
  policyError: string | null;
  load: (userId: string, teamId: string, canEdit: boolean, projectIds: string[], ownerProjectIds: string[]) => Promise<void>;
  refreshPolicies: () => Promise<void>;
  replayOwnedProjects: () => Promise<void>;
  update: (patch: BotSettingsPatch) => Promise<void>;
  decide: (policy: ProjectPolicy, action: PolicyAction) => Promise<void>;
  votePolicy: (
    policy: ProjectPolicy,
    vote: 'agree' | 'oppose',
    voter?: { userId: string; userName: string; avatarText: string; avatarColor: string },
  ) => Promise<ProjectPolicy | null>;
  setAutonomyLevel: (teamId: string, level: BotAutonomyLevel) => void;
  toggleCapability: (teamId: string, key: keyof BotCapabilities) => void;
}
let epoch = 0;
let sequence = 0;
let policySequence = 0;
const empty = () => ({ userId: null, teamId: null, byTeam: {}, revision: 0, loading: false, saving: false,
  ready: false, canEdit: false, ownerProjectIds: [], projectIds: [], notice: null, policies: [], policyBusy: false, policyError: null });

function buildMockPolicies(projectIds: string[], ownerProjectIds: string[]): ProjectPolicy[] {
  const pick = (preferred: string, fallbackIndex: number) =>
    projectIds.includes(preferred) ? preferred : projectIds[fallbackIndex] ?? projectIds[0] ?? preferred;
  if (projectIds.length === 0) return [];
  const p618 = pick('proj-campaign-618', 0);
  const pFinance = pick('proj-campaign-finance', 1);
  const pAds = pick('proj-search-ads', 2);
  const pQuality = pick('proj-merch-quality', 3);
  const pFlagship = pick('proj-campaign-flagship', 4);
  const all: ProjectPolicy[] = [
    {
      id: 'demo-policy-618-window',
      project_id: p618,
      visibility: 'project',
      authorized_user_id: 'user-proj-b',
      scope_label: '618 大促常规发版窗口调整',
      summary: '常规发版时间窗口微调自动生效。',
      status: 'active',
      replay_metrics: { replay_true_positive: 4, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
    },
    {
      id: 'demo-policy-618-banner',
      project_id: p618,
      visibility: 'project',
      authorized_user_id: 'demo-member-1664ae51b533',
      scope_label: '大促活动页常规文案纠偏',
      summary: '非价格类活动页文案纠偏自动生效。',
      status: 'active',
      replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
    },
    {
      id: 'demo-policy-finance-travel',
      project_id: pFinance,
      visibility: 'project',
      authorized_user_id: 'user-owner',
      scope_label: '差旅住宿常规标准微调',
      summary: '差旅住宿常规标准更新自动生效。',
      status: 'active',
      replay_metrics: { replay_true_positive: 5, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
    },
    {
      id: 'demo-policy-ads-bid',
      project_id: pAds,
      visibility: 'project',
      authorized_user_id: 'demo-member-1664ae51b533',
      scope_label: '搜索投放常规出价系数微调',
      summary: '日常投放出价系数微调自动生效。',
      status: 'active',
      replay_metrics: { replay_true_positive: 4, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
    },
    {
      id: 'demo-policy-quality-sample',
      project_id: pQuality,
      visibility: 'project',
      authorized_user_id: 'demo-member-214303487fb6',
      scope_label: '商品质检抽检比例调整',
      summary: '常规商品质检抽检比例调整自动生效。',
      status: 'active',
      replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
    },
    {
      id: 'demo-policy-proposed-rush',
      project_id: pFinance,
      visibility: 'project',
      authorized_user_id: 'demo-member-214303487fb6',
      scope_label: '投放素材常规加急费（≤ 5,000 元）',
      summary: '同类加急费调整已连续 3 次核验无误，建议转为自动生效。',
      status: 'proposed',
      replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
      agree_count: 1,
      oppose_count: 0,
      net_votes: 1,
      required_net_votes: 2,
      my_vote: null,
      votes: [
        {
          user_id: 'user-proj-b',
          user_name: '程晓',
          avatar_text: '程',
          avatar_color: 'info',
          vote: 'agree',
          voted_at: '2026-12-18 11:20',
        },
      ],
    },
    {
      id: 'demo-policy-proposed-flagship',
      project_id: pFlagship,
      visibility: 'project',
      authorized_user_id: 'user-proj-b',
      scope_label: '旗舰店活动排期顺延说明',
      summary: '常规排期顺延更新已连续多次核验无误，建议转为自动生效。',
      status: 'proposed',
      replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
      agree_count: 0,
      oppose_count: 0,
      net_votes: 0,
      required_net_votes: 2,
      my_vote: null,
      votes: [],
    },
    {
      id: 'demo-policy-proposed-618-coupon',
      project_id: p618,
      visibility: 'project',
      authorized_user_id: 'user-proj-b',
      scope_label: '满减券补发常规上限调整',
      summary: '常规满减券补发口径更新已连续核验无误，建议转为自动生效。',
      status: 'proposed',
      replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
      live: true,
      cooldown_cleared_at: null,
      agree_count: 0,
      oppose_count: 0,
      net_votes: 0,
      required_net_votes: 2,
      my_vote: null,
      votes: [],
    },
  ];
  return all.filter((p) => p.visibility === 'project' || ownerProjectIds.includes(p.project_id));
}

function applyMockPolicyVote(
  policy: ProjectPolicy,
  vote: 'agree' | 'oppose',
  voter: { userId: string; userName: string; avatarText: string; avatarColor: string },
): ProjectPolicy {
  if (policy.status !== 'proposed') return policy;
  const existing = policy.votes ?? [];
  const same = existing.some((v) => v.user_id === voter.userId && v.vote === vote);
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const nextVotes: PolicyVoteRecord[] = same
    ? existing.filter((v) => v.user_id !== voter.userId)
    : [
        ...existing.filter((v) => v.user_id !== voter.userId),
        {
          user_id: voter.userId,
          user_name: voter.userName,
          avatar_text: voter.avatarText,
          avatar_color: voter.avatarColor,
          vote,
          voted_at: stamp,
        },
      ];
  const agree = nextVotes.filter((v) => v.vote === 'agree').length;
  const oppose = nextVotes.filter((v) => v.vote === 'oppose').length;
  const net = agree - oppose;
  const threshold = policy.required_net_votes ?? 2;
  const nextStatus: ProjectPolicy['status'] =
    net >= threshold ? 'active' : -net >= threshold ? 'rejected' : 'proposed';
  return {
    ...policy,
    status: nextStatus,
    votes: nextVotes,
    agree_count: agree,
    oppose_count: oppose,
    net_votes: net,
    required_net_votes: threshold,
    my_vote: same ? null : vote,
  };
}

function applyMockPolicyAction(policy: ProjectPolicy, action: PolicyAction): ProjectPolicy {
  if (action === 'approve') return { ...policy, status: 'active' };
  if (action === 'reject') return { ...policy, status: 'rejected' };
  if (action === 'pause') return { ...policy, status: 'paused' };
  if (action === 'resume') return { ...policy, status: 'active' };
  if (action === 'revoke') return { ...policy, status: 'revoked' };
  if (action === 'clear_cooldown') return { ...policy, cooldown_cleared_at: Date.now() };
  return policy;
}

async function readPolicies(projectIds: string[]) {
  const results = await Promise.allSettled(projectIds.map(id => botSettingsApi.policies(id)));
  return {
    policies: results.flatMap(r => r.status === 'fulfilled' ? r.value : []),
    policyError: results.some(r => r.status === 'rejected' && !(r.reason instanceof ApiError && r.reason.status === 404))
      ? '部分项目策略暂未加载，请稍后重试' : null,
  };
}

type SaveCycle = {
  epoch: number; userId: string; teamId: string; confirmed: BotTeamSettings; revision: number;
  pending: BotSettingsPatch; waiters: Array<() => void>; refreshPolicies: boolean;
};
let saveCycle: SaveCycle | null = null;

function mergePatch(first: BotSettingsPatch, last: BotSettingsPatch): BotSettingsPatch {
  return { ...first, ...last, capabilities: { ...first.capabilities, ...last.capabilities } };
}
function applyPatch(settings: BotTeamSettings, patch: BotSettingsPatch): BotTeamSettings {
  return { autonomyLevel: patch.autonomy_level ?? settings.autonomyLevel,
    capabilities: { ...settings.capabilities, ...patch.capabilities } };
}
function acknowledged(settings: { autonomy_level: BotAutonomyLevel; capabilities: BotCapabilities }): BotTeamSettings {
  return { autonomyLevel: settings.autonomy_level, capabilities: { ...DEFAULT_BOT_SETTINGS.capabilities, ...settings.capabilities } };
}
function discardSave() {
  const previous = saveCycle; saveCycle = null;
  previous?.waiters.splice(0).forEach(resolve => resolve());
}

async function saveInBackground(cycle: SaveCycle, get: () => BotSettingsState, set: (state: Partial<BotSettingsState>) => void) {
  const valid = () => saveCycle === cycle && cycle.epoch === epoch
    && get().userId === cycle.userId && get().teamId === cycle.teamId;
  try {
    while (valid() && (cycle.pending.autonomy_level !== undefined || Object.keys(cycle.pending.capabilities ?? {}).length)) {
      if (!get().canEdit) break;
      const patch = cycle.pending; cycle.pending = {};
      const result = await botSettingsApi.update(cycle.teamId, patch, cycle.revision);
      if (!valid()) return;
      cycle.confirmed = acknowledged(result); cycle.revision = result.revision;
      // Overlay edits queued while this request was pending: an old ACK must
      // never visibly revert the most recent click or lose a different switch.
      set({ byTeam: { [cycle.teamId]: applyPatch(cycle.confirmed, cycle.pending) }, revision: cycle.revision });
    }
  } catch (error) {
    if (!valid()) return;
    cycle.pending = {}; cycle.refreshPolicies = false;
    if (error instanceof ApiError && error.status === 409) {
      // Do not blindly retry another member's change. Temporarily stop edits
      // only during conflict recovery, then expose the actual server version.
      set({ ready: false, byTeam: { [cycle.teamId]: cycle.confirmed } });
      try {
        const latest = await botSettingsApi.get(cycle.teamId);
        if (!valid()) return;
        set({ byTeam: { [cycle.teamId]: acknowledged(latest) }, ready: true, revision: latest.revision,
          notice: '设置已由其他成员更新，已为你刷新，请确认后再修改' });
      } catch {
        if (valid()) set({ ready: false, byTeam: {}, notice: '设置已变更，暂时无法刷新，请稍后重试' });
      }
    } else if (error instanceof ApiError && [401,403,404].includes(error.status)) {
      policySequence += 1;
      set({ canEdit: false, ready: false, byTeam: {}, policies: [], policyBusy: false, notice: '当前权限已变更，请刷新后重试' });
    } else {
      set({ byTeam: { [cycle.teamId]: cycle.confirmed }, revision: cycle.revision,
        notice: '保存失败，已恢复上次确认的设置，请稍后重试' });
    }
  } finally {
    if (valid()) {
      const refresh = cycle.refreshPolicies;
      saveCycle = null; set({ saving: false });
      cycle.waiters.splice(0).forEach(resolve => resolve());
      if (refresh) void get().refreshPolicies();
    }
  }
}

export function clearBotSettingsSession() {
  epoch += 1; sequence += 1; policySequence += 1; discardSave();
  useBotSettingsStore.setState(empty());
}

export const useBotSettingsStore = create<BotSettingsState>((set, get) => ({
  ...empty(),
  async load(userId, teamId, canEdit, projectIds, ownerProjectIds) {
    const changed = get().userId !== userId || get().teamId !== teamId;
    if (changed) { epoch += 1; policySequence += 1; discardSave(); set({ ...empty(), userId, teamId }); }
    set({ canEdit, ownerProjectIds, projectIds });
    if (!canEdit && saveCycle) {
      const confirmed = saveCycle.confirmed; discardSave();
      set({ saving: false, byTeam: { [teamId]: confirmed } });
    }
    // A refresh must not invalidate an in-flight mutation of the same scope.
    if (!changed && (get().saving || get().policyBusy)) return;
    const e = epoch; const seq = ++sequence;
    const valid = () => e === epoch && seq === sequence && get().userId === userId && get().teamId === teamId;
    set({ loading: !get().ready, notice: null });
    if (services.mode !== 'api') {
      const nextPolicies = changed || get().policies.length === 0
        ? buildMockPolicies(projectIds, ownerProjectIds)
        : get().policies.filter((p) => p.visibility === 'project' || ownerProjectIds.includes(p.project_id));
      set({
        byTeam: { ...get().byTeam, [teamId]: get().byTeam[teamId] ?? DEFAULT_BOT_SETTINGS },
        policies: nextPolicies,
        ready: true,
        loading: false,
      });
      return;
    }
    try {
      const settings = await botSettingsApi.get(teamId);
      if (!valid()) return;
      if (settings.revision < get().revision) { set({ loading: false }); return; }
      set({ byTeam: { [teamId]: { autonomyLevel: settings.autonomy_level, capabilities: settings.capabilities } },
        revision: settings.revision, loading: false, ready: true });
      await get().refreshPolicies();
    } catch (error) {
      if (!valid()) return;
      set({ loading: false, ready: false, byTeam: {}, policies: [], notice: error instanceof ApiError && error.status === 404
        ? '当前无权访问该团队设置' : '设置加载失败，请检查网络后重试' });
    }
  },
  async update(patch) {
    const state = get(); const teamId = state.teamId;
    if (!teamId || !state.userId || !state.ready || !state.canEdit) return;
    const current = state.byTeam[teamId] ?? DEFAULT_BOT_SETTINGS;
    const next = applyPatch(current, patch);
    if (next.autonomyLevel === current.autonomyLevel && Object.keys(next.capabilities).every(
      key => next.capabilities[key as keyof BotCapabilities] === current.capabilities[key as keyof BotCapabilities])) return;
    sequence += 1; // Fence a pre-click focus/settings GET, not policy requests.
    if (services.mode !== 'api') {
      set({ byTeam: { [teamId]: next } }); return;
    }
    const start = saveCycle === null;
    if (start) saveCycle = { epoch, userId: state.userId, teamId, confirmed: current, revision: state.revision,
      pending: {}, waiters: [], refreshPolicies: false };
    const cycle = saveCycle!;
    cycle.pending = mergePatch(cycle.pending, patch);
    cycle.refreshPolicies ||= patch.autonomy_level !== undefined || patch.capabilities?.teamMemory !== undefined;
    const finished = new Promise<void>(resolve => cycle.waiters.push(resolve));
    set({ byTeam: { [teamId]: next }, saving: true, notice: null });
    if (start) void saveInBackground(cycle, get, set);
    return finished;
  },
  async refreshPolicies() {
    const state = get();
    if (services.mode !== 'api' || !state.teamId || !state.userId || !state.ready || state.saving || state.policyBusy) return;
    const e = epoch; const seq = ++policySequence;
    const valid = () => e === epoch && seq === policySequence && get().userId === state.userId && get().teamId === state.teamId;
    const revision = state.revision;
    const policyState = await readPolicies(state.projectIds);
    if (valid() && get().revision === revision && !get().saving) set(policyState);
  },
  async replayOwnedProjects() {
    const state = get();
    const owned = state.projectIds.filter(id => state.ownerProjectIds.includes(id));
    if (!state.teamId || !state.userId || !state.ready || state.loading || state.saving || state.policyBusy || owned.length === 0) return;
    if (services.mode !== 'api') {
      const candidateId = 'demo-policy-scanned-candidate';
      const exists = state.policies.some(p => p.id === candidateId);
      if (exists) {
        set({ policyError: '已完成扫描，当前没有新的待批准候选规则' });
        return;
      }
      const targetProject = owned.includes('proj-campaign-618') ? 'proj-campaign-618' : owned[0];
      set({
        policyError: null,
        policies: [
          {
            id: candidateId,
            project_id: targetProject,
            visibility: 'project',
            authorized_user_id: 'user-proj-b',
            scope_label: '活动页常规文案纠偏口径',
            summary: '新扫描发现：程晓发起的活动页常规文案纠偏已连续 3 次全票通过且无反对记录，是否批准后续同类变更自动生效？',
            status: 'proposed',
            replay_metrics: { replay_true_positive: 3, replay_false_allow: 0 },
            live: true,
            cooldown_cleared_at: null,
          },
          ...state.policies,
        ],
      });
      return;
    }
    const e = epoch; const seq = ++policySequence;
    const valid = () => e === epoch && seq === policySequence && get().userId === state.userId && get().teamId === state.teamId;
    set({ policyBusy: true, policyError: null });
    try {
      const replayResults = await Promise.allSettled(owned.map(id => botSettingsApi.replay(id)));
      if (!valid()) return;
      const policyState = await readPolicies(state.projectIds);
      if (!valid()) return;
      const replayFailed = replayResults.some(r => r.status === 'rejected' && !(r.reason instanceof ApiError && r.reason.status === 404));
      set({
        policies: policyState.policies,
        policyError: policyState.policyError ?? (replayFailed ? '部分项目扫描候选失败，请稍后重试' : null),
      });
    } finally {
      if (valid()) set({ policyBusy: false });
    }
  },
  async decide(policy, action) {
    const state = get(); const teamId = state.teamId;
    if (!teamId || !state.ready || state.loading || state.policyBusy || !state.ownerProjectIds.includes(policy.project_id)) return;
    if (services.mode !== 'api') {
      set({
        policyError: null,
        policies: state.policies.map((p) => (p.id === policy.id ? applyMockPolicyAction(p, action) : p)),
      });
      return;
    }
    const e = epoch; const seq = ++policySequence; const valid = () => e === epoch && seq === policySequence;
    set({ policyBusy: true, policyError: null });
    try {
      const result = await botSettingsApi.decide(policy.project_id, policy.id, action);
      if (!valid()) return;
      set({ policies: get().policies.map(p => p.id === policy.id ? { ...p, ...result } : p) });
    } catch (error) {
      if (!valid()) return;
      set({ policies: get().policies.filter(p => p.project_id !== policy.project_id), policyError:
        error instanceof ApiError && (error.status === 404 || error.status === 409) ? '策略状态或权限已变更，请刷新后重试' : '策略操作未确认，请刷新查看最新状态' });
    } finally { if (valid()) { set({ policyBusy: false }); void get().refreshPolicies(); } }
  },
  async votePolicy(policy, vote, voter) {
    const state = get();
    const teamId = state.teamId;
    if (!teamId || !state.userId || !state.ready || state.loading || state.policyBusy) return null;
    if (policy.status !== 'proposed') return null;
    if (services.mode !== 'api') {
      const info = voter ?? { userId: state.userId, userName: '我', avatarText: '我', avatarColor: 'primary' };
      const updated = applyMockPolicyVote(policy, vote, info);
      set({
        policyError: null,
        policies: state.policies.map((p) => (p.id === policy.id ? updated : p)),
      });
      return updated;
    }
    const e = epoch; const seq = ++policySequence; const valid = () => e === epoch && seq === policySequence;
    set({ policyBusy: true, policyError: null });
    try {
      const result = policy.my_vote === vote
        ? await botSettingsApi.withdrawPolicyVote(policy.project_id, policy.id)
        : await botSettingsApi.votePolicy(policy.project_id, policy.id, vote);
      if (!valid()) return null;
      set({ policies: get().policies.map(p => p.id === policy.id ? { ...p, ...result } : p) });
      return result;
    } catch (error) {
      if (!valid()) return null;
      set({
        policyError: error instanceof ApiError && (error.status === 404 || error.status === 409)
          ? '规则状态或权限已变更，请刷新后重试'
          : '投票操作未确认，请稍后重试',
      });
      return null;
    } finally {
      if (valid()) { set({ policyBusy: false }); void get().refreshPolicies(); }
    }
  },
  setAutonomyLevel(teamId, level) {
    if (get().teamId === teamId) void get().update({ autonomy_level: level });
  },
  toggleCapability(teamId, key) {
    if (get().teamId !== teamId) return;
    const current = get().byTeam[teamId];
    if (current) void get().update({ capabilities: { [key]: !current.capabilities[key] } });
  },
}));
