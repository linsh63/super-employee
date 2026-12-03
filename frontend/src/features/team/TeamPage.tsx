import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Chat,
  Check,
  ChevronLeft,
  ChevronRight,
  CloseBold,
  Copy,
  DotsHorizontal,
  EditPencil,
  FileDocument,
  Folder,
  Link as LinkIcon,
  Plus,
  ShieldPerson,
  Trash,
  User,
  Video,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import {
  TeamSwitcherMenu,
  type TeamSwitcherActions,
} from '@/components/team/TeamSwitcherMenu';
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
import type {
  ExternalGroupPlatform,
  ProjectDataSource,
  ProjectDataSourceKind,
  TeamMember,
  TeamProject,
  TeamRole,
} from '@/types/domain';

type TeamSelection =
  | { kind: 'member'; id: string }
  | { kind: 'project'; id: string }
  | { kind: 'create_project' }
  | null;

type RightPaneView =
  | { kind: 'member'; id: string }
  | { kind: 'member_common_projects'; userId: string }
  | { kind: 'project'; id: string }
  | { kind: 'project_data_sources'; projectId: string }
  | { kind: 'project_members'; projectId: string };

type GroupConnectorMode =
  | 'create_primary'
  | 'create_data_source'
  | 'edit_primary'
  | 'edit_data_source';

interface DraftGroupRef {
  id: string;
  platform: ExternalGroupPlatform;
  platformLabel: string;
  groupName: string;
  memberCount?: number;
  isMultiProject: boolean;
  isCustom?: boolean;
}

interface DraftDataSource extends ProjectDataSource {
  customGroup?: {
    id: string;
    platform: ExternalGroupPlatform;
    platformLabel: string;
    groupName: string;
    isMultiProject: boolean;
  };
}

const DATA_SOURCE_KIND_META: Array<{
  kind: ProjectDataSourceKind;
  label: string;
  subtitle: string;
}> = [
  { kind: 'group_chat', label: '群聊', subtitle: '同步群内讨论记录' },
  { kind: 'document', label: '文档', subtitle: '待对接外部文档与知识库' },
  { kind: 'meeting', label: '会议', subtitle: '待对接会议纪要与转写' },
];

const PLACEHOLDER_SOURCE_PROVIDERS: Record<
  Exclude<ProjectDataSourceKind, 'group_chat'>,
  Array<{ provider: string; label: string }>
> = {
  document: [
    { provider: 'feishu_doc', label: '飞书文档' },
    { provider: 'internal_doc', label: '内部文档' },
  ],
  meeting: [
    { provider: 'feishu_minutes', label: '飞书妙记' },
    { provider: 'tencent_meeting', label: '腾讯会议' },
  ],
};

function DataSourceIcon({
  kind,
  className = 'size-[14px]',
}: {
  kind: ProjectDataSourceKind;
  className?: string;
}) {
  if (kind === 'document') return <FileDocument className={className} />;
  if (kind === 'meeting') return <Video className={className} />;
  return <Chat className={className} />;
}

const GROUP_CONNECTOR_CHANNELS: Array<{
  platform: ExternalGroupPlatform;
  label: string;
  platformLabel: string;
  subtitle: string;
  slotHint: string;
}> = [
  {
    platform: 'feishu',
    label: '飞书群聊',
    platformLabel: '飞书',
    subtitle: '跨软件接入 · 飞书授权选择群聊',
    slotHint: '预留槽位：后续对接飞书跨软件授权与拉群流程，当前可选择或模拟新授权群聊。',
  },
  {
    platform: 'wechat',
    label: '企业微信群',
    platformLabel: '企微',
    subtitle: '跨软件接入 · 企微授权选择群聊',
    slotHint: '预留槽位：后续对接企业微信跨软件授权与选群流程，当前可选择或模拟新授权群聊。',
  },
  {
    platform: 'internal',
    label: '内部 / 其他群聊',
    platformLabel: '内部群',
    subtitle: '非跨软件或自定义来源接入',
    slotHint: '预留槽位：后续对接本软件或其他来源的群聊绑定流程，当前可直接输入群聊名称模拟。',
  },
];

function roleLabel(role: TeamRole): string {
  if (role === 'owner') return '负责人';
  if (role === 'admin') return '管理员';
  return '成员';
}

function formatPlatformTag(platform: ExternalGroupPlatform, fallback: string): string {
  if (platform === 'wechat') return '企微';
  if (platform === 'feishu') return '飞书';
  if (platform === 'internal') return '内部群';
  if (platform === 'qq') return 'QQ';
  return fallback;
}

export function TeamPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    teams,
    activeTeamId,
    loadedForUserId,
    loadTeams,
    updateMemberRole,
    removeMember,
    createProject,
    updateProject,
    updateProjectGroups,
    updateProjectDataSources,
    deleteProject,
  } = useTeamStore();

  const {
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
  } = useLayoutStore();

  const [selection, setSelection] = useState<TeamSelection>(null);
  const [drillStack, setDrillStack] = useState<RightPaneView[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  // 弹窗状态
  const [removingMember, setRemovingMember] = useState<TeamMember | null>(null);

  const [editingProject, setEditingProject] = useState<TeamProject | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectDesc, setEditProjectDesc] = useState('');
  const [editProjectError, setEditProjectError] = useState('');
  const [deletingProject, setDeletingProject] = useState<TeamProject | null>(null);

  // 右栏「新建项目」表单状态（1 对 1 主群聊必选 + 多源数据来源可选）
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [primaryGroupDraft, setPrimaryGroupDraft] = useState<DraftGroupRef | null>(null);
  const [dataSourceDrafts, setDataSourceDrafts] = useState<DraftDataSource[]>([]);
  const [createProjectError, setCreateProjectError] = useState('');

  // 方式 1 接入槽位弹窗（主群聊绑定 + 群聊/文档/会议数据来源占位入口共用）
  const [groupConnector, setGroupConnector] = useState<{
    mode: GroupConnectorMode;
    sourceKind: ProjectDataSourceKind | null;
    platform: ExternalGroupPlatform | null;
    provider: string;
  } | null>(null);
  const [customGroupNameDraft, setCustomGroupNameDraft] = useState('');

  const teamActionsRef = useRef<TeamSwitcherActions | null>(null);
  const newProjectInputRef = useRef<HTMLInputElement>(null);
  const editProjectInputRef = useRef<HTMLInputElement>(null);
  const prevSelectionRef = useRef<TeamSelection>(null);

  useEffect(() => {
    if (currentUser && loadedForUserId !== currentUser.id) {
      void loadTeams(currentUser.id);
    }
  }, [currentUser, loadedForUserId, loadTeams]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );

  const currentRole = useMemo(
    () => getMemberRole(activeTeam, currentUser?.id),
    [activeTeam, currentUser?.id],
  );
  const isAdmin = isTeamAdminRole(currentRole);

  const myVisibleProjectSet = useMemo(() => {
    if (!activeTeam || !currentUser) return new Set<string>();
    return new Set(getMemberVisibleProjectNames(activeTeam, currentUser.id));
  }, [activeTeam, currentUser]);

  /** 成员列表：将当前登录的「我」置顶排在第一位 */
  const orderedMembers = useMemo(() => {
    if (!activeTeam) return [];
    if (!currentUser) return activeTeam.members;
    const self = activeTeam.members.find((m) => m.userId === currentUser.id);
    if (!self) return activeTeam.members;
    return [self, ...activeTeam.members.filter((m) => m.userId !== currentUser.id)];
  }, [activeTeam, currentUser]);

  /** 负责人 / 管理员可见部门全部项目；普通成员仅可见自己参与的项目 */
  const displayedProjects = useMemo(() => {
    if (!activeTeam) return [];
    if (isAdmin) return activeTeam.projects;
    return activeTeam.projects.filter((p) => myVisibleProjectSet.has(p.name));
  }, [activeTeam, isAdmin, myVisibleProjectSet]);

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

  // 切换团队或成员变更时，保证选中项有效（默认选中当前用户或首位成员）
  useEffect(() => {
    if (!activeTeam) {
      setSelection(null);
      return;
    }
    const stillValid =
      (selection?.kind === 'create_project' && isAdmin) ||
      (selection?.kind === 'member' &&
        activeTeam.members.some((m) => m.userId === selection.id)) ||
      (selection?.kind === 'project' && displayedProjects.some((p) => p.id === selection.id));

    if (!stillValid) {
      const selfMember = activeTeam.members.find((m) => m.userId === currentUser?.id);
      const fallback = selfMember ?? activeTeam.members[0];
      setSelection(fallback ? { kind: 'member', id: fallback.userId } : null);
    }
  }, [activeTeam, displayedProjects, currentUser?.id, selection, isAdmin]);

  // 切换中间栏选中项或团队时清空右栏下钻栈
  useEffect(() => {
    setDrillStack([]);
  }, [selection?.kind, selection?.kind === 'create_project' ? '' : selection?.id, activeTeam?.id]);

  // 成员被移出或项目被删除时，自动剔除右栏下钻栈中的失效页面
  useEffect(() => {
    if (!activeTeam || drillStack.length === 0) return;
    const memberIds = new Set(activeTeam.members.map((m) => m.userId));
    const projectIds = new Set(activeTeam.projects.map((p) => p.id));
    const filtered = drillStack.filter((view) => {
      if (view.kind === 'member') return memberIds.has(view.id);
      if (view.kind === 'member_common_projects') return memberIds.has(view.userId);
      if (view.kind === 'project') return projectIds.has(view.id);
      return projectIds.has(view.projectId);
    });
    if (filtered.length !== drillStack.length) {
      setDrillStack(filtered);
    }
  }, [activeTeam, drillStack]);

  const pushRightView = (view: RightPaneView) => {
    setDrillStack((prev) => [...prev, view]);
  };

  const popRightView = () => {
    setDrillStack((prev) => prev.slice(0, -1));
  };

  // Esc 关闭弹窗
  useEffect(() => {
    const anyModalOpen =
      Boolean(removingMember) ||
      Boolean(editingProject) ||
      Boolean(deletingProject) ||
      Boolean(groupConnector);
    if (!anyModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRemovingMember(null);
        setEditingProject(null);
        setDeletingProject(null);
        setGroupConnector(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [removingMember, editingProject, deletingProject, groupConnector]);

  const activeRightView: RightPaneView | null = useMemo(() => {
    if (selection?.kind === 'create_project') return null;
    if (drillStack.length > 0) return drillStack[drillStack.length - 1];
    if (selection?.kind === 'member') return { kind: 'member', id: selection.id };
    if (selection?.kind === 'project') return { kind: 'project', id: selection.id };
    return null;
  }, [selection, drillStack]);

  const canGoBack = drillStack.length > 0;

  const selectedMember = useMemo(() => {
    if (!activeTeam || !activeRightView) return null;
    if (activeRightView.kind === 'member') {
      return activeTeam.members.find((m) => m.userId === activeRightView.id) ?? null;
    }
    if (activeRightView.kind === 'member_common_projects') {
      return activeTeam.members.find((m) => m.userId === activeRightView.userId) ?? null;
    }
    return null;
  }, [activeTeam, activeRightView]);

  const selectedProject = useMemo(() => {
    if (!activeTeam || !activeRightView) return null;
    if (activeRightView.kind === 'project') {
      return activeTeam.projects.find((p) => p.id === activeRightView.id) ?? null;
    }
    if (
      activeRightView.kind === 'project_data_sources' ||
      activeRightView.kind === 'project_members'
    ) {
      return activeTeam.projects.find((p) => p.id === activeRightView.projectId) ?? null;
    }
    return null;
  }, [activeTeam, activeRightView]);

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

  const handleCopyText = (key: string, value?: string) => {
    if (!value) return;
    void navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const openCreateProjectView = () => {
    if (selection && selection.kind !== 'create_project') {
      prevSelectionRef.current = selection;
    }
    setNewProjectName('');
    setNewProjectDesc('');
    setPrimaryGroupDraft(null);
    setDataSourceDrafts([]);
    setCreateProjectError('');
    setSelection({ kind: 'create_project' });
    closeMobileDrawer();
    window.setTimeout(() => newProjectInputRef.current?.focus(), 30);
  };

  const exitCreateProjectView = () => {
    if (prevSelectionRef.current && prevSelectionRef.current.kind !== 'create_project') {
      setSelection(prevSelectionRef.current);
      return;
    }
    const selfMember = activeTeam?.members.find((m) => m.userId === currentUser?.id);
    const fallback = selfMember ?? activeTeam?.members[0];
    setSelection(fallback ? { kind: 'member', id: fallback.userId } : null);
  };

  const openGroupConnector = (mode: GroupConnectorMode) => {
    const isPrimary = mode === 'create_primary' || mode === 'edit_primary';
    setCustomGroupNameDraft('');
    setGroupConnector({
      mode,
      sourceKind: isPrimary ? 'group_chat' : null,
      platform: null,
      provider: '',
    });
  };

  const handleAddDataSource = async (source: DraftDataSource) => {
    if (!groupConnector) return;
    if (groupConnector.mode === 'create_data_source') {
      setDataSourceDrafts((prev) => {
        if (
          source.externalRefId &&
          prev.some((item) => item.externalRefId === source.externalRefId)
        ) {
          return prev;
        }
        return [...prev, source];
      });
      setCreateProjectError('');
    } else if (groupConnector.mode === 'edit_data_source' && activeTeam && selectedProject) {
      const existing = selectedProject.dataSources ?? [];
      if (
        source.externalRefId &&
        existing.some((item) => item.externalRefId === source.externalRefId)
      ) {
        setGroupConnector(null);
        setCustomGroupNameDraft('');
        return;
      }
      const { customGroup, ...cleanSource } = source;
      await updateProjectDataSources(
        activeTeam.id,
        selectedProject.id,
        [...existing, cleanSource],
        customGroup ? [customGroup] : undefined,
      );
    }
    setGroupConnector(null);
    setCustomGroupNameDraft('');
  };

  const handleSelectConnectedGroup = async (group: DraftGroupRef) => {
    if (!groupConnector) return;
    const mode = groupConnector.mode;

    if (mode === 'create_primary') {
      setPrimaryGroupDraft(group);
      // 若该群之前在数据来源里，自动去重避免重复
      setDataSourceDrafts((prev) =>
        prev.filter((item) => !(item.kind === 'group_chat' && item.externalRefId === group.id)),
      );
      setCreateProjectError('');
      setGroupConnector(null);
      setCustomGroupNameDraft('');
      return;
    }

    if (mode === 'edit_primary' && activeTeam && selectedProject) {
      const customPayload = group.isCustom
        ? [
            {
              id: group.id,
              platform: group.platform,
              platformLabel: group.platformLabel,
              groupName: group.groupName,
              isMultiProject: group.isMultiProject,
            },
          ]
        : undefined;
      await updateProjectGroups(activeTeam.id, selectedProject.id, [group.id], customPayload);
      setGroupConnector(null);
      setCustomGroupNameDraft('');
      return;
    }

    // 作为数据来源接入（群聊类型）
    const source: DraftDataSource = {
      id: `ds_grp_${group.id}`,
      kind: 'group_chat',
      provider: group.platform,
      providerLabel: formatPlatformTag(group.platform, group.platformLabel),
      name: group.groupName,
      externalRefId: group.id,
      customGroup: group.isCustom
        ? {
            id: group.id,
            platform: group.platform,
            platformLabel: group.platformLabel,
            groupName: group.groupName,
            isMultiProject: group.isMultiProject,
          }
        : undefined,
    };
    await handleAddDataSource(source);
  };

  const handleConfirmCustomGroup = () => {
    if (!groupConnector || !groupConnector.platform) return;
    const trimmed = customGroupNameDraft.trim();
    if (!trimmed) return;
    const channelMeta = GROUP_CONNECTOR_CHANNELS.find(
      (c) => c.platform === groupConnector.platform,
    );
    const isDataSourceMode =
      groupConnector.mode === 'create_data_source' || groupConnector.mode === 'edit_data_source';
    const group: DraftGroupRef = {
      id: `ext_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      platform: groupConnector.platform,
      platformLabel: channelMeta?.platformLabel ?? '其他',
      groupName: trimmed,
      isMultiProject: isDataSourceMode,
      isCustom: true,
    };
    void handleSelectConnectedGroup(group);
  };

  const handleConfirmPlaceholderSource = () => {
    if (
      !groupConnector ||
      !groupConnector.sourceKind ||
      groupConnector.sourceKind === 'group_chat'
    ) {
      return;
    }
    const trimmed = customGroupNameDraft.trim();
    if (!trimmed) return;
    const providers = PLACEHOLDER_SOURCE_PROVIDERS[groupConnector.sourceKind];
    const picked =
      providers.find((p) => p.provider === groupConnector.provider) ?? providers[0];
    const source: DraftDataSource = {
      id: `ds_${groupConnector.sourceKind}_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 5)}`,
      kind: groupConnector.sourceKind,
      provider: picked.provider,
      providerLabel: picked.label,
      name: trimmed,
    };
    void handleAddDataSource(source);
  };

  const openEditProjectModal = (proj: TeamProject) => {
    setEditingProject(proj);
    setEditProjectName(proj.name);
    setEditProjectDesc(proj.description ?? '');
    setEditProjectError('');
    window.setTimeout(() => {
      const input = editProjectInputRef.current;
      if (!input) return;
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }, 30);
  };

  const handleSubmitEditProject = async () => {
    if (!activeTeam || !editingProject) return;
    if (!editProjectName.trim()) {
      setEditProjectError('请输入项目名称');
      return;
    }
    try {
      await updateProject(activeTeam.id, editingProject.id, {
        name: editProjectName.trim(),
        description: editProjectDesc.trim() || undefined,
      });
      setEditingProject(null);
    } catch (err) {
      setEditProjectError(err instanceof Error ? err.message : '保存失败');
    }
  };

  const handleRemoveProjectDataSource = async (sourceId: string) => {
    if (!activeTeam || !selectedProject) return;
    const nextSources = (selectedProject.dataSources ?? []).filter((s) => s.id !== sourceId);
    await updateProjectDataSources(activeTeam.id, selectedProject.id, nextSources);
  };

  const handleOpenProjectSpace = async () => {
    if (!selectedProject || !activeTeam || !currentUser) return;
    const space = useSpaceStore.getState();
    if (space.loadedForUserId !== currentUser.id || space.loadedForTeamId !== activeTeam.id) {
      await space.loadSpace(currentUser.id, activeTeam.id);
    }
    useSpaceStore.getState().selectProjectFilter(selectedProject.name);
    navigate('/space');
  };

  const handleSubmitCreateProject = async () => {
    if (!activeTeam) return;
    if (!newProjectName.trim()) {
      setCreateProjectError('请输入项目名称');
      return;
    }
    if (!primaryGroupDraft) {
      setCreateProjectError('请先关联一个 1 对 1 的项目群聊');
      return;
    }
    const customGroups = [
      ...(primaryGroupDraft.isCustom
        ? [
            {
              id: primaryGroupDraft.id,
              platform: primaryGroupDraft.platform,
              platformLabel: primaryGroupDraft.platformLabel,
              groupName: primaryGroupDraft.groupName,
              isMultiProject: primaryGroupDraft.isMultiProject,
            },
          ]
        : []),
      ...dataSourceDrafts
        .map((s) => s.customGroup)
        .filter((g): g is NonNullable<DraftDataSource['customGroup']> => Boolean(g)),
    ];
    const cleanDataSources: ProjectDataSource[] = dataSourceDrafts.map(
      ({ customGroup: _custom, ...rest }) => rest,
    );
    try {
      const created = await createProject(activeTeam.id, {
        name: newProjectName.trim(),
        description: newProjectDesc.trim() || undefined,
        boundGroupIds: [primaryGroupDraft.id],
        dataSources: cleanDataSources,
        newExternalGroups: customGroups,
      });
      setSelection({ kind: 'project', id: created.id });
    } catch (err) {
      setCreateProjectError(err instanceof Error ? err.message : '创建项目失败');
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
      {/* 抬头行：Team + 右侧团队切换与管理菜单 */}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Team
        </span>

        <TeamSwitcherMenu onSelectTeam={closeMobileDrawer} actionsRef={teamActionsRef} />
      </div>

      {/* 中间栏上下两栏：分别独立滚动（上 Member，下 Project） */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* 上栏：Member */}
        <div
          style={{ borderColor: 'var(--se-divider)' }}
          className="flex min-h-0 flex-1 flex-col border-b"
        >
          <div className="flex shrink-0 items-center justify-between px-4 pt-2 pb-1.5">
            <span className="text-[13px] font-medium text-tertiary">Member</span>
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 pb-2.5">
            {orderedMembers.length > 0 ? (
              orderedMembers.map((member) => {
                const isSelected =
                  selection?.kind === 'member' && selection.id === member.userId;
                const isSelf = member.userId === currentUser?.id;
                return (
                  <button
                    key={member.userId}
                    type="button"
                    onClick={() => {
                      setSelection({ kind: 'member', id: member.userId });
                      setDrillStack([]);
                      closeMobileDrawer();
                    }}
                    style={{
                      backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                      color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                  >
                    <Avatar
                      name={member.avatarText}
                      size={20}
                      variant="solid"
                      color={member.avatarColor}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {member.name}
                      {isSelf && <span className="ml-1 text-[12px] text-tertiary">(我)</span>}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="px-2.5 py-1.5 text-[12px] text-tertiary">暂无成员</div>
            )}
          </div>
        </div>

        {/* 下栏：Project */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between px-4 pt-3 pb-1.5">
            <span className="text-[13px] font-medium text-tertiary">Project</span>
            {isAdmin && (
              <button
                type="button"
                aria-label="新建项目"
                title="新建项目"
                onClick={openCreateProjectView}
                style={{
                  backgroundColor:
                    selection?.kind === 'create_project' ? 'var(--se-row-active)' : undefined,
                }}
                className="-mr-0.5 flex size-6 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <Plus className="size-[16px]" />
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 pb-3">
            {displayedProjects.length > 0 ? (
              displayedProjects.map((proj) => {
                const isSelected = selection?.kind === 'project' && selection.id === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setSelection({ kind: 'project', id: proj.id });
                      setDrillStack([]);
                      closeMobileDrawer();
                    }}
                    style={{
                      backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                      color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                  >
                    <Folder
                      className={`size-[14px] shrink-0 ${
                        isSelected ? 'text-primary' : 'text-tertiary'
                      }`}
                    />
                    <span className="min-w-0 flex-1 truncate">{proj.name}</span>
                  </button>
                );
              })
            ) : (
              <div className="px-2.5 py-1.5 text-[12px] text-tertiary">暂无项目</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // 计算「我」与选中成员的共同项目（本人则展示我参与的项目）
  const commonProjects = useMemo(() => {
    if (!activeTeam || !selectedMember) return [];
    const targetProjectSet = new Set(
      getMemberVisibleProjectNames(activeTeam, selectedMember.userId),
    );
    return activeTeam.projects.filter(
      (proj) => myVisibleProjectSet.has(proj.name) && targetProjectSet.has(proj.name),
    );
  }, [activeTeam, selectedMember, myVisibleProjectSet]);

  const isViewingSelf = Boolean(selectedMember && selectedMember.userId === currentUser?.id);
  const commonProjectsLabel = isViewingSelf
    ? '我参与的项目'
    : selectedMember?.gender === 'female'
      ? '我和她的共同项目'
      : '我和他的共同项目';

  // 选中项目的派生信息（主群聊 / 数据来源 / 项目成员）
  const selectedPrimaryGroup = useMemo(() => {
    if (!activeTeam || !selectedProject) return null;
    const primaryId = selectedProject.boundGroupIds[0];
    if (!primaryId) return null;
    return activeTeam.externalGroups.find((g) => g.id === primaryId) ?? null;
  }, [activeTeam, selectedProject]);

  const selectedDataSources = useMemo(() => {
    if (!selectedProject) return [];
    return selectedProject.dataSources ?? [];
  }, [selectedProject]);

  const selectedProjectMembers = useMemo(() => {
    if (!activeTeam || !selectedProject) return [];
    const members = getProjectVisibleMembers(activeTeam, selectedProject);
    if (!currentUser) return members;
    const self = members.find((m) => m.userId === currentUser.id);
    if (!self) return members;
    return [self, ...members.filter((m) => m.userId !== currentUser.id)];
  }, [activeTeam, selectedProject, currentUser]);

  const canViewProjectSpace = Boolean(
    selectedProject && myVisibleProjectSet.has(selectedProject.name),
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

      {/* 右侧极简主画布 */}
      <section
        style={{ backgroundColor: 'var(--se-canvas-bg)' }}
        className="relative flex min-w-0 flex-1 flex-col overflow-y-auto"
      >
        {!activeTeam ? (
          <div className="flex h-full items-center justify-center px-6">
            <div className="text-center">
              <p className="text-[15px] font-medium text-primary">尚未加入团队</p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <Button
                  variant="soft"
                  color="secondary"
                  size="sm"
                  pill
                  onClick={() => teamActionsRef.current?.openJoinTeam()}
                >
                  加入团队
                </Button>
                <Button
                  variant="solid"
                  color="primary"
                  size="sm"
                  pill
                  onClick={() => teamActionsRef.current?.openCreateTeam()}
                >
                  创建团队
                </Button>
              </div>
              {!sidebarDocked && !showOverlayDrawer && (
                <TeamSwitcherMenu actionsRef={teamActionsRef} />
              )}
            </div>
          </div>
        ) : activeRightView?.kind === 'member_common_projects' && selectedMember ? (
          /* ===================== 共同项目二级列表（微信风格点入查看） ===================== */
          <div className="flex h-full flex-col">
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center gap-2 border-b px-4"
            >
              <Button
                variant="ghost"
                color="secondary"
                size="sm"
                uniform
                pill={false}
                aria-label="返回上一级"
                title="返回"
                onClick={popRightView}
                className="-ml-1 rounded-lg text-secondary hover:text-primary"
              >
                <ChevronLeft className="size-[16px]" />
              </Button>
              <h1 className="truncate text-[14px] font-medium text-primary">
                {commonProjectsLabel}
              </h1>
              <span className="text-[12.5px] text-tertiary">({commonProjects.length})</span>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[540px] px-6 py-6 sm:px-10">
                {commonProjects.length === 0 ? (
                  <div className="py-16 text-center text-[13.5px] text-tertiary">
                    暂无共同项目
                  </div>
                ) : (
                  <div>
                    {commonProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => pushRightView({ kind: 'project', id: proj.id })}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="-mx-2.5 flex w-[calc(100%+20px)] items-center justify-between gap-3 rounded-[10px] border-b px-2.5 py-3.5 text-left last:border-b-0 transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            style={{
                              backgroundColor: 'var(--se-card-bg)',
                              borderColor: 'var(--se-divider)',
                            }}
                            className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border text-secondary"
                          >
                            <Folder className="size-[16px]" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-medium text-primary">
                              {proj.name}
                            </div>
                            {proj.description && (
                              <div className="mt-0.5 truncate text-[12px] text-tertiary">
                                {proj.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="size-[15px] shrink-0 text-tertiary" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeRightView?.kind === 'member' && selectedMember ? (
          /* ===================== 成员信息页（居中头像 + 极简明细） ===================== */
          (() => {
            const canManageMember =
              isAdmin &&
              selectedMember.role !== 'owner' &&
              selectedMember.userId !== currentUser?.id;

            const memberAdminMenu = canManageMember ? (
              <Menu>
                <Menu.Trigger>
                  <button
                    type="button"
                    aria-label={`管理成员 ${selectedMember.name}`}
                    className="flex size-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                  >
                    <DotsHorizontal className="size-[16px]" />
                  </button>
                </Menu.Trigger>
                <Menu.Content
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  width={140}
                  minWidth={140}
                >
                  {selectedMember.role === 'member' ? (
                    <Menu.Item
                      onSelect={() =>
                        void updateMemberRole(activeTeam.id, selectedMember.userId, 'admin')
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
                        void updateMemberRole(activeTeam.id, selectedMember.userId, 'member')
                      }
                    >
                      <div className="flex items-center gap-2 text-[13px]">
                        <User className="size-4 text-secondary" />
                        <span>取消管理员</span>
                      </div>
                    </Menu.Item>
                  )}
                  <Menu.Item onSelect={() => setRemovingMember(selectedMember)}>
                    <div className="flex items-center gap-2 text-[13px] text-danger">
                      <Trash className="size-4 text-danger" />
                      <span>移出团队</span>
                    </div>
                  </Menu.Item>
                </Menu.Content>
              </Menu>
            ) : null;

            const memberDetailBody = (
              <div
                className={`relative mx-auto w-full max-w-[520px] px-6 pb-14 sm:px-10 ${
                  canGoBack ? 'pt-10' : 'pt-14'
                }`}
              >
                {!canGoBack && memberAdminMenu && (
                  <div className="absolute top-5 right-6 sm:right-10">{memberAdminMenu}</div>
                )}

                {/* 居中大头像 + 姓名 + 团队职责 */}
                <div className="flex flex-col items-center text-center">
                  <Avatar
                    name={selectedMember.avatarText}
                    size={88}
                    variant="solid"
                    color={selectedMember.avatarColor}
                  />
                  <h1 className="mt-4 text-[22px] font-semibold tracking-tight text-primary">
                    {selectedMember.name}
                  </h1>
                  <p className="mt-1 text-[13.5px] text-tertiary">
                    {roleLabel(selectedMember.role)}
                  </p>
                </div>

                {/* 方案 A：联系方式卡片（左对齐） + 共同项目独立卡片 */}
                <div className="mt-9 space-y-3">
                  {/* 卡片 1：联系与账号信息 */}
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="overflow-hidden rounded-[14px] border"
                  >
                    {(
                      [
                        { key: 'phone', label: '电话', value: selectedMember.phone, mono: false },
                        { key: 'email', label: '邮箱', value: selectedMember.email, mono: false },
                        { key: 'feishu', label: '飞书', value: selectedMember.feishuId, mono: true },
                        { key: 'wechat', label: '企微', value: selectedMember.wechatId, mono: true },
                      ] as const
                    ).map((field) => (
                      <div
                        key={field.key}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="group flex items-center gap-6 border-b px-4 py-3.5 last:border-b-0"
                      >
                        <span className="w-[88px] shrink-0 text-[13.5px] text-secondary">
                          {field.label}
                        </span>
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <span
                            className={`truncate text-left text-[13.5px] text-primary ${
                              field.mono ? 'font-mono text-[13px]' : ''
                            }`}
                          >
                            {field.value || '—'}
                          </span>
                          {field.value && (
                            <button
                              type="button"
                              aria-label={`复制${field.label}`}
                              title={`复制${field.label}`}
                              onClick={() => handleCopyText(field.key, field.value)}
                              className={`flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary transition-opacity hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer ${
                                copiedField === field.key
                                  ? 'opacity-100 text-primary'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {copiedField === field.key ? (
                                <Check className="size-[13.5px]" />
                              ) : (
                                <Copy className="size-[13px]" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 卡片 2：微信风格「我和他/她的共同项目」独立入口 */}
                  <button
                    type="button"
                    onClick={() =>
                      pushRightView({
                        kind: 'member_common_projects',
                        userId: selectedMember.userId,
                      })
                    }
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="flex w-full items-center justify-between gap-6 rounded-[14px] border px-4 py-3.5 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                  >
                    <span className="shrink-0 text-[13.5px] text-primary">
                      {commonProjectsLabel}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-secondary">
                      <span>{commonProjects.length} 个</span>
                      <ChevronRight className="size-[15px] text-tertiary" />
                    </span>
                  </button>
                </div>
              </div>
            );

            if (!canGoBack) return memberDetailBody;

            return (
              <div className="flex h-full flex-col">
                <header
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Button
                      variant="ghost"
                      color="secondary"
                      size="sm"
                      uniform
                      pill={false}
                      aria-label="返回上一级"
                      title="返回"
                      onClick={popRightView}
                      className="-ml-1 rounded-lg text-secondary hover:text-primary"
                    >
                      <ChevronLeft className="size-[16px]" />
                    </Button>
                    <h1 className="truncate text-[14px] font-medium text-primary">成员信息</h1>
                  </div>
                  {memberAdminMenu}
                </header>
                <div className="flex-1 overflow-y-auto">{memberDetailBody}</div>
              </div>
            );
          })()
        ) : selection?.kind === 'create_project' ? (
          /* ===================== 右栏：新建项目表单 ===================== */
          <div className="flex h-full flex-col">
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center gap-2 border-b px-4"
            >
              <Button
                variant="ghost"
                color="secondary"
                size="sm"
                uniform
                pill={false}
                aria-label="返回"
                title="返回"
                onClick={exitCreateProjectView}
                className="-ml-1 rounded-lg text-secondary hover:text-primary"
              >
                <ChevronLeft className="size-[16px]" />
              </Button>
              <h1 className="text-[14px] font-medium text-primary">新建项目</h1>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[540px] space-y-6 px-6 py-8 sm:px-10">
                {/* 区块 1：基础信息 */}
                <div
                  style={{
                    backgroundColor: 'var(--se-card-bg)',
                    borderColor: 'var(--se-divider)',
                  }}
                  className="overflow-hidden rounded-[14px] border"
                >
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="border-b px-4 py-3.5"
                  >
                    <label
                      htmlFor="new-project-name"
                      className="mb-1.5 flex items-center gap-1 text-[12px] text-tertiary"
                    >
                      <span>项目名称</span>
                      <span className="text-danger">*</span>
                    </label>
                    <input
                      id="new-project-name"
                      ref={newProjectInputRef}
                      value={newProjectName}
                      onChange={(e) => {
                        setNewProjectName(e.target.value);
                        setCreateProjectError('');
                      }}
                      className="w-full bg-transparent text-[14px] text-primary outline-none"
                    />
                  </div>

                  <div className="px-4 py-3.5">
                    <label
                      htmlFor="new-project-desc"
                      className="mb-1.5 block text-[12px] text-tertiary"
                    >
                      项目简介
                    </label>
                    <textarea
                      id="new-project-desc"
                      rows={3}
                      value={newProjectDesc}
                      onChange={(e) => setNewProjectDesc(e.target.value)}
                      className="w-full resize-none bg-transparent text-[13.5px] leading-[1.6] text-primary outline-none"
                    />
                  </div>
                </div>

                {/* 区块 2：关联群聊（必填） */}
                <div>
                  <div className="mb-2 px-1">
                    <span className="flex items-center gap-1 text-[13px] font-medium text-primary">
                      <span>关联群聊</span>
                      <span className="text-danger">*</span>
                    </span>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="rounded-[14px] border px-4 py-3.5"
                  >
                    {primaryGroupDraft ? (
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Chat className="size-[15px] shrink-0 text-secondary" />
                          <span className="truncate text-[13.5px] font-medium text-primary">
                            {primaryGroupDraft.groupName}
                          </span>
                          <span
                            style={{ backgroundColor: 'var(--se-row-active)' }}
                            className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-secondary"
                          >
                            {formatPlatformTag(
                              primaryGroupDraft.platform,
                              primaryGroupDraft.platformLabel,
                            )}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openGroupConnector('create_primary')}
                            className="rounded-md px-2 py-1 text-[12px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            更换
                          </button>
                          <button
                            type="button"
                            aria-label="解除关联群聊"
                            onClick={() => setPrimaryGroupDraft(null)}
                            className="flex size-6 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[11px]" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[13.5px] text-tertiary">暂未关联</span>
                        <Button
                          variant="soft"
                          color="secondary"
                          size="xs"
                          pill={false}
                          onClick={() => openGroupConnector('create_primary')}
                        >
                          <LinkIcon className="size-[13px]" />
                          <span>关联群聊</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 区块 3：数据来源 */}
                <div>
                  <div className="mb-2 px-1">
                    <span className="text-[13px] font-medium text-primary">数据来源</span>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="overflow-hidden rounded-[14px] border"
                  >
                    {dataSourceDrafts.map((source) => (
                      <div
                        key={source.id}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="flex items-center justify-between gap-3 border-b px-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <DataSourceIcon
                            kind={source.kind}
                            className="size-[14px] shrink-0 text-tertiary"
                          />
                          <span className="truncate text-[13.5px] text-primary">
                            {source.name}
                          </span>
                          <span
                            style={{ backgroundColor: 'var(--se-row-active)' }}
                            className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-secondary"
                          >
                            {source.providerLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label={`移除来源 ${source.name}`}
                          onClick={() =>
                            setDataSourceDrafts((prev) =>
                              prev.filter((item) => item.id !== source.id),
                            )
                          }
                          className="flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                        >
                          <CloseBold className="size-[11px]" />
                        </button>
                      </div>
                    ))}

                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <span className="text-[13px] text-tertiary">
                        {dataSourceDrafts.length === 0
                          ? '暂无来源'
                          : `已添加 ${dataSourceDrafts.length} 个`}
                      </span>
                      <Button
                        variant="soft"
                        color="secondary"
                        size="xs"
                        pill={false}
                        onClick={() => openGroupConnector('create_data_source')}
                      >
                        <Plus className="size-[13px]" />
                        <span>添加来源</span>
                      </Button>
                    </div>
                  </div>
                </div>

                {createProjectError && (
                  <p className="px-1 text-[12.5px] text-danger">{createProjectError}</p>
                )}

                {/* 底部操作栏 */}
                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <Button
                    variant="soft"
                    color="secondary"
                    size="md"
                    pill={false}
                    onClick={exitCreateProjectView}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="solid"
                    color="primary"
                    size="md"
                    pill={false}
                    onClick={() => void handleSubmitCreateProject()}
                  >
                    Create
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : activeRightView?.kind === 'project_data_sources' && selectedProject ? (
          /* ===================== 项目二级视图：数据来源 ===================== */
          <div className="flex h-full flex-col">
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Button
                  variant="ghost"
                  color="secondary"
                  size="sm"
                  uniform
                  pill={false}
                  aria-label="返回上一级"
                  title="返回"
                  onClick={popRightView}
                  className="-ml-1 rounded-lg text-secondary hover:text-primary"
                >
                  <ChevronLeft className="size-[16px]" />
                </Button>
                <h1 className="truncate text-[14px] font-medium text-primary">数据来源</h1>
                <span className="text-[12.5px] text-tertiary">
                  ({selectedDataSources.length})
                </span>
              </div>

              {isAdmin && (
                <Button
                  variant="soft"
                  color="secondary"
                  size="xs"
                  pill={false}
                  onClick={() => openGroupConnector('edit_data_source')}
                >
                  <Plus className="size-[13px]" />
                  <span>添加来源</span>
                </Button>
              )}
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[540px] px-6 py-6 sm:px-10">
                {selectedDataSources.length === 0 ? (
                  <div className="py-16 text-center text-[13.5px] text-tertiary">
                    暂无数据来源
                  </div>
                ) : (
                  <div>
                    {selectedDataSources.map((source) => (
                      <div
                        key={source.id}
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="-mx-2.5 flex items-center justify-between gap-3 border-b px-2.5 py-3.5 last:border-b-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            style={{
                              backgroundColor: 'var(--se-card-bg)',
                              borderColor: 'var(--se-divider)',
                            }}
                            className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border text-secondary"
                          >
                            <DataSourceIcon kind={source.kind} className="size-[14px]" />
                          </div>
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-[14px] text-primary">
                              {source.name}
                            </span>
                            <span
                              style={{ backgroundColor: 'var(--se-row-active)' }}
                              className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-secondary"
                            >
                              {source.providerLabel}
                            </span>
                          </div>
                        </div>

                        {isAdmin && (
                          <button
                            type="button"
                            aria-label={`移除来源 ${source.name}`}
                            title="移除来源"
                            onClick={() => void handleRemoveProjectDataSource(source.id)}
                            className="flex size-7 shrink-0 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            <CloseBold className="size-[11px]" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeRightView?.kind === 'project_members' && selectedProject ? (
          /* ===================== 项目二级视图：项目成员 ===================== */
          <div className="flex h-full flex-col">
            <header
              style={{ borderColor: 'var(--se-divider)' }}
              className="flex h-12 shrink-0 items-center gap-2 border-b px-4"
            >
              <Button
                variant="ghost"
                color="secondary"
                size="sm"
                uniform
                pill={false}
                aria-label="返回上一级"
                title="返回"
                onClick={popRightView}
                className="-ml-1 rounded-lg text-secondary hover:text-primary"
              >
                <ChevronLeft className="size-[16px]" />
              </Button>
              <h1 className="truncate text-[14px] font-medium text-primary">项目成员</h1>
              <span className="text-[12.5px] text-tertiary">
                ({selectedProjectMembers.length})
              </span>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[540px] px-6 py-6 sm:px-10">
                {selectedProjectMembers.length === 0 ? (
                  <div className="py-16 text-center text-[13.5px] text-tertiary">
                    暂无项目成员
                  </div>
                ) : (
                  <div>
                    {selectedProjectMembers.map((member) => {
                      const isSelf = member.userId === currentUser?.id;
                      return (
                        <button
                          key={member.userId}
                          type="button"
                          onClick={() => pushRightView({ kind: 'member', id: member.userId })}
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="-mx-2.5 flex w-[calc(100%+20px)] items-center justify-between gap-3 rounded-[10px] border-b px-2.5 py-3 text-left last:border-b-0 transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar
                              name={member.avatarText}
                              size={32}
                              variant="solid"
                              color={member.avatarColor}
                            />
                            <span className="truncate text-[14px] font-medium text-primary">
                              {member.name}
                              {isSelf && (
                                <span className="ml-1 text-[12px] font-normal text-tertiary">
                                  (我)
                                </span>
                              )}
                            </span>
                          </div>

                          <span className="flex shrink-0 items-center gap-1.5 text-[12.5px] text-tertiary">
                            <span>{roleLabel(member.role)}</span>
                            <ChevronRight className="size-[15px]" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeRightView?.kind === 'project' && selectedProject ? (
          /* ===================== 项目详情页（极简居中布局，对齐 Member 页） ===================== */
          (() => {
            const projectAdminMenu = isAdmin ? (
              <Menu>
                <Menu.Trigger>
                  <button
                    type="button"
                    aria-label={`管理项目 ${selectedProject.name}`}
                    className="flex size-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer outline-none"
                  >
                    <DotsHorizontal className="size-[16px]" />
                  </button>
                </Menu.Trigger>
                <Menu.Content
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  width={140}
                  minWidth={140}
                >
                  <Menu.Item onSelect={() => openEditProjectModal(selectedProject)}>
                    <div className="flex items-center gap-2 text-[13px]">
                      <EditPencil className="size-4 text-secondary" />
                      <span>编辑信息</span>
                    </div>
                  </Menu.Item>
                  <Menu.Item onSelect={() => setDeletingProject(selectedProject)}>
                    <div className="flex items-center gap-2 text-[13px] text-danger">
                      <Trash className="size-4 text-danger" />
                      <span>删除项目</span>
                    </div>
                  </Menu.Item>
                </Menu.Content>
              </Menu>
            ) : null;

            const projectDetailBody = (
              <div
                className={`relative mx-auto w-full max-w-[520px] px-6 pb-14 sm:px-10 ${
                  canGoBack ? 'pt-10' : 'pt-14'
                }`}
              >
                {!canGoBack && projectAdminMenu && (
                  <div className="absolute top-5 right-6 sm:right-10">{projectAdminMenu}</div>
                )}

                {/* 居中项目图标 + 名称 + 简介 */}
                <div className="flex flex-col items-center text-center">
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="flex size-[72px] items-center justify-center rounded-[20px] border text-secondary"
                  >
                    <Folder className="size-[28px]" />
                  </div>
                  <h1 className="mt-4 text-[22px] font-semibold tracking-tight text-primary">
                    {selectedProject.name}
                  </h1>
                  {selectedProject.description && (
                    <p className="mt-1.5 max-w-[400px] text-[13.5px] leading-[1.55] text-tertiary">
                      {selectedProject.description}
                    </p>
                  )}
                </div>

                {/* 极简两张卡片：群聊绑定 + 成员与资料 */}
                <div className="mt-9 space-y-3">
                  {/* 卡片 1：关联群聊 + 数据来源 */}
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="overflow-hidden rounded-[14px] border"
                  >
                    <div
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex items-center gap-6 border-b px-4 py-3.5"
                    >
                      <span className="w-[88px] shrink-0 text-[13.5px] text-secondary">
                        关联群聊
                      </span>
                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        {selectedPrimaryGroup ? (
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-[13.5px] text-primary">
                              {selectedPrimaryGroup.groupName}
                            </span>
                            <span
                              style={{ backgroundColor: 'var(--se-row-active)' }}
                              className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-secondary"
                            >
                              {formatPlatformTag(
                                selectedPrimaryGroup.platform,
                                selectedPrimaryGroup.platformLabel,
                              )}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[13.5px] text-tertiary">未关联</span>
                        )}

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => openGroupConnector('edit_primary')}
                            className="shrink-0 rounded-md px-2 py-1 text-[12px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                          >
                            更换
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        pushRightView({
                          kind: 'project_data_sources',
                          projectId: selectedProject.id,
                        })
                      }
                      className="flex w-full items-center justify-between gap-6 px-4 py-3.5 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <span className="shrink-0 text-[13.5px] text-secondary">数据来源</span>
                      <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-secondary">
                        <span>{selectedDataSources.length} 个</span>
                        <ChevronRight className="size-[15px] text-tertiary" />
                      </span>
                    </button>
                  </div>

                  {/* 卡片 2：项目成员 + 项目资料 */}
                  <div
                    style={{
                      backgroundColor: 'var(--se-card-bg)',
                      borderColor: 'var(--se-divider)',
                    }}
                    className="overflow-hidden rounded-[14px] border"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        pushRightView({
                          kind: 'project_members',
                          projectId: selectedProject.id,
                        })
                      }
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex w-full items-center justify-between gap-6 border-b px-4 py-3.5 text-left last:border-b-0 transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <span className="shrink-0 text-[13.5px] text-primary">项目成员</span>
                      <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-secondary">
                        <span>{selectedProjectMembers.length} 人</span>
                        <ChevronRight className="size-[15px] text-tertiary" />
                      </span>
                    </button>

                    {canViewProjectSpace && (
                      <button
                        type="button"
                        onClick={() => void handleOpenProjectSpace()}
                        className="flex w-full items-center justify-between gap-6 px-4 py-3.5 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                      >
                        <span className="shrink-0 text-[13.5px] text-primary">项目资料</span>
                        <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-secondary">
                          <span>查看 Space</span>
                          <ChevronRight className="size-[15px] text-tertiary" />
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );

            if (!canGoBack) return projectDetailBody;

            return (
              <div className="flex h-full flex-col">
                <header
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Button
                      variant="ghost"
                      color="secondary"
                      size="sm"
                      uniform
                      pill={false}
                      aria-label="返回上一级"
                      title="返回"
                      onClick={popRightView}
                      className="-ml-1 rounded-lg text-secondary hover:text-primary"
                    >
                      <ChevronLeft className="size-[16px]" />
                    </Button>
                    <h1 className="truncate text-[14px] font-medium text-primary">项目详情</h1>
                  </div>
                  {projectAdminMenu}
                </header>
                <div className="flex-1 overflow-y-auto">{projectDetailBody}</div>
              </div>
            );
          })()
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-[13.5px] text-tertiary">
            从左侧选择成员或项目查看详情
          </div>
        )}
      </section>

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
              <span className="font-medium text-primary">{activeTeam.name}</span>。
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

      {/* ===================== 弹窗：编辑项目 ===================== */}
      {editingProject && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setEditingProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-project-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-project-title" className="text-[15px] font-semibold text-primary">
                编辑项目
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setEditingProject(null)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="edit-project-name"
                  className="mb-1.5 block text-[12px] text-tertiary"
                >
                  项目名称
                </label>
                <Input
                  id="edit-project-name"
                  ref={editProjectInputRef}
                  value={editProjectName}
                  onChange={(e) => {
                    setEditProjectName(e.target.value);
                    setEditProjectError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSubmitEditProject();
                    }
                  }}
                  size="lg"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-project-desc"
                  className="mb-1.5 block text-[12px] text-tertiary"
                >
                  项目简介
                </label>
                <textarea
                  id="edit-project-desc"
                  rows={3}
                  value={editProjectDesc}
                  onChange={(e) => setEditProjectDesc(e.target.value)}
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="w-full resize-none rounded-[10px] border bg-transparent px-3 py-2 text-[13.5px] leading-[1.6] text-primary outline-none focus:border-[var(--alpha-30)]"
                />
              </div>

              {editProjectError && <p className="text-[12px] text-danger">{editProjectError}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setEditingProject(null)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitEditProject()}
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
              将删除项目 <span className="font-medium text-primary">{deletingProject.name}</span>
              ，对应资料的项目范围标签也会同步移除。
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
                  const targetProjectId = deletingProject.id;
                  setDeletingProject(null);
                  void deleteProject(activeTeam.id, targetProjectId);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 弹窗：方式 1 渠道与数据来源接入槽位 ===================== */}
      {groupConnector && activeTeam && (() => {
        const isPrimary =
          groupConnector.mode === 'create_primary' || groupConnector.mode === 'edit_primary';
        const isEditMode =
          groupConnector.mode === 'edit_primary' || groupConnector.mode === 'edit_data_source';
        const activePrimaryId = isEditMode
          ? selectedProject?.boundGroupIds[0]
          : primaryGroupDraft?.id;
        const activeSourceGroupRefSet = new Set(
          (isEditMode ? (selectedProject?.dataSources ?? []) : dataSourceDrafts)
            .filter((item) => item.kind === 'group_chat' && item.externalRefId)
            .map((item) => item.externalRefId as string),
        );

        const activeChannel =
          groupConnector.sourceKind === 'group_chat' && groupConnector.platform
            ? GROUP_CONNECTOR_CHANNELS.find((c) => c.platform === groupConnector.platform) ?? null
            : null;

        const platformGroups = activeChannel
          ? activeTeam.externalGroups.filter((g) => {
              if (g.platform !== activeChannel.platform) return false;
              if (isPrimary) return !g.isMultiProject;
              return g.id !== activePrimaryId;
            })
          : [];

        const canStepBack =
          Boolean(activeChannel) || (!isPrimary && groupConnector.sourceKind !== null);

        const handleConnectorBack = () => {
          setCustomGroupNameDraft('');
          if (activeChannel) {
            setGroupConnector({ ...groupConnector, platform: null });
          } else if (!isPrimary && groupConnector.sourceKind !== null) {
            setGroupConnector({ ...groupConnector, sourceKind: null, platform: null, provider: '' });
          }
        };

        const modalTitle = activeChannel
          ? activeChannel.label
          : groupConnector.sourceKind === 'document'
            ? '文档来源'
            : groupConnector.sourceKind === 'meeting'
              ? '会议来源'
              : groupConnector.sourceKind === 'group_chat'
                ? isPrimary
                  ? '关联群聊'
                  : '群聊来源'
                : '数据来源';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
            onClick={() => setGroupConnector(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="group-connector-title"
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
                boxShadow: 'var(--se-popover-shadow)',
              }}
              className="w-full max-w-[380px] rounded-[16px] border p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 顶栏 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  {canStepBack && (
                    <button
                      type="button"
                      aria-label="返回上一步"
                      onClick={handleConnectorBack}
                      className="-ml-1 flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                    >
                      <ChevronLeft className="size-[15px]" />
                    </button>
                  )}
                  <h2
                    id="group-connector-title"
                    className="truncate text-[15px] font-semibold text-primary"
                  >
                    {modalTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setGroupConnector(null)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                >
                  <CloseBold className="size-[13px]" />
                </button>
              </div>

              {groupConnector.sourceKind === null ? (
                /* 数据来源类型选择：群聊 / 文档 / 会议（后续随 Bot 与后端接入扩展） */
                <div className="mt-3 space-y-1.5">
                  {DATA_SOURCE_KIND_META.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => {
                        setCustomGroupNameDraft('');
                        const defaultProvider =
                          item.kind === 'group_chat'
                            ? ''
                            : PLACEHOLDER_SOURCE_PROVIDERS[item.kind][0].provider;
                        setGroupConnector({
                          ...groupConnector,
                          sourceKind: item.kind,
                          platform: null,
                          provider: defaultProvider,
                        });
                      }}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex w-full items-center justify-between gap-3 rounded-[12px] border px-3.5 py-3 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <DataSourceIcon
                          kind={item.kind}
                          className="size-[16px] shrink-0 text-secondary"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-primary">{item.label}</div>
                          <div className="mt-0.5 text-[12px] text-tertiary">{item.subtitle}</div>
                        </div>
                      </div>
                      <ChevronRight className="size-[15px] shrink-0 text-tertiary" />
                    </button>
                  ))}
                </div>
              ) : groupConnector.sourceKind === 'document' ||
                groupConnector.sourceKind === 'meeting' ? (
                /* 文档 / 会议预留接入占位槽位 */
                (() => {
                  const providers = PLACEHOLDER_SOURCE_PROVIDERS[groupConnector.sourceKind];
                  const activeProvider = groupConnector.provider || providers[0].provider;
                  const isDoc = groupConnector.sourceKind === 'document';
                  return (
                    <div className="mt-3 space-y-3">
                      <div
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="rounded-[10px] border border-dashed px-3 py-2 text-[12px] leading-[1.55] text-tertiary"
                      >
                        预留接口：后续与后端及 Bot 外部接入流程联调，当前可先添加占位来源。
                      </div>

                      <div className="flex items-center gap-1.5">
                        {providers.map((p) => {
                          const active = activeProvider === p.provider;
                          return (
                            <button
                              key={p.provider}
                              type="button"
                              onClick={() =>
                                setGroupConnector({ ...groupConnector, provider: p.provider })
                              }
                              style={{
                                borderColor: active ? 'var(--alpha-30)' : 'var(--se-divider)',
                                backgroundColor: active ? 'var(--se-row-active)' : undefined,
                              }}
                              className="rounded-lg border px-2.5 py-1 text-[12px] text-primary transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                            >
                              {p.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <Input
                            size="md"
                            value={customGroupNameDraft}
                            onChange={(e) => setCustomGroupNameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                                e.preventDefault();
                                handleConfirmPlaceholderSource();
                              }
                            }}
                            placeholder={isDoc ? '输入文档库 / 文件夹名称' : '输入会议系列 / 渠道名称'}
                          />
                        </div>
                        <Button
                          variant="solid"
                          color="primary"
                          size="sm"
                          pill={false}
                          disabled={!customGroupNameDraft.trim()}
                          onClick={handleConfirmPlaceholderSource}
                        >
                          确认
                        </Button>
                      </div>
                    </div>
                  );
                })()
              ) : !activeChannel ? (
                /* 群聊渠道选择（跨软件 / 非跨软件扩展入口） */
                <div className="mt-3 space-y-1.5">
                  {GROUP_CONNECTOR_CHANNELS.map((ch) => (
                    <button
                      key={ch.platform}
                      type="button"
                      onClick={() => {
                        setCustomGroupNameDraft('');
                        setGroupConnector({ ...groupConnector, platform: ch.platform });
                      }}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex w-full items-center justify-between gap-3 rounded-[12px] border px-3.5 py-3 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-primary">{ch.label}</div>
                        <div className="mt-0.5 text-[12px] text-tertiary">{ch.subtitle}</div>
                      </div>
                      <ChevronRight className="size-[15px] shrink-0 text-tertiary" />
                    </button>
                  ))}
                </div>
              ) : (
                /* 群聊渠道独立接入流程预留槽位 */
                <div className="mt-3 space-y-3">
                  <div
                    style={{ borderColor: 'var(--se-divider)' }}
                    className="rounded-[10px] border border-dashed px-3 py-2 text-[12px] leading-[1.55] text-tertiary"
                  >
                    {activeChannel.slotHint}
                  </div>

                  {activeChannel.platform !== 'internal' && (
                    <div
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="h-[188px] overflow-y-auto overscroll-contain rounded-[12px] border"
                    >
                      {platformGroups.length === 0 ? (
                        <div className="flex h-full items-center justify-center px-4 text-center text-[12.5px] text-tertiary">
                          当前暂无已同步的{activeChannel.platformLabel}群，可在下方模拟接入新群
                        </div>
                      ) : (
                        platformGroups.map((g) => {
                          const boundTo = isPrimary ? groupBoundProjectMap.get(g.id) : undefined;
                          const boundToOther =
                            boundTo && (!isEditMode || boundTo.id !== selectedProject?.id)
                              ? boundTo
                              : undefined;
                          const alreadyAdded = !isPrimary && activeSourceGroupRefSet.has(g.id);
                          const isCurrentPrimary = isPrimary && activePrimaryId === g.id;
                          const disabled = Boolean(boundToOther) || alreadyAdded;

                          return (
                            <button
                              key={g.id}
                              type="button"
                              disabled={disabled}
                              onClick={() =>
                                void handleSelectConnectedGroup({
                                  id: g.id,
                                  platform: g.platform,
                                  platformLabel: g.platformLabel,
                                  groupName: g.groupName,
                                  memberCount: g.memberCount,
                                  isMultiProject: g.isMultiProject,
                                })
                              }
                              style={{
                                borderColor: 'var(--se-divider)',
                                backgroundColor: isCurrentPrimary
                                  ? 'var(--se-row-active)'
                                  : undefined,
                              }}
                              className={`flex w-full items-center justify-between gap-2 border-b px-3 py-2.5 text-left last:border-b-0 transition-[background-color] ${
                                disabled
                                  ? 'cursor-not-allowed opacity-55'
                                  : 'cursor-pointer hover:bg-[var(--se-row-hover)]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="truncate text-[13px] text-primary">
                                  {g.groupName}
                                </div>
                                {g.isMultiProject && (
                                  <div className="text-[11px] text-tertiary">跨项目群</div>
                                )}
                              </div>
                              <span className="shrink-0 text-[11.5px] text-tertiary">
                                {boundToOther
                                  ? `已绑定 · ${boundToOther.name}`
                                  : alreadyAdded
                                    ? '已添加'
                                    : isCurrentPrimary
                                      ? '当前已选'
                                      : `${g.memberCount}人`}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* 预留模拟回调输入：支持直接填入任意外部/内部新群名 */}
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <Input
                        size="md"
                        value={customGroupNameDraft}
                        onChange={(e) => setCustomGroupNameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            handleConfirmCustomGroup();
                          }
                        }}
                        placeholder={
                          activeChannel.platform === 'internal'
                            ? '输入群聊名称'
                            : `或输入新授权的${activeChannel.platformLabel}群名`
                        }
                      />
                    </div>
                    <Button
                      variant="solid"
                      color="primary"
                      size="sm"
                      pill={false}
                      disabled={!customGroupNameDraft.trim()}
                      onClick={handleConfirmCustomGroup}
                    >
                      确认
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
