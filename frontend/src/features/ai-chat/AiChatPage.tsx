import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  ArrowRotateCcw,
  ArrowUp,
  Chat,
  Check,
  ChevronRight,
  CloseBold,
  ComposeEditSquare,
  Copy,
  DotsHorizontal,
  EditPencil,
  ExternalLink,
  FileDocument,
  Search,
  SidebarRight,
  ThumbDown,
  ThumbDownFilled,
  ThumbUp,
  ThumbUpFilled,
  Trash,
  Video,
} from '@openai/apps-sdk-ui/components/Icon';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { ChatTimeline } from '@/features/ai-chat/ChatTimeline';
import { CitedAnswer } from '@/features/ai-chat/CitedAnswer';
import { AnswerProgress } from '@/features/ai-chat/AnswerProgress';
import { services } from '@/services/registry';
import { useAuthStore } from '@/stores/useAuthStore';
import { useChatStore } from '@/stores/useChatStore';
import { useCrudAction } from '@/hooks/useCrudAction';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useSpaceStore } from '@/stores/useSpaceStore';
import { useTeamStore } from '@/stores/useTeamStore';
import type { EvidenceCitation } from '@/types/domain';

function SourceTypeIcon({
  type,
  className = 'size-[14px]',
}: {
  type: EvidenceCitation['targetType'];
  className?: string;
}) {
  if (type === 'group_message') return <Chat className={className} />;
  if (type === 'meeting') return <Video className={className} />;
  return <FileDocument className={className} />;
}

export function AiChatPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    sessions: storedSessions,
    activeSessionId,
    loadedForUserId,
    loadedForTeamId,
    historyStatus,
    loadSessions,
    selectSession,
    startNewChat,
    renameSession,
    deleteSession,
    sendMessage,
    stopActiveTurn,
  } = useChatStore();
  const {
    tier,
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    sourcesPanelOpen,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
    toggleSourcesPanel,
    openSourcesPanel,
    closeSourcesPanel,
  } = useLayoutStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down' | null>>({});
  const [selectedCitationId, setSelectedCitationId] = useState<string | null>(null);
  const [openSessionMenuId, setOpenSessionMenuId] = useState<string | null>(null);
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [deletingSession, setDeletingSession] = useState<{ id: string; title: string } | null>(
    null,
  );
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const chatAction = useCrudAction(`${currentUser?.id}:${deletingSession?.id}:${renamingSessionId}`);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sourcesOverlayRef = useRef<HTMLDivElement>(null);
  const sourcesToggleBtnRef = useRef<HTMLButtonElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const activeTeamId = useTeamStore((state) => state.activeTeamId);
  const teamUserId = useTeamStore((state) => state.loadedForUserId);
  const teamLoadFailed = useTeamStore((state) => state.loadFailedForUserId);
  const loadTeams = useTeamStore((state) => state.loadTeams);
  const userId = currentUser?.id;
  const scoped = services.mode === 'api';
  const teamReady = !scoped || teamUserId === userId;
  const currentHistory = loadedForUserId === userId && loadedForTeamId === (scoped ? activeTeamId : null);
  const historyFailed = teamLoadFailed === userId || (currentHistory && historyStatus === 'error');
  const historyLoading = !historyFailed && (!teamReady || !currentHistory || historyStatus === 'loading');
  const sessions = useMemo(() => currentHistory && teamReady ? storedSessions : [], [currentHistory, teamReady, storedSessions]);
  const canSend = !historyLoading && !historyFailed && (!scoped || Boolean(activeTeamId));
  useEffect(() => {
    if (userId && teamReady) {
      void loadSessions(userId, activeTeamId ?? undefined);
    }
  }, [userId, teamReady, activeTeamId, loadSessions]);

  const retryHistory = () => {
    if (!userId) return;
    if (!teamReady) void loadTeams(userId).catch(console.warn);
    else void loadSessions(userId, activeTeamId ?? undefined);
  };

  const filteredSessions = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(keyword) ||
        s.messages.some((m) => m.content.toLowerCase().includes(keyword)),
    );
  }, [sessions, searchQuery]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );
  const hasPendingTurn = useMemo(
    () => Boolean(activeSession?.messages.some((m) => m.isPending)),
    [activeSession],
  );

  // 汇总当前会话的所有引用来源（按 id 去重）
  const sessionCitations = useMemo(() => {
    if (!activeSession) return [];
    const map = new Map<string, EvidenceCitation>();
    for (const msg of activeSession.messages) {
      for (const cit of msg.citations ?? []) {
        if (!map.has(cit.id)) {
          map.set(cit.id, cit);
        }
      }
    }
    return Array.from(map.values());
  }, [activeSession]);

  // 切换会话时重置聚焦引用
  useEffect(() => {
    setSelectedCitationId(null);
  }, [activeSessionId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeSession?.id, activeSession?.messages.length]);

  const latestMessage = activeSession?.messages.at(-1);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 180) {
      el.scrollTop = el.scrollHeight;
    }
  }, [latestMessage?.content, latestMessage?.summary, latestMessage?.progress, latestMessage?.isPending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  const sidebarDocked = !isNarrow && desktopSidebarOpen;
  const showOverlayDrawer = isNarrow && mobileDrawerOpen;
  const showCollapsedActionsInHeader = !sidebarDocked;

  const sourcesDocked = Boolean(activeSession) && tier === 'wide' && sourcesPanelOpen;
  const sourcesOverlay = Boolean(activeSession) && tier !== 'wide' && sourcesPanelOpen;

  // 中/窄屏悬浮 Sources 卡：点击卡片外部或按 Esc 轻快收起（不加暗色遮罩）
  useEffect(() => {
    if (!sourcesOverlay) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        sourcesOverlayRef.current?.contains(target) ||
        sourcesToggleBtnRef.current?.contains(target) ||
        (target instanceof Element && target.closest('[data-citation-link="true"]'))
      ) {
        return;
      }
      closeSourcesPanel();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSourcesPanel();
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sourcesOverlay, closeSourcesPanel]);

  useEffect(() => {
    if (!deletingSession) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDeletingSession(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deletingSession]);

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !currentUser || !canSend) return;
    setDraft('');
    void sendMessage(currentUser.id, text);
  };

  const handleCopy = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const toggleFeedback = (id: string, type: 'up' | 'down') => {
    setFeedbackMap((prev) => ({
      ...prev,
      [id]: prev[id] === type ? null : type,
    }));
  };

  const handleInspectCitation = (citationId: string) => {
    setSelectedCitationId(citationId);
    openSourcesPanel();
  };

  const beginRename = (sessionId: string, currentTitle: string) => {
    setRenamingSessionId(sessionId);
    setRenameDraft(currentTitle);
    window.setTimeout(() => {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }, 30);
  };

  const commitRename = () => {
    if (!renamingSessionId) return;
    const id = renamingSessionId;
    const next = renameDraft.trim();
    if (next) {
      void chatAction.run(() => renameSession(id, next),() => setRenamingSessionId(null));
    } else setRenamingSessionId(null);
  };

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
      {/* 抬头行：常态显示 SuperE + 搜索图标；点击后原地替换为融合搜索栏 */}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        {searchOpen ? (
          <div className="flex w-full items-center gap-2">
            <Search className="size-[15px] shrink-0 text-tertiary" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchOpen(false);
                  setSearchQuery('');
                }
              }}
              placeholder="Search chats"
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
                setSearchOpen(false);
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
              Chat
            </span>
            <Button
              variant="ghost"
              color="secondary"
              size="sm"
              uniform
              pill={false}
              aria-label="搜索会话"
              onClick={() => setSearchOpen(true)}
              className="-mr-1 rounded-lg text-secondary hover:text-primary"
            >
              <Search className="size-[16px]" />
            </Button>
          </>
        )}
      </div>

      {/* New chat 按钮 */}
      <div className="px-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            startNewChat();
            closeMobileDrawer();
          }}
          style={{ color: 'var(--se-sidebar-item)' }}
          className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <ComposeEditSquare className="size-[17px] shrink-0 text-secondary" />
          <span>New chat</span>
        </button>
      </div>

      {/* Chats 分组标题 */}
      <div className="mt-5 mb-1.5 px-4 text-[13px] font-medium text-tertiary">Chats</div>

      {/* 历史会话列表 */}
      <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
        {historyLoading || historyFailed ? (
          <div role="status" className="px-2.5 py-6 text-center text-[12.5px] text-tertiary">
            {historyFailed ? <button type="button" onClick={retryHistory} className="hover:underline">会话加载失败，点击重试</button>
              : '正在加载会话…'}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="px-2.5 py-6 text-center text-[12.5px] text-tertiary">
            {searchQuery.trim() ? '未找到匹配会话' : '暂无历史会话'}
          </div>
        ) : (
          filteredSessions.map((session) => {
            const isSelected = session.id === activeSessionId;
            const isMenuOpen = openSessionMenuId === session.id;
            const isRenaming = renamingSessionId === session.id;

            if (isRenaming) {
              return (
                <div
                  key={session.id}
                  style={{ backgroundColor: 'var(--se-row-active)' }}
                  className="flex h-9 items-center rounded-[10px] px-2.5"
                >
                  <input
                    ref={renameInputRef}
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        commitRename();
                      } else if (e.key === 'Escape') {
                        setRenamingSessionId(null);
                      }
                    }}
                    className="w-full bg-transparent text-[14px] text-primary outline-none"
                  />
                  {chatAction.error && <span role="alert" title={chatAction.error} className="ml-2 shrink-0 text-[11px] text-danger">重命名失败</span>}
                </div>
              );
            }

            return (
              <div
                key={session.id}
                style={{
                  backgroundColor: isSelected || isMenuOpen ? 'var(--se-row-active)' : undefined,
                  color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                }}
                className="group relative flex h-9 w-full items-center rounded-[10px] transition-colors hover:bg-[var(--se-row-hover)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    selectSession(session.id);
                    closeMobileDrawer();
                  }}
                  className="flex h-full min-w-0 flex-1 items-center pl-2.5 pr-1 text-left text-[14px] cursor-pointer"
                >
                  <span className="truncate">{session.title}</span>
                </button>

                <div
                  className={`mr-1 shrink-0 transition-opacity ${
                    isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Menu
                    onOpen={() => setOpenSessionMenuId(session.id)}
                    onClose={() =>
                      setOpenSessionMenuId((prev) => (prev === session.id ? null : prev))
                    }
                  >
                    <Menu.Trigger>
                      <button
                        type="button"
                        aria-label="会话更多操作"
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
                      <Menu.Item onSelect={() => beginRename(session.id, session.title)}>
                        <div className="flex items-center gap-2 text-[13px]">
                          <EditPencil className="size-4 text-secondary" />
                          <span>Rename</span>
                        </div>
                      </Menu.Item>
                      <Menu.Item
                        onSelect={() =>
                          setDeletingSession({ id: session.id, title: session.title })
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
            );
          })
        )}
      </div>
    </div>
  );

  const sourcesCard = (
    <aside
      style={{
        backgroundColor: sourcesOverlay ? 'var(--se-popover-card-bg)' : 'var(--se-card-bg)',
        borderColor: 'var(--se-divider)',
        boxShadow: sourcesOverlay ? 'var(--se-popover-shadow)' : undefined,
        backdropFilter: sourcesOverlay ? 'blur(14px)' : undefined,
      }}
      className="flex max-h-[calc(100vh-96px)] w-[272px] shrink-0 flex-col rounded-[16px] border p-3.5"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-primary">Sources</span>
          {sessionCitations.length > 0 && (
            <span className="text-[12px] text-tertiary">{sessionCitations.length}</span>
          )}
        </div>
        {sourcesOverlay && (
          <Button
            variant="ghost"
            color="secondary"
            size="xs"
            uniform
            pill={false}
            aria-label="关闭来源面板"
            onClick={closeSourcesPanel}
            className="rounded-md text-secondary hover:text-primary"
          >
            <CloseBold className="size-[12px]" />
          </Button>
        )}
      </div>

      {sessionCitations.length === 0 ? (
        <div className="py-4 text-[12.5px] leading-[1.6] text-tertiary">
          当前会话暂无引用来源。回答命中文档、群聊或会议依据后，将自动列出并支持查看原文片段。
        </div>
      ) : (
        <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {sessionCitations.map((cit) => {
            const isExpanded = selectedCitationId === cit.id;
            return (
              <div
                key={cit.id}
                style={{
                  backgroundColor: isExpanded ? 'var(--se-row-active)' : 'transparent',
                  borderColor: isExpanded ? 'var(--se-divider)' : 'transparent',
                }}
                className="rounded-[10px] border transition-colors hover:bg-[var(--se-row-hover)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCitationId((prev) => (prev === cit.id ? null : cit.id))
                  }
                  className="flex w-full items-center gap-2 px-2.5 py-2 text-left cursor-pointer"
                >
                  <span className="shrink-0 text-secondary">
                    <SourceTypeIcon type={cit.targetType} className="size-[15px]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-primary">
                    {cit.sourceTitle}
                  </span>
                  <ChevronRight
                    className={`size-3.5 shrink-0 text-tertiary transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="border-t px-2.5 pt-2 pb-2.5"
                  >
                    {(cit.projectName || cit.docVersion) && (
                      <div className="mb-1.5 text-[11px] text-tertiary">
                        {[cit.projectName, cit.docVersion].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <p className="text-[12.5px] leading-[1.6] text-secondary">{cit.snippet}</p>
                    <button
                      type="button"
                      onClick={() => {
                        useSpaceStore.getState().openItemWithLocate(cit.targetId, cit.snippet);
                        navigate('/space');
                      }}
                      style={{ color: 'var(--se-link-color)' }}
                      className="mt-2 inline-flex items-center gap-1 text-[12px] hover:underline cursor-pointer"
                    >
                      <span>在 Space 中查看原文</span>
                      <ExternalLink className="size-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden">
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

      {/* 窄屏/高倍放大时的左侧抽屉 */}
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

      {/* 右侧主区 */}
      <section
        style={{ backgroundColor: 'var(--se-canvas-bg)' }}
        className="relative flex min-w-0 flex-1 flex-col overflow-hidden"
      >
        {/* 顶栏 */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            {showCollapsedActionsInHeader && (
              <Button
                variant="ghost"
                color="secondary"
                size="sm"
                uniform
                pill={false}
                aria-label="新建会话"
                onClick={startNewChat}
                className="rounded-lg text-secondary hover:text-primary"
              >
                <ComposeEditSquare className="size-[17px]" />
              </Button>
            )}
            {activeSession && (
              <h1 className="truncate text-[14px] font-medium text-primary">
                {activeSession.title}
              </h1>
            )}
          </div>

          {activeSession && (
            <Button
              ref={sourcesToggleBtnRef}
              variant="ghost"
              color="secondary"
              size="sm"
              uniform
              pill={false}
              aria-label="切换引用来源面板"
              title="Sources"
              onClick={toggleSourcesPanel}
              style={{
                backgroundColor: sourcesPanelOpen ? 'var(--se-row-active)' : undefined,
              }}
              className="rounded-lg text-secondary hover:text-primary"
            >
              <SidebarRight className="size-[17px]" />
            </Button>
          )}
        </header>

        {/* 主体内容行：聊天列在左侧 flex-1 居中，宽屏时 Sources 始终靠最右侧停靠 */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            {historyLoading || historyFailed ? (
              <div className="flex flex-1 items-center justify-center text-[14px] text-tertiary">
                {historyFailed ? <button type="button" onClick={retryHistory} className="hover:underline">会话加载失败，点击重试</button>
                  : <span role="status">正在加载会话…</span>}
              </div>
            ) : activeSession ? (
              <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pt-2 pb-6 sm:px-6">
                <div className="mx-auto flex w-full max-w-[700px] flex-col gap-6">
                  {activeSession.messages.map((msg) => {
                    const feedback = feedbackMap[msg.id] ?? null;
                    return (
                      <div key={msg.renderKey ?? msg.id}>
                        {msg.dateGroupLabel && (
                          <div className="my-3 text-center text-[12px] text-tertiary">
                            {msg.dateGroupLabel}
                          </div>
                        )}

                        {msg.role === 'user' ? (
                          <div className="flex flex-col items-end gap-1">
                            {msg.originTag && (
                              <span className="pr-1 text-[11px] text-tertiary">
                                {msg.originTag}
                              </span>
                            )}
                            <div
                              style={{
                                backgroundColor: 'var(--se-user-bubble-bg)',
                                color: 'var(--se-user-bubble-fg)',
                              }}
                              className="max-w-[82%] rounded-[20px] px-4 py-2.5 text-[14.5px] leading-[1.55] break-words"
                            >
                              {msg.content}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 pr-1 text-[12px] text-tertiary">
                              <span>{msg.createdAt}</span>
                              <Button
                                variant="ghost"
                                color="secondary"
                                size="xs"
                                uniform
                                pill={false}
                                aria-label="复制消息"
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="rounded-md text-tertiary hover:text-primary"
                              >
                                {copiedId === msg.id ? (
                                  <Check className="size-[14px]" />
                                ) : (
                                  <Copy className="size-[14px]" />
                                )}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-start gap-2">
                            <AnswerProgress message={msg} />
                            {msg.summary && (
                              <p className="w-full text-[15px] leading-[1.7] text-primary">
                                <strong>{msg.summary}</strong>
                              </p>
                            )}
                            {msg.timeline && (
                              <ChatTimeline timeline={msg.timeline} onSelectCitation={handleInspectCitation} />
                            )}
                            {msg.content && (
                              <div className="w-full text-[15px] leading-[1.7] text-primary">
                                <CitedAnswer message={msg} onInspect={handleInspectCitation} />
                              </div>
                            )}
                            {!msg.isPending && (
                              <>
                                {/* 历史回答缺少逐段引用关系时，继续提供来源入口。 */}
                                {!msg.answerParts?.length && msg.citations && msg.citations.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px]">
                                    {msg.citations.map((cit, idx) => (
                                      <span key={cit.id} className="inline-flex items-center gap-2">
                                        {idx > 0 && <span className="text-tertiary">·</span>}
                                        <button
                                          type="button"
                                          data-citation-link="true"
                                          onClick={() => handleInspectCitation(cit.id)}
                                          style={{ color: 'var(--se-link-color)' }}
                                          className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                                        >
                                          <SourceTypeIcon
                                            type={cit.targetType}
                                            className="size-[14px] shrink-0"
                                          />
                                          <span>{cit.sourceTitle}</span>
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* 回答底部操作行：复制、赞、踩、更多 + 时间 */}
                                <div className="mt-0.5 flex items-center gap-0.5 text-tertiary">
                                  <Button
                                    variant="ghost"
                                    color="secondary"
                                    size="xs"
                                    uniform
                                    pill={false}
                                    aria-label="复制"
                                    onClick={() => handleCopy(msg.id, msg.content)}
                                    className="rounded-md text-tertiary hover:text-primary"
                                  >
                                    {copiedId === msg.id ? (
                                      <Check className="size-[15px]" />
                                    ) : (
                                      <Copy className="size-[15px]" />
                                    )}
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    color="secondary"
                                    size="xs"
                                    uniform
                                    pill={false}
                                    aria-label="赞"
                                    onClick={() => toggleFeedback(msg.id, 'up')}
                                    className="rounded-md text-tertiary hover:text-primary"
                                  >
                                    {feedback === 'up' ? (
                                      <ThumbUpFilled className="size-[15px] text-primary" />
                                    ) : (
                                      <ThumbUp className="size-[15px]" />
                                    )}
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    color="secondary"
                                    size="xs"
                                    uniform
                                    pill={false}
                                    aria-label="踩"
                                    onClick={() => toggleFeedback(msg.id, 'down')}
                                    className="rounded-md text-tertiary hover:text-primary"
                                  >
                                    {feedback === 'down' ? (
                                      <ThumbDownFilled className="size-[15px] text-primary" />
                                    ) : (
                                      <ThumbDown className="size-[15px]" />
                                    )}
                                  </Button>

                                  <Menu>
                                    <Menu.Trigger>
                                      <Button
                                        variant="ghost"
                                        color="secondary"
                                        size="xs"
                                        uniform
                                        pill={false}
                                        aria-label="更多操作"
                                        className="rounded-md text-tertiary hover:text-primary"
                                      >
                                        <DotsHorizontal className="size-[15px]" />
                                      </Button>
                                    </Menu.Trigger>
                                    <Menu.Content
                                      align="start"
                                      sideOffset={6}
                                      width={148}
                                      minWidth={148}
                                    >
                                      <Menu.Item onSelect={() => handleCopy(msg.id, msg.content)}>
                                        <div className="flex items-center gap-2 text-xs">
                                          <Copy className="size-3.5" />
                                          <span>复制 Markdown</span>
                                        </div>
                                      </Menu.Item>
                                      <Menu.Item
                                        onSelect={() => {
                                          if (!currentUser) return;
                                          const lastUserMsg = [...activeSession.messages]
                                            .reverse()
                                            .find((m) => m.role === 'user');
                                          if (lastUserMsg) {
                                            void sendMessage(currentUser.id, lastUserMsg.content);
                                          }
                                        }}
                                      >
                                        <div className="flex items-center gap-2 text-xs">
                                          <ArrowRotateCcw className="size-3.5" />
                                          <span>重新提问</span>
                                        </div>
                                      </Menu.Item>
                                    </Menu.Content>
                                  </Menu>

                                  <span className="ml-1.5 text-[12px] text-tertiary">
                                    {msg.createdAt}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 对话态底部极简输入胶囊 */}
              <div className="shrink-0 px-4 pt-2 pb-4 sm:px-6">
                <div
                  style={{
                    backgroundColor: 'var(--se-composer-bg)',
                    borderColor: 'var(--se-divider)',
                  }}
                  className="mx-auto flex w-full max-w-[700px] items-end gap-2 rounded-[26px] border px-4 py-2.5"
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Ask SuperEmployee anything"
                    className="max-h-40 flex-1 resize-none bg-transparent py-1 pl-1 text-[14.5px] leading-[1.5] text-primary outline-none placeholder:text-tertiary"
                  />

                  {hasPendingTurn ? (
                    <Button
                      variant="solid"
                      color="primary"
                      size="md"
                      uniform
                      pill
                      aria-label="停止生成"
                      title="停止生成"
                      onClick={() => stopActiveTurn(activeSessionId)}
                      className="shrink-0"
                    >
                      <span className="block size-2.5 rounded-[2px] bg-current" />
                    </Button>
                  ) : (
                    <Button
                      variant="solid"
                      color={draft.trim() ? 'primary' : 'secondary'}
                      size="md"
                      uniform
                      pill
                      disabled={!draft.trim() || !canSend}
                      aria-label="发送"
                      onClick={handleSend}
                      className="shrink-0"
                    >
                      <ArrowUp className="size-[17px]" />
                    </Button>
                  )}
                </div>
              </div>
              </>
            ) : (
              /* New chat 空态：标题与输入框垂直居中组合 */
              <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-6">
                <h2 className="mb-6 text-center text-[28px] font-medium tracking-tight text-primary">
                  Where should we begin?
                </h2>
                <div
                  style={{
                    backgroundColor: 'var(--se-composer-bg)',
                    borderColor: 'var(--se-divider)',
                  }}
                  className="flex w-full max-w-[680px] items-end gap-2 rounded-[26px] border px-4 py-2.5"
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Ask SuperEmployee anything"
                    className="max-h-40 flex-1 resize-none bg-transparent py-1 pl-1 text-[14.5px] leading-[1.5] text-primary outline-none placeholder:text-tertiary"
                  />

                  {hasPendingTurn ? (
                    <Button
                      variant="solid"
                      color="primary"
                      size="md"
                      uniform
                      pill
                      aria-label="停止生成"
                      title="停止生成"
                      onClick={() => stopActiveTurn(activeSessionId)}
                      className="shrink-0"
                    >
                      <span className="block size-2.5 rounded-[2px] bg-current" />
                    </Button>
                  ) : (
                    <Button
                      variant="solid"
                      color={draft.trim() ? 'primary' : 'secondary'}
                      size="md"
                      uniform
                      pill
                      disabled={!draft.trim() || !canSend}
                      aria-label="发送"
                      onClick={handleSend}
                      className="shrink-0"
                    >
                      <ArrowUp className="size-[17px]" />
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 宽屏（>= 1280px）始终靠最右侧停靠的 Sources 悬浮卡 */}
          {sourcesDocked && (
            <div className="shrink-0 pr-4 pt-2 pb-4">{sourcesCard}</div>
          )}

          {/* 放大/中窄屏（< 1280px）：无暗色遮罩，轻悬浮在聊天区左上角 */}
          {sourcesOverlay && (
            <div ref={sourcesOverlayRef} className="absolute top-1 left-3 z-30">
              {sourcesCard}
            </div>
          )}
        </div>
      </section>

      {/* 删除会话二次确认弹窗 */}
      {deletingSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDeletingSession(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-chat-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="delete-chat-title" className="text-[16px] font-semibold text-primary">
                Delete chat?
              </h2>
              <Button
                variant="ghost"
                color="secondary"
                size="xs"
                uniform
                pill={false}
                aria-label="关闭弹窗"
                onClick={() => setDeletingSession(null)}
                className="-mr-1 rounded-md text-secondary hover:text-primary"
              >
                <CloseBold className="size-[13px]" />
              </Button>
            </div>

            <p className="mt-2.5 text-[13.5px] leading-[1.6] text-secondary">
              确定永久删除 <span className="text-primary">{deletingSession.title}</span> 吗？此操作无法撤销。
            </p>

            <p role="alert" className="mt-3 min-h-[18px] text-[12px] text-danger">{chatAction.error ?? ''}</p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="md"
                pill={false}
                onClick={() => setDeletingSession(null)}
                className="rounded-lg"
              >
                Cancel
              </Button>
              <Button
                variant="soft"
                color="danger"
                size="md"
                pill={false}
                disabled={chatAction.busy}
                onClick={() => {
                  const targetId = deletingSession.id;
                  void chatAction.run(() => deleteSession(targetId),() => setDeletingSession(null));
                }}
                className="rounded-lg"
              >
                Delete chat
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
