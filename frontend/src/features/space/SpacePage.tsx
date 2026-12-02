import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Badge } from '@openai/apps-sdk-ui/components/Badge';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Chat,
  Check,
  ChevronDown,
  ChevronLeft,
  CloseBold,
  ComposeEditSquare,
  DotsHorizontal,
  Download,
  EditPencil,
  FileDocument,
  Filter,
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
import { TagInput, type Tag as SdkTag } from '@openai/apps-sdk-ui/components/TagInput';
import { WysiwygDocEditor } from '@/features/space/WysiwygDocEditor';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useSpaceStore } from '@/stores/useSpaceStore';
import type { SpaceItem, SpaceItemType } from '@/types/domain';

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

function normalizeLocateText(text: string): string {
  return text.replace(/[\s，。、；：！？,.!?;:（）()【】[\]「」“”"'`*_~-]/g, '').toLowerCase();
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
      const blockEl =
        hit.node.parentElement?.closest('p, li, blockquote, h1, h2, h3') ??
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
  const {
    items,
    tags,
    recentIds,
    loadedForUserId,
    selectedTag,
    activeItemId,
    editingOnOpen,
    locateTarget,
    loadSpace,
    selectAllView,
    selectTagView,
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
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sourcePopoverOpen, setSourcePopoverOpen] = useState(false);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  // 侧边栏标签新建 / 重命名 / 删除
  const [addingTag, setAddingTag] = useState(false);
  const [newTagDraft, setNewTagDraft] = useState('');
  const [openTagMenuName, setOpenTagMenuName] = useState<string | null>(null);
  const [renamingTagName, setRenamingTagName] = useState<string | null>(null);
  const [renameTagDraft, setRenameTagDraft] = useState('');
  const [deletingTagName, setDeletingTagName] = useState<string | null>(null);

  // 行菜单、弹窗（重命名 / 管理标签草稿 / 删除确认）
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [renamingTarget, setRenamingTarget] = useState<{ id: string; title: string } | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [taggingItemId, setTaggingItemId] = useState<string | null>(null);
  const [tagModalDraft, setTagModalDraft] = useState<string[]>([]);
  const [deletingItem, setDeletingItem] = useState<{ id: string; title: string } | null>(null);

  // 详情页标题实时编辑、自动保存状态 & 内联标签草稿编辑态
  const [docTitleDraft, setDocTitleDraft] = useState('');
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const [detailTagEditorOpen, setDetailTagEditorOpen] = useState(false);
  const [detailTagDraft, setDetailTagDraft] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const newTagInputRef = useRef<HTMLInputElement>(null);
  const renameTagInputRef = useRef<HTMLInputElement>(null);
  const renameModalInputRef = useRef<HTMLInputElement>(null);
  const readonlyContentRef = useRef<HTMLDivElement>(null);
  const tagModalDraftRef = useRef<string[]>([]);
  const detailTagDraftRef = useRef<string[]>([]);

  useEffect(() => {
    if (currentUser && loadedForUserId !== currentUser.id) {
      void loadSpace(currentUser.id);
    }
  }, [currentUser, loadedForUserId, loadSpace]);

  // 兼容直接通过 URL /space?item=<id>&locate=<snippet> 打开（写入全局 Store，避免 StrictMode 丢失状态）
  useEffect(() => {
    const requestedItemId = searchParams.get('item');
    if (!requestedItemId || items.length === 0) return;
    if (items.some((it) => it.id === requestedItemId)) {
      const requestedLocate = searchParams.get('locate')?.trim() ?? '';
      if (requestedLocate) {
        openItemWithLocate(requestedItemId, requestedLocate);
      } else {
        openItem(requestedItemId);
      }
      const next = new URLSearchParams(searchParams);
      next.delete('item');
      next.delete('locate');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, items, openItem, openItemWithLocate, setSearchParams]);

  const activeItem = useMemo(
    () => items.find((it) => it.id === activeItemId) ?? null,
    [items, activeItemId],
  );

  const activeLocateSnippet =
    activeItem && locateTarget && locateTarget.itemId === activeItem.id
      ? locateTarget.snippet
      : null;

  // 切换打开的文件时同步标题草稿
  useEffect(() => {
    if (!activeItem) {
      setIsSavingDoc(false);
      setDetailTagEditorOpen(false);
      return;
    }
    setDocTitleDraft(activeItem.title);
    setIsSavingDoc(false);
    setDetailTagEditorOpen(false);
    if (editingOnOpen) {
      consumeEditingOnOpen();
    }
  }, [activeItem?.id, editingOnOpen, consumeEditingOnOpen]);

  // 用户手动切到别的视图或文件时清理引用定位高亮
  const handleSelectAllView = () => {
    clearLocateTarget();
    selectAllView();
    closeMobileDrawer();
  };

  const handleSelectTagView = (tag: string) => {
    clearLocateTarget();
    selectTagView(tag);
    closeMobileDrawer();
  };

  const handleOpenItemManually = (
    itemId: string,
    options?: { startEditing?: boolean; preserveRecentsOrder?: boolean },
  ) => {
    clearLocateTarget();
    openItem(itemId, options);
  };

  const handleCloseItem = () => {
    clearLocateTarget();
    closeItem();
  };

  // 只读事实（会议纪要 / 群聊记录）从 Chat 跳转查看原文时，独立高亮命中段落 4 秒并滚动居中
  useEffect(() => {
    if (!activeItem || activeItem.type === 'document' || !activeLocateSnippet) return;
    let cleanupHighlight: (() => void) | undefined;
    const raf = window.requestAnimationFrame(() => {
      if (readonlyContentRef.current) {
        cleanupHighlight = locateAndHighlightReadonlyText(
          readonlyContentRef.current,
          activeLocateSnippet,
          clearLocateTarget,
        );
      }
    });
    return () => {
      window.cancelAnimationFrame(raf);
      cleanupHighlight?.();
    };
  }, [activeItem?.id, activeItem?.type, activeLocateSnippet, locateTarget?.nonce]);

  // Esc 关闭模态框
  useEffect(() => {
    if (!deletingItem && !deletingTagName && !renamingTarget && !taggingItemId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeletingItem(null);
        setDeletingTagName(null);
        setRenamingTarget(null);
        setTaggingItemId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deletingItem, deletingTagName, renamingTarget, taggingItemId]);

  // 统计每个标签的条目数
  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) {
      for (const t of item.tags) {
        counts[t] = (counts[t] ?? 0) + 1;
      }
    }
    return counts;
  }, [items]);

  const recentItems = useMemo(() => {
    const map = new Map(items.map((it) => [it.id, it]));
    return recentIds.map((id) => map.get(id)).filter((it): it is SpaceItem => Boolean(it));
  }, [items, recentIds]);

  const filteredItems = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedTag && !item.tags.includes(selectedTag)) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (sourceFilter === 'external_auto' && item.sourceKind !== 'external_auto') return false;
      if (sourceFilter === 'team' && item.sourceKind === 'external_auto') return false;
      if (!kw) return true;
      return (
        item.title.toLowerCase().includes(kw) ||
        item.content.toLowerCase().includes(kw) ||
        item.authorName.toLowerCase().includes(kw) ||
        item.tags.some((t) => t.toLowerCase().includes(kw))
      );
    });
  }, [items, selectedTag, typeFilter, sourceFilter, searchQuery]);

  const taggingItem = useMemo(
    () => items.find((it) => it.id === taggingItemId) ?? null,
    [items, taggingItemId],
  );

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
    if (!currentUser) return;
    void createDocument(currentUser.id, selectedTag);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !currentUser) return;
    const files = Array.from(fileList);
    e.target.value = '';
    void uploadFiles(currentUser.id, files, selectedTag);
  };

  const handleAutoSaveMarkdown = (itemId: string, markdown: string) => {
    if (!currentUser) return;
    const target = useSpaceStore.getState().items.find((it) => it.id === itemId);
    const title =
      activeItem?.id === itemId ? docTitleDraft.trim() || target?.title || '未命名文档.md' : target?.title || '未命名文档.md';
    void updateDocument({
      itemId,
      userId: currentUser.id,
      title,
      content: markdown,
    });
  };

  const handleCommitHeaderTitle = () => {
    if (!activeItem || activeItem.type !== 'document') return;
    const trimmed = docTitleDraft.trim();
    if (!trimmed) {
      setDocTitleDraft(activeItem.title);
      return;
    }
    if (trimmed !== activeItem.title) {
      void renameItem(activeItem.id, trimmed);
    }
  };

  const handleCommitNewTag = async () => {
    const next = newTagDraft.trim().replace(/^#/, '');
    setAddingTag(false);
    setNewTagDraft('');
    if (!next) return;
    const created = await createTag(next);
    if (created) {
      selectTagView(created);
      closeMobileDrawer();
    }
  };

  const beginRenameSidebarTag = (tag: string) => {
    setRenamingTagName(tag);
    setRenameTagDraft(tag);
    window.setTimeout(() => {
      renameTagInputRef.current?.focus();
      renameTagInputRef.current?.select();
    }, 30);
  };

  const commitRenameSidebarTag = () => {
    if (!renamingTagName) return;
    const oldTag = renamingTagName;
    const next = renameTagDraft.trim().replace(/^#/, '');
    setRenamingTagName(null);
    if (next && next !== oldTag) {
      void renameTag(oldTag, next);
    }
  };

  const openTagModal = (item: SpaceItem) => {
    const initial = [...item.tags];
    tagModalDraftRef.current = initial;
    setTagModalDraft(initial);
    setTaggingItemId(item.id);
  };

  const updateTagModalDraft = (next: string[]) => {
    const clean = Array.from(
      new Set(next.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)),
    );
    tagModalDraftRef.current = clean;
    setTagModalDraft(clean);
  };

  const handleModalSdkTagChange = (nextSdkTags: SdkTag[]) => {
    updateTagModalDraft(nextSdkTags.map((t) => t.value));
  };

  const toggleQuickTagInModal = (tagName: string) => {
    const cur = tagModalDraftRef.current;
    const next = cur.includes(tagName) ? cur.filter((t) => t !== tagName) : [...cur, tagName];
    updateTagModalDraft(next);
  };

  const commitTagModal = () => {
    if (!taggingItemId) return;
    const targetId = taggingItemId;
    const finalTags = [...tagModalDraftRef.current];
    setTaggingItemId(null);
    void updateItemTags(targetId, finalTags);
  };

  const openDetailTagEditor = (item: SpaceItem) => {
    const initial = [...item.tags];
    detailTagDraftRef.current = initial;
    setDetailTagDraft(initial);
    setDetailTagEditorOpen(true);
  };

  const updateDetailTagDraft = (next: string[]) => {
    const clean = Array.from(
      new Set(next.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)),
    );
    detailTagDraftRef.current = clean;
    setDetailTagDraft(clean);
  };

  const toggleQuickTagInDetail = (tagName: string) => {
    const cur = detailTagDraftRef.current;
    const next = cur.includes(tagName) ? cur.filter((t) => t !== tagName) : [...cur, tagName];
    updateDetailTagDraft(next);
  };

  const commitDetailTagEditor = () => {
    if (!activeItem) return;
    const finalTags = [...detailTagDraftRef.current];
    setDetailTagEditorOpen(false);
    void updateItemTags(activeItem.id, finalTags);
  };

  const openRenameModal = (item: { id: string; title: string }) => {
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
      void renameItem(renamingTarget.id, trimmed);
      if (activeItem?.id === renamingTarget.id) {
        setDocTitleDraft(trimmed);
      }
    }
    setRenamingTarget(null);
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
      {/* 抬头行：Space + 就地搜索（与 Chat 保持一致） */}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        {sidebarSearchOpen ? (
          <div className="flex w-full items-center gap-2">
            <Search className="size-[15px] shrink-0 text-tertiary" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeItemId) handleCloseItem();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSidebarSearchOpen(false);
                  setSearchQuery('');
                }
              }}
              placeholder="Search space"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-primary outline-none placeholder:text-tertiary"
            />
            <Button
              variant="ghost"
              color="secondary"
              size="xs"
              uniform
              pill={false}
              aria-label="关闭搜索"
              onClick={() => {
                setSidebarSearchOpen(false);
                setSearchQuery('');
              }}
              className="-mr-1 rounded-md text-secondary hover:text-primary"
            >
              <CloseBold className="size-[13px]" />
            </Button>
          </div>
        ) : (
          <>
            <span
              style={{ color: 'var(--se-sidebar-title)' }}
              className="text-[18px] font-semibold tracking-tight"
            >
              Space
            </span>
            <Button
              variant="ghost"
              color="secondary"
              size="sm"
              uniform
              pill={false}
              aria-label="搜索团队空间"
              onClick={() => setSidebarSearchOpen(true)}
              className="-mr-1 rounded-lg text-secondary hover:text-primary"
            >
              <Search className="size-[16px]" />
            </Button>
          </>
        )}
      </div>

      {/* 主导航：All */}
      <div className="px-2 pt-0.5">
        <button
          type="button"
          onClick={handleSelectAllView}
          style={{
            backgroundColor: !selectedTag && !activeItemId ? 'var(--se-row-active)' : undefined,
            color: !selectedTag && !activeItemId ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between rounded-[10px] px-2.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Stack className="size-[16px] shrink-0 text-secondary" />
            <span>All</span>
          </span>
          <span className="text-[12px] text-tertiary">{items.length}</span>
        </button>
      </div>

      {/* 滚动区域：Tags 与 Recents */}
      <div className="flex-1 overflow-y-auto pb-4">
        {/* Tags（团队自由标签分组） */}
        <div className="mt-5 mb-1.5 flex items-center justify-between px-4">
          <span className="text-[12px] font-medium text-tertiary">Tags</span>
          <button
            type="button"
            aria-label="新建团队标签"
            title="新建标签"
            onClick={() => {
              setAddingTag(true);
              window.setTimeout(() => newTagInputRef.current?.focus(), 20);
            }}
            className="flex size-5 items-center justify-center rounded text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
          >
            <Plus className="size-[13px]" />
          </button>
        </div>

        <div className="space-y-0.5 px-2">
          {addingTag && (
            <div
              style={{ backgroundColor: 'var(--se-row-active)' }}
              className="flex h-9 items-center gap-2 rounded-[10px] px-2.5"
            >
              <TagIcon className="size-[14px] shrink-0 text-tertiary" />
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
                    setAddingTag(false);
                    setNewTagDraft('');
                  }
                }}
                placeholder="输入标签名回车"
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-primary outline-none placeholder:text-tertiary"
              />
            </div>
          )}

          {tags.map((tag) => {
            const isSelected = selectedTag === tag && !activeItemId;
            const isMenuOpen = openTagMenuName === tag;
            const isRenaming = renamingTagName === tag;

            if (isRenaming) {
              return (
                <div
                  key={tag}
                  style={{ backgroundColor: 'var(--se-row-active)' }}
                  className="flex h-9 items-center gap-2 rounded-[10px] px-2.5"
                >
                  <TagIcon className="size-[14px] shrink-0 text-tertiary" />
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
                        setRenamingTagName(null);
                      }
                    }}
                    className="min-w-0 flex-1 bg-transparent text-[13.5px] text-primary outline-none"
                  />
                </div>
              );
            }

            return (
              <div
                key={tag}
                style={{
                  backgroundColor: isSelected || isMenuOpen ? 'var(--se-row-active)' : undefined,
                  color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                }}
                className="group relative flex h-9 w-full items-center rounded-[10px] transition-colors hover:bg-[var(--se-row-hover)]"
              >
                <button
                  type="button"
                  onClick={() => handleSelectTagView(tag)}
                  className="flex h-full min-w-0 flex-1 items-center gap-2.5 pl-2.5 pr-1 text-left text-[13.5px] cursor-pointer"
                >
                  <TagIcon className="size-[14px] shrink-0 text-tertiary" />
                  <span className="truncate">{tag}</span>
                </button>

                <div className="relative mr-1.5 flex size-7 shrink-0 items-center justify-center">
                  <span
                    className={`text-[12px] text-tertiary transition-opacity ${
                      isMenuOpen ? 'opacity-0' : 'opacity-100 group-hover:opacity-0'
                    }`}
                  >
                    {tagCounts[tag] ?? 0}
                  </span>

                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                      isMenuOpen
                        ? 'opacity-100'
                        : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100'
                    }`}
                  >
                    <Menu
                      onOpen={() => setOpenTagMenuName(tag)}
                      onClose={() =>
                        setOpenTagMenuName((prev) => (prev === tag ? null : prev))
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
                        <Menu.Item onSelect={() => beginRenameSidebarTag(tag)}>
                          <div className="flex items-center gap-2 text-[13px]">
                            <EditPencil className="size-4 text-secondary" />
                            <span>Rename</span>
                          </div>
                        </Menu.Item>
                        <Menu.Item onSelect={() => setDeletingTagName(tag)}>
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

        {/* Recents */}
        <div className="mt-5 mb-1.5 px-4 text-[12px] font-medium text-tertiary">Recents</div>
        <div className="space-y-0.5 px-2">
          {recentItems.length === 0 ? (
            <div className="px-2.5 py-2 text-[12.5px] text-tertiary">暂无最近访问</div>
          ) : (
            recentItems.map((item) => {
              const isOpen = activeItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    handleOpenItemManually(item.id, { preserveRecentsOrder: true });
                    closeMobileDrawer();
                  }}
                  style={{
                    backgroundColor: isOpen ? 'var(--se-row-active)' : undefined,
                    color: isOpen ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                  }}
                  className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                >
                  <ItemTypeIcon type={item.type} className="size-[14px] shrink-0 text-tertiary" />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })
          )}
        </div>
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
        {activeItem ? (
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
                  <span className="mr-1 text-[12px] text-tertiary">
                    {isSavingDoc ? '保存中…' : '已自动保存'}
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
                    width={132}
                    minWidth={132}
                  >
                    <Menu.Item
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

                  {/* 共享标签区（可见成员皆可编辑标签，点击 Done 保存） */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {activeItem.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          backgroundColor: 'var(--se-row-active)',
                          color: 'var(--se-sidebar-item)',
                        }}
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px]"
                      >
                        {tag}
                      </span>
                    ))}

                    {!detailTagEditorOpen && (
                      <button
                        type="button"
                        onClick={() => openDetailTagEditor(activeItem)}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <Plus className="size-[11px]" />
                        <span>{activeItem.tags.length > 0 ? '编辑标签' : '添加标签'}</span>
                      </button>
                    )}
                  </div>

                  {detailTagEditorOpen && (
                    <div className="mt-3 space-y-2.5">
                      <TagInput
                        size="md"
                        value={detailTagDraft.map((t) => ({ value: t, valid: true }))}
                        onChange={(nextTags) =>
                          updateDetailTagDraft(nextTags.map((t) => t.value))
                        }
                        placeholder="输入新标签后按回车或逗号添加…"
                        delimiters={[',', '，', ' ']}
                      />
                      {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                          <span className="text-tertiary">团队常用：</span>
                          {tags.map((t) => {
                            const active = detailTagDraft.includes(t);
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => toggleQuickTagInDetail(t)}
                                style={{
                                  backgroundColor: active ? 'var(--se-row-active)' : 'transparent',
                                  borderColor: 'var(--se-divider)',
                                  color: active
                                    ? 'var(--se-sidebar-title)'
                                    : 'var(--color-text-secondary)',
                                }}
                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                              >
                                {active && <Check className="size-[11px]" />}
                                <span>{t}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="soft"
                          color="secondary"
                          size="xs"
                          pill={false}
                          onClick={() => setDetailTagEditorOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="solid"
                          color="primary"
                          size="xs"
                          pill={false}
                          onClick={commitDetailTagEditor}
                        >
                          Done
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 正文区：文档所见即所得直接编辑，会议与群聊只读保真 */}
                {activeItem.type === 'document' ? (
                  <WysiwygDocEditor
                    key={activeItem.id}
                    initialMarkdown={activeItem.content}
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
                    <Markdown>{activeItem.content}</Markdown>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* ===================== 团队空间列表 / 网格页 ===================== */
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1040px] px-6 pt-8 pb-12 sm:px-10">
              {/* 顶栏：视图标题 + Search + Create ⌄ */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                    {selectedTag ?? 'All'}
                  </h1>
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
                  <p className="text-[14px] text-secondary">当前筛选条件下暂无内容</p>
                  <p className="mt-1 text-[12.5px] text-tertiary">
                    可以调整搜索词、切换分类，或点击右上角 Create 新建与上传文档
                  </p>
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
                              ) : (
                                <span>
                                  {item.updatedAt} · {item.sizeLabel}
                                </span>
                              )}

                              {item.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  style={{ backgroundColor: 'var(--se-row-active)' }}
                                  className="rounded px-1.5 py-0.2 text-[11px] text-secondary"
                                >
                                  {tag}
                                </span>
                              ))}
                              {item.tags.length > 3 && (
                                <span className="text-[11px] text-tertiary">
                                  +{item.tags.length - 3}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* 右侧：贡献者 / 自动同步来源 + 更多菜单 */}
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden min-w-[116px] items-center gap-2 sm:flex">
                            <Avatar
                              name={item.authorAvatarText}
                              size={22}
                              variant="solid"
                              color={item.authorAvatarColor}
                            />
                            <span className="truncate text-[13px] text-secondary">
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
                                <Menu.Item onSelect={() => openTagModal(item)}>
                                  <div className="flex items-center gap-2 text-[13px]">
                                    <TagIcon className="size-4 text-secondary" />
                                    <span>管理标签</span>
                                  </div>
                                </Menu.Item>
                                <Menu.Item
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
                          ) : (
                            extractExcerpt(item.content) || '空白文档'
                          )}
                        </p>

                        {item.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                style={{ backgroundColor: 'var(--se-row-active)' }}
                                className="rounded px-1.5 py-0.5 text-[11px] text-secondary"
                              >
                                {tag}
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
                            <Menu.Item onSelect={() => openTagModal(item)}>
                              <div className="flex items-center gap-2 text-[13px]">
                                <TagIcon className="size-4 text-secondary" />
                                <span>管理标签</span>
                              </div>
                            </Menu.Item>
                            <Menu.Item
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

      {/* 管理标签弹窗 */}
      {taggingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setTaggingItemId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="space-tag-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[420px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="space-tag-title" className="truncate text-[15px] font-semibold text-primary">
                管理标签 · {taggingItem.title}
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setTaggingItemId(null)}
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-1.5 text-[12.5px] text-tertiary">
              团队中可见该条目的成员共享标签，可用于快速聚合筛选。
            </p>

            <div className="mt-4">
              <TagInput
                size="md"
                value={tagModalDraft.map((t) => ({ value: t, valid: true }))}
                onChange={handleModalSdkTagChange}
                placeholder="输入标签后按回车或逗号…"
                delimiters={[',', '，', ' ']}
              />
            </div>

            {tags.length > 0 && (
              <div className="mt-3.5">
                <div className="mb-1.5 text-[11.5px] text-tertiary">点击快捷切换团队标签</div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => {
                    const active = tagModalDraft.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleQuickTagInModal(t)}
                        style={{
                          backgroundColor: active ? 'var(--se-row-active)' : 'transparent',
                          borderColor: 'var(--se-divider)',
                          color: active
                            ? 'var(--se-sidebar-title)'
                            : 'var(--color-text-secondary)',
                        }}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                      >
                        {active && <Check className="size-[11px]" />}
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setTaggingItemId(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={commitTagModal}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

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
                onClick={() => {
                  const id = deletingItem.id;
                  setDeletingItem(null);
                  void deleteItem(id);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 删除标签确认弹窗 */}
      {deletingTagName && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setDeletingTagName(null)}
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
                Delete tag?
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setDeletingTagName(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-secondary">
              将移除标签 <span className="font-medium text-primary">{deletingTagName}</span>{' '}
              并从所有已关联条目中取消该标签，不会删除任何文件本身。
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setDeletingTagName(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                onClick={() => {
                  const target = deletingTagName;
                  setDeletingTagName(null);
                  void deleteTag(target);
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
