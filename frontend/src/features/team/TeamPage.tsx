import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Chat,
  Check,
  ChevronUpDown,
  CloseBold,
  Copy,
  DotsHorizontal,
  EditPencil,
  Folder,
  Link as LinkIcon,
  Lock,
  Members as MembersIcon,
  Plus,
  Search,
  ShieldPerson,
  Trash,
  User,
  UserAdd,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useSpaceStore } from '@/stores/useSpaceStore';
import {
  getMemberRole,
  getMemberVisibleProjectNames,
  getProjectVisibleMembers,
  isTeamAdminRole,
  useTeamStore,
} from '@/stores/useTeamStore';
import type { ExternalGroupBinding, TeamMember, TeamProject, TeamRole } from '@/types/domain';

type TeamSection = 'members' | 'projects';

function roleLabel(role: TeamRole): string {
  if (role === 'owner') return '队长';
  if (role === 'admin') return '管理员';
  return '成员';
}

export function TeamPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    teams,
    activeTeamId,
    loadedForUserId,
    loadTeams,
    selectTeam,
    createTeam,
    joinTeam,
    renameTeam,
    updateMemberRole,
    removeMember,
    createProject,
    renameProject,
    updateProjectGroups,
    deleteProject,
  } = useTeamStore();

  const spaceItems = useSpaceStore((s) => s.items);
  const spaceLoadedForTeamId = useSpaceStore((s) => s.loadedForTeamId);
  const spaceLoadedForUserId = useSpaceStore((s) => s.loadedForUserId);
  const loadSpace = useSpaceStore((s) => s.loadSpace);

  const {
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
  } = useLayoutStore();

  const [section, setSection] = useState<TeamSection>('members');
  const [memberSearch, setMemberSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [openMemberMenuId, setOpenMemberMenuId] = useState<string | null>(null);
  const [openProjectMenuId, setOpenProjectMenuId] = useState<string | null>(null);

  // 弹窗状态
  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [createTeamError, setCreateTeamError] = useState('');

  const [joinTeamOpen, setJoinTeamOpen] = useState(false);
  const [joinCodeDraft, setJoinCodeDraft] = useState('');
  const [joinError, setJoinError] = useState('');

  const [renameTeamOpen, setRenameTeamOpen] = useState(false);
  const [renameTeamDraft, setRenameTeamDraft] = useState('');

  const [removingMember, setRemovingMember] = useState<TeamMember | null>(null);

  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectGroupIds, setNewProjectGroupIds] = useState<string[]>([]);
  const [createProjectError, setCreateProjectError] = useState('');

  const [bindingProject, setBindingProject] = useState<TeamProject | null>(null);
  const [bindingGroupDraft, setBindingGroupDraft] = useState<string[]>([]);

  const [renamingProject, setRenamingProject] = useState<TeamProject | null>(null);
  const [renameProjectDraft, setRenameProjectDraft] = useState('');

  const [deletingProject, setDeletingProject] = useState<TeamProject | null>(null);

  const createTeamInputRef = useRef<HTMLInputElement>(null);
  const joinCodeInputRef = useRef<HTMLInputElement>(null);
  const renameTeamInputRef = useRef<HTMLInputElement>(null);
  const newProjectInputRef = useRef<HTMLInputElement>(null);
  const renameProjectInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentUser && loadedForUserId !== currentUser.id) {
      void loadTeams(currentUser.id);
    }
  }, [currentUser, loadedForUserId, loadTeams]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );

  // 同步当前团队 Space 条目数（仅展示当前用户有权看到的统计）
  useEffect(() => {
    if (
      currentUser &&
      activeTeam &&
      (spaceLoadedForUserId !== currentUser.id || spaceLoadedForTeamId !== activeTeam.id)
    ) {
      void loadSpace(currentUser.id, activeTeam.id);
    }
  }, [currentUser, activeTeam, spaceLoadedForUserId, spaceLoadedForTeamId, loadSpace]);

  const currentRole = useMemo(
    () => getMemberRole(activeTeam, currentUser?.id),
    [activeTeam, currentUser?.id],
  );
  const isAdmin = isTeamAdminRole(currentRole);

  // Esc 关闭弹窗
  useEffect(() => {
    const anyModalOpen =
      createTeamOpen ||
      joinTeamOpen ||
      renameTeamOpen ||
      Boolean(removingMember) ||
      createProjectOpen ||
      Boolean(bindingProject) ||
      Boolean(renamingProject) ||
      Boolean(deletingProject);
    if (!anyModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCreateTeamOpen(false);
        setJoinTeamOpen(false);
        setRenameTeamOpen(false);
        setRemovingMember(null);
        setCreateProjectOpen(false);
        setBindingProject(null);
        setRenamingProject(null);
        setDeletingProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    createTeamOpen,
    joinTeamOpen,
    renameTeamOpen,
    removingMember,
    createProjectOpen,
    bindingProject,
    renamingProject,
    deletingProject,
  ]);

  const dedicatedGroups = useMemo(
    () => (activeTeam ? activeTeam.externalGroups.filter((g) => !g.isMultiProject) : []),
    [activeTeam],
  );

  const multiProjectGroups = useMemo(
    () => (activeTeam ? activeTeam.externalGroups.filter((g) => g.isMultiProject) : []),
    [activeTeam],
  );

  const groupMap = useMemo(() => {
    const map = new Map<string, ExternalGroupBinding>();
    if (activeTeam) {
      for (const g of activeTeam.externalGroups) {
        map.set(g.id, g);
      }
    }
    return map;
  }, [activeTeam]);

  /** 记录每个专属群当前绑定的项目（确保单项目群不重复绑定到多个项目） */
  const groupBoundProjectMap = useMemo(() => {
    const map = new Map<string, TeamProject>();
    if (activeTeam) {
      for (const proj of activeTeam.projects) {
        for (const gid of proj.boundGroupIds) {
          map.set(gid, proj);
        }
      }
    }
    return map;
  }, [activeTeam]);

  /** 当前用户在当前团队中已通过专属外部群获权的项目名集合 */
  const myVisibleProjectSet = useMemo(() => {
    if (!activeTeam || !currentUser) return new Set<string>();
    return new Set(getMemberVisibleProjectNames(activeTeam, currentUser.id));
  }, [activeTeam, currentUser]);

  /** 队长 / 管理员可见部门内全部项目；普通成员仅可见自己已通过专属群加入的项目 */
  const displayedProjects = useMemo(() => {
    if (!activeTeam) return [];
    if (isAdmin) return activeTeam.projects;
    return activeTeam.projects.filter((p) => myVisibleProjectSet.has(p.name));
  }, [activeTeam, isAdmin, myVisibleProjectSet]);

  const projectItemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of spaceItems) {
      for (const pName of item.tags) {
        counts[pName] = (counts[pName] ?? 0) + 1;
      }
    }
    return counts;
  }, [spaceItems]);

  const filteredMembers = useMemo(() => {
    if (!activeTeam) return [];
    const kw = memberSearch.trim().toLowerCase();
    if (!kw) return activeTeam.members;
    return activeTeam.members.filter(
      (m) =>
        m.name.toLowerCase().includes(kw) ||
        m.title.toLowerCase().includes(kw) ||
        roleLabel(m.role).includes(kw),
    );
  }, [activeTeam, memberSearch]);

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

  const handleCopyInviteCode = () => {
    if (!activeTeam) return;
    void navigator.clipboard?.writeText(activeTeam.inviteCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const openCreateTeamModal = () => {
    setNewTeamName('');
    setNewTeamDesc('');
    setCreateTeamError('');
    setCreateTeamOpen(true);
    window.setTimeout(() => createTeamInputRef.current?.focus(), 30);
  };

  const handleSubmitCreateTeam = async () => {
    if (!currentUser) return;
    if (!newTeamName.trim()) {
      setCreateTeamError('请输入团队名称');
      return;
    }
    try {
      await createTeam({
        userId: currentUser.id,
        name: newTeamName.trim(),
        description: newTeamDesc.trim() || undefined,
      });
      setCreateTeamOpen(false);
      setSection('members');
    } catch (err) {
      setCreateTeamError(err instanceof Error ? err.message : '创建团队失败');
    }
  };

  const openJoinTeamModal = () => {
    setJoinCodeDraft('');
    setJoinError('');
    setJoinTeamOpen(true);
    window.setTimeout(() => joinCodeInputRef.current?.focus(), 30);
  };

  const handleSubmitJoinTeam = async () => {
    if (!currentUser) return;
    if (!joinCodeDraft.trim()) {
      setJoinError('请输入团队邀请码');
      return;
    }
    try {
      await joinTeam({
        userId: currentUser.id,
        inviteCode: joinCodeDraft.trim(),
      });
      setJoinTeamOpen(false);
      setSection('members');
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : '加入团队失败');
    }
  };

  const openRenameTeamModal = () => {
    if (!activeTeam) return;
    setRenameTeamDraft(activeTeam.name);
    setRenameTeamOpen(true);
    window.setTimeout(() => {
      renameTeamInputRef.current?.focus();
      renameTeamInputRef.current?.select();
    }, 30);
  };

  const handleSubmitRenameTeam = async () => {
    if (!activeTeam) return;
    const trimmed = renameTeamDraft.trim();
    if (trimmed && trimmed !== activeTeam.name) {
      await renameTeam(activeTeam.id, trimmed);
    }
    setRenameTeamOpen(false);
  };

  const openCreateProjectModal = () => {
    setNewProjectName('');
    setNewProjectDesc('');
    setNewProjectGroupIds([]);
    setCreateProjectError('');
    setCreateProjectOpen(true);
    window.setTimeout(() => newProjectInputRef.current?.focus(), 30);
  };

  const toggleGroupInCreateProject = (groupId: string) => {
    setNewProjectGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId],
    );
  };

  const handleSubmitCreateProject = async () => {
    if (!activeTeam) return;
    if (!newProjectName.trim()) {
      setCreateProjectError('请输入项目名称');
      return;
    }
    try {
      await createProject(activeTeam.id, {
        name: newProjectName.trim(),
        description: newProjectDesc.trim() || undefined,
        boundGroupIds: newProjectGroupIds,
      });
      setCreateProjectOpen(false);
    } catch (err) {
      setCreateProjectError(err instanceof Error ? err.message : '创建项目失败');
    }
  };

  const openBindGroupsModal = (proj: TeamProject) => {
    setBindingProject(proj);
    setBindingGroupDraft([...proj.boundGroupIds]);
  };

  const toggleGroupInBindingDraft = (groupId: string) => {
    setBindingGroupDraft((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId],
    );
  };

  const handleSubmitBindGroups = async () => {
    if (!activeTeam || !bindingProject) return;
    const targetProjectId = bindingProject.id;
    const nextGroupIds = [...bindingGroupDraft];
    setBindingProject(null);
    await updateProjectGroups(activeTeam.id, targetProjectId, nextGroupIds);
  };

  const openRenameProjectModal = (proj: TeamProject) => {
    setRenamingProject(proj);
    setRenameProjectDraft(proj.name);
    window.setTimeout(() => {
      renameProjectInputRef.current?.focus();
      renameProjectInputRef.current?.select();
    }, 30);
  };

  const handleSubmitRenameProject = async () => {
    if (!activeTeam || !renamingProject) return;
    const trimmed = renameProjectDraft.trim();
    const targetId = renamingProject.id;
    setRenamingProject(null);
    if (trimmed && trimmed !== renamingProject.name) {
      await renameProject(activeTeam.id, targetId, trimmed);
    }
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
      {/* 抬头行：Team + 右侧团队切换图标（与 Chat / Space 同构） */}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Team
        </span>

        {activeTeam && (
          <Menu>
            <Menu.Trigger>
              <Button
                variant="ghost"
                color="secondary"
                size="sm"
                uniform
                pill={false}
                aria-label="切换团队"
                title={`切换团队（当前：${activeTeam.name}）`}
                className="-mr-1 rounded-lg text-secondary hover:text-primary"
              >
                <ChevronUpDown className="size-[16px]" />
              </Button>
            </Menu.Trigger>
            <Menu.Content
              side="bottom"
              align="end"
              sideOffset={6}
              width={224}
              minWidth={224}
            >
              <div className="px-2 py-1 text-[11px] font-medium text-tertiary">我的团队</div>
              {teams.map((t) => {
                const isSelected = t.id === activeTeam.id;
                const myRole = getMemberRole(t, currentUser?.id);
                return (
                  <Menu.Item
                    key={t.id}
                    onSelect={() => {
                      selectTeam(t.id);
                      closeMobileDrawer();
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[13px] text-primary">{t.name}</div>
                        {myRole && (
                          <div className="text-[11px] text-tertiary">{roleLabel(myRole)}</div>
                        )}
                      </div>
                      {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                    </div>
                  </Menu.Item>
                );
              })}

              <Menu.Separator />

              <Menu.Item onSelect={openCreateTeamModal}>
                <div className="flex items-center gap-2 text-[13px]">
                  <Plus className="size-4 text-secondary" />
                  <span>创建团队</span>
                </div>
              </Menu.Item>
              <Menu.Item onSelect={openJoinTeamModal}>
                <div className="flex items-center gap-2 text-[13px]">
                  <UserAdd className="size-4 text-secondary" />
                  <span>加入团队</span>
                </div>
              </Menu.Item>
            </Menu.Content>
          </Menu>
        )}
      </div>

      {/* 子视图导航：Members 与 Projects */}
      <nav className="space-y-0.5 px-2 pt-0.5" aria-label="团队管理导航">
        <button
          type="button"
          onClick={() => {
            setSection('members');
            closeMobileDrawer();
          }}
          style={{
            backgroundColor: section === 'members' ? 'var(--se-row-active)' : undefined,
            color: section === 'members' ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between rounded-[10px] pl-2.5 pr-1.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <MembersIcon className="size-[16px] shrink-0 text-secondary" />
            <span>Members</span>
          </span>
          <span className="flex size-7 shrink-0 items-center justify-center text-[12px] text-tertiary">
            {activeTeam?.members.length ?? 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSection('projects');
            closeMobileDrawer();
          }}
          style={{
            backgroundColor: section === 'projects' ? 'var(--se-row-active)' : undefined,
            color: section === 'projects' ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center justify-between rounded-[10px] pl-2.5 pr-1.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Folder className="size-[16px] shrink-0 text-secondary" />
            <span>Projects</span>
          </span>
          <span className="flex size-7 shrink-0 items-center justify-center text-[12px] text-tertiary">
            {displayedProjects.length}
          </span>
        </button>
      </nav>
    </div>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* 停靠侧边栏 + 拖拽调宽手柄 */}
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
        className="relative flex min-w-0 flex-1 flex-col overflow-y-auto"
      >
        <div className="mx-auto w-full max-w-[860px] px-6 pt-8 pb-14 sm:px-10">
          {!activeTeam ? (
            <div
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="mt-10 rounded-[16px] border p-8 text-center"
            >
              <h1 className="text-[18px] font-semibold text-primary">尚未加入任何团队</h1>
              <p className="mt-1.5 text-[13.5px] text-secondary">
                创建新团队作为队长管理多项目权限，或输入邀请码加入已有团队。
              </p>
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <Button
                  variant="soft"
                  color="secondary"
                  size="md"
                  pill
                  onClick={openJoinTeamModal}
                >
                  加入团队
                </Button>
                <Button
                  variant="solid"
                  color="primary"
                  size="md"
                  pill
                  onClick={openCreateTeamModal}
                >
                  创建团队
                </Button>
              </div>
            </div>
          ) : section === 'members' ? (
            /* ===================== 视图一：Members（团队与成员） ===================== */
            <>
              {/* 顶栏：团队名 + 当前身份 + 加入/创建按钮 */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                      {activeTeam.name}
                    </h1>
                    {currentRole && (
                      <span
                        style={{
                          backgroundColor: 'var(--se-row-active)',
                          color: 'var(--se-sidebar-title)',
                        }}
                        className="inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium"
                      >
                        {roleLabel(currentRole)}
                      </span>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        aria-label="重命名团队"
                        title="重命名团队"
                        onClick={openRenameTeamModal}
                        className="flex size-7 items-center justify-center rounded-lg text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                      >
                        <EditPencil className="size-[14px]" />
                      </button>
                    )}
                  </div>
                  {activeTeam.description && (
                    <p className="mt-1 text-[13px] text-tertiary">{activeTeam.description}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="soft"
                    color="secondary"
                    size="md"
                    pill
                    onClick={openJoinTeamModal}
                  >
                    <UserAdd className="size-[15px]" />
                    <span>加入团队</span>
                  </Button>
                  <Button
                    variant="solid"
                    color="primary"
                    size="md"
                    pill
                    onClick={openCreateTeamModal}
                  >
                    <Plus className="size-[15px]" />
                    <span>创建团队</span>
                  </Button>
                </div>
              </div>

              {/* 团队邀请码与权限规则条 */}
              <div
                style={{
                  backgroundColor: 'var(--se-card-bg)',
                  borderColor: 'var(--se-divider)',
                }}
                className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[14px] border px-4 py-3.5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12.5px] text-tertiary">团队邀请码</span>
                  <code
                    style={{
                      backgroundColor: 'var(--se-row-active)',
                      color: 'var(--se-sidebar-title)',
                    }}
                    className="rounded-md px-2.5 py-1 font-mono text-[13px] font-medium tracking-wider"
                  >
                    {activeTeam.inviteCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyInviteCode}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="size-[13px] text-primary" />
                        <span className="text-primary">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-[13px]" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-[12.5px] text-tertiary">
                  加入团队可见通用资料 · 加入项目专属群自动同步项目权限
                </div>
              </div>

              {/* 成员列表 */}
              <div className="mt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-medium text-primary">成员</h2>
                    <span className="text-[12.5px] text-tertiary">
                      {activeTeam.members.length}
                    </span>
                  </div>

                  <div className="w-[200px] sm:w-[230px]">
                    <Input
                      pill
                      size="md"
                      variant="outline"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="搜索成员"
                      startAdornment={<Search className="size-[14px] text-tertiary" />}
                      endAdornment={
                        memberSearch ? (
                          <button
                            type="button"
                            aria-label="清空搜索"
                            onClick={() => setMemberSearch('')}
                            className="flex items-center text-tertiary hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[11px]" />
                          </button>
                        ) : undefined
                      }
                    />
                  </div>
                </div>

                <div className="mt-3">
                  {filteredMembers.length === 0 ? (
                    <div
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="rounded-[14px] border border-dashed py-10 text-center text-[13px] text-tertiary"
                    >
                      未找到匹配的团队成员
                    </div>
                  ) : (
                    filteredMembers.map((member) => {
                      const isSelf = member.userId === currentUser?.id;
                      const canManageMember = isAdmin && member.role !== 'owner' && !isSelf;
                      const allMemberProjects = getMemberVisibleProjectNames(
                        activeTeam,
                        member.userId,
                      );
                      const visibleMemberProjects = isAdmin
                        ? allMemberProjects
                        : allMemberProjects.filter((p) => myVisibleProjectSet.has(p));
                      const isMenuOpen = openMemberMenuId === member.userId;

                      return (
                        <div
                          key={member.userId}
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="group -mx-2.5 flex items-center justify-between gap-4 rounded-[10px] border-b px-2.5 py-3 last:border-b-0 transition-[background-color] hover:bg-[var(--se-row-hover)]"
                        >
                          {/* 左侧：头像 + 姓名 + 职务 */}
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <Avatar
                              name={member.avatarText}
                              size={32}
                              variant="solid"
                              color={member.avatarColor}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-[14px] font-medium text-primary">
                                  {member.name}
                                </span>
                                {isSelf && (
                                  <span className="text-[11.5px] text-tertiary">(我)</span>
                                )}
                              </div>
                              <div className="truncate text-[12px] text-tertiary">
                                {member.title}
                              </div>
                            </div>
                          </div>

                          {/* 右侧：由外部群同步的可访问项目 + 角色 + 管理菜单 */}
                          <div className="flex shrink-0 items-center gap-3">
                            <div className="hidden items-center gap-1.5 sm:flex">
                              {visibleMemberProjects.length > 0 ? (
                                <>
                                  {visibleMemberProjects.slice(0, 3).map((projName) => (
                                    <span
                                      key={projName}
                                      style={{ backgroundColor: 'var(--se-row-active)' }}
                                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11.5px] text-secondary"
                                    >
                                      <Folder className="size-[10px] text-tertiary" />
                                      <span>{projName}</span>
                                    </span>
                                  ))}
                                  {visibleMemberProjects.length > 3 && (
                                    <span className="text-[11.5px] text-tertiary">
                                      +{visibleMemberProjects.length - 3}
                                    </span>
                                  )}
                                </>
                              ) : allMemberProjects.length === 0 ? (
                                <span className="text-[12px] text-tertiary">仅通用资料</span>
                              ) : null}
                            </div>

                            <span
                              style={{
                                backgroundColor:
                                  member.role === 'owner'
                                    ? 'var(--se-row-active)'
                                    : 'transparent',
                                borderColor:
                                  member.role === 'admin'
                                    ? 'var(--se-divider)'
                                    : 'transparent',
                              }}
                              className={`inline-flex min-w-[54px] items-center justify-center rounded-full border px-2.5 py-0.5 text-[12px] ${
                                member.role === 'owner'
                                  ? 'font-medium text-primary'
                                  : member.role === 'admin'
                                    ? 'text-secondary'
                                    : 'text-tertiary'
                              }`}
                            >
                              {roleLabel(member.role)}
                            </span>

                            <div className="flex w-7 shrink-0 items-center justify-center">
                              {canManageMember && (
                                <div
                                  className={`transition-opacity ${
                                    isMenuOpen
                                      ? 'opacity-100'
                                      : 'opacity-0 group-hover:opacity-100'
                                  }`}
                                >
                                  <Menu
                                    onOpen={() => setOpenMemberMenuId(member.userId)}
                                    onClose={() =>
                                      setOpenMemberMenuId((prev) =>
                                        prev === member.userId ? null : prev,
                                      )
                                    }
                                  >
                                    <Menu.Trigger>
                                      <button
                                        type="button"
                                        aria-label={`管理成员 ${member.name}`}
                                        className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-active)] hover:text-primary cursor-pointer outline-none"
                                      >
                                        <DotsHorizontal className="size-[15px]" />
                                      </button>
                                    </Menu.Trigger>
                                    <Menu.Content
                                      side="bottom"
                                      align="end"
                                      sideOffset={6}
                                      width={144}
                                      minWidth={144}
                                    >
                                      {member.role === 'member' ? (
                                        <Menu.Item
                                          onSelect={() =>
                                            void updateMemberRole(
                                              activeTeam.id,
                                              member.userId,
                                              'admin',
                                            )
                                          }
                                        >
                                          <div className="flex items-center gap-2 text-[13px]">
                                            <ShieldPerson className="size-4 text-secondary" />
                                            <span>设为管理员</span>
                                          </div>
                                        </Menu.Item>
                                      ) : (
                                        <Menu.Item
                                          onSelect={() =>
                                            void updateMemberRole(
                                              activeTeam.id,
                                              member.userId,
                                              'member',
                                            )
                                          }
                                        >
                                          <div className="flex items-center gap-2 text-[13px]">
                                            <User className="size-4 text-secondary" />
                                            <span>取消管理员</span>
                                          </div>
                                        </Menu.Item>
                                      )}
                                      <Menu.Item onSelect={() => setRemovingMember(member)}>
                                        <div className="flex items-center gap-2 text-[13px] text-danger">
                                          <Trash className="size-4 text-danger" />
                                          <span>移出团队</span>
                                        </div>
                                      </Menu.Item>
                                    </Menu.Content>
                                  </Menu>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : (
            /* ===================== 视图二：Projects（项目与群权限） ===================== */
            <>
              {/* 顶栏 */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h1 className="text-[24px] font-semibold tracking-tight text-primary">
                    Projects
                  </h1>
                  <p className="mt-1 text-[13px] text-tertiary">
                    项目作为 Space 可见范围权限边界，通过绑定专属外部群自动同步成员权限。
                  </p>
                </div>

                {isAdmin ? (
                  <Button
                    variant="solid"
                    color="primary"
                    size="md"
                    pill
                    onClick={openCreateProjectModal}
                  >
                    <Plus className="size-[15px]" />
                    <span>New project</span>
                  </Button>
                ) : (
                  <span
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] text-tertiary"
                  >
                    <Lock className="size-[12px]" />
                    <span>仅队长 / 管理员可管理项目</span>
                  </span>
                )}
              </div>

              {/* Section 1：项目与专属权限群 */}
              <div className="mt-6 space-y-3">
                {displayedProjects.length === 0 ? (
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="rounded-[14px] border border-dashed py-12 text-center"
                  >
                    <p className="text-[14px] text-secondary">
                      {isAdmin ? '当前团队暂无项目' : '暂未加入任何项目权限群'}
                    </p>
                    <p className="mt-1 text-[12.5px] text-tertiary">
                      {isAdmin
                        ? '点击右上角 New project 创建项目并绑定专属外部群聊'
                        : '加入对应项目的专属外部群后，该项目及其 Space 资料会自动对你可见'}
                    </p>
                  </div>
                ) : (
                  displayedProjects.map((proj) => {
                    const boundGroups = proj.boundGroupIds
                      .map((gid) => groupMap.get(gid))
                      .filter((g): g is ExternalGroupBinding => Boolean(g));
                    const syncedMembers = getProjectVisibleMembers(activeTeam, proj);
                    const isMenuOpen = openProjectMenuId === proj.id;
                    const itemCount = projectItemCounts[proj.name];

                    return (
                      <div
                        key={proj.id}
                        style={{
                          backgroundColor: 'var(--se-card-bg)',
                          borderColor: 'var(--se-divider)',
                        }}
                        className="rounded-[14px] border p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <div
                              style={{
                                backgroundColor: 'var(--se-canvas-bg)',
                                borderColor: 'var(--se-divider)',
                              }}
                              className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border text-secondary"
                            >
                              <Folder className="size-[16px]" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[15px] font-medium text-primary">
                                  {proj.name}
                                </span>
                                {typeof itemCount === 'number' && (
                                  <span className="text-[12px] text-tertiary">
                                    {itemCount} 条资料
                                  </span>
                                )}
                              </div>
                              {proj.description && (
                                <p className="mt-0.5 text-[12.5px] text-tertiary">
                                  {proj.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {isAdmin ? (
                              <>
                                <Button
                                  variant="soft"
                                  color="secondary"
                                  size="xs"
                                  pill={false}
                                  onClick={() => openBindGroupsModal(proj)}
                                >
                                  <LinkIcon className="size-[13px]" />
                                  <span>绑定群聊</span>
                                </Button>

                                <Menu
                                  onOpen={() => setOpenProjectMenuId(proj.id)}
                                  onClose={() =>
                                    setOpenProjectMenuId((prev) =>
                                      prev === proj.id ? null : prev,
                                    )
                                  }
                                >
                                  <Menu.Trigger>
                                    <button
                                      type="button"
                                      aria-label={`项目 ${proj.name} 更多操作`}
                                      style={{
                                        backgroundColor: isMenuOpen
                                          ? 'var(--se-row-active)'
                                          : undefined,
                                      }}
                                      className="flex size-7 items-center justify-center rounded-md text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                                    >
                                      <DotsHorizontal className="size-[15px]" />
                                    </button>
                                  </Menu.Trigger>
                                  <Menu.Content
                                    side="bottom"
                                    align="end"
                                    sideOffset={6}
                                    width={144}
                                    minWidth={144}
                                  >
                                    <Menu.Item onSelect={() => openBindGroupsModal(proj)}>
                                      <div className="flex items-center gap-2 text-[13px]">
                                        <LinkIcon className="size-4 text-secondary" />
                                        <span>管理绑定群聊</span>
                                      </div>
                                    </Menu.Item>
                                    <Menu.Item onSelect={() => openRenameProjectModal(proj)}>
                                      <div className="flex items-center gap-2 text-[13px]">
                                        <EditPencil className="size-4 text-secondary" />
                                        <span>Rename</span>
                                      </div>
                                    </Menu.Item>
                                    <Menu.Item onSelect={() => setDeletingProject(proj)}>
                                      <div className="flex items-center gap-2 text-[13px] text-danger">
                                        <Trash className="size-4 text-danger" />
                                        <span>Delete</span>
                                      </div>
                                    </Menu.Item>
                                  </Menu.Content>
                                </Menu>
                              </>
                            ) : (
                              <span
                                style={{ backgroundColor: 'var(--se-row-active)' }}
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] text-secondary"
                              >
                                <Check className="size-[11px]" />
                                <span>已通过群聊获权</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 底部：绑定的专属外部群 + 自动同步的可见成员 */}
                        <div
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            {boundGroups.length > 0 ? (
                              boundGroups.map((g) => (
                                <span
                                  key={g.id}
                                  style={{
                                    backgroundColor: 'var(--se-canvas-bg)',
                                    borderColor: 'var(--se-divider)',
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] text-secondary"
                                >
                                  <Chat className="size-[12px] text-tertiary" />
                                  <span>
                                    {g.platformLabel} · {g.groupName}
                                  </span>
                                  <span className="text-tertiary">{g.memberCount}人</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-[12px] text-tertiary">
                                未绑定专属外部群 · 暂无人通过群聊获得该项目查看权限
                              </span>
                            )}
                          </div>

                          <div
                            className="flex items-center gap-2"
                            title={
                              syncedMembers.length > 0
                                ? `可见成员：${syncedMembers.map((m) => m.name).join('、')}`
                                : '暂无团队成员获权'
                            }
                          >
                            {syncedMembers.length > 0 && (
                              <div className="flex items-center -space-x-1.5">
                                {syncedMembers.slice(0, 4).map((m) => (
                                  <div
                                    key={m.userId}
                                    style={{ borderColor: 'var(--se-card-bg)' }}
                                    className="rounded-full border-2"
                                  >
                                    <Avatar
                                      name={m.avatarText}
                                      size={20}
                                      variant="solid"
                                      color={m.avatarColor}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}
                            <span className="text-[12px] text-tertiary">
                              {syncedMembers.length} 位团队成员可见
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Section 2：跨项目群聊（无项目权限效力） */}
              {multiProjectGroups.length > 0 && (
                <div className="mt-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[14px] font-medium text-primary">
                      跨项目群聊（无项目效力）
                    </h2>
                    <span className="text-[12px] text-tertiary">
                      仅自动同步记录到 Space，不授予单一项目的查看权限
                    </span>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="mt-2.5 overflow-hidden rounded-[14px] border"
                  >
                    {multiProjectGroups.map((g) => (
                      <div
                        key={g.id}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Chat className="size-[15px] shrink-0 text-tertiary" />
                          <span className="truncate text-[13.5px] text-primary">
                            {g.platformLabel} · {g.groupName}
                          </span>
                          <span className="text-[12px] text-tertiary">{g.memberCount}人</span>
                        </div>
                        <span
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="rounded-full border px-2.5 py-0.5 text-[11.5px] text-tertiary"
                        >
                          多项目群 · 无项目效力
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ===================== 弹窗：创建团队 ===================== */}
      {createTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setCreateTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[400px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="create-team-title" className="text-[15px] font-semibold text-primary">
                创建团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setCreateTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-1.5 text-[12.5px] text-tertiary">
              创建后你将成为该团队队长，可管理成员、创建项目并绑定专属外部群聊。
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-secondary">
                  团队名称
                </label>
                <Input
                  ref={createTeamInputRef}
                  value={newTeamName}
                  onChange={(e) => {
                    setNewTeamName(e.target.value);
                    setCreateTeamError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSubmitCreateTeam();
                    }
                  }}
                  size="lg"
                  placeholder="例如：商业化运营部"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-secondary">
                  简介（可选）
                </label>
                <Input
                  value={newTeamDesc}
                  onChange={(e) => setNewTeamDesc(e.target.value)}
                  size="lg"
                  placeholder="一句话说明部门或团队负责的业务范围"
                />
              </div>

              {createTeamError && (
                <p className="text-[12px] text-danger">{createTeamError}</p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setCreateTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitCreateTeam()}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：加入团队 ===================== */}
      {joinTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setJoinTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[400px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="join-team-title" className="text-[15px] font-semibold text-primary">
                加入团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setJoinTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-1.5 text-[12.5px] text-tertiary">
              输入队长分享的邀请码即可加入团队，默认可见该团队的通用资料。
            </p>

            <div className="mt-4 space-y-2.5">
              <Input
                ref={joinCodeInputRef}
                value={joinCodeDraft}
                onChange={(e) => {
                  setJoinCodeDraft(e.target.value);
                  setJoinError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitJoinTeam();
                  }
                }}
                size="lg"
                placeholder="输入团队邀请码，例如 SE-XXXX-2026"
              />

              {joinError && <p className="text-[12px] text-danger">{joinError}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setJoinTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitJoinTeam()}
              >
                Join
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：重命名团队 ===================== */}
      {renameTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setRenameTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="rename-team-title" className="text-[15px] font-semibold text-primary">
                重命名团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setRenameTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4">
              <Input
                ref={renameTeamInputRef}
                value={renameTeamDraft}
                onChange={(e) => setRenameTeamDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitRenameTeam();
                  }
                }}
                size="lg"
                placeholder="输入团队名称"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRenameTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitRenameTeam()}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：移出成员确认 ===================== */}
      {removingMember && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setRemovingMember(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-member-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="remove-member-title" className="text-[16px] font-semibold text-primary">
                Remove member?
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setRemovingMember(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-secondary">
              将把 <span className="font-medium text-primary">{removingMember.name}</span> 移出{' '}
              <span className="font-medium text-primary">{activeTeam.name}</span>
              ，移出后该成员将不再可见本团队及其项目资料。
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRemovingMember(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                onClick={() => {
                  const targetUserId = removingMember.userId;
                  setRemovingMember(null);
                  void removeMember(activeTeam.id, targetUserId);
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：新建项目（含绑定专属群） ===================== */}
      {createProjectOpen && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setCreateProjectOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[440px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="create-project-title" className="text-[15px] font-semibold text-primary">
                新建项目
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setCreateProjectOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-secondary">
                  项目名称
                </label>
                <Input
                  ref={newProjectInputRef}
                  value={newProjectName}
                  onChange={(e) => {
                    setNewProjectName(e.target.value);
                    setCreateProjectError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSubmitCreateProject();
                    }
                  }}
                  size="lg"
                  placeholder="例如：渠道合作"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-secondary">
                  项目简介（可选）
                </label>
                <Input
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  size="lg"
                  placeholder="说明该项目覆盖的业务与资料范围"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-medium text-secondary">
                    绑定专属外部群（决定可见成员）
                  </span>
                  <span className="text-[11px] text-tertiary">跨项目群不可绑定</span>
                </div>

                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="max-h-[190px] overflow-y-auto rounded-[12px] border"
                >
                  {dedicatedGroups.length === 0 ? (
                    <div className="px-3 py-4 text-center text-[12.5px] text-tertiary">
                      暂无可绑定的单项目外部群
                    </div>
                  ) : (
                    dedicatedGroups.map((g) => {
                      const boundTo = groupBoundProjectMap.get(g.id);
                      const disabled = Boolean(boundTo);
                      const checked = newProjectGroupIds.includes(g.id);

                      return (
                        <button
                          key={g.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleGroupInCreateProject(g.id)}
                          style={{
                            borderColor: 'var(--se-divider)',
                            backgroundColor: checked ? 'var(--se-row-active)' : undefined,
                          }}
                          className={`flex w-full items-center justify-between gap-2 border-b px-3 py-2.5 text-left last:border-b-0 transition-[background-color] ${
                            disabled
                              ? 'cursor-not-allowed opacity-55'
                              : 'cursor-pointer hover:bg-[var(--se-row-hover)]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              style={{
                                borderColor: checked
                                  ? 'var(--color-text)'
                                  : 'var(--alpha-25)',
                                backgroundColor: checked
                                  ? 'var(--color-text)'
                                  : 'transparent',
                                color: 'var(--se-canvas-bg)',
                              }}
                              className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border"
                            >
                              {checked && <Check className="size-[11px]" />}
                            </span>
                            <span className="truncate text-[13px] text-primary">
                              {g.platformLabel} · {g.groupName}
                            </span>
                          </div>
                          <span className="shrink-0 text-[11.5px] text-tertiary">
                            {boundTo ? `已绑定 · ${boundTo.name}` : `${g.memberCount}人`}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {createProjectError && (
                <p className="text-[12px] text-danger">{createProjectError}</p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setCreateProjectOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitCreateProject()}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：管理项目绑定群聊 ===================== */}
      {bindingProject && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setBindingProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bind-groups-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[440px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="bind-groups-title" className="truncate text-[15px] font-semibold text-primary">
                绑定权限群 · {bindingProject.name}
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setBindingProject(null)}
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-1.5 text-[12.5px] text-tertiary">
              选择该项目的专属外部群，群内团队成员将自动获得「{bindingProject.name}」的 Space
              查看权限；跨项目群不具项目效力。
            </p>

            <div
              style={{ borderColor: 'var(--se-divider)' }}
              className="mt-4 max-h-[240px] overflow-y-auto rounded-[12px] border"
            >
              {dedicatedGroups.map((g) => {
                const boundTo = groupBoundProjectMap.get(g.id);
                const boundToOther = boundTo && boundTo.id !== bindingProject.id;
                const checked = bindingGroupDraft.includes(g.id);
                const syncedNames = activeTeam.members
                  .filter((m) => g.memberUserIds.includes(m.userId))
                  .map((m) => m.name);

                return (
                  <button
                    key={g.id}
                    type="button"
                    disabled={Boolean(boundToOther)}
                    onClick={() => toggleGroupInBindingDraft(g.id)}
                    style={{
                      borderColor: 'var(--se-divider)',
                      backgroundColor: checked ? 'var(--se-row-active)' : undefined,
                    }}
                    className={`flex w-full items-center justify-between gap-3 border-b px-3.5 py-3 text-left last:border-b-0 transition-[background-color] ${
                      boundToOther
                        ? 'cursor-not-allowed opacity-55'
                        : 'cursor-pointer hover:bg-[var(--se-row-hover)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        style={{
                          borderColor: checked ? 'var(--color-text)' : 'var(--alpha-25)',
                          backgroundColor: checked ? 'var(--color-text)' : 'transparent',
                          color: 'var(--se-canvas-bg)',
                        }}
                        className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] border"
                      >
                        {checked && <Check className="size-[11px]" />}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-primary">
                          {g.platformLabel} · {g.groupName}
                        </div>
                        <div className="mt-0.5 truncate text-[11.5px] text-tertiary">
                          {syncedNames.length > 0
                            ? `团队成员：${syncedNames.join('、')}`
                            : '暂无匹配团队成员'}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11.5px] text-tertiary">
                      {boundToOther ? `已绑定 · ${boundTo.name}` : `${g.memberCount}人`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setBindingProject(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitBindGroups()}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：重命名项目 ===================== */}
      {renamingProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setRenamingProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-project-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="rename-project-title" className="text-[15px] font-semibold text-primary">
                重命名项目
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setRenamingProject(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4">
              <Input
                ref={renameProjectInputRef}
                value={renameProjectDraft}
                onChange={(e) => setRenameProjectDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitRenameProject();
                  }
                }}
                size="lg"
                placeholder="输入新项目名称"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRenamingProject(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitRenameProject()}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：删除项目确认 ===================== */}
      {deletingProject && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setDeletingProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="delete-project-title" className="text-[16px] font-semibold text-primary">
                Delete project?
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setDeletingProject(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-secondary">
              将删除项目 <span className="font-medium text-primary">{deletingProject.name}</span>{' '}
              并解除其与外部群和 Space 条目的关联，不会删除资料文件本身。
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setDeletingProject(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                onClick={() => {
                  const targetId = deletingProject.id;
                  setDeletingProject(null);
                  void deleteProject(activeTeam.id, targetId);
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
