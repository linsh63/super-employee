import type { SpaceItem } from '@/types/domain';
import { apiRequest } from './httpClient';
import { services } from '@/services/registry';
import { DEMO_SPACE_ITEMS, DEMO_TEAM } from '@/services/mock/seed/demoSnapshot';

export type GovernanceKind = 'all' | 'docs' | 'gaps';
export type GovernanceOriginMode = 'manual' | 'auto_draft' | 'auto_applied';
export type GovernanceDraftStatus = 'draft' | 'applied' | 'dismissed' | 'superseded_by_newer_version';
export type GovernanceGapStatus = 'open' | 'dismissed' | 'resolved';
export type EntityLifecycleStatus = 'active' | 'verified' | 'deprecated';

export interface GovernanceReplacementRef {
  id: string;
  subject: string;
  relation: string;
  fact: string;
  value: string;
  condition?: string;
  source_ids: string[];
  chunk_ids: string[];
}

export interface GovernanceClause {
  edge_id: string;
  subject: string;
  relation: string;
  value: string;
  fact?: string;
  condition?: string;
  quote?: string;
  effective_status: 'superseded' | 'stale_recheck' | 'expired_ttl';
  stale_reason?: string | null;
  replacement?: GovernanceReplacementRef | null;
  stale_by?: GovernanceReplacementRef | null;
  valid_until?: string | null;
}

export interface GovernanceConflict {
  id: string;
  conflict_kind: string;
  summary: string;
  status: string;
  created_at: string;
}

export interface GovernanceEntity {
  id: string;
  name: string;
  lifecycle_status: EntityLifecycleStatus;
}

export interface GovernanceDraftSummary {
  id: string;
  summary: string;
  origin_mode: GovernanceOriginMode;
  status: GovernanceDraftStatus;
  base_version: number;
}

export interface GovernanceVersionRecord {
  version: number;
  title: string;
  file_name: string;
  created_at: number;
  origin_draft_id: string | null;
  title_recovered?: number;
}

export interface GovernanceDocumentItem {
  id: string;
  team_id: string;
  title: string;
  version: number;
  active_version: number;
  base_digest: string;
  project_ids: string[];
  source_ids: string[];
  updated_at: number;
  can_edit: boolean;
  superseded: GovernanceClause[];
  stale_recheck: GovernanceClause[];
  expired_ttl: GovernanceClause[];
  conflicts: GovernanceConflict[];
  entities: GovernanceEntity[];
  drafts: GovernanceDraftSummary[];
  open_conflict_count: number;
  issue_count: number;
  severity: number;
  versions?: GovernanceVersionRecord[];
}

export interface GovernanceGapItem {
  gap_key: string;
  sample_question: string;
  project_id: string;
  count: number;
  last_asked_at: number;
  status: GovernanceGapStatus;
}

export interface GovernanceQueueResponse {
  docs: GovernanceDocumentItem[];
  gaps: GovernanceGapItem[];
  doc_count: number;
  gap_count: number;
  draft_count: number;
}

export interface GovernanceDraftDetail {
  id: string;
  team_id: string;
  item_id: string;
  base_version: number;
  base_digest: string;
  title: string;
  proposed_content: string;
  proposed_digest: string;
  diff_text: string;
  summary: string;
  origin_mode: GovernanceOriginMode;
  status: GovernanceDraftStatus;
  source_edge_ids: string[];
  proof_sources: Array<{ source_id: string; digest: string }>;
  created_by: string;
  applied_by?: string | null;
  applied_version?: number | null;
  created_at: number;
  updated_at: number;
}

export interface GovernanceApplyResponse {
  id: string;
  status: 'applied';
  applied_version: number;
  task_id: string;
  /** Demo mode only: exact content applied so Space store reflects immediately. */
  _demoContent?: string;
}

export interface GovernanceRollbackResponse {
  id: string;
  version: number;
  task_id: string;
  target_version: number;
  /** Demo mode only: exact restored content so Space store reflects immediately. */
  _demoContent?: string;
  _demoTitle?: string;
}

function generateIdempotencyKey(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface GovernanceRequestOptions { signal?: AbortSignal }

/** Task completion is distinct from a successful write. Timeout keeps the
 * server job intact; the normal revision poll will observe its eventual result. */
export async function waitForGovernanceTask(taskId: string, options: GovernanceRequestOptions & {
  timeoutMs?: number; intervalMs?: number;
} = {}): Promise<SpaceItem | null> {
  if (services.mode !== 'api') return null;
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  if (options.signal?.aborted) controller.abort();
  const timeout = window.setTimeout(() => { timedOut = true; controller.abort(); }, options.timeoutMs ?? 60_000);
  try {
    while (true) {
      controller.signal.throwIfAborted();
      const item = await apiRequest<SpaceItem>(`/space/tasks/${encodeURIComponent(taskId)}`, {
        cache: 'no-store', signal: controller.signal,
      });
      controller.signal.throwIfAborted();
      if (item.ingestState === 'ready') return item;
      await new Promise<void>((resolve, reject) => {
        const cancel = () => { window.clearTimeout(timer); reject(new DOMException('Cancelled', 'AbortError')); };
        const timer = window.setTimeout(() => {
          controller.signal.removeEventListener('abort', cancel); resolve();
        }, options.intervalMs ?? 500);
        controller.signal.addEventListener('abort', cancel, { once: true });
        if (controller.signal.aborted) cancel();
      });
    }
  } catch (error) {
    if (timedOut && !options.signal?.aborted) return null;
    throw error;
  } finally {
    window.clearTimeout(timeout);
    options.signal?.removeEventListener('abort', abort);
  }
}

/* ===================== Demo Mode In-Memory State ===================== */

interface MockDocState {
  doc: GovernanceDocumentItem;
  versions: Array<GovernanceVersionRecord & { content: string }>;
  drafts: GovernanceDraftDetail[];
  /** Stored rule rewrite template so demo compile produces clean real diffs. */
  rewrite: {
    find: string;
    replace: string;
    summary: string;
  };
}

let mockDocs: Map<string, MockDocState> | null = null;
let mockGaps: GovernanceGapItem[] | null = null;

function buildUnifiedDiff(
  title: string,
  baseVersion: number,
  oldText: string,
  newText: string,
): string {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  let start = 0;
  while (start < oldLines.length && start < newLines.length && oldLines[start] === newLines[start]) {
    start += 1;
  }
  let oldEnd = oldLines.length - 1;
  let newEnd = newLines.length - 1;
  while (oldEnd >= start && newEnd >= start && oldLines[oldEnd] === newLines[newEnd]) {
    oldEnd -= 1;
    newEnd -= 1;
  }
  const ctxStart = Math.max(0, start - 2);
  const ctxOldEnd = Math.min(oldLines.length - 1, oldEnd + 2);
  const ctxNewEnd = Math.min(newLines.length - 1, newEnd + 2);
  const out: string[] = [
    `--- v${baseVersion}/${title}`,
    `+++ draft/${title}`,
    `@@ -${ctxStart + 1},${ctxOldEnd - ctxStart + 1} +${ctxStart + 1},${ctxNewEnd - ctxStart + 1} @@`,
  ];
  for (let i = ctxStart; i < start; i += 1) {
    out.push(` ${oldLines[i]}`);
  }
  for (let i = start; i <= oldEnd; i += 1) {
    out.push(`-${oldLines[i]}`);
  }
  for (let i = start; i <= newEnd; i += 1) {
    out.push(`+${newLines[i]}`);
  }
  for (let i = oldEnd + 1; i <= ctxOldEnd; i += 1) {
    out.push(` ${oldLines[i]}`);
  }
  return out.join('\n') + '\n';
}

function ensureMockState() {
  if (mockDocs && mockGaps) return;
  mockDocs = new Map();
  const nowSec = Math.floor(Date.now() / 1000);
  const teamId = DEMO_TEAM.id;

  const doc618 = DEMO_SPACE_ITEMS.find((it) => it.id === 'demo-source-aaef7f8ca90e');
  if (doc618) {
    const oldLine = '2. **限时折扣券**：每日10点/16点发放满减券（满300减50、满500减100），限量抢。';
    const newLine = '2. **限时折扣券**：每日10点/16点/20点发放满减券（满300减50、满500减100、满800减180），限量抢。';
    const proposed = doc618.content.includes(oldLine)
      ? doc618.content.replace(oldLine, newLine)
      : `${doc618.content}\n\n${newLine}`;
    const draftId = 'demo-draft-618-coupon';
    const diffText = buildUnifiedDiff(doc618.title, 1, doc618.content, proposed);
    const clause: GovernanceClause = {
      edge_id: 'demo-edge-618-old',
      subject: '618 限时满减券规则',
      relation: 'coupon_tiers',
      value: '每日 10:00 / 16:00 发放（满300减50、满500减100）',
      quote: oldLine,
      effective_status: 'superseded',
      replacement: {
        id: 'demo-edge-618-new',
        subject: '618 限时满减券规则',
        relation: 'coupon_tiers',
        fact: '618 满减券新增 20:00 场次及满 800 减 180 档位。',
        value: '每日 10:00 / 16:00 / 20:00 发放（满300减50、满500减100、满800减180）',
        source_ids: ['demo-decision-618-coupon'],
        chunk_ids: [],
      },
    };
    const draft: GovernanceDraftDetail = {
      id: draftId,
      team_id: teamId,
      item_id: doc618.id,
      base_version: 1,
      base_digest: 'demo-digest-618-v1',
      title: doc618.title,
      proposed_content: proposed,
      proposed_digest: 'demo-digest-618-v2',
      diff_text: diffText,
      summary: '同步 618 满减券最新场次（新增 20:00）与满 800 减 180 档位',
      origin_mode: 'auto_draft',
      status: 'draft',
      source_edge_ids: ['demo-edge-618-old', 'demo-edge-618-new'],
      proof_sources: [{ source_id: 'demo-decision-618-coupon', digest: 'demo-proof-1' }],
      created_by: 'u-demo-owner',
      created_at: nowSec - 1800,
      updated_at: nowSec - 1800,
    };
    mockDocs.set(doc618.id, {
      doc: {
        id: doc618.id,
        team_id: teamId,
        title: doc618.title,
        version: 1,
        active_version: 1,
        base_digest: 'demo-digest-618-v1',
        project_ids: [doc618.projectId],
        source_ids: [doc618.id],
        updated_at: nowSec - 3600,
        can_edit: true,
        superseded: [clause],
        stale_recheck: [],
        expired_ttl: [],
        conflicts: [],
        entities: [{ id: 'demo-ent-618', name: '618 限时满减券规则', lifecycle_status: 'active' }],
        drafts: [{
          id: draft.id,
          summary: draft.summary,
          origin_mode: draft.origin_mode,
          status: draft.status,
          base_version: draft.base_version,
        }],
        open_conflict_count: 0,
        issue_count: 1,
        severity: 3,
      },
      versions: [{
        version: 1,
        title: doc618.title,
        file_name: doc618.title,
        created_at: nowSec - 86400 * 3,
        origin_draft_id: null,
        content: doc618.content,
      }],
      drafts: [draft],
      rewrite: { find: oldLine, replace: newLine, summary: draft.summary },
    });
  }

  const docPay = DEMO_SPACE_ITEMS.find((it) => it.id === 'demo-source-dfb5986f7e1e');
  if (docPay) {
    const oldLine = '-   大额付款（超过审批权限）需逐级上报。';
    const newLine = '-   大额付款（单笔超过 50,000 元）须经财务总监复核审批。';
    const clause: GovernanceClause = {
      edge_id: 'demo-edge-pay-old',
      subject: '大额付款审批标准',
      relation: 'approval_threshold',
      value: '超过审批权限需逐级上报',
      quote: '大额付款（超过审批权限）需逐级上报。',
      effective_status: 'superseded',
      replacement: {
        id: 'demo-edge-pay-new',
        subject: '大额付款审批标准',
        relation: 'approval_threshold',
        fact: '单笔超过 50,000 元的大额付款须经财务总监复核审批。',
        value: '单笔超过 50,000 元须经财务总监复核审批',
        source_ids: ['demo-decision-pay-threshold'],
        chunk_ids: [],
      },
    };
    mockDocs.set(docPay.id, {
      doc: {
        id: docPay.id,
        team_id: teamId,
        title: docPay.title,
        version: 1,
        active_version: 1,
        base_digest: 'demo-digest-pay-v1',
        project_ids: [docPay.projectId],
        source_ids: [docPay.id],
        updated_at: nowSec - 7200,
        can_edit: true,
        superseded: [clause],
        stale_recheck: [],
        expired_ttl: [],
        conflicts: [],
        entities: [{ id: 'demo-ent-pay', name: '大额付款审批标准', lifecycle_status: 'active' }],
        drafts: [],
        open_conflict_count: 0,
        issue_count: 1,
        severity: 3,
      },
      versions: [{
        version: 1,
        title: docPay.title,
        file_name: docPay.title,
        created_at: nowSec - 86400 * 5,
        origin_draft_id: null,
        content: docPay.content,
      }],
      drafts: [],
      rewrite: {
        find: oldLine,
        replace: newLine,
        summary: '更新大额付款审批阈值为单笔超过 50,000 元须经财务总监复核',
      },
    });
  }

  mockGaps = [
    {
      gap_key: 'demo-gap-618-stack',
      sample_question: '618 活动满减券与跨店满减能否叠加使用？',
      project_id: 'proj-campaign-618',
      count: 4,
      last_asked_at: nowSec - 2400,
      status: 'open',
    },
    {
      gap_key: 'demo-gap-fx-rate',
      sample_question: '海外供应商外币结算汇率按开票日还是付款日锁定？',
      project_id: 'proj-refund-settlement',
      count: 3,
      last_asked_at: nowSec - 10800,
      status: 'open',
    },
  ];
}

export function resetGovernanceMockState() {
  mockDocs = null;
  mockGaps = null;
}

function cloneDocWithVersions(state: MockDocState): GovernanceDocumentItem {
  const activeDrafts = state.drafts
    .filter((d) => d.status === 'draft')
    .map((d) => ({
      id: d.id,
      summary: d.summary,
      origin_mode: d.origin_mode,
      status: d.status,
      base_version: d.base_version,
    }));
  return {
    ...state.doc,
    drafts: activeDrafts,
    versions: [...state.versions]
      .sort((a, b) => b.version - a.version)
      .map(({ content: _c, ...meta }) => meta),
  };
}

export const governanceApi = {
  async getQueue(
    teamId: string,
    options?: { projectId?: string | null; kind?: GovernanceKind; signal?: AbortSignal },
  ): Promise<GovernanceQueueResponse> {
    const kind = options?.kind ?? 'all';
    if (services.mode === 'api') {
      const qs = new URLSearchParams({ team_id: teamId, kind });
      if (options?.projectId) qs.set('project_id', options.projectId);
      return apiRequest<GovernanceQueueResponse>(`/space/governance/queue?${qs.toString()}`, {
        signal: options?.signal, cache: 'no-store',
      });
    }
    ensureMockState();
    const docs = kind === 'gaps'
      ? []
      : Array.from(mockDocs!.values())
          .filter((s) => s.doc.team_id === teamId)
          .filter((s) => !options?.projectId || s.doc.project_ids.includes(options.projectId))
          .map(cloneDocWithVersions)
          .filter((d) => d.issue_count > 0 || d.drafts.length > 0)
          .sort((a, b) => b.severity - a.severity || b.issue_count - a.issue_count || b.updated_at - a.updated_at);
    const gaps = kind === 'docs'
      ? []
      : mockGaps!
          .filter((g) => g.status === 'open')
          .filter((g) => !options?.projectId || g.project_id === options.projectId)
          .sort((a, b) => b.count - a.count || b.last_asked_at - a.last_asked_at);
    return {
      docs,
      gaps,
      doc_count: docs.length,
      gap_count: gaps.length,
      draft_count: docs.reduce((sum, d) => sum + d.drafts.length, 0),
    };
  },

  async getDocumentDetail(itemId: string, options: GovernanceRequestOptions = {}): Promise<GovernanceDocumentItem | null> {
    if (services.mode === 'api') {
      return apiRequest<GovernanceDocumentItem>(`/space/items/${encodeURIComponent(itemId)}/governance`, {
        signal: options.signal, cache: 'no-store',
      });
    }
    ensureMockState();
    const existing = mockDocs!.get(itemId);
    if (existing) return cloneDocWithVersions(existing);
    const seed = DEMO_SPACE_ITEMS.find((it) => it.id === itemId);
    if (!seed || seed.type !== 'document') return null;
    return {
      id: seed.id,
      team_id: seed.teamId,
      title: seed.title,
      version: 1,
      active_version: 1,
      base_digest: `demo-${seed.id}-v1`,
      project_ids: [seed.projectId],
      source_ids: [seed.id],
      updated_at: Math.floor(Date.now() / 1000) - 86400,
      can_edit: seed.editable !== false,
      superseded: [],
      stale_recheck: [],
      expired_ttl: [],
      conflicts: [],
      entities: [],
      drafts: [],
      open_conflict_count: 0,
      issue_count: 0,
      severity: 0,
      versions: [{
        version: 1,
        title: seed.title,
        file_name: seed.title,
        created_at: Math.floor(Date.now() / 1000) - 86400,
        origin_draft_id: null,
      }],
    };
  },

  async compileDraft(itemId: string, options: GovernanceRequestOptions = {}): Promise<GovernanceDraftDetail> {
    if (services.mode === 'api') {
      return apiRequest<GovernanceDraftDetail>(
        `/space/items/${encodeURIComponent(itemId)}/revision-drafts`,
        { method: 'POST', signal: options.signal },
      );
    }
    ensureMockState();
    await new Promise((r) => window.setTimeout(r, 260));
    const state = mockDocs!.get(itemId);
    if (!state || state.doc.issue_count === 0) {
      throw new Error('暂无可编译的规则变更');
    }
    const latest = state.versions[state.versions.length - 1];
    const proposed = latest.content.includes(state.rewrite.find)
      ? latest.content.replace(state.rewrite.find, state.rewrite.replace)
      : `${latest.content}\n\n${state.rewrite.replace}`;
    const nowSec = Math.floor(Date.now() / 1000);
    for (const old of state.drafts) {
      if (old.status === 'draft') old.status = 'superseded_by_newer_version';
    }
    const draft: GovernanceDraftDetail = {
      id: `demo-draft-${Date.now().toString(36)}`,
      team_id: state.doc.team_id,
      item_id: state.doc.id,
      base_version: state.doc.active_version,
      base_digest: state.doc.base_digest,
      title: state.doc.title,
      proposed_content: proposed,
      proposed_digest: `demo-digest-${Date.now().toString(36)}`,
      diff_text: buildUnifiedDiff(state.doc.title, state.doc.active_version, latest.content, proposed),
      summary: state.rewrite.summary,
      origin_mode: 'manual',
      status: 'draft',
      source_edge_ids: state.doc.superseded.map((c) => c.edge_id),
      proof_sources: [{ source_id: state.doc.id, digest: state.doc.base_digest }],
      created_by: 'u-demo-owner',
      created_at: nowSec,
      updated_at: nowSec,
    };
    state.drafts.push(draft);
    return { ...draft };
  },

  async getDraft(draftId: string, options: GovernanceRequestOptions = {}): Promise<GovernanceDraftDetail> {
    if (services.mode === 'api') {
      return apiRequest<GovernanceDraftDetail>(`/space/revision-drafts/${encodeURIComponent(draftId)}`, {
        signal: options.signal, cache: 'no-store',
      });
    }
    ensureMockState();
    for (const state of mockDocs!.values()) {
      const found = state.drafts.find((d) => d.id === draftId && d.status === 'draft');
      if (found) return { ...found };
    }
    throw new Error('草案不存在或已失效');
  },

  async applyDraft(draftId: string, expectedBaseVersion: number, options: GovernanceRequestOptions = {}): Promise<GovernanceApplyResponse> {
    if (services.mode === 'api') {
      return apiRequest<GovernanceApplyResponse>(
        `/space/revision-drafts/${encodeURIComponent(draftId)}/apply`,
        {
          method: 'POST', signal: options.signal,
          headers: { 'Idempotency-Key': generateIdempotencyKey('gov_apply') },
          body: JSON.stringify({ expected_base_version: expectedBaseVersion }),
        },
      );
    }
    ensureMockState();
    for (const state of mockDocs!.values()) {
      const draft = state.drafts.find((d) => d.id === draftId && d.status === 'draft');
      if (!draft) continue;
      if (state.doc.version !== expectedBaseVersion) {
        throw new Error('文档版本已变化，请刷新重试');
      }
      const nextVersion = state.doc.version + 1;
      const nowSec = Math.floor(Date.now() / 1000);
      draft.status = 'applied';
      draft.applied_version = nextVersion;
      draft.updated_at = nowSec;
      state.versions.push({
        version: nextVersion,
        title: state.doc.title,
        file_name: state.doc.title,
        created_at: nowSec,
        origin_draft_id: draft.id,
        content: draft.proposed_content,
      });
      state.doc = {
        ...state.doc,
        version: nextVersion,
        active_version: nextVersion,
        base_digest: draft.proposed_digest,
        updated_at: nowSec,
        superseded: [],
        stale_recheck: [],
        expired_ttl: [],
        conflicts: [],
        drafts: [],
        open_conflict_count: 0,
        issue_count: 0,
        severity: 0,
      };
      return {
        id: draft.id,
        status: 'applied',
        applied_version: nextVersion,
        task_id: `demo-task-${nextVersion}`,
        _demoContent: draft.proposed_content,
      };
    }
    throw new Error('草案不存在或已失效');
  },

  async dismissDraft(draftId: string, options: GovernanceRequestOptions = {}): Promise<{ id: string; status: 'dismissed' }> {
    if (services.mode === 'api') {
      return apiRequest<{ id: string; status: 'dismissed' }>(
        `/space/revision-drafts/${encodeURIComponent(draftId)}/dismiss`,
        { method: 'POST', signal: options.signal },
      );
    }
    ensureMockState();
    for (const state of mockDocs!.values()) {
      const draft = state.drafts.find((d) => d.id === draftId);
      if (!draft) continue;
      draft.status = 'dismissed';
      return { id: draftId, status: 'dismissed' };
    }
    throw new Error('草案不存在');
  },

  async rollbackItem(
    itemId: string,
    targetVersion: number,
    expectedRevision: number,
    options: GovernanceRequestOptions = {},
  ): Promise<GovernanceRollbackResponse> {
    if (services.mode === 'api') {
      return apiRequest<GovernanceRollbackResponse>(
        `/space/items/${encodeURIComponent(itemId)}/rollback`,
        {
          method: 'POST', signal: options.signal,
          headers: { 'Idempotency-Key': generateIdempotencyKey('gov_rb') },
          body: JSON.stringify({
            target_version: targetVersion,
            expected_revision: expectedRevision,
          }),
        },
      );
    }
    ensureMockState();
    const state = mockDocs!.get(itemId);
    if (!state) throw new Error('历史版本不可用');
    const prior = state.versions.find((v) => v.version === targetVersion);
    if (!prior) throw new Error('目标版本不存在');
    const nextVersion = state.doc.version + 1;
    const nowSec = Math.floor(Date.now() / 1000);
    state.versions.push({
      version: nextVersion,
      title: prior.title,
      file_name: prior.file_name,
      created_at: nowSec,
      origin_draft_id: null,
      content: prior.content,
    });
    state.doc = {
      ...state.doc,
      version: nextVersion,
      active_version: nextVersion,
      base_digest: `demo-rb-${nextVersion}`,
      updated_at: nowSec,
    };
    return {
      id: itemId,
      version: nextVersion,
      task_id: `demo-rb-task-${nextVersion}`,
      target_version: targetVersion,
      _demoContent: prior.content,
      _demoTitle: prior.title,
    };
  },

  async setGapState(
    gapKey: string,
    payload: { teamId: string; projectId: string; status: GovernanceGapStatus },
    options: GovernanceRequestOptions = {},
  ): Promise<{ gap_key: string; status: GovernanceGapStatus }> {
    if (services.mode === 'api') {
      return apiRequest<{ gap_key: string; status: GovernanceGapStatus }>(
        `/space/governance/gaps/${encodeURIComponent(gapKey)}/state`,
        {
          method: 'POST', signal: options.signal,
          body: JSON.stringify({
            team_id: payload.teamId,
            project_id: payload.projectId,
            status: payload.status,
          }),
        },
      );
    }
    ensureMockState();
    const found = mockGaps!.find((g) => g.gap_key === gapKey);
    if (found) found.status = payload.status;
    return { gap_key: gapKey, status: payload.status };
  },
};
