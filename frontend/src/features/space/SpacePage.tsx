import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Badge } from '@openai/apps-sdk-ui/components/Badge';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Chat,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  Clock,
  CloseBold,
  ComposeEditSquare,
  DotsHorizontal,
  Download,
  EditPencil,
  FileDocument,
  Filter,
  Folder,
  Globe,
  Grid,
  Plus,
  Search,
  Stack,
  Tag as TagIcon,
  Trash,
  UploadDocuments,
  Video,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import { Markdown } from '@openai/apps-sdk-ui/components/Markdown';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { Popover } from '@openai/apps-sdk-ui/components/Popover';
import { ShimmerText } from '@openai/apps-sdk-ui/components/ShimmerText';
import { SidebarListSearch } from '@/components/sidebar/SidebarListSearch';
import { TeamSwitcherMenu } from '@/components/team/TeamSwitcherMenu';
import {
  SpaceDocGovernanceBar,
  SpaceRevisionDiffView,
  SpaceVersionHistoryView,
} from '@/features/space/SpaceDocGovernancePanel';
import { SpaceGovernanceView } from '@/features/space/SpaceGovernanceView';
import { WysiwygDocEditor } from '@/features/space/WysiwygDocEditor';
import { services } from '@/services/registry';
import type { GovernanceDocumentItem, GovernanceGapItem } from '@/services/api/governanceApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { cancelGovernanceRequests, useGovernanceStore } from '@/stores/useGovernanceStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { GENERAL_PROJECT_FILTER, GENERAL_SCOPE_TAG, resolveSpaceItem, useSpaceStore } from '@/stores/useSpaceStore';
import { crudErrorMessage, useCrudAction } from '@/hooks/useCrudAction';
import { getMemberRole, isTeamAdminRole, useTeamStore } from '@/stores/useTeamStore';
import type { SpaceItem, SpaceItemType, SpaceTagScope } from '@/types/domain';

type TypeFilter = 'all' | SpaceItemType;
type SourceFilter = 'all' | 'team' | 'external_auto';
type ViewMode = 'list' | 'grid';

const TYPE_TABS: Array<{ value: TypeFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'document', label: '文档' },
  { value: 'meeting', label: '会议纪要' },
  { value: 'group_chat', label: '群聊记录' },
];

const SOURCE_OPTIONS: Array<{ value: SourceFilter; label: string }> = [
  { value: 'all', label: '全部来源' },
  { value: 'team', label: '团队创建与上传' },
  { value: 'external_auto', label: '外部自动写入' },
];

function ListRowsIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="3.2" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="3.2" cy="9" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="3.2" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
      <path d="M6.5 4.5h8.2M6.5 9h8.2M6.5 13.5h8.2" />
    </svg>
  );
}

function ItemTypeIcon({
  type,
  className = 'size-[16px]',
}: {
  type: SpaceItemType;
  className?: string;
}) {
  if (type === 'meeting') return <Video className={className} />;
  if (type === 'group_chat') return <Chat className={className} />;
  return <FileDocument className={className} />;
}

function itemTypeLabel(type: SpaceItemType): string {
  if (type === 'meeting') return '会议纪要';
  if (type === 'group_chat') return '群聊记录';
  return '文档';
}

function extractExcerpt(markdown: string): string {
  return markdown
    .replace(/^#+\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/[*_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function triggerMarkdownDownload(item: SpaceItem) {
  const safeName = item.title.endsWith('.md') ? item.title : `${item.title}.md`;
  const blob = new Blob([item.content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function withSpeakerNames(text: string, names?: Record<string, string>): string {
  if (!names) return text;
  return text.replace(/^(\[[^\]\r\n]+\][ \t]*)([a-z0-9_-]+)([：:])/gim,
    (original, timestamp: string, speaker: string, separator: string) =>
      Object.hasOwn(names, speaker) ? timestamp + names[speaker] + separator : original);
}

function normalizeLocateText(text: string): string {
  return text.replace(/[\s，。、；：！？,.!?;:（）()【】[\]「」“”"'`*_~|#>-]/g, '').toLowerCase();
}

function locateAndHighlightReadonlyText(
  container: HTMLElement,
  snippet: string,
  onComplete?: () => void,
): (() => void) | undefined {
  const trimmed = snippet.trim();
  if (!trimmed) return;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const segments: Array<{ node: Text; offset: number }> = [];
  let normText = '';

  let current = walker.nextNode();
  while (current) {
    const textNode = current as Text;
    const raw = textNode.nodeValue ?? '';
    for (let i = 0; i < raw.length; i += 1) {
      const ch = normalizeLocateText(raw[i]);
      if (ch) {
        normText += ch;
        segments.push({ node: textNode, offset: i });
      }
    }
    current = walker.nextNode();
  }

  if (!normText) return;

  const fullNorm = normalizeLocateText(trimmed);
  const candidates: string[] = [];
  if (fullNorm) {
    candidates.push(fullNorm);
    for (const len of [28, 18, 12, 7]) {
      if (fullNorm.length > len) candidates.push(fullNorm.slice(0, len));
    }
  }
  for (const part of trimmed.split(/[，。；：！？\n]/)) {
    const pNorm = normalizeLocateText(part);
    if (pNorm.length >= 4) {
      candidates.push(pNorm);
      if (pNorm.length > 8) candidates.push(pNorm.slice(0, 8));
      if (pNorm.length > 5) candidates.push(pNorm.slice(0, 5));
    }
  }
  if (fullNorm.length >= 4) {
    for (let i = 0; i <= fullNorm.length - 4; i += 2) {
      candidates.push(fullNorm.slice(i, i + 4));
    }
  }

  for (const needle of candidates) {
    const idx = normText.indexOf(needle);
    if (idx !== -1 && idx < segments.length) {
      const hit = segments[idx];
      const last = segments[idx + needle.length - 1];
      const codeBlock = hit.node.parentElement?.closest('pre');
      if (last && codeBlock && codeBlock.contains(last.node)) {
        const range = document.createRange();
        range.setStart(hit.node, hit.offset);
        range.setEnd(last.node, last.offset + 1);
        const selection = document.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        const scrollingPane = codeBlock.closest('.overflow-y-auto');
        if (scrollingPane instanceof HTMLElement) {
          const line = range.getBoundingClientRect();
          const pane = scrollingPane.getBoundingClientRect();
          scrollingPane.scrollBy({ top: line.top - pane.top - pane.height / 2, behavior: 'smooth' });
        } else {
          codeBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        const cleanup = () => {
          if (selection?.rangeCount && selection.getRangeAt(0) === range) selection.removeAllRanges();
        };
        const timer = window.setTimeout(() => { cleanup(); onComplete?.(); }, 4000);
        return () => { window.clearTimeout(timer); cleanup(); };
      }
      const blockEl =
        hit.node.parentElement?.closest('tr, p, li, blockquote, h1, h2, h3, pre') ??
        hit.node.parentElement;
      if (blockEl instanceof HTMLElement) {
        blockEl.classList.remove('se-locate-flash-fade');
        blockEl.classList.add('se-locate-flash');
        blockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        let fadeTimer: number | null = null;
        const holdTimer = window.setTimeout(() => {
          blockEl.classList.remove('se-locate-flash');
          blockEl.classList.add('se-locate-flash-fade');
          fadeTimer = window.setTimeout(() => {
            blockEl.classList.remove('se-locate-flash-fade');
            onComplete?.();
          }, 680);
        }, 4000);
        return () => {
          window.clearTimeout(holdTimer);
          if (fadeTimer !== null) window.clearTimeout(fadeTimer);
          blockEl.classList.remove('se-locate-flash', 'se-locate-flash-fade');
        };
      }
      return;
    }
  }
}

export function SpacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUser = useAuthStore((s) => s.currentUser);
  const teams = useTeamStore((s) => s.teams);
  const activeTeamId = useTeamStore((s) => s.activeTeamId);
  const selectTeam = useTeamStore((s) => s.selectTeam);
  const teamUserId = useTeamStore((s) => s.loadedForUserId);
  const teamLoadFailed = useTeamStore((s) => s.loadFailedForUserId);
  const loadTeams = useTeamStore((s) => s.loadTeams);
  const {
    items,
    projects,
    personalTags,
    loadedForUserId,
    loadedForTeamId,
    tagScope,
    loadFailure,
    selectedProject,
    selectedTag,
    activeItemId,
    detailOnlyItemId,
    itemLoadFailure,
    editingOnOpen,
    locateTarget,
    loadSpace,
    selectAllView,
    toggleProjectFilter,
    toggleTagFilter,
    clearProjectFilter,
    clearTagFilter,
    openItem,
    openItemWithLocate,
    clearLocateTarget,
    closeItem,
    consumeEditingOnOpen,
    createTag,
    renameTag,
    deleteTag,
    createDocument,
    uploadFiles,
    updateDocument,
    renameItem,
    updateItemTags,
    deleteItem,
  } = useSpaceStore();

  const spaceUserId = currentUser?.id;
  const teamsReady = teamUserId === spaceUserId;
  const activeTeam = teamsReady ? teams.find((team) => team.id === activeTeamId) ?? null : null;
  const spaceTeamId = activeTeam?.id;
  const spaceReady = Boolean(spaceTeamId && loadedForTeamId === spaceTeamId && loadedForUserId === spaceUserId);
  const tagsReady = Boolean(spaceTeamId && tagScope?.teamId === spaceTeamId && tagScope.userId === spaceUserId);
  const spaceFailed = teamLoadFailed === spaceUserId || Boolean(loadFailure && loadFailure.teamId === spaceTeamId && loadFailure.userId === spaceUserId);
  const spaceLoading = !spaceFailed && (!teamsReady || (Boolean(spaceTeamId) && !spaceReady));
  const retrySpace = () => {
    if (!spaceUserId) return;
    if (!teamsReady) void loadTeams(spaceUserId).catch(console.warn);
    else if (spaceTeamId) void loadSpace(spaceUserId, spaceTeamId).catch(console.warn);
  };

  const {
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
  } = useLayoutStore();

  // 侧边栏与列表交互态
  const [spaceSection, setSpaceSection] = useState<'all' | 'governance'>('all');
  const [docSubView, setDocSubView] = useState<'editor' | 'diff' | 'versions'>('editor');
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [docSyncNonce, setDocSyncNonce] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    queue: govQueue,
    detailsByItemId: govDetails,
    draftsById: govDrafts,
    loadingQueue: govLoadingQueue,
    compilingItemId: govCompilingItemId,
    applyingDraftId: govApplyingDraftId,
    rollingBackItemId: govRollingBackItemId,
    indexingItemId: govIndexingItemId,
    error: govError,
    loadQueue: loadGovQueue,
    loadDocumentDetail: loadGovDetail,
    compileDraft: compileGovDraft,
    loadDraft: loadGovDraft,
    applyDraft: applyGovDraft,
    dismissDraft: dismissGovDraft,
    rollbackItem: rollbackGovItem,
    setGapState: setGovGapState,
    clearError: clearGovError,
  } = useGovernanceStore();
  const [projectQuery, setProjectQuery] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sourcePopoverOpen, setSourcePopoverOpen] = useState(false);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  // 侧边栏标签新建 / 重命名 / 删除（区分 team 与 personal）
  const [addingTagScope, setAddingTagScope] = useState<SpaceTagScope | null>(null);
  const [newTagDraft, setNewTagDraft] = useState('');
  const [openTagMenuKey, setOpenTagMenuKey] = useState<string | null>(null);
  const [renamingTagTarget, setRenamingTagTarget] = useState<{
    scope: SpaceTagScope;
    name: string;
  } | null>(null);
  const [renameTagDraft, setRenameTagDraft] = useState('');
  const [deletingTagTarget, setDeletingTagTarget] = useState<{
    scope: SpaceTagScope;
    name: string;
  } | null>(null);

  // 行菜单、弹窗（重命名 / 可见范围与管理标签独立选择器 / 删除确认）
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [renamingTarget, setRenamingTarget] = useState<{ id: string; title: string } | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [pickerModal, setPickerModal] = useState<{
    itemId: string;
    mode: 'project' | 'tag';
    revision?: number;
  } | null>(null);
  const [pickerDraft, setPickerDraft] = useState<string[]>([]);
  const [pickerSearch, setPickerSearch] = useState('');
  const [originScopeNotice, setOriginScopeNotice] = useState<string | null>(null);
  const originScopeNoticeTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(originScopeNoticeTimer.current), []);
  const [deletingItem, setDeletingItem] = useState<{ id: string; title: string } | null>(null);

  // 详情页标题实时编辑与自动保存状态
  const [docTitleDraft, setDocTitleDraft] = useState('');
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const [networkSaves,setNetworkSaves] = useState<Record<string,number>>({});
  const [saveErrors,setSaveErrors] = useState<Record<string,string>>({});
  const titleFocused = useRef(false);
  const pageAction = useCrudAction(`${spaceUserId}:${spaceTeamId}:${deletingItem?.id}:${deletingTagTarget?.name}:${renamingTarget?.id}:${renamingTagTarget?.name}:${pickerModal?.itemId}:${addingTagScope}`);

  const selectedProjectIdRef = useRef<string | null>(null);
  const govPageEpoch = useRef(0);
  const syncIndexedEditor = useRef<(item: SpaceItem) => void>(() => {});
  useEffect(() => () => {
    govPageEpoch.current += 1;
    cancelGovernanceRequests();
  }, [spaceUserId, spaceTeamId]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const newTagInputRef = useRef<HTMLInputElement>(null);
  const renameTagInputRef = useRef<HTMLInputElement>(null);
  const renameModalInputRef = useRef<HTMLInputElement>(null);
  const pickerSearchInputRef = useRef<HTMLInputElement>(null);
  const readonlyContentRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);
  const listReturnPosition = useRef<{ teamId: string | undefined; top: number } | null>(null);

  // 若从 Chat 跨团队引用跳转查看原文，自动切到目标条目所在的团队
  useEffect(() => {
    if (!locateTarget || !activeTeam) return;
    let cancelled = false;
    void services.core.space.findItemTeamId(locateTarget.itemId).then((targetTeamId) => {
      if (
        !cancelled &&
        targetTeamId &&
        targetTeamId !== activeTeam.id &&
        teams.some((t) => t.id === targetTeamId)
      ) {
        selectTeam(targetTeamId);
      }
    }).catch((error) => { if (!cancelled) console.warn('Unable to locate the source team', error); });
    return () => {
      cancelled = true;
    };
  }, [locateTarget, activeTeam, teams, selectTeam]);

  useEffect(() => {
    const getRevision = services.core.space.revision;
    if (!spaceUserId || !spaceTeamId) return;
    const userId = spaceUserId;
    const teamId = spaceTeamId;
    let stopped = false;
    let busy = true;
    let lastRevision: number | null = null;
    void loadSpace(userId, teamId)
      .catch((error) => { if (!stopped) console.warn('Unable to load Space', error); })
      .finally(() => { busy = false; });
    if (!getRevision) return () => { stopped = true; };
    const refresh = async () => {
      if (stopped || busy || document.hidden) return;
      busy = true;
      try {
        const revision = await getRevision(teamId);
        if (!stopped && (revision !== lastRevision || useSpaceStore.getState().itemLoadFailure === 'retry')) {
          const before = useSpaceStore.getState();
          const beforeItem = resolveSpaceItem(before.items, before.activeItemId ?? '');
          await loadSpace(userId, teamId);
          if (stopped) return;
          const after = useSpaceStore.getState();
          const afterItem = resolveSpaceItem(after.items, after.activeItemId ?? '');
          await loadGovQueue(teamId, selectedProjectIdRef.current);
          if (stopped) return;
          if (afterItem?.type === 'document') await loadGovDetail(afterItem.id);
          if (!stopped && beforeItem?.id === afterItem?.id && (beforeItem?.revision !== afterItem?.revision || beforeItem?.ingestState === 'processing')
              && afterItem?.ingestState === 'ready') syncIndexedEditor.current(afterItem);
          lastRevision = revision;
        }
      } catch (error) {
        if (!stopped) console.warn('Unable to refresh Space', error);
      } finally {
        busy = false;
      }
    };
    const timer = window.setInterval(() => void refresh(), 4000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [spaceUserId, spaceTeamId, loadSpace, loadGovQueue, loadGovDetail]);

  // 兼容直接通过 URL /space?item=<id>&locate=<snippet> 打开（写入全局 Store，避免 StrictMode 丢失状态）
  useEffect(() => {
    const requestedItemId = searchParams.get('item');
    if (!spaceReady || !requestedItemId) return;
    const requestedLocate = searchParams.get('locate')?.trim() ?? '';
    if (requestedLocate) {
      openItemWithLocate(requestedItemId, requestedLocate);
    } else {
      openItem(requestedItemId);
    }
    // Deduplication may omit an authorized historical original from the list.
    // The store's detail fallback must still recheck and open that citation.
    if (!resolveSpaceItem(items, requestedItemId) && spaceUserId && spaceTeamId) {
      void loadSpace(spaceUserId, spaceTeamId).catch(console.warn);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('item');
    next.delete('locate');
    setSearchParams(next, { replace: true });
  }, [searchParams, items, spaceReady, spaceUserId, spaceTeamId, loadSpace, openItem, openItemWithLocate, setSearchParams]);

  const activeItem = useMemo(
    () => spaceReady ? items.find((it) => it.id === activeItemId) ?? null : null,
    [items, activeItemId, spaceReady],
  );

  const projectNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    if (activeTeam?.sharedProjectId) map[activeTeam.sharedProjectId] = GENERAL_SCOPE_TAG;
    for (const proj of activeTeam?.projects ?? []) {
      map[proj.id] = proj.name;
    }
    return map;
  }, [activeTeam]);

  const selectedProjectId = useMemo(() => {
    if (!selectedProject || !activeTeam) return null;
    if (selectedProject === GENERAL_PROJECT_FILTER) return activeTeam.sharedProjectId ?? null;
    return activeTeam.projects.find((p) => p.name === selectedProject)?.id ?? null;
  }, [selectedProject, activeTeam]);

  selectedProjectIdRef.current = selectedProjectId;
  const stillGovView = (view: number, itemId?: string) => {
    const space = useSpaceStore.getState();
    return view === govPageEpoch.current && useAuthStore.getState().currentUser?.id === spaceUserId
      && useTeamStore.getState().activeTeamId === spaceTeamId
      && (!itemId || resolveSpaceItem(space.items, space.activeItemId ?? '')?.id === itemId);
  };
  syncIndexedEditor.current = (item) => {
    if (item.id !== activeItem?.id || isSavingDoc || networkSaves[`${spaceUserId}:${item.id}`]
        || titleFocused.current || useSpaceStore.getState().documentDraft(item.id)) return;
    useSpaceStore.getState().applyExternalRevision(item.id, { content: item.content, title: item.title, revision: item.revision });
    setDocTitleDraft(item.title);
    setDocSyncNonce((n) => n + 1);
  };

  const activeDocGovernance = activeItem ? govDetails[activeItem.id] : null;
  const activeDraft = activeDraftId ? govDrafts[activeDraftId] ?? null : null;
  const govBadgeCount = (govQueue?.doc_count ?? 0) + (govQueue?.gap_count ?? 0);

  useEffect(() => {
    if (!spaceReady || !spaceTeamId) return;
    void loadGovQueue(spaceTeamId, selectedProjectId);
  }, [spaceReady, spaceTeamId, selectedProjectId, spaceSection, loadGovQueue]);

  useEffect(() => {
    setDocSubView('editor');
    setActiveDraftId(null);
    clearGovError();
    if (!activeItem || activeItem.type !== 'document') return;
    void loadGovDetail(activeItem.id);
  }, [activeItem?.id, activeItem?.type, loadGovDetail, clearGovError]);
  useEffect(() => {
    if (activeItem?.editable !== false && activeItem) useSpaceStore.getState().beginEditing(activeItem.id,activeItem.revision);
    // Keep the editor's base revision until it acknowledges its own write or is reopened.
    // A background publication must not silently rebase an old local draft.
  },[activeItem?.id,spaceUserId,spaceTeamId]);

  useLayoutEffect(() => {
    const position = listReturnPosition.current;
    if (activeItem || !listScrollRef.current || !position) return;
    listReturnPosition.current = null;
    if (position.teamId === spaceTeamId) listScrollRef.current.scrollTop = position.top;
  }, [activeItem, spaceTeamId]);

  const activeLocateSnippet =
    activeItem && locateTarget && resolveSpaceItem([activeItem], locateTarget.itemId)
      ? locateTarget.snippet
      : null;

  // 切换打开的文件时同步标题草稿
  useEffect(() => {
    if (!activeItem) {
      setIsSavingDoc(false);
      return;
    }
    if (!titleFocused.current) setDocTitleDraft(useSpaceStore.getState().documentDraft(activeItem.id)?.title ?? activeItem.title);
    setIsSavingDoc(false);
    if (editingOnOpen) {
      consumeEditingOnOpen();
    }
  }, [activeItem?.id, editingOnOpen, consumeEditingOnOpen, docSyncNonce]);

  // 用户手动切到别的视图或文件时清理引用定位高亮
  const handleSelectAllView = () => {
    listReturnPosition.current = null;
    setSpaceSection('all');
    setDocSubView('editor');
    setActiveDraftId(null);
    clearLocateTarget();
    selectAllView();
    closeMobileDrawer();
  };

  const handleSelectGovernanceView = () => {
    listReturnPosition.current = null;
    setSpaceSection('governance');
    setDocSubView('editor');
    setActiveDraftId(null);
    clearLocateTarget();
    closeItem();
    closeMobileDrawer();
    if (spaceTeamId) void loadGovQueue(spaceTeamId, selectedProjectId);
  };

  const handleOpenGovDoc = (doc: GovernanceDocumentItem) => {
    clearLocateTarget();
    openItem(doc.id);
  };

  const handleOpenDraft = async (draftId: string) => {
    const view = govPageEpoch.current, itemId = activeItem?.id;
    try {
      const draft = await loadGovDraft(draftId);
      if (!stillGovView(view, itemId)) return;
      setActiveDraftId(draft.id);
      setDocSubView('diff');
    } catch {
      // 错误已写入 store
    }
  };

  const handleCompileDraft = async (itemId: string) => {
    const view = govPageEpoch.current;
    try {
      const draft = await compileGovDraft(itemId);
      if (!stillGovView(view, itemId)) return;
      setActiveDraftId(draft.id);
      setDocSubView('diff');
      if (spaceTeamId) void loadGovQueue(spaceTeamId, selectedProjectId);
    } catch {
      // 错误已写入 store
    }
  };

  const handleApplyDraft = async () => {
    if (!activeItem || !activeDraft) return;
    const view = govPageEpoch.current, itemId = activeItem.id;
    try {
      const res = await applyGovDraft(activeDraft.id, activeDraft.base_version);
      if (!stillGovView(view, itemId)) return;
      if (res.demoContent !== undefined) {
        useSpaceStore.getState().applyExternalRevision(itemId, { content: res.demoContent, revision: res.appliedVersion });
      } else if (spaceUserId && spaceTeamId) {
        await loadSpace(spaceUserId, spaceTeamId);
        if (!stillGovView(view, itemId)) return;
        if (res.readyItem) useSpaceStore.getState().applyExternalRevision(itemId, {
          content: res.readyItem.content, title: res.readyItem.title, revision: res.readyItem.revision,
        });
      }
      const current = resolveSpaceItem(useSpaceStore.getState().items, itemId);
      if (current) setDocTitleDraft(current.title);
      setDocSyncNonce((n) => n + 1);
      setActiveDraftId(null); setDocSubView('editor');
      await loadGovDetail(itemId);
      if (stillGovView(view, itemId) && spaceTeamId) void loadGovQueue(spaceTeamId, selectedProjectId);
    } catch {
      if (stillGovView(view, itemId) && spaceUserId && spaceTeamId) {
        await loadSpace(spaceUserId, spaceTeamId).catch(console.warn);
        if (stillGovView(view, itemId)) { void loadGovDetail(itemId); void loadGovQueue(spaceTeamId, selectedProjectId); }
      }
    }
  };

  const handleDismissDraft = async () => {
    if (!activeItem || !activeDraft) return;
    const view = govPageEpoch.current;
    try {
      await dismissGovDraft(activeDraft.id, activeItem.id);
      if (!stillGovView(view, activeItem.id)) return;
      setActiveDraftId(null);
      setDocSubView('editor');
      if (spaceTeamId) void loadGovQueue(spaceTeamId, selectedProjectId);
    } catch {
      // 错误已写入 store
    }
  };

  const handleRollbackItem = async (targetVersion: number) => {
    if (!activeItem || !activeDocGovernance) return;
    const view = govPageEpoch.current, itemId = activeItem.id;
    try {
      const res = await rollbackGovItem(itemId, targetVersion, activeDocGovernance.version);
      if (!stillGovView(view, itemId)) return;
      if (res.demoContent !== undefined) {
        useSpaceStore.getState().applyExternalRevision(itemId, { content: res.demoContent, revision: res.version, title: res.demoTitle });
      } else if (spaceUserId && spaceTeamId) {
        await loadSpace(spaceUserId, spaceTeamId);
        if (!stillGovView(view, itemId)) return;
        if (res.readyItem) useSpaceStore.getState().applyExternalRevision(itemId, {
          content: res.readyItem.content, title: res.readyItem.title, revision: res.readyItem.revision,
        });
      }
      const current = resolveSpaceItem(useSpaceStore.getState().items, itemId);
      if (current) setDocTitleDraft(current.title);
      setDocSyncNonce((n) => n + 1);
      setActiveDraftId(null); setDocSubView('editor');
      await loadGovDetail(itemId);
      if (stillGovView(view, itemId) && spaceTeamId) void loadGovQueue(spaceTeamId, selectedProjectId);
    } catch {
      if (stillGovView(view, itemId) && spaceUserId && spaceTeamId) {
        await loadSpace(spaceUserId, spaceTeamId).catch(console.warn);
        if (stillGovView(view, itemId)) { void loadGovDetail(itemId); void loadGovQueue(spaceTeamId, selectedProjectId); }
      }
    }
  };

  const handleCreateDocFromGap = async (gap: GovernanceGapItem) => {
    if (!spaceUserId || !spaceTeamId) return;
    const projectLabel = projectNamesById[gap.project_id];
    if (!projectLabel) return;
    const view = govPageEpoch.current;
    const cleanTitle = gap.sample_question.replace(/[？?。！!]+$/, '').trim().slice(0, 60) || '未命名文档';
    try {
      await createDocument(spaceUserId, spaceTeamId, {
        project: projectLabel,
        title: `${cleanTitle}.md`,
        content: `# ${cleanTitle}\n\n`,
      });
      if (stillGovView(view)) await setGovGapState(gap.gap_key, spaceTeamId, gap.project_id, 'resolved');
    } catch (error) {
      console.warn('Unable to create doc from gap', error);
    }
  };

  const handleDismissGap = (gap: GovernanceGapItem) => {
    if (!spaceTeamId) return;
    void setGovGapState(gap.gap_key, spaceTeamId, gap.project_id, 'dismissed');
  };

  const handleToggleSidebarFilter = (scope: SpaceTagScope, name: string) => {
    listReturnPosition.current = null;
    clearLocateTarget();
    if (scope === 'personal') {
      setSpaceSection('all');
      toggleTagFilter(name);
    } else {
      toggleProjectFilter(name);
    }
    closeMobileDrawer();
  };

  const handleOpenItemManually = (itemId: string) => {
    if (listScrollRef.current) {
      listReturnPosition.current = { teamId: spaceTeamId, top: listScrollRef.current.scrollTop };
    }
    clearLocateTarget();
    openItem(itemId);
  };

  const handleCloseItem = () => {
    clearLocateTarget();
    closeItem();
  };

  // 只读事实（会议纪要 / 群聊记录）从 Chat 跳转查看原文时，独立高亮命中段落 4 秒并滚动居中
  useEffect(() => {
    if (!activeItem || (activeItem.type === 'document' && activeItem.editable !== false) || !activeLocateSnippet) return;
    let cleanupHighlight: (() => void) | undefined;
    const raf = window.requestAnimationFrame(() => {
      if (readonlyContentRef.current) {
        const message = activeItem.archiveMessages?.find((item) => item.id === locateTarget?.itemId
          || item.sourceIds.includes(locateTarget?.itemId ?? ''));
        const target = message ? Array.from(readonlyContentRef.current.querySelectorAll<HTMLElement>('[data-message-id]'))
          .find((element) => element.dataset.messageId === message.id) : undefined;
        cleanupHighlight = locateAndHighlightReadonlyText(
          target ?? readonlyContentRef.current,
          withSpeakerNames(activeLocateSnippet, activeItem.speakerNames),
          clearLocateTarget,
        );
      }
    });
    return () => {
      window.cancelAnimationFrame(raf);
      cleanupHighlight?.();
    };
  }, [activeItem?.id, activeItem?.type, activeItem?.editable, activeItem?.speakerNames,
    activeLocateSnippet, locateTarget?.nonce]);

  // Esc 关闭模态框
  useEffect(() => {
    if (!deletingItem && !deletingTagTarget && !renamingTarget && !pickerModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeletingItem(null);
        setDeletingTagTarget(null);
        setRenamingTarget(null);
        setPickerModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deletingItem, deletingTagTarget, renamingTarget, pickerModal]);

  const filteredItems = useMemo(() => {
    if (!spaceReady) return [];
    const kw = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.id === detailOnlyItemId) return false;
      if (selectedProject && !item.tags.includes(selectedProject)) {
        return false;
      }
      if (selectedTag && !item.personalTags.includes(selectedTag)) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (sourceFilter === 'external_auto' && item.sourceKind !== 'external_auto') return false;
      if (sourceFilter === 'team' && item.sourceKind === 'external_auto') return false;
      if (!kw) return true;
      return (
        item.title.toLowerCase().includes(kw) ||
        item.content.toLowerCase().includes(kw) ||
        item.authorName.toLowerCase().includes(kw) ||
        item.tags.some((t) => t.toLowerCase().includes(kw)) ||
        item.personalTags.some((t) => t.toLowerCase().includes(kw))
      );
    });
  }, [items, detailOnlyItemId, spaceReady, selectedProject, selectedTag, typeFilter, sourceFilter, searchQuery]);

  const pickerItem = useMemo(
    () => (pickerModal ? items.find((it) => it.id === pickerModal.itemId) ?? null : null),
    [items, pickerModal],
  );
  const originScopeTag = pickerModal?.mode === 'project' ? pickerItem?.originScopeTag : undefined;
  const originScopeTags = pickerModal?.mode === 'project'
    ? pickerItem?.originScopeTags ?? (originScopeTag ? [originScopeTag] : []) : [];

  /** 可选 Project 列表：队长/管理员可选部门内全部项目，普通成员仅包含其参与的项目 */
  const selectableProjects = useMemo(() => {
    if (services.mode === 'api') return projects;
    const role = getMemberRole(activeTeam, currentUser?.id);
    if (isTeamAdminRole(role) && activeTeam) {
      return activeTeam.projects.map((p) => p.name);
    }
    return projects;
  }, [activeTeam, currentUser?.id, projects]);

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

  const handleCreateDoc = () => {
    if (!currentUser || !activeTeam) return;
    void pageAction.run(() => createDocument(currentUser.id, activeTeam.id, {
      project: selectedProject,
      tag: selectedTag,
    }));
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !currentUser || !activeTeam) return;
    const files = Array.from(fileList);
    e.target.value = '';
    void pageAction.run(() => uploadFiles(currentUser.id, activeTeam.id, files, {
      project: selectedProject,
      tag: selectedTag,
    }));
  };

  const trackSave = async (itemId: string, operation: () => Promise<void>) => {
    const key = `${currentUser?.id}:${itemId}`;
    setNetworkSaves(previous => ({...previous,[key]:(previous[key] ?? 0)+1}));
    try {
      await operation();
      setSaveErrors(previous => ({...previous,[key]:''}));
    } catch (error) {
      setSaveErrors(previous => ({...previous,[key]:crudErrorMessage(error)}));
    } finally {
      setNetworkSaves(previous => ({...previous,[key]:Math.max(0,(previous[key] ?? 1)-1)}));
    }
  };

  const handleAutoSaveMarkdown = (itemId: string, markdown: string) => {
    if (!currentUser) return;
    const target = useSpaceStore.getState().items.find((it) => it.id === itemId);
    if (!target || target.editable === false) return;
    const title =
      activeItem?.id === itemId ? docTitleDraft.trim() || target?.title || '未命名文档.md' : target?.title || '未命名文档.md';
    void trackSave(itemId,() => updateDocument({
      itemId,
      userId: currentUser.id,
      title,
      content: markdown,
    }));
  };

  const handleCommitHeaderTitle = () => {
    titleFocused.current = false;
    if (!activeItem || activeItem.type !== 'document' || activeItem.editable === false) return;
    const trimmed = docTitleDraft.trim();
    if (!trimmed) {
      setDocTitleDraft(activeItem.title);
      return;
    }
    if (trimmed !== activeItem.title) {
      void trackSave(activeItem.id,() => renameItem(activeItem.id, trimmed));
    }
  };

  const handleCommitNewTag = async () => {
    const scope = addingTagScope;
    const next = newTagDraft.trim().replace(/^#/, '');
    if (!scope || !next) return;
    await pageAction.run(() => createTag(next, scope),created => {
      if (!created) return;
      setAddingTagScope(null); setNewTagDraft('');
      if (scope === 'personal') {
        toggleTagFilter(created);
      } else {
        toggleProjectFilter(created);
      }
      closeMobileDrawer();
    });
  };

  const beginRenameSidebarTag = (scope: SpaceTagScope, name: string) => {
    setRenamingTagTarget({ scope, name });
    setRenameTagDraft(name);
    window.setTimeout(() => {
      renameTagInputRef.current?.focus();
      renameTagInputRef.current?.select();
    }, 30);
  };

  const commitRenameSidebarTag = () => {
    if (!renamingTagTarget) return;
    const { scope, name: oldTag } = renamingTagTarget;
    const next = renameTagDraft.trim().replace(/^#/, '');
    if (next && next !== oldTag) {
      void pageAction.run(() => renameTag(oldTag, next, scope),() => setRenamingTagTarget(null));
    } else setRenamingTagTarget(null);
  };

  const openPickerModal = (item: SpaceItem, mode: 'project' | 'tag') => {
    if (mode === 'project' && item.assignable === false) return;
    setPickerModal({ itemId: item.id, mode, revision:item.revision });
    setPickerDraft(mode === 'project' ? [...item.tags] : [...item.personalTags]);
    setPickerSearch('');
    window.setTimeout(() => pickerSearchInputRef.current?.focus(), 30);
  };

  const togglePickerOption = (name: string) => {
    if (originScopeTags.includes(name)) {
      window.clearTimeout(originScopeNoticeTimer.current);
      setOriginScopeNotice(`「${name}」是原始项目，不能取消。`);
      originScopeNoticeTimer.current = window.setTimeout(() => setOriginScopeNotice(null), 3000);
      return;
    }
    setPickerDraft((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const addNewTagInPicker = (rawName: string) => {
    const cleaned = rawName.trim().replace(/^#/, '');
    if (!cleaned) return;
    setPickerDraft((prev) => (prev.includes(cleaned) ? prev : [...prev, cleaned]));
    setPickerSearch('');
  };

  const commitPickerModal = () => {
    if (!pickerModal) return;
    const { itemId, mode } = pickerModal;
    const finalList = Array.from(
      new Set(pickerDraft.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)),
    );
    if (mode === 'project') {
      for (const origin of originScopeTags) if (!finalList.includes(origin)) finalList.push(origin);
      void pageAction.run(() => updateItemTags(itemId, { tags: finalList,expectedRevision:pickerModal.revision }),() => {setPickerModal(null);setPickerSearch('');});
    } else {
      void pageAction.run(() => updateItemTags(itemId, { personalTags: finalList }),() => {setPickerModal(null);setPickerSearch('');});
    }
  };

  const openRenameModal = (item: { id: string; title: string }) => {
    if (items.find((current) => current.id === item.id)?.editable === false) return;
    setRenamingTarget(item);
    setRenameDraft(item.title);
    window.setTimeout(() => {
      renameModalInputRef.current?.focus();
      renameModalInputRef.current?.select();
    }, 30);
  };

  const commitRenameModal = () => {
    if (!renamingTarget) return;
    const trimmed = renameDraft.trim();
    if (trimmed) {
      void pageAction.run(() => renameItem(renamingTarget.id, trimmed),() => {
        if (activeItem?.id === renamingTarget.id) setDocTitleDraft(trimmed);
        setRenamingTarget(null);
      });
    } else {
      setRenamingTarget(null);
    }
  };

  useEffect(() => {
    setProjectQuery(null);
  }, [spaceTeamId, spaceUserId]);

  const projectKeyword = (projectQuery ?? '').trim().toLowerCase();

  const renderSidebarTagSection = (
    scope: SpaceTagScope,
    sectionTitle: string,
    tagList: string[],
  ) => {
    const isPersonal = scope === 'personal';
    const IconComp = isPersonal ? TagIcon : Folder;
    const isAddingHere = isPersonal && addingTagScope === scope;
    const visibleTags = !isPersonal && projectKeyword
      ? tagList.filter((tag) => tag.toLowerCase().includes(projectKeyword))
      : tagList;
    const showGeneralScope = !isPersonal && (!projectKeyword || '通用'.includes(projectKeyword));

    return (
      <>
        <div className="mt-5 mb-1.5 flex items-center justify-between px-4">
          {!isPersonal ? (
            <SidebarListSearch
              label={sectionTitle}
              searchLabel="搜索项目"
              query={projectQuery}
              onChange={setProjectQuery}
            />
          ) : (
            <>
              <span className="text-[13px] font-medium text-tertiary">{sectionTitle}</span>
              <button
                type="button"
                aria-label="新建 Tag"
                disabled={!spaceReady}
                title="新建 Tag"
                onClick={() => {
                  setAddingTagScope('personal');
                  setNewTagDraft('');
                  window.setTimeout(() => newTagInputRef.current?.focus(), 20);
                }}
                className="-mr-0.5 flex size-6 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <Plus className="size-[16px]" />
              </button>
            </>
          )}
        </div>

        <div className="space-y-0.5 px-2">
          {/* Project 分组顶部：内置「通用」，以 Globe 图标与虚线分隔和具体项目区分 */}
          {showGeneralScope && (
            <>
              <div
                style={{
                  backgroundColor:
                    !activeItemId && selectedProject === GENERAL_PROJECT_FILTER
                      ? 'var(--se-row-active)'
                      : undefined,
                  color:
                    !activeItemId && selectedProject === GENERAL_PROJECT_FILTER
                      ? 'var(--se-sidebar-title)'
                      : 'var(--se-sidebar-item)',
                }}
                className="group relative flex h-9 w-full items-center rounded-[10px] transition-colors hover:bg-[var(--se-row-hover)]"
              >
                <button
                  type="button"
                  onClick={() => handleToggleSidebarFilter('team', GENERAL_PROJECT_FILTER)}
                  title={
                    !activeItemId && selectedProject === GENERAL_PROJECT_FILTER
                      ? '再次点击取消筛选'
                      : '筛选团队通用资料'
                  }
                  className="flex h-full min-w-0 flex-1 items-center gap-2.5 px-2.5 text-left text-[13.5px] cursor-pointer"
                >
                  <Globe
                    className={`size-[14px] shrink-0 ${
                      !activeItemId && selectedProject === GENERAL_PROJECT_FILTER
                        ? 'text-primary'
                        : 'text-secondary'
                    }`}
                  />
                  <span className="truncate font-medium">通用</span>
                </button>
              </div>

              {visibleTags.length > 0 && (
                <div
                  aria-hidden="true"
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mx-2.5 my-1.5 border-t border-dashed"
                />
              )}
            </>
          )}

          {isAddingHere && (
            <div
              style={{ backgroundColor: 'var(--se-row-active)' }}
              className="flex h-9 items-center gap-2 rounded-[10px] px-2.5"
            >
              <IconComp className="size-[14px] shrink-0 text-tertiary" />
              <input
                ref={newTagInputRef}
                value={newTagDraft}
                onChange={(e) => setNewTagDraft(e.target.value)}
                onBlur={() => void handleCommitNewTag()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleCommitNewTag();
                  } else if (e.key === 'Escape') {
                    setAddingTagScope(null);
                    setNewTagDraft('');
                  }
                }}
                placeholder="输入标签名回车"
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-primary outline-none placeholder:text-tertiary"
              />
            </div>
          )}

          {visibleTags.length === 0 && !isAddingHere ? (
            !isPersonal && projectKeyword ? (
              !showGeneralScope ? (
                <div className="px-2.5 py-1.5 text-[12px] text-tertiary">未找到匹配项目</div>
              ) : null
            ) : (
              <div className="px-2.5 py-1.5 text-[12px] text-tertiary">
                {!tagsReady && spaceFailed ? (
                  <button type="button" onClick={retrySpace} className="hover:underline">加载失败，点击重试</button>
                ) : !tagsReady && (!teamsReady || spaceTeamId) ? (
                  <span role="status">{isPersonal ? '正在加载标签…' : '正在加载项目…'}</span>
                ) : isPersonal ? '点击 + 新建 Tag' : '暂未加入项目权限群'}
              </div>
            )
          ) : (
            visibleTags.map((tag) => {
              const menuKey = `${scope}:${tag}`;
              const isSelected =
                !activeItemId &&
                (isPersonal ? selectedTag === tag : selectedProject === tag);
              const isMenuOpen = isPersonal && openTagMenuKey === menuKey;
              const isRenaming =
                isPersonal &&
                renamingTagTarget?.scope === scope &&
                renamingTagTarget?.name === tag;

              if (isRenaming) {
                return (
                  <div
                    key={menuKey}
                    style={{ backgroundColor: 'var(--se-row-active)' }}
                    className="flex h-9 items-center gap-2 rounded-[10px] px-2.5"
                  >
                    <IconComp className="size-[14px] shrink-0 text-tertiary" />
                    <input
                      ref={renameTagInputRef}
                      value={renameTagDraft}
                      onChange={(e) => setRenameTagDraft(e.target.value)}
                      onBlur={commitRenameSidebarTag}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                          e.preventDefault();
                          commitRenameSidebarTag();
                        } else if (e.key === 'Escape') {
                          setRenamingTagTarget(null);
                        }
                      }}
                      className="min-w-0 flex-1 bg-transparent text-[13.5px] text-primary outline-none"
                    />
                  </div>
                );
              }

              return (
                <div
                  key={menuKey}
                  style={{
                    backgroundColor: isSelected || isMenuOpen ? 'var(--se-row-active)' : undefined,
                    color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                  }}
                  className="group relative flex h-9 w-full items-center rounded-[10px] transition-colors hover:bg-[var(--se-row-hover)]"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleSidebarFilter(scope, tag)}
                    title={isSelected ? '再次点击取消筛选' : '点击筛选（可与另一组同时选中）'}
                    className={`flex h-full min-w-0 flex-1 items-center gap-2.5 pl-2.5 text-left text-[13.5px] cursor-pointer ${
                      isPersonal ? 'pr-1' : 'pr-2.5'
                    }`}
                  >
                    <IconComp
                      className={`size-[14px] shrink-0 ${
                        isSelected ? 'text-primary' : 'text-tertiary'
                      }`}
                    />
                    <span className="truncate">{tag}</span>
                  </button>

                  {isPersonal && spaceReady && (
                    <div
                      className={`mr-1.5 flex size-7 shrink-0 items-center justify-center transition-opacity ${
                        isMenuOpen
                          ? 'opacity-100'
                          : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100'
                      }`}
                    >
                      <Menu
                        onOpen={() => setOpenTagMenuKey(menuKey)}
                        onClose={() =>
                          setOpenTagMenuKey((prev) => (prev === menuKey ? null : prev))
                        }
                      >
                        <Menu.Trigger>
                          <button
                            type="button"
                            aria-label={`标签 ${tag} 更多操作`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                          >
                            <DotsHorizontal className="size-[15px]" />
                          </button>
                        </Menu.Trigger>
                        <Menu.Content
                          side="right"
                          align="start"
                          sideOffset={6}
                          width={124}
                          minWidth={124}
                        >
                          <Menu.Item onSelect={() => beginRenameSidebarTag(scope, tag)}>
                            <div className="flex items-center gap-2 text-[13px]">
                              <EditPencil className="size-4 text-secondary" />
                              <span>Rename</span>
                            </div>
                          </Menu.Item>
                          <Menu.Item
                            onSelect={() => setDeletingTagTarget({ scope, name: tag })}
                          >
                            <div className="flex items-center gap-2 text-[13px] text-danger">
                              <Trash className="size-4 text-danger" />
                              <span>Delete</span>
                            </div>
                          </Menu.Item>
                        </Menu.Content>
                      </Menu>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </>
    );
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
      {/* 抬头行：Space + 右侧团队切换与管理菜单（与 Team 保持一致） */}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Space
        </span>

        <TeamSwitcherMenu
          onSelectTeam={() => {
            clearLocateTarget();
            closeMobileDrawer();
          }}
        />
      </div>

      {/* 主导航：All / 待治理 */}
      <div className="space-y-0.5 px-2 pt-0.5">
        <button
          type="button"
          onClick={handleSelectAllView}
          style={{
            backgroundColor:
              spaceSection === 'all' && !selectedProject && !selectedTag && !activeItemId
                ? 'var(--se-row-active)'
                : undefined,
            color:
              spaceSection === 'all' && !selectedProject && !selectedTag && !activeItemId
                ? 'var(--se-sidebar-title)'
                : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <Stack className="size-[16px] shrink-0 text-secondary" />
          <span>All</span>
        </button>

        <button
          type="button"
          onClick={handleSelectGovernanceView}
          style={{
            backgroundColor:
              spaceSection === 'governance' && !activeItemId
                ? 'var(--se-row-active)'
                : undefined,
            color:
              spaceSection === 'governance' && !activeItemId
                ? 'var(--se-sidebar-title)'
                : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between rounded-[10px] px-2.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <CheckCircle className="size-[16px] shrink-0 text-secondary" />
            <span>待治理</span>
          </span>
          {govBadgeCount > 0 && (
            <span className="text-[12px] text-tertiary tabular-nums">{govBadgeCount}</span>
          )}
        </button>
      </div>

      {/* 滚动区域：Project（只读权限筛选）与 Tag（个人标签） */}
      <div className="flex-1 overflow-y-auto pb-4">
        {renderSidebarTagSection('team', 'Project', tagsReady ? projects : [])}
        {renderSidebarTagSection('personal', 'Tag', tagsReady ? personalTags : [])}
      </div>
    </div>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* 隐藏的本地文件上传输入框 */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".md,.markdown,.txt,.json,.csv,.log"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* 宽/中屏停靠侧边栏 + 右侧拖拽调宽手柄 */}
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
        {activeItem && docSubView === 'diff' && activeDraft ? (
          <SpaceRevisionDiffView
            draft={activeDraft}
            detail={activeDocGovernance}
            applying={govApplyingDraftId === activeDraft.id}
            indexing={govIndexingItemId === activeItem.id}
            error={govError}
            onBack={() => {
              clearGovError();
              setDocSubView('editor');
            }}
            onApply={() => void handleApplyDraft()}
            onDismiss={() => void handleDismissDraft()}
          />
        ) : activeItem && docSubView === 'versions' && activeDocGovernance ? (
          <SpaceVersionHistoryView
            detail={activeDocGovernance}
            rollingBack={govRollingBackItemId === activeItem.id}
            indexing={govIndexingItemId === activeItem.id}
            error={govError}
            onBack={() => {
              clearGovError();
              setDocSubView('editor');
            }}
            onRollback={(v) => void handleRollbackItem(v)}
          />
        ) : activeItem ? (
          /* ===================== 文件查看 / 编辑页 ===================== */
          <>
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Button
                  variant="ghost"
                  color="secondary"
                  size="sm"
                  uniform
                  pill={false}
                  aria-label="返回列表"
                  title="返回列表"
                  onClick={handleCloseItem}
                  className="-ml-1 rounded-lg text-secondary hover:text-primary"
                >
                  <ChevronLeft className="size-[16px]" />
                </Button>

                {activeItem.type === 'document' ? (
                  <input
                    value={docTitleDraft}
                    onFocus={() => {titleFocused.current=true;}}
                    readOnly={activeItem.editable === false || govIndexingItemId === activeItem.id || activeItem.ingestState === 'processing'}
                    onChange={(e) => setDocTitleDraft(e.target.value)}
                    onBlur={handleCommitHeaderTitle}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        e.currentTarget.blur();
                      }
                    }}
                    placeholder="输入文档标题…"
                    className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-primary outline-none placeholder:text-tertiary"
                  />
                ) : (
                  <h1 className="truncate text-[14px] font-medium text-primary">
                    {activeItem.title}
                  </h1>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {activeItem.type === 'document' ? (
                  <span role="status" title={saveErrors[`${currentUser?.id}:${activeItem.id}`] || undefined}
                    className={`mr-1 text-[12px] ${saveErrors[`${currentUser?.id}:${activeItem.id}`] ? 'text-danger' : 'text-tertiary'}`}>
                    {saveErrors[`${currentUser?.id}:${activeItem.id}`] ? '保存失败，草稿未保存'
                      : govIndexingItemId === activeItem.id || activeItem.ingestState === 'processing' ? '索引中…'
                      : isSavingDoc || networkSaves[`${currentUser?.id}:${activeItem.id}`] ? '保存中…'
                        : activeItem.ingestState === 'failed' ? '原文已保存，收录失败；Ctrl/Cmd+S 重试'
                        : (useSpaceStore.getState().editingRevision(activeItem.id) ?? activeItem.revision ?? 0) < (activeItem.revision ?? 0)
                          ? '文档已有更新，请重新打开' : '已自动保存'}
                  </span>
                ) : (
                  <Badge variant="soft" color="secondary" size="md" pill>
                    只读事实
                  </Badge>
                )}

                <Button
                  variant="ghost"
                  color="secondary"
                  size="sm"
                  uniform
                  pill={false}
                  aria-label="导出 Markdown"
                  title="下载 .md"
                  onClick={() => triggerMarkdownDownload(activeItem)}
                  className="rounded-lg text-secondary hover:text-primary"
                >
                  <Download className="size-[16px]" />
                </Button>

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
                    <Menu.Item onSelect={() => openPickerModal(activeItem, 'project')}>
                      <div className="flex items-center gap-2 text-[13px]">
                        <Folder className="size-4 text-secondary" />
                        <span>可见范围</span>
                      </div>
                    </Menu.Item>
                    <Menu.Item onSelect={() => openPickerModal(activeItem, 'tag')}>
                      <div className="flex items-center gap-2 text-[13px]">
                        <TagIcon className="size-4 text-secondary" />
                        <span>管理标签</span>
                      </div>
                    </Menu.Item>
                    {activeItem.type === 'document' && (
                      <Menu.Item
                        onSelect={() => {
                          clearGovError();
                          void loadGovDetail(activeItem.id);
                          setDocSubView('versions');
                        }}
                      >
                        <div className="flex items-center gap-2 text-[13px]">
                          <Clock className="size-4 text-secondary" />
                          <span>版本历史</span>
                        </div>
                      </Menu.Item>
                    )}
                    <Menu.Item
                      disabled={activeItem.editable === false}
                      onSelect={() =>
                        openRenameModal({ id: activeItem.id, title: activeItem.title })
                      }
                    >
                      <div className="flex items-center gap-2 text-[13px]">
                        <EditPencil className="size-4 text-secondary" />
                        <span>Rename</span>
                      </div>
                    </Menu.Item>
                    <Menu.Item
                      disabled={activeItem.editable === false}
                      onSelect={() =>
                        setDeletingItem({ id: activeItem.id, title: activeItem.title })
                      }
                    >
                      <div className="flex items-center gap-2 text-[13px] text-danger">
                        <Trash className="size-4 text-danger" />
                        <span>Delete</span>
                      </div>
                    </Menu.Item>
                  </Menu.Content>
                </Menu>
              </div>
            </header>

            {activeItem.type === 'document' && (
              <SpaceDocGovernanceBar
                detail={activeDocGovernance}
                compiling={govCompilingItemId === activeItem.id}
                error={govError}
                onOpenDraft={(draftId) => void handleOpenDraft(draftId)}
                onCompileDraft={() => void handleCompileDraft(activeItem.id)}
              />
            )}

            {/* 正文居中画布 */}
            <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-10">
              <div className="mx-auto w-full max-w-[740px]">
                {/* 轻量事实元信息 & 团队共享标签条 */}
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mb-6 border-b pb-4"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12.5px] text-tertiary">
                    <span className="inline-flex items-center gap-1.5 text-secondary">
                      <Avatar
                        name={activeItem.authorAvatarText}
                        size={18}
                        variant="solid"
                        color={activeItem.authorAvatarColor}
                      />
                      <span>{activeItem.authorName}</span>
                    </span>
                    <span>·</span>
                    <span>{itemTypeLabel(activeItem.type)}</span>
                    <span>·</span>
                    <span>{activeItem.sourceDetail}</span>
                    <span>·</span>
                    <span>{activeItem.updatedAt}</span>
                    <span>·</span>
                    <span>{activeItem.sizeLabel}</span>
                  </div>

                  {/* 可见范围与管理标签（分两行展示与编辑） */}
                  <div className="mt-3.5 space-y-2">
                    {/* 第一行：可见范围 */}
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 w-[56px] shrink-0 text-[12px] text-tertiary">
                        可见范围
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                        {activeItem.tags.map((proj) => (
                          <span
                            key={`proj-${proj}`}
                            style={{
                              backgroundColor: 'var(--se-row-active)',
                              color: 'var(--se-sidebar-item)',
                            }}
                            className="inline-flex items-center gap-1 rounded-full pl-2.5 pr-1.5 py-0.5 text-[12px]"
                          >
                            <button
                              type="button"
                              onClick={() => openPickerModal(activeItem, 'project')}
                              className="inline-flex items-center gap-1 transition-opacity hover:opacity-80 cursor-pointer"
                            >
                              {proj === GENERAL_SCOPE_TAG ? (
                                <Globe className="size-[11px] text-tertiary" />
                              ) : (
                                <Folder className="size-[11px] text-tertiary" />
                              )}
                              <span>{proj}</span>
                            </button>
                            {activeItem.assignable !== false && proj !== activeItem.originScopeTag
                              && !activeItem.originScopeTags?.includes(proj) && (
                              <button
                                type="button"
                                aria-label={`移除可见范围 ${proj}`}
                                title={`移除 ${proj}`}
                                onClick={() =>
                                  void updateItemTags(activeItem.id, {
                                    tags: activeItem.tags.filter((t) => t !== proj),
                                  })
                                }
                                className="flex size-4 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                              >
                                <CloseBold className="size-[9px]" />
                              </button>
                            )}
                          </span>
                        ))}

                        <button
                          type="button"
                          onClick={() => openPickerModal(activeItem, 'project')}
                          aria-label="设置可见范围"
                          title="设置可见范围"
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="inline-flex h-[24px] items-center gap-1 rounded-full border border-dashed px-2 text-[12px] text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                        >
                          <Plus className="size-[11px]" />
                          {activeItem.tags.length === 0 && <span>添加</span>}
                        </button>
                      </div>
                    </div>

                    {/* 第二行：管理标签 */}
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 w-[56px] shrink-0 text-[12px] text-tertiary">
                        管理标签
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                        {activeItem.personalTags.map((tag) => (
                          <span
                            key={`tag-${tag}`}
                            style={{
                              borderColor: 'var(--se-divider)',
                              color: 'var(--color-text-secondary)',
                            }}
                            className="inline-flex items-center gap-1 rounded-full border pl-2.5 pr-1.5 py-0.5 text-[12px]"
                          >
                            <button
                              type="button"
                              onClick={() => openPickerModal(activeItem, 'tag')}
                              className="inline-flex items-center gap-1 transition-colors hover:text-primary cursor-pointer"
                            >
                              <TagIcon className="size-[10px] text-tertiary" />
                              <span>{tag}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`移除标签 ${tag}`}
                              title={`移除 ${tag}`}
                              onClick={() =>
                                void updateItemTags(activeItem.id, {
                                  personalTags: activeItem.personalTags.filter((t) => t !== tag),
                                })
                              }
                              className="flex size-4 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                            >
                              <CloseBold className="size-[9px]" />
                            </button>
                          </span>
                        ))}

                        <button
                          type="button"
                          onClick={() => openPickerModal(activeItem, 'tag')}
                          aria-label="管理标签"
                          title="管理标签"
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="inline-flex h-[24px] items-center gap-1 rounded-full border border-dashed px-2 text-[12px] text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                        >
                          <Plus className="size-[11px]" />
                          {activeItem.personalTags.length === 0 && <span>添加</span>}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 正文区：文档所见即所得直接编辑，会议与群聊只读保真 */}
                {activeItem.type === 'document' && activeItem.editable !== false ? (
                  <WysiwygDocEditor
                    key={`${activeItem.id}:${docSyncNonce}`}
                    readOnly={govIndexingItemId === activeItem.id || activeItem.ingestState === 'processing'}
                    initialMarkdown={useSpaceStore.getState().documentDraft(activeItem.id)?.content ?? activeItem.content}
                    autoFocus
                    locateText={activeLocateSnippet}
                    locateNonce={locateTarget?.nonce ?? 0}
                    onLocateComplete={clearLocateTarget}
                    onSaveMarkdown={(md) => handleAutoSaveMarkdown(activeItem.id, md)}
                    onDirtyStateChange={setIsSavingDoc}
                  />
                ) : (
                  <div
                    ref={readonlyContentRef}
                    className="text-[15px] leading-[1.8] text-primary"
                  >
                    {activeItem.archiveMessages ? (
                      <div className="space-y-6">
                        {activeItem.archiveMessages.map((message) => (
                          <div key={message.id} data-message-id={message.id}>
                            <div className="mb-1 text-[13px] text-secondary">
                              <time dateTime={message.sentAt}>{message.sentAt.slice(0, 19).replace('T', ' ')}</time>
                              {' · '}
                              <span className="font-medium">{message.author}</span>
                            </div>
                            <Markdown>{message.text}</Markdown>
                          </div>
                        ))}
                      </div>
                    ) : <>
                    {activeItem.messageHeader && (
                      <div className="mb-1 text-[13px] text-secondary">
                        <time dateTime={activeItem.messageHeader.sentAt}>
                          {activeItem.messageHeader.sentAt.slice(0, 19).replace('T', ' ')}
                        </time>
                        {' · '}
                        <span className="font-medium">{activeItem.messageHeader.author}</span>
                      </div>
                    )}
                    <Markdown>{withSpeakerNames(activeItem.content, activeItem.speakerNames)}</Markdown>
                    </>}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (activeItemId || locateTarget || itemLoadFailure) ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p role="status" className="text-[14px] text-secondary">
              {itemLoadFailure === 'unavailable' ? '资料已移除或当前无权查看。'
                : itemLoadFailure === 'retry' || spaceFailed ? '资料加载失败，请重试。'
                  : '正在打开资料…'}
            </p>
            <div className="flex gap-2">
              <Button variant="soft" color="secondary" size="sm" onClick={handleCloseItem}>返回列表</Button>
              {(itemLoadFailure === 'retry' || spaceFailed) && (
                <Button variant="soft" color="secondary" size="sm" onClick={retrySpace}>重试</Button>
              )}
            </div>
          </div>
        ) : spaceSection === 'governance' ? (
          <SpaceGovernanceView
            queue={govQueue}
            loading={govLoadingQueue}
            error={govError}
            selectedProjectName={
              selectedProject
                ? selectedProject === GENERAL_PROJECT_FILTER
                  ? '通用'
                  : selectedProject
                : null
            }
            isGeneralProject={selectedProject === GENERAL_PROJECT_FILTER}
            projectNamesById={projectNamesById}
            onClearProject={clearProjectFilter}
            onOpenDoc={handleOpenGovDoc}
            onCreateDocFromGap={(gap) => void handleCreateDocFromGap(gap)}
            onDismissGap={handleDismissGap}
          />
        ) : (
          /* ===================== 团队空间列表 / 网格页 ===================== */
          <div ref={listScrollRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1040px] px-6 pt-8 pb-12 sm:px-10">
              {/* 顶栏：视图标题 + Search + Create ⌄ */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {!selectedProject && !selectedTag ? (
                    <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                      All
                    </h1>
                  ) : (
                    <>
                      {selectedProject && (
                        <span
                          style={{
                            backgroundColor: 'var(--se-row-active)',
                            color: 'var(--se-sidebar-title)',
                          }}
                          className="inline-flex h-9 items-center gap-2 rounded-full pl-3.5 pr-2.5 text-[15px] font-semibold"
                        >
                          {selectedProject === GENERAL_PROJECT_FILTER ? (
                            <Globe className="size-[15px] text-secondary" />
                          ) : (
                            <Folder className="size-[15px] text-secondary" />
                          )}
                          <span>
                            {selectedProject === GENERAL_PROJECT_FILTER
                              ? '通用'
                              : selectedProject}
                          </span>
                          <button
                            type="button"
                            aria-label={`取消筛选项目 ${selectedProject === GENERAL_PROJECT_FILTER ? '通用' : selectedProject}`}
                            title="取消 Project 筛选"
                            onClick={clearProjectFilter}
                            className="flex size-5 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[11px]" />
                          </button>
                        </span>
                      )}

                      {selectedTag && (
                        <span
                          style={{
                            borderColor: 'var(--se-divider)',
                            backgroundColor: 'var(--se-card-bg)',
                            color: 'var(--se-sidebar-title)',
                          }}
                          className="inline-flex h-9 items-center gap-2 rounded-full border pl-3.5 pr-2.5 text-[15px] font-semibold"
                        >
                          <TagIcon className="size-[14px] text-secondary" />
                          <span>{selectedTag}</span>
                          <button
                            type="button"
                            aria-label={`取消筛选标签 ${selectedTag}`}
                            title="取消 Tag 筛选"
                            onClick={clearTagFilter}
                            className="flex size-5 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[11px]" />
                          </button>
                        </span>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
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

                  <Menu>
                    <Menu.Trigger>
                      <Button color="primary" variant="solid" size="lg" pill>
                        <span>Create</span>
                        <ChevronDown className="size-[14px]" />
                      </Button>
                    </Menu.Trigger>
                    <Menu.Content
                      side="bottom"
                      align="end"
                      sideOffset={8}
                      width={160}
                      minWidth={160}
                    >
                      <Menu.Item onSelect={handleCreateDoc}>
                        <div className="flex items-center gap-2 text-[13px]">
                          <ComposeEditSquare className="size-4 text-secondary" />
                          <span>新建文档</span>
                        </div>
                      </Menu.Item>
                      <Menu.Item onSelect={() => fileInputRef.current?.click()}>
                        <div className="flex items-center gap-2 text-[13px]">
                          <UploadDocuments className="size-4 text-secondary" />
                          <span>上传文件</span>
                        </div>
                      </Menu.Item>
                    </Menu.Content>
                  </Menu>
                </div>
              </div>

              {/* 筛选栏：左侧 All / 文档 / 会议纪要 / 群聊记录；右侧 来源漏斗 + 网格/列表切换 */}
              <div className="mt-5 mb-5 flex flex-wrap items-center justify-between gap-3 select-none">
                <div className="flex flex-wrap items-center gap-1">
                  {TYPE_TABS.map((tab) => {
                    const active = typeFilter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setTypeFilter(tab.value)}
                        className={`h-8 rounded-full px-3.5 text-[13.5px] font-medium transition-[background-color,color] outline-none cursor-pointer ${
                          active
                            ? 'bg-[var(--se-row-active)] text-[var(--se-sidebar-title)]'
                            : 'text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  {/* 来源筛选漏斗 */}
                  <Popover open={sourcePopoverOpen} onOpenChange={setSourcePopoverOpen}>
                    <Popover.Trigger>
                      <button
                        type="button"
                        aria-label="按来源筛选"
                        title="按来源筛选"
                        style={{
                          backgroundColor:
                            sourceFilter !== 'all' ? 'var(--se-row-active)' : undefined,
                          color:
                            sourceFilter !== 'all'
                              ? 'var(--se-sidebar-title)'
                              : 'var(--color-text-secondary)',
                        }}
                        className="relative flex size-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                      >
                        <Filter className="size-[15px]" />
                        {sourceFilter !== 'all' && (
                          <span
                            style={{ backgroundColor: 'var(--se-link-color)' }}
                            className="absolute top-1.5 right-1.5 size-1.5 rounded-full"
                          />
                        )}
                      </button>
                    </Popover.Trigger>
                    <Popover.Content
                      side="bottom"
                      align="end"
                      sideOffset={6}
                      width={180}
                      minWidth={180}
                    >
                      <div className="p-1.5">
                        <div className="px-2 py-1 text-[11.5px] font-medium text-tertiary">
                          收录来源
                        </div>
                        {SOURCE_OPTIONS.map((opt) => {
                          const selected = sourceFilter === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setSourceFilter(opt.value);
                                setSourcePopoverOpen(false);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] text-primary transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                            >
                              <span>{opt.label}</span>
                              {selected && <Check className="size-3.5 text-primary" />}
                            </button>
                          );
                        })}
                      </div>
                    </Popover.Content>
                  </Popover>

                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: 'var(--alpha-15)' }}
                    className="mx-1 h-4 w-px shrink-0"
                  />

                  {/* 视图切换：卡片 / 列表 */}
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label="卡片视图"
                      title="卡片视图"
                      onClick={() => setViewMode('grid')}
                      style={{
                        backgroundColor: viewMode === 'grid' ? 'var(--se-row-active)' : undefined,
                        color:
                          viewMode === 'grid'
                            ? 'var(--se-sidebar-title)'
                            : 'var(--color-text-secondary)',
                      }}
                      className="flex size-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                    >
                      <Grid className="size-[15px]" />
                    </button>
                    <button
                      type="button"
                      aria-label="列表视图"
                      title="列表视图"
                      onClick={() => setViewMode('list')}
                      style={{
                        backgroundColor: viewMode === 'list' ? 'var(--se-row-active)' : undefined,
                        color:
                          viewMode === 'list'
                            ? 'var(--se-sidebar-title)'
                            : 'var(--color-text-secondary)',
                      }}
                      className="flex size-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                    >
                      <ListRowsIcon className="size-[16px]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 内容列表或卡片网格 */}
              {filteredItems.length === 0 ? (
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mt-8 rounded-[16px] border border-dashed py-14 text-center"
                >
                  {spaceLoading ? <p role="status" className="text-[14px] text-secondary">正在加载资料…</p>
                    : spaceFailed && !spaceReady ? <button type="button" onClick={retrySpace} className="text-[14px] text-secondary hover:underline">资料加载失败，点击重试</button>
                    : <p className="text-[14px] text-secondary">当前筛选条件下暂无内容</p>}
                  {!spaceLoading && !(spaceFailed && !spaceReady) && <p className="mt-1 text-[12.5px] text-tertiary">
                    可以调整搜索词、切换分类，或点击右上角 Create 新建与上传文档
                  </p>}
                </div>
              ) : viewMode === 'list' ? (
                <div>
                  {filteredItems.map((item) => {
                    const isMenuOpen = openRowMenuId === item.id;
                    return (
                      <div
                        key={item.id}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="group flex items-center justify-between gap-4 border-b px-2.5 py-3 -mx-2.5 last:border-b-0 rounded-[10px] transition-[background-color] hover:bg-[var(--se-row-hover)]"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenItemManually(item.id)}
                          className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                        >
                          {/* 左侧缩略图标块 */}
                          <div
                            style={{
                              backgroundColor: 'var(--se-card-bg)',
                              borderColor: 'var(--se-divider)',
                            }}
                            className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border text-secondary"
                          >
                            <ItemTypeIcon type={item.type} className="size-[17px]" />
                          </div>

                          {/* 标题 + 时间/大小/标签 */}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[14px] font-medium text-primary">
                              {item.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-tertiary">
                              {item.ingestState === 'processing' ? (
                                <ShimmerText className="text-[12px]">正在收录索引…</ShimmerText>
                              ) : item.ingestState === 'failed' ? (
                                <span className="text-danger">收录失败</span>
                              ) : (
                                <span>
                                  {item.updatedAt} · {item.sizeLabel}
                                </span>
                              )}

                              {item.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={`proj-${tag}`}
                                  style={{ backgroundColor: 'var(--se-row-active)' }}
                                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[11px] text-secondary"
                                >
                                  {tag === GENERAL_SCOPE_TAG ? (
                                    <Globe className="size-[9.5px] text-tertiary" />
                                  ) : (
                                    <Folder className="size-[9.5px] text-tertiary" />
                                  )}
                                  <span>{tag}</span>
                                </span>
                              ))}
                              {item.personalTags.slice(0, 2).map((tag) => (
                                <span
                                  key={`tag-${tag}`}
                                  style={{ borderColor: 'var(--se-divider)' }}
                                  className="inline-flex items-center gap-0.5 rounded border px-1.5 py-0.2 text-[11px] text-secondary"
                                >
                                  <TagIcon className="size-[9px] text-tertiary" />
                                  <span>{tag}</span>
                                </span>
                              ))}
                              {item.tags.length > 3 || item.personalTags.length > 2 ? (
                                <span className="text-[11px] text-tertiary">
                                  +
                                  {Math.max(0, item.tags.length - 3) +
                                    Math.max(0, item.personalTags.length - 2)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </button>

                        {/* 右侧：贡献者 / 自动同步来源 + 更多菜单 */}
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden w-[116px] shrink-0 items-center gap-2 sm:flex">
                            <div className="shrink-0">
                              <Avatar
                                name={item.authorAvatarText}
                                size={22}
                                variant="solid"
                                color={item.authorAvatarColor}
                              />
                            </div>
                            <span title={item.authorName} className="min-w-0 truncate text-[13px] text-secondary">
                              {item.authorName}
                            </span>
                          </div>

                          <div
                            className={`shrink-0 transition-opacity ${
                              isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <Menu
                              onOpen={() => setOpenRowMenuId(item.id)}
                              onClose={() =>
                                setOpenRowMenuId((prev) => (prev === item.id ? null : prev))
                              }
                            >
                              <Menu.Trigger>
                                <button
                                  type="button"
                                  aria-label="更多操作"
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
                                <Menu.Item onSelect={() => openPickerModal(item, 'project')}>
                                  <div className="flex items-center gap-2 text-[13px]">
                                    <Folder className="size-4 text-secondary" />
                                    <span>可见范围</span>
                                  </div>
                                </Menu.Item>
                                <Menu.Item onSelect={() => openPickerModal(item, 'tag')}>
                                  <div className="flex items-center gap-2 text-[13px]">
                                    <TagIcon className="size-4 text-secondary" />
                                    <span>管理标签</span>
                                  </div>
                                </Menu.Item>
                                <Menu.Item
                                  disabled={item.editable === false}
                                  onSelect={() =>
                                    openRenameModal({ id: item.id, title: item.title })
                                  }
                                >
                                  <div className="flex items-center gap-2 text-[13px]">
                                    <EditPencil className="size-4 text-secondary" />
                                    <span>Rename</span>
                                  </div>
                                </Menu.Item>
                                <Menu.Item
                                  disabled={item.editable === false}
                                  onSelect={() =>
                                    setDeletingItem({ id: item.id, title: item.title })
                                  }
                                >
                                  <div className="flex items-center gap-2 text-[13px] text-danger">
                                    <Trash className="size-4 text-danger" />
                                    <span>Delete</span>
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
              ) : (
                /* 卡片网格视图 */
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: 'var(--se-card-bg)',
                        borderColor: 'var(--se-divider)',
                      }}
                      className="group relative flex flex-col justify-between rounded-[14px] border p-4 transition-colors hover:bg-[var(--se-row-hover)]"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenItemManually(item.id)}
                        className="flex flex-1 flex-col text-left cursor-pointer"
                      >
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[12px] text-tertiary">
                            <ItemTypeIcon type={item.type} className="size-[14px]" />
                            <span>{itemTypeLabel(item.type)}</span>
                          </span>
                          <span className="text-[11.5px] text-tertiary">{item.updatedAt}</span>
                        </div>

                        <div className="line-clamp-1 text-[14px] font-medium text-primary">
                          {item.title}
                        </div>

                        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.6] text-secondary">
                          {item.ingestState === 'processing' ? (
                            <ShimmerText className="text-[12.5px]">正在收录索引…</ShimmerText>
                          ) : item.ingestState === 'failed' ? (
                            <span className="text-danger">收录失败</span>
                          ) : (
                            extractExcerpt(item.content) || '空白文档'
                          )}
                        </p>

                        {(item.tags.length > 0 || item.personalTags.length > 0) && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.tags.slice(0, 3).map((tag) => (
                              <span
                                key={`proj-${tag}`}
                                style={{ backgroundColor: 'var(--se-row-active)' }}
                                className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] text-secondary"
                              >
                                {tag === GENERAL_SCOPE_TAG ? (
                                  <Globe className="size-[9.5px] text-tertiary" />
                                ) : (
                                  <Folder className="size-[9.5px] text-tertiary" />
                                )}
                                <span>{tag}</span>
                              </span>
                            ))}
                            {item.personalTags.slice(0, 2).map((tag) => (
                              <span
                                key={`tag-${tag}`}
                                style={{ borderColor: 'var(--se-divider)' }}
                                className="inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[11px] text-secondary"
                              >
                                <TagIcon className="size-[9px] text-tertiary" />
                                <span>{tag}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </button>

                      <div
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="mt-3.5 flex items-center justify-between border-t pt-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Avatar
                            name={item.authorAvatarText}
                            size={20}
                            variant="solid"
                            color={item.authorAvatarColor}
                          />
                          <span className="truncate text-[12px] text-secondary">
                            {item.authorName}
                          </span>
                        </div>

                        <Menu>
                          <Menu.Trigger>
                            <button
                              type="button"
                              aria-label="更多操作"
                              onClick={(e) => e.stopPropagation()}
                              className="flex size-6 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-active)] hover:text-primary cursor-pointer outline-none"
                            >
                              <DotsHorizontal className="size-[14px]" />
                            </button>
                          </Menu.Trigger>
                          <Menu.Content
                            side="bottom"
                            align="end"
                            sideOffset={6}
                            width={136}
                            minWidth={136}
                          >
                            <Menu.Item onSelect={() => openPickerModal(item, 'project')}>
                              <div className="flex items-center gap-2 text-[13px]">
                                <Folder className="size-4 text-secondary" />
                                <span>可见范围</span>
                              </div>
                            </Menu.Item>
                            <Menu.Item onSelect={() => openPickerModal(item, 'tag')}>
                              <div className="flex items-center gap-2 text-[13px]">
                                <TagIcon className="size-4 text-secondary" />
                                <span>管理标签</span>
                              </div>
                            </Menu.Item>
                            <Menu.Item
                              disabled={item.editable === false}
                              onSelect={() =>
                                openRenameModal({ id: item.id, title: item.title })
                              }
                            >
                              <div className="flex items-center gap-2 text-[13px]">
                                <EditPencil className="size-4 text-secondary" />
                                <span>Rename</span>
                              </div>
                            </Menu.Item>
                            <Menu.Item
                              disabled={item.editable === false}
                              onSelect={() =>
                                setDeletingItem({ id: item.id, title: item.title })
                              }
                            >
                              <div className="flex items-center gap-2 text-[13px] text-danger">
                                <Trash className="size-4 text-danger" />
                                <span>Delete</span>
                              </div>
                            </Menu.Item>
                          </Menu.Content>
                        </Menu>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 重命名弹窗 */}
      {renamingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setRenamingTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="space-rename-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="space-rename-title" className="text-[15px] font-semibold text-primary">
                重命名
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setRenamingTarget(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4">
              <Input
                ref={renameModalInputRef}
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    commitRenameModal();
                  }
                }}
                size="lg"
                placeholder="输入新名称"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRenamingTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={commitRenameModal}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {(originScopeNotice || pageAction.error) && createPortal(
        <div
          role="status"
          style={{
            backgroundColor: 'var(--color-background-danger-soft-alpha)',
            color: 'var(--color-text-danger-soft)',
          }}
          className="pointer-events-none fixed top-6 left-1/2 z-[100] w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-[10px] px-4 py-2 text-center text-[13px] backdrop-blur-md"
        >
          {originScopeNotice || pageAction.error}
        </div>,
        document.body,
      )}

      {/* 可见范围 / 管理标签独立可搜索滚动选择弹窗 */}
      {pickerModal && pickerItem && (() => {
        const isProjectMode = pickerModal.mode === 'project';
        const kw = pickerSearch.trim().toLowerCase();
        const cleanedQuery = pickerSearch.trim().replace(/^#/, '');

        const allOptions = isProjectMode
          ? selectableProjects
          : Array.from(new Set([...personalTags, ...pickerDraft]));
        const filteredOptions = kw
          ? allOptions.filter((name) => name.toLowerCase().includes(kw))
          : allOptions;
        const showGeneralOption = isProjectMode && (!kw || GENERAL_SCOPE_TAG.includes(kw));
        const canCreateTag =
          !isProjectMode &&
          Boolean(cleanedQuery) &&
          !allOptions.some((name) => name.toLowerCase() === cleanedQuery.toLowerCase());
        const isGeneralSelected = isProjectMode && pickerDraft.includes(GENERAL_SCOPE_TAG);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
            onClick={() => setPickerModal(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="space-picker-title"
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
                boxShadow: 'var(--se-popover-shadow)',
              }}
              className="flex w-full max-w-[360px] flex-col rounded-[16px] border p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 顶栏 */}
              <div className="flex shrink-0 items-center justify-between gap-2">
                <h2 id="space-picker-title" className="text-[15px] font-semibold text-primary">
                  {isProjectMode ? '可见范围' : '管理标签'}
                </h2>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setPickerModal(null)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                >
                  <CloseBold className="size-[13px]" />
                </button>
              </div>

              {/* 紧凑搜索框 */}
              <div className="mt-3 shrink-0">
                <Input
                  ref={pickerSearchInputRef}
                  size="md"
                  variant="outline"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing && canCreateTag) {
                      e.preventDefault();
                      addNewTagInPicker(cleanedQuery);
                    }
                  }}
                  placeholder={isProjectMode ? '搜索项目' : '搜索或新建标签'}
                  startAdornment={<Search className="size-[14px] text-tertiary" />}
                  endAdornment={
                    pickerSearch ? (
                      <button
                        type="button"
                        aria-label="清空搜索"
                        onClick={() => setPickerSearch('')}
                        className="flex items-center text-tertiary hover:text-primary cursor-pointer"
                      >
                        <CloseBold className="size-[11px]" />
                      </button>
                    ) : undefined
                  }
                />
              </div>

              {/* 固定高度可滚动紧凑列表（卡片大小恒定，支持滚轮顺滑滚动查看大量项目/标签） */}
              <div className="mt-2.5 h-[300px] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
                {showGeneralOption && (
                  <>
                    <button
                      type="button"
                      onClick={() => togglePickerOption(GENERAL_SCOPE_TAG)}
                      style={{
                        backgroundColor: isGeneralSelected ? 'var(--se-row-active)' : undefined,
                        color: isGeneralSelected
                          ? 'var(--se-sidebar-title)'
                          : 'var(--se-sidebar-item)',
                      }}
                      className="flex h-9 w-full items-center justify-between gap-2 rounded-[9px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Globe
                          className={`size-[14px] shrink-0 ${
                            isGeneralSelected ? 'text-primary' : 'text-secondary'
                          }`}
                        />
                        <span className="truncate font-medium">通用</span>
                      </span>
                      {isGeneralSelected && <Check className="size-[15px] shrink-0 text-primary" />}
                    </button>

                    {filteredOptions.length > 0 && (
                      <div
                        aria-hidden="true"
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="mx-2 my-1 border-t border-dashed"
                      />
                    )}
                  </>
                )}

                {canCreateTag && (
                  <button
                    type="button"
                    onClick={() => addNewTagInPicker(cleanedQuery)}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[9px] px-2.5 text-left text-[13.5px] text-primary transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                  >
                    <Plus className="size-[14px] shrink-0 text-secondary" />
                    <span className="truncate">新建「{cleanedQuery}」</span>
                  </button>
                )}

                {filteredOptions.map((name) => {
                  const selected = pickerDraft.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => togglePickerOption(name)}
                      style={{
                        backgroundColor: selected ? 'var(--se-row-active)' : undefined,
                        color: selected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                      }}
                      className="flex h-9 w-full items-center justify-between gap-2 rounded-[9px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {isProjectMode ? (
                          <Folder
                            className={`size-[14px] shrink-0 ${
                              selected ? 'text-primary' : 'text-tertiary'
                            }`}
                          />
                        ) : (
                          <TagIcon
                            className={`size-[14px] shrink-0 ${
                              selected ? 'text-primary' : 'text-tertiary'
                            }`}
                          />
                        )}
                        <span className="truncate">{name}</span>
                      </span>
                      {selected && <Check className="size-[15px] shrink-0 text-primary" />}
                    </button>
                  );
                })}

                {!showGeneralOption && !canCreateTag && filteredOptions.length === 0 && (
                  <div className="flex h-full items-center justify-center text-[12.5px] text-tertiary">
                    {isProjectMode ? '无匹配项目' : '无匹配标签'}
                  </div>
                )}
              </div>

              {/* 底栏 */}
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="mt-3.5 flex shrink-0 items-center justify-between border-t pt-3"
              >
                <span className="text-[12px] text-tertiary">
                  {pickerDraft.length > 0 ? `已选 ${pickerDraft.length} 项` : '未选择'}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="soft"
                    color="secondary"
                    size="sm"
                    pill={false}
                    onClick={() => setPickerModal(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="solid"
                    color="primary"
                    size="sm"
                    pill={false}
                    onClick={commitPickerModal}
                  >
                    Done
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 删除确认弹窗（与 Chat 保持一致） */}
      {deletingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setDeletingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-space-item-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="delete-space-item-title"
                className="text-[16px] font-semibold text-primary"
              >
                Delete item?
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setDeletingItem(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-secondary">
              This will permanently delete{' '}
              <span className="font-medium text-primary">{deletingItem.title}</span>. This
              can&apos;t be undone.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setDeletingItem(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                disabled={pageAction.busy}
                onClick={() => {
                  const id = deletingItem.id;
                  void pageAction.run(() => deleteItem(id),() => setDeletingItem(null));
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 删除标签确认弹窗 */}
      {deletingTagTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setDeletingTagTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-space-tag-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="delete-space-tag-title"
                className="text-[16px] font-semibold text-primary"
              >
                {deletingTagTarget.scope === 'personal' ? 'Delete tag?' : 'Delete project?'}
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setDeletingTagTarget(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-secondary">
              将移除 {deletingTagTarget.scope === 'personal' ? 'Tag' : 'Project'}{' '}
              <span className="font-medium text-primary">{deletingTagTarget.name}</span>{' '}
              并取消它与所有条目的关联，不会删除任何文件本身。
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setDeletingTagTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                disabled={pageAction.busy}
                onClick={() => {
                  const target = deletingTagTarget;
                  void pageAction.run(() => deleteTag(target.name, target.scope),() => setDeletingTagTarget(null));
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
