import { ApiError, apiRequest } from '@/services/api/httpClient';
import type { IScheduledService } from '@/services/contracts/core';
import type {
  ScheduledDecision,
  ScheduledDecisionChoice,
  ScheduledDecisionSourceKind,
  ScheduledDecisionStatus,
  ScheduledDecisionVote,
  TeamMember,
} from '@/types/domain';

interface BackendReviewVoteDto {
  user_id: string;
  user_name: string;
  avatar_text?: string;
  avatar_color?: string;
  vote: 'agree' | 'oppose';
  voted_at: string;
}

interface BackendReviewDto {
  id: string;
  team_id: string;
  project_id: string;
  project_name?: string;
  source_id: string;
  source_kind?: string;
  source_title?: string;
  source_space_item_id?: string | null;
  statement: string;
  quote: string;
  subject: string;
  content_digest: string;
  status: string;
  error?: string | null;
  version_id?: string | null;
  queued_at: string;
  reviewed_at?: string | null;
  agree_count: number;
  oppose_count: number;
  net_votes: number;
  required_net_votes?: number;
  evidence_count?: number;
  votes?: BackendReviewVoteDto[];
  my_vote?: 'agree' | 'oppose' | null;
  candidate_status?: string | null;
  candidate_indexed?: boolean;
  published_source_id?: string | null;
  approval_mode?: 'manual_vote' | 'auto_policy';
  policy_id?: string | null;
  auto_approval_state?: string | null;
  disputed_at?: string | null;
  disputed_by?: string | null;
  dispute_reason?: string | null;
  impact_warnings?: Array<{ source_id: string; name?: string; summary: string; hop_distance?: number }>;
}

interface BackendReviewListDto {
  items: BackendReviewDto[];
  next_cursor: string | null;
}

const VALID_AVATAR_COLORS = new Set<TeamMember['avatarColor']>([
  'primary',
  'secondary',
  'success',
  'info',
  'discovery',
  'danger',
]);

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIsoToMinute(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function normalizeAvatarColor(raw?: string): TeamMember['avatarColor'] {
  if (raw && VALID_AVATAR_COLORS.has(raw as TeamMember['avatarColor'])) {
    return raw as TeamMember['avatarColor'];
  }
  return 'primary';
}

function normalizeSourceKind(raw?: string): ScheduledDecisionSourceKind {
  if (raw === 'group_chat' || raw === 'meeting' || raw === 'document' || raw === 'auto_rule') return raw;
  if (raw === 'policy' || raw === 'autonomy_policy') return 'auto_rule';
  return 'document';
}

function sourceKindLabel(kind: ScheduledDecisionSourceKind): string {
  if (kind === 'meeting') return '会议纪要';
  if (kind === 'group_chat') return '群聊记录';
  if (kind === 'auto_rule') return '自动规则';
  return '文档';
}

function normalizeStatus(raw: string): ScheduledDecisionStatus {
  if (raw === 'approved' || raw === 'rejected' || raw === 'superseded') return raw;
  return 'pending';
}

function mapChoice(raw?: 'agree' | 'oppose' | null): ScheduledDecisionChoice | null {
  if (raw === 'agree') return 'approve';
  if (raw === 'oppose') return 'reject';
  return null;
}

function mapVote(dto: BackendReviewVoteDto): ScheduledDecisionVote {
  const userName = dto.user_name || dto.user_id.slice(0, 8);
  return {
    userId: dto.user_id,
    userName,
    avatarText: dto.avatar_text || userName.slice(0, 1) || '?',
    avatarColor: normalizeAvatarColor(dto.avatar_color),
    choice: dto.vote === 'agree' ? 'approve' : 'reject',
    votedAt: formatIsoToMinute(dto.voted_at),
  };
}

export function mapReviewDto(dto: BackendReviewDto): ScheduledDecision {
  const sourceKind = normalizeSourceKind(dto.source_kind);
  const statement = (dto.statement ?? '').trim();
  const subject = (dto.subject ?? '').trim();
  const title = statement || subject || '待决议变更事项';
  const summary = subject && subject !== title ? subject : '';
  return {
    id: dto.id,
    teamId: dto.team_id,
    projectId: dto.project_id,
    projectName: dto.project_name || dto.project_id,
    title,
    summary,
    sourceKind,
    sourceLabel: sourceKindLabel(sourceKind),
    sourceTitle: dto.source_title || subject || '原始来源',
    sourceSnippet: dto.quote || '',
    sourceSpaceItemId: dto.source_space_item_id || undefined,
    approvalThreshold: dto.required_net_votes ?? 2,
    status: normalizeStatus(dto.status),
    votes: (dto.votes ?? []).map(mapVote),
    createdAt: formatIsoToMinute(dto.queued_at),
    resolvedAt: dto.reviewed_at ? formatIsoToMinute(dto.reviewed_at) : undefined,
    contentDigest: dto.content_digest,
    sourceId: dto.source_id,
    agreeCount: dto.agree_count,
    opposeCount: dto.oppose_count,
    netVotes: dto.net_votes,
    myVote: mapChoice(dto.my_vote),
    evidenceCount: dto.evidence_count,
    candidateStatus: dto.candidate_status ?? null,
    candidateIndexed: dto.candidate_indexed ?? true,
    publishedSourceId: dto.published_source_id ?? null,
    approvalMode: dto.approval_mode ?? 'manual_vote',
    policyId: dto.policy_id ?? null,
    autoApprovalState: dto.auto_approval_state ?? null,
    disputedAt: dto.disputed_at ?? null,
    disputedBy: dto.disputed_by ?? null,
    disputeReason: dto.dispute_reason ?? null,
    impactWarnings: (dto.impact_warnings ?? []).map(w => ({ sourceId: w.source_id, name: w.name, summary: w.summary, hopDistance: w.hop_distance })),
  };
}

function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vote_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

async function fetchReviewsByStatus(
  teamId: string,
  status: 'pending' | 'reviewed',
): Promise<BackendReviewDto[]> {
  const collected: BackendReviewDto[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 20; page += 1) {
    const params = new URLSearchParams({ status, limit: '100' });
    if (cursor) params.set('cursor', cursor);
    const res = await apiRequest<BackendReviewListDto>(
      `/teams/${encodeURIComponent(teamId)}/schedule/reviews?${params.toString()}`,
      { cache: 'no-store' },
    );
    collected.push(...res.items);
    if (!res.next_cursor) break;
    cursor = res.next_cursor;
  }
  return collected;
}

export function describeScheduledApiError(error: unknown): { message: string; shouldReload: boolean } {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'review_index_not_ready':
        return { message: '该候选正在完成索引，请稍后再试', shouldReload: true };
      case 'already_disputed':
        return { message: '该记录已撤销，正在刷新', shouldReload: true };
      case 'review_not_auto_approved':
        return { message: '仅自动生效的记录支持撤销，正在刷新', shouldReload: true };
      case 'review_locked':
        return { message: '该决议已完成并锁定，无法修改表态', shouldReload: true };
      case 'stale_review_base':
        return { message: '关联规则已有新版本，当前审单已过期', shouldReload: true };
      case 'review_content_changed':
        return { message: '原来源或审单内容已更新，正在刷新', shouldReload: true };
      default:
        if (error.status === 404) {
          return { message: '该决议事项已失效或当前无权访问', shouldReload: true };
        }
        return { message: '操作失败，请稍后重试', shouldReload: false };
    }
  }
  return { message: '网络异常，请稍后重试', shouldReload: false };
}

export const scheduledApi: IScheduledService = {
  async disputeReview(reviewId, reason) {
    return apiRequest(`/schedule/reviews/${encodeURIComponent(reviewId)}/dispute`, { method: 'POST', body: JSON.stringify({ reason }) });
  },
  async listDecisions(teamId: string): Promise<ScheduledDecision[]> {
    const [pending, reviewed] = await Promise.all([
      fetchReviewsByStatus(teamId, 'pending'),
      fetchReviewsByStatus(teamId, 'reviewed'),
    ]);
    const seen = new Set<string>();
    const merged: ScheduledDecision[] = [];
    for (const item of [...pending, ...reviewed]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(mapReviewDto(item));
    }
    return merged;
  },

  async getDecision(reviewId: string): Promise<ScheduledDecision> {
    const dto = await apiRequest<BackendReviewDto>(
      `/schedule/reviews/${encodeURIComponent(reviewId)}`,
      { cache: 'no-store' },
    );
    return mapReviewDto(dto);
  },

  async voteDecision(
    reviewId: string,
    choice: ScheduledDecisionChoice,
    contentDigest: string,
  ): Promise<ScheduledDecision> {
    const dto = await apiRequest<BackendReviewDto>(
      `/schedule/reviews/${encodeURIComponent(reviewId)}/votes`,
      {
        method: 'POST',
        body: JSON.stringify({
          vote: choice === 'approve' ? 'agree' : 'oppose',
          content_digest: contentDigest,
          request_id: generateRequestId(),
        }),
      },
    );
    return mapReviewDto(dto);
  },

  async withdrawDecisionVote(
    reviewId: string,
    contentDigest?: string,
  ): Promise<ScheduledDecision> {
    const query = contentDigest ? `?content_digest=${encodeURIComponent(contentDigest)}` : '';
    const dto = await apiRequest<BackendReviewDto>(
      `/schedule/reviews/${encodeURIComponent(reviewId)}/votes${query}`,
      { method: 'DELETE' },
    );
    return mapReviewDto(dto);
  },
};
