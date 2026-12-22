import { create } from 'zustand';
import { ApiError } from '@/services/api/httpClient';
import { registerSpaceSessionCleanup } from '@/stores/useSpaceStore';
import {
  governanceApi,
  resetGovernanceMockState,
  type GovernanceDocumentItem,
  type GovernanceDraftDetail,
  type GovernanceGapStatus,
  type GovernanceQueueResponse,
} from '@/services/api/governanceApi';

let queueSeq = 0;
let detailSeq = 0;

function formatGovernanceError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.code === 'space_revision_conflict') return '文档已有新版本，请刷新后重试';
    if (error.code === 'governance_proof_stale') return '依据变更已更新或撤回，请重新生成草案';
    if (error.code === 'no_governance_updates') return '当前文档没有待同步的规则变更';
    if (error.code === 'space_all_scopes_required') return '缺少该文档全部所属项目的编辑权限';
    if (error.code === 'governance_scope_mismatch') return '依据来源超出当前文档可见范围';
    if (error.code === 'revision_model_unavailable') return '修订服务暂不可用，请稍后重试';
    if (error.code === 'invalid_revision_output') return '草案生成失败，请重试';
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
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
  error: string | null;

  loadQueue: (teamId: string, projectId?: string | null) => Promise<void>;
  loadDocumentDetail: (itemId: string) => Promise<GovernanceDocumentItem | null>;
  compileDraft: (itemId: string) => Promise<GovernanceDraftDetail>;
  loadDraft: (draftId: string) => Promise<GovernanceDraftDetail>;
  applyDraft: (draftId: string, expectedBaseVersion: number) => Promise<{
    appliedVersion: number;
    demoContent?: string;
  }>;
  dismissDraft: (draftId: string, itemId: string) => Promise<void>;
  rollbackItem: (itemId: string, targetVersion: number, expectedRevision: number) => Promise<{
    version: number;
    demoContent?: string;
    demoTitle?: string;
  }>;
  setGapState: (gapKey: string, teamId: string, projectId: string, status: GovernanceGapStatus) => Promise<void>;
  clearError: () => void;
}

export function clearGovernanceSession() {
  queueSeq += 1;
  detailSeq += 1;
  resetGovernanceMockState();
  useGovernanceStore.setState(useGovernanceStore.getInitialState());
}

registerSpaceSessionCleanup(clearGovernanceSession);

export const useGovernanceStore = create<GovernanceState>((set, get) => ({
  queue: null,
  queueScopeKey: null,
  detailsByItemId: {},
  draftsById: {},
  loadingQueue: false,
  compilingItemId: null,
  applyingDraftId: null,
  rollingBackItemId: null,
  error: null,

  async loadQueue(teamId, projectId = null) {
    const seq = ++queueSeq;
    const scopeKey = `${teamId}:${projectId ?? ''}`;
    set({ loadingQueue: true, error: null });
    try {
      const queue = await governanceApi.getQueue(teamId, { projectId, kind: 'all' });
      if (seq !== queueSeq) return;
      set({ queue, queueScopeKey: scopeKey, loadingQueue: false });
    } catch (error) {
      if (seq !== queueSeq) return;
      set({ loadingQueue: false, error: formatGovernanceError(error, '加载待治理列表失败') });
    }
  },

  async loadDocumentDetail(itemId) {
    const seq = ++detailSeq;
    try {
      const detail = await governanceApi.getDocumentDetail(itemId);
      if (seq !== detailSeq) return detail;
      set((state) => ({
        detailsByItemId: { ...state.detailsByItemId, [itemId]: detail },
      }));
      return detail;
    } catch {
      return null;
    }
  },

  async compileDraft(itemId) {
    set({ compilingItemId: itemId, error: null });
    try {
      const draft = await governanceApi.compileDraft(itemId);
      set((state) => ({
        compilingItemId: null,
        draftsById: { ...state.draftsById, [draft.id]: draft },
      }));
      void get().loadDocumentDetail(itemId);
      return draft;
    } catch (error) {
      const msg = formatGovernanceError(error, '生成修订草案失败');
      set({ compilingItemId: null, error: msg });
      throw new Error(msg);
    }
  },

  async loadDraft(draftId) {
    set({ error: null });
    try {
      const draft = await governanceApi.getDraft(draftId);
      set((state) => ({
        draftsById: { ...state.draftsById, [draft.id]: draft },
      }));
      return draft;
    } catch (error) {
      const msg = formatGovernanceError(error, '加载草案失败');
      set({ error: msg });
      throw new Error(msg);
    }
  },

  async applyDraft(draftId, expectedBaseVersion) {
    set({ applyingDraftId: draftId, error: null });
    try {
      const res = await governanceApi.applyDraft(draftId, expectedBaseVersion);
      set((state) => {
        const nextDrafts = { ...state.draftsById };
        delete nextDrafts[draftId];
        return { applyingDraftId: null, draftsById: nextDrafts };
      });
      return { appliedVersion: res.applied_version, demoContent: res._demoContent };
    } catch (error) {
      const msg = formatGovernanceError(error, '应用升版失败');
      set({ applyingDraftId: null, error: msg });
      throw new Error(msg);
    }
  },

  async dismissDraft(draftId, itemId) {
    set({ error: null });
    try {
      await governanceApi.dismissDraft(draftId);
      set((state) => {
        const nextDrafts = { ...state.draftsById };
        delete nextDrafts[draftId];
        return { draftsById: nextDrafts };
      });
      await get().loadDocumentDetail(itemId);
    } catch (error) {
      const msg = formatGovernanceError(error, '忽略草案失败');
      set({ error: msg });
      throw new Error(msg);
    }
  },

  async rollbackItem(itemId, targetVersion, expectedRevision) {
    set({ rollingBackItemId: itemId, error: null });
    try {
      const res = await governanceApi.rollbackItem(itemId, targetVersion, expectedRevision);
      set({ rollingBackItemId: null });
      await get().loadDocumentDetail(itemId);
      return { version: res.version, demoContent: res._demoContent, demoTitle: res._demoTitle };
    } catch (error) {
      const msg = formatGovernanceError(error, '版本回滚失败');
      set({ rollingBackItemId: null, error: msg });
      throw new Error(msg);
    }
  },

  async setGapState(gapKey, teamId, projectId, status) {
    set({ error: null });
    try {
      await governanceApi.setGapState(gapKey, { teamId, projectId, status });
      await get().loadQueue(teamId);
    } catch (error) {
      set({ error: formatGovernanceError(error, '更新状态失败') });
    }
  },

  clearError() {
    set({ error: null });
  },
}));
