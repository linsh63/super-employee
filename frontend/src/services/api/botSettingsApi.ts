import { apiRequest } from './httpClient';
import type { BotAutonomyLevel, BotCapabilities } from '@/stores/useBotSettingsStore';

export interface BotSettingsDto {
  team_id: string;
  autonomy_level: BotAutonomyLevel;
  capabilities: BotCapabilities;
  revision: number;
}
export interface BotSettingsPatch {
  autonomy_level?: BotAutonomyLevel;
  capabilities?: Partial<BotCapabilities>;
}
export type PolicyAction = 'approve' | 'reject' | 'pause' | 'resume' | 'revoke' | 'clear_cooldown';
export interface PolicyVoteRecord {
  user_id: string;
  user_name: string;
  avatar_text: string;
  avatar_color: string;
  vote: 'agree' | 'oppose';
  voted_at: string;
}
export interface ProjectPolicy {
  id: string;
  project_id: string;
  visibility: 'project' | 'owners';
  authorized_user_id: string;
  scope_label: string;
  summary: string;
  status: 'proposed' | 'active' | 'paused' | 'tripped' | 'rejected' | 'revoked';
  replay_metrics: { replay_true_positive?: number; replay_false_allow?: number };
  live: boolean;
  cooldown_cleared_at: number | null;
  agree_count?: number;
  oppose_count?: number;
  net_votes?: number;
  required_net_votes?: number;
  votes?: PolicyVoteRecord[];
  my_vote?: 'agree' | 'oppose' | null;
}

function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pvote_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export const botSettingsApi = {
  get: (teamId: string) => apiRequest<BotSettingsDto>(`/teams/${encodeURIComponent(teamId)}/bot-settings`, { cache: 'no-store' }),
  update: (teamId: string, patch: BotSettingsPatch, revision: number) => apiRequest<BotSettingsDto>(`/teams/${encodeURIComponent(teamId)}/bot-settings`, {
    method: 'PUT', body: JSON.stringify({ ...patch, expected_revision: revision }),
  }),
  policies: async (projectId: string) => (await apiRequest<{ items: ProjectPolicy[] }>(`/projects/${encodeURIComponent(projectId)}/autonomy/policies`, { cache: 'no-store' })).items,
  replay: async (projectId: string) => (await apiRequest<{ items: ProjectPolicy[] }>(`/projects/${encodeURIComponent(projectId)}/autonomy/replay`, {
    method: 'POST', body: JSON.stringify({}),
  })).items,
  decide: (projectId: string, policyId: string, action: PolicyAction) => apiRequest<ProjectPolicy>(`/projects/${encodeURIComponent(projectId)}/autonomy/policies/${encodeURIComponent(policyId)}/decision`, {
    method: 'POST', body: JSON.stringify({ action }),
  }),
  votePolicy: (projectId: string, policyId: string, vote: 'agree' | 'oppose') => apiRequest<ProjectPolicy>(
    `/projects/${encodeURIComponent(projectId)}/autonomy/policies/${encodeURIComponent(policyId)}/votes`,
    { method: 'POST', body: JSON.stringify({ vote, request_id: generateRequestId() }) },
  ),
  withdrawPolicyVote: (projectId: string, policyId: string) => apiRequest<ProjectPolicy>(
    `/projects/${encodeURIComponent(projectId)}/autonomy/policies/${encodeURIComponent(policyId)}/votes`,
    { method: 'DELETE' },
  ),
};
