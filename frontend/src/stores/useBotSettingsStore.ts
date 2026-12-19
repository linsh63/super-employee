import { create } from 'zustand';
import { botSettingsApi, type BotSettingsPatch, type PolicyAction, type ProjectPolicy } from '@/services/api/botSettingsApi';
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
  update: (patch: BotSettingsPatch) => Promise<void>;
  decide: (policy: ProjectPolicy, action: PolicyAction) => Promise<void>;
  setAutonomyLevel: (teamId: string, level: BotAutonomyLevel) => void;
  toggleCapability: (teamId: string, key: keyof BotCapabilities) => void;
}
let epoch = 0;
let sequence = 0;
const empty = () => ({ userId: null, teamId: null, byTeam: {}, revision: 0, loading: false, saving: false,
  ready: false, canEdit: false, ownerProjectIds: [], projectIds: [], notice: null, policies: [], policyBusy: false, policyError: null });

async function readPolicies(projectIds: string[]) {
  const results = await Promise.allSettled(projectIds.map(id => botSettingsApi.policies(id)));
  return {
    policies: results.flatMap(r => r.status === 'fulfilled' ? r.value : []),
    policyError: results.some(r => r.status === 'rejected' && !(r.reason instanceof ApiError && r.reason.status === 404))
      ? '部分项目策略暂未加载，请稍后重试' : null,
  };
}

export function clearBotSettingsSession() {
  epoch += 1; sequence += 1;
  useBotSettingsStore.setState(empty());
}

export const useBotSettingsStore = create<BotSettingsState>((set, get) => ({
  ...empty(),
  async load(userId, teamId, canEdit, projectIds, ownerProjectIds) {
    const changed = get().userId !== userId || get().teamId !== teamId;
    if (changed) { epoch += 1; set({ ...empty(), userId, teamId }); }
    set({ canEdit, ownerProjectIds, projectIds });
    // A refresh must not invalidate an in-flight mutation of the same scope.
    if (!changed && (get().saving || get().policyBusy)) return;
    const e = epoch; const seq = ++sequence;
    const valid = () => e === epoch && seq === sequence && get().userId === userId && get().teamId === teamId;
    set({ loading: true, notice: null });
    if (services.mode !== 'api') {
      set({ byTeam: { ...get().byTeam, [teamId]: get().byTeam[teamId] ?? DEFAULT_BOT_SETTINGS }, ready: true, loading: false });
      return;
    }
    try {
      const settings = await botSettingsApi.get(teamId);
      if (!valid()) return;
      if (settings.revision < get().revision) { set({ loading: false }); return; }
      set({ byTeam: { [teamId]: { autonomyLevel: settings.autonomy_level, capabilities: settings.capabilities } },
        revision: settings.revision, loading: false, ready: true });
      const policyState = await readPolicies(projectIds);
      if (valid()) set(policyState);
    } catch (error) {
      if (!valid()) return;
      set({ loading: false, ready: false, byTeam: {}, policies: [], notice: error instanceof ApiError && error.status === 404
        ? '当前无权访问该团队设置' : '设置加载失败，请检查网络后重试' });
    }
  },
  async update(patch) {
    const state = get(); const teamId = state.teamId;
    if (!teamId || !state.userId || !state.ready || !state.canEdit || state.loading || state.saving || state.policyBusy) return;
    const e = epoch; const seq = ++sequence;
    const valid = () => epoch === e && sequence === seq;
    if (services.mode !== 'api') {
      const current = state.byTeam[teamId] ?? DEFAULT_BOT_SETTINGS;
      set({ byTeam: { [teamId]: { autonomyLevel: patch.autonomy_level ?? current.autonomyLevel,
        capabilities: { ...current.capabilities, ...patch.capabilities } } } });
      return;
    }
    set({ saving: true, notice: null });
    try {
      const result = await botSettingsApi.update(teamId, patch, state.revision);
      if (!valid()) return;
      set({ byTeam: { [teamId]: { autonomyLevel: result.autonomy_level, capabilities: result.capabilities } }, revision: result.revision });
      const policyState = await readPolicies(state.projectIds);
      if (valid()) set(policyState);
    } catch (error) {
      if (!valid()) return;
      if (error instanceof ApiError && error.status === 409) {
        try {
          const latest = await botSettingsApi.get(teamId);
          if (!valid()) return;
          set({ byTeam: { [teamId]: { autonomyLevel: latest.autonomy_level, capabilities: latest.capabilities } },
            revision: latest.revision, notice: '设置已由其他成员更新，已为你刷新，请确认后再修改' });
        } catch {
          if (valid()) set({ ready: false, byTeam: {}, notice: '设置已变更，暂时无法刷新，请稍后重试' });
        }
      } else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        set({ canEdit: false, ready: false, byTeam: {}, policies: [], notice: '当前权限已变更，请刷新后重试' });
      } else set({ notice: '保存失败，未更改当前设置，请稍后重试' });
    } finally { if (valid()) set({ saving: false }); }
  },
  async decide(policy, action) {
    const state = get(); const teamId = state.teamId;
    if (!teamId || !state.ready || state.loading || state.saving || state.policyBusy || !state.ownerProjectIds.includes(policy.project_id)) return;
    const e = epoch; const seq = ++sequence; const valid = () => e === epoch && seq === sequence;
    set({ policyBusy: true, policyError: null });
    try {
      await botSettingsApi.decide(policy.project_id, policy.id, action);
      if (!valid()) return;
      const rows = await botSettingsApi.policies(policy.project_id);
      if (!valid()) return;
      set({ policies: [...get().policies.filter(p => p.project_id !== policy.project_id), ...rows] });
    } catch (error) {
      if (!valid()) return;
      set({ policies: get().policies.filter(p => p.project_id !== policy.project_id), policyError:
        error instanceof ApiError && (error.status === 404 || error.status === 409) ? '策略状态或权限已变更，请刷新后重试' : '策略操作未确认，请刷新查看最新状态' });
    } finally { if (valid()) set({ policyBusy: false }); }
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
