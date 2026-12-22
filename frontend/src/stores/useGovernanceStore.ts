import { create } from 'zustand';
import { ApiError } from '@/services/api/httpClient';
import { services } from '@/services/registry';
import { registerSpaceSessionCleanup, useSpaceStore } from '@/stores/useSpaceStore';
import type { SpaceItem } from '@/types/domain';
import {
  governanceApi, waitForGovernanceTask, resetGovernanceMockState,
  type GovernanceDocumentItem, type GovernanceDraftDetail, type GovernanceGapStatus, type GovernanceQueueResponse,
} from '@/services/api/governanceApi';

let queueSeq = 0;
let epoch = 0;
const detailSeq = new Map<string, number>();
const pending = new Set<AbortController>();
function begin() {
  const space = useSpaceStore.getState();
  const context = { epoch, user: space.loadedForUserId, team: space.loadedForTeamId, controller: new AbortController() };
  pending.add(context.controller);
  return context;
}
function current(context: ReturnType<typeof begin>) {
  const space = useSpaceStore.getState();
  return context.epoch === epoch && !context.controller.signal.aborted
    && context.user === space.loadedForUserId && context.team === space.loadedForTeamId;
}
function check(context: ReturnType<typeof begin>) {
  if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
}
function finish(context: ReturnType<typeof begin>) { pending.delete(context.controller); }

function formatGovernanceError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (['space_revision_conflict', 'space_revision_superseded', 'governance_request_conflict'].includes(error.code ?? '')) return '文档已有新版本，请刷新后重试';
    if (error.code === 'governance_proof_stale') return '依据变更已更新或撤回，请重新生成草案';
    if (error.code === 'no_governance_updates') return '当前文档没有待同步的规则变更';
    if (error.code === 'space_all_scopes_required') return '缺少该文档全部所属项目的编辑权限';
    if (error.code === 'governance_scope_mismatch') return '依据来源超出当前文档可见范围';
    if (error.code === 'revision_model_unavailable') return '修订服务暂不可用，请稍后重试';
    if (error.code === 'invalid_revision_output') return '草案生成失败，请重试';
  }
  return error instanceof ApiError ? fallback : error instanceof Error && error.message ? error.message : fallback;
}

interface RevisionResult {
  readyItem?: SpaceItem;
  indexPending: boolean;
  demoContent?: string;
  demoTitle?: string;
}
interface GovernanceState {
  queue: GovernanceQueueResponse | null;
  queueScopeKey: string | null;
  detailsByItemId: Record<string, GovernanceDocumentItem | null>;
  draftsById: Record<string, GovernanceDraftDetail>;
  loadingQueue: boolean;
  compilingItemId: string | null;
  applyingDraftId: string | null;
  rollingBackItemId: string | null;
  indexingItemId: string | null;
  error: string | null;
  loadQueue: (teamId: string, projectId?: string | null) => Promise<void>;
  loadDocumentDetail: (itemId: string) => Promise<GovernanceDocumentItem | null>;
  compileDraft: (itemId: string) => Promise<GovernanceDraftDetail>;
  loadDraft: (draftId: string) => Promise<GovernanceDraftDetail>;
  applyDraft: (draftId: string, expectedBaseVersion: number) => Promise<RevisionResult & { appliedVersion: number }>;
  dismissDraft: (draftId: string, itemId: string) => Promise<void>;
  rollbackItem: (itemId: string, targetVersion: number, expectedRevision: number) => Promise<RevisionResult & { version: number }>;
  setGapState: (gapKey: string, teamId: string, projectId: string, status: GovernanceGapStatus) => Promise<void>;
  clearError: () => void;
}

export function cancelGovernanceRequests() {
  epoch += 1; queueSeq += 1; detailSeq.clear();
  for (const request of pending) request.abort();
  pending.clear();
  useGovernanceStore.setState({ loadingQueue: false, compilingItemId: null, applyingDraftId: null, rollingBackItemId: null, indexingItemId: null });
}
export function clearGovernanceSession() {
  cancelGovernanceRequests();
  resetGovernanceMockState();
  useGovernanceStore.setState(useGovernanceStore.getInitialState());
}
registerSpaceSessionCleanup(clearGovernanceSession);

export const useGovernanceStore = create<GovernanceState>((set, get) => ({
  queue: null, queueScopeKey: null, detailsByItemId: {}, draftsById: {}, loadingQueue: false,
  compilingItemId: null, applyingDraftId: null, rollingBackItemId: null, indexingItemId: null, error: null,

  async loadQueue(teamId, projectId = null) {
    const context = begin(), seq = ++queueSeq;
    const scopeKey = `${teamId}:${projectId ?? ''}`;
    set({ loadingQueue: true, error: null, ...(get().queueScopeKey !== scopeKey ? { queue: null, queueScopeKey: scopeKey } : {}) });
    try {
      const queue = await governanceApi.getQueue(teamId, { projectId, kind: 'all', signal: context.controller.signal });
      if (current(context) && seq === queueSeq) set({ queue, queueScopeKey: scopeKey, loadingQueue: false });
    } catch (error) {
      if (current(context) && seq === queueSeq) set({ loadingQueue: false, error: formatGovernanceError(error, '加载待治理列表失败') });
    } finally { finish(context); }
  },

  async loadDocumentDetail(itemId) {
    const context = begin(), seq = (detailSeq.get(itemId) ?? 0) + 1;
    detailSeq.set(itemId, seq);
    try {
      const detail = await governanceApi.getDocumentDetail(itemId, { signal: context.controller.signal });
      if (!current(context) || seq !== detailSeq.get(itemId)) return null;
      set((state) => ({ detailsByItemId: { ...state.detailsByItemId, [itemId]: detail } }));
      return detail;
    } catch {
      if (current(context) && seq === detailSeq.get(itemId)) {
        set((state) => ({ detailsByItemId: { ...state.detailsByItemId, [itemId]: null } }));
      }
      return null;
    } finally { finish(context); }
  },

  async compileDraft(itemId) {
    const context = begin(); set({ compilingItemId: itemId, error: null });
    try {
      const draft = await governanceApi.compileDraft(itemId, { signal: context.controller.signal }); check(context);
      set((state) => ({ compilingItemId: null, draftsById: { ...state.draftsById, [draft.id]: draft } }));
      void get().loadDocumentDetail(itemId); return draft;
    } catch (error) {
      if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
      const message = formatGovernanceError(error, '生成修订草案失败'); set({ compilingItemId: null, error: message }); throw new Error(message);
    } finally { finish(context); }
  },

  async loadDraft(draftId) {
    const context = begin(); set({ error: null });
    try {
      const draft = await governanceApi.getDraft(draftId, { signal: context.controller.signal }); check(context);
      set((state) => ({ draftsById: { ...state.draftsById, [draft.id]: draft } })); return draft;
    } catch (error) {
      if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
      const message = formatGovernanceError(error, '加载草案失败'); set({ error: message }); throw new Error(message);
    } finally { finish(context); }
  },

  async applyDraft(draftId, expectedBaseVersion) {
    const context = begin(); set({ applyingDraftId: draftId, error: null });
    try {
      const res = await governanceApi.applyDraft(draftId, expectedBaseVersion, { signal: context.controller.signal }); check(context);
      let readyItem: SpaceItem | null = null;
      if (services.mode === 'api') {
        set({ indexingItemId: get().draftsById[draftId]?.item_id ?? null });
        readyItem = await waitForGovernanceTask(res.task_id, { signal: context.controller.signal }); check(context);
      }
      queueSeq += 1;
      set((state) => {
        const drafts = { ...state.draftsById }; delete drafts[draftId];
        return { applyingDraftId: null, indexingItemId: null, draftsById: drafts };
      });
      return { appliedVersion: res.applied_version, readyItem: readyItem ?? undefined,
        indexPending: services.mode === 'api' && !readyItem, demoContent: res._demoContent };
    } catch (error) {
      if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
      const message = formatGovernanceError(error, '应用升版失败'); set({ applyingDraftId: null, indexingItemId: null, error: message }); throw new Error(message);
    } finally { finish(context); }
  },

  async dismissDraft(draftId, itemId) {
    const context = begin(); set({ error: null });
    try {
      await governanceApi.dismissDraft(draftId, { signal: context.controller.signal }); check(context);
      set((state) => { const drafts = { ...state.draftsById }; delete drafts[draftId]; return { draftsById: drafts }; });
      await get().loadDocumentDetail(itemId); check(context);
    } catch (error) {
      if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
      const message = formatGovernanceError(error, '忽略草案失败'); set({ error: message }); throw new Error(message);
    } finally { finish(context); }
  },

  async rollbackItem(itemId, targetVersion, expectedRevision) {
    const context = begin(); set({ rollingBackItemId: itemId, error: null });
    try {
      const res = await governanceApi.rollbackItem(itemId, targetVersion, expectedRevision, { signal: context.controller.signal }); check(context);
      let readyItem: SpaceItem | null = null;
      if (services.mode === 'api') {
        set({ indexingItemId: itemId });
        readyItem = await waitForGovernanceTask(res.task_id, { signal: context.controller.signal }); check(context);
      }
      set({ rollingBackItemId: null, indexingItemId: null });
      return { version: res.version, readyItem: readyItem ?? undefined, indexPending: services.mode === 'api' && !readyItem,
        demoContent: res._demoContent, demoTitle: res._demoTitle };
    } catch (error) {
      if (!current(context)) throw new DOMException('Cancelled', 'AbortError');
      const message = formatGovernanceError(error, '版本回滚失败'); set({ rollingBackItemId: null, indexingItemId: null, error: message }); throw new Error(message);
    } finally { finish(context); }
  },

  async setGapState(gapKey, teamId, projectId, status) {
    const context = begin(); set({ error: null });
    try {
      await governanceApi.setGapState(gapKey, { teamId, projectId, status }, { signal: context.controller.signal }); check(context);
      await get().loadQueue(teamId); check(context);
    } catch (error) {
      if (!current(context)) return;
      set({ error: formatGovernanceError(error, '更新状态失败') });
    } finally { finish(context); }
  },
  clearError() { set({ error: null }); },
}));
