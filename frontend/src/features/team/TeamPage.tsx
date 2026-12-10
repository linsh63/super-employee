import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '@/services/api/httpClient';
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
  Search,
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
import { services } from '@/services/registry';
import { useMeetingSourceSync } from '@/hooks/useMeetingSourceSync';
import { useCrudAction } from '@/hooks/useCrudAction';
import { meetingSourceLabel } from './meetingSourceState';
import type { FeishuCalendarDirectory, ITeamService, ProjectCreationRequest } from '@/services/contracts/core';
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
  // { kind: 'document', label: '文档', subtitle: '待对接外部文档与知识库' },
  { kind: 'meeting', label: '会议', subtitle: '绑定飞书会议或导入妙记' },
];

const PLACEHOLDER_SOURCE_PROVIDERS: Record<
  Exclude<ProjectDataSourceKind, 'group_chat'>,
  Array<{ provider: string; label: string; subtitle?: string }>
> = {
  document: [
    { provider: 'feishu_doc', label: '飞书文档' },
    { provider: 'internal_doc', label: '内部文档' },
  ],
  meeting: [
    { provider: 'feishu_meeting', label: '飞书会议', subtitle: '选择飞书日历中的视频会议' },
    { provider: 'feishu_minutes', label: '飞书妙记', subtitle: '导入已结束会议的妙记' },
    { provider: 'tencent_meeting', label: '腾讯会议', subtitle: '暂未接入自动同步' },
  ],
};

const FEISHU_CALENDAR_URL = 'https://applink.feishu.cn/client/calendar/view';

function parseFeishuMinutesLink(value: string) {
  const match = /^https:\/\/((?:[a-z0-9-]+\.)*(?:feishu\.cn|larksuite\.com|larkoffice\.com))\/minutes\/([a-z0-9]{8,100})\/?(?:[?#][^\s]*)?$/.exec(value.trim());
  return match ? { url: `https://${match[1]}/minutes/${match[2]}`, token: match[2] } : null;
}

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
    subtitle: '暂未接入自动同步',
    slotHint: '预留槽位：后续对接企业微信跨软件授权与选群流程，当前可选择或模拟新授权群聊。',
  },
  // {
  //   platform: 'internal',
  //   label: '内部 / 其他群聊',
  //   platformLabel: '内部群',
  //   subtitle: '非跨软件或自定义来源接入',
  //   slotHint: '预留槽位：后续对接本软件或其他来源的群聊绑定流程，当前可直接输入群聊名称模拟。',
  // },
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

function projectCreationReason(error: string | null): string {
  switch (error) {
    case 'group_binding_changed': return '项目主群已更新，请刷新后重新选择。';
    case 'feishu_connection_changed': return '飞书连接已变更，请核对当前企业连接后重试。';
    case 'feishu_not_connected': return '请先连接当前团队的飞书应用，再更换主群。';
    case 'feishu_group_disbanded': return '该群已解散，请选择新的项目主群。';
    case 'group_already_bound': return '所选主群已关联其他项目，请更换群聊。';
    case 'feishu_source_requires_separate_group': return '已有专属项目群不能作为额外来源，请更换来源群。';
    case 'feishu_group_not_verified': return '无法核验群成员，请确认你与 SuperEmployee 都在该群。';
    case 'source_not_visible': return '该来源已不在当前可见列表中，请刷新后重新选择。';
    case 'source_add_only': return '普通成员可以添加来源，移除或修改已有来源需要管理员操作。';
    case 'verified_source_required': return '请选择当前链路中可核验的飞书群聊、会议或妙记。';
    case 'source_configuration_changed': return '来源配置已更新，请刷新后重试。';
    case 'dedicated_group_required': return '所选群为协作群，请选择一个专属主群。';
    case 'feishu_unavailable':
    case 'feishu_group_lookup_failed': return '飞书接口暂时不可用，请稍后重试。';
    default: return '请检查群聊关联后重试。';
  }
}

function groupConnectionLabel(status?: string, primary = false): string {
  const paused = primary ? '项目资料访问已暂停' : '已暂停该来源同步';
  if (status === 'bot_removed') return `机器人已被移出，${paused}`;
  if (status === 'disbanded') return `群已解散，${paused}`;
  if (status === 'unavailable') return `来源授权不可用，${paused}`;
  return '';
}

function TeamListSearch({ label, searchLabel, query, onChange }: {
  label: 'Member' | 'Project';
  searchLabel: '搜索成员' | '搜索项目';
  query: string | null;
  onChange: (query: string | null) => void;
}) {
  const buttonClass = 'flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer';

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      {query === null ? (
        <>
          <span className="text-[13px] font-medium text-tertiary">{label}</span>
          <button type="button" aria-label={searchLabel} title={searchLabel} onClick={() => onChange('')} className={buttonClass}>
            <Search className="size-[14px]" />
          </button>
        </>
      ) : (
        <>
          <Search className="size-[13px] shrink-0 text-tertiary" />
          <input
            autoFocus
            aria-label={searchLabel}
            value={query}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !event.nativeEvent.isComposing) onChange(null);
            }}
            placeholder={`Search ${label.toLowerCase()}s`}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-primary outline-none placeholder:text-tertiary"
          />
          <button
            type="button"
            aria-label={`关闭${searchLabel}`}
            onClick={() => onChange(null)}
            className={buttonClass}
          >
            <CloseBold className="size-[12px]" />
          </button>
        </>
      )}
    </div>
  );
}

export function TeamPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    teams,
    activeTeamId,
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
  const [memberQuery, setMemberQuery] = useState<string | null>(null);
  const [projectQuery, setProjectQuery] = useState<string | null>(null);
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
  const [submittingProject, setSubmittingProject] = useState(false);
  const [sourceUpdates, setSourceUpdates] = useState<Record<string, ProjectCreationRequest & {
    teamId: string;
    sources: DraftDataSource[];
  }>>({});
  const [projectCreation, setProjectCreation] = useState<(ProjectCreationRequest & {
    teamId: string;
    name: string;
    description: string;
    group: DraftGroupRef;
    sources: DraftDataSource[];
  }) | null>(null);

  // 方式 1 接入槽位弹窗（主群聊绑定 + 群聊/文档/会议数据来源占位入口共用）
  const [groupConnector, setGroupConnector] = useState<{
    mode: GroupConnectorMode;
    sourceKind: ProjectDataSourceKind | null;
    platform: ExternalGroupPlatform | null;
    provider: string;
  } | null>(null);
  const [customGroupNameDraft, setCustomGroupNameDraft] = useState('');
  const [feishuDirectory, setFeishuDirectory] = useState<(Awaited<ReturnType<NonNullable<ITeamService['listFeishuGroups']>>> & {
    teamId: string;
  }) | null>(null);
  const [feishuCalendar, setFeishuCalendar] = useState<(FeishuCalendarDirectory & { teamId: string }) | null>(null);
  const [selectedFeishuSources, setSelectedFeishuSources] = useState<DraftGroupRef[]>([]);
  const [selectedMeetingSources, setSelectedMeetingSources] = useState<ProjectDataSource[]>([]);
  const [directoryError, setDirectoryError] = useState('');
  const [connectorError, setConnectorError] = useState('');
  const [selectingGroup, setSelectingGroup] = useState(false);

  const teamActionsRef = useRef<TeamSwitcherActions | null>(null);
  const newProjectInputRef = useRef<HTMLInputElement>(null);
  const editProjectInputRef = useRef<HTMLInputElement>(null);
  const prevSelectionRef = useRef<TeamSelection>(null);
  const projectListRef = useRef<HTMLDivElement>(null);
  const selectCreatedProject = useCallback((projectId: string) => {
    setProjectQuery(null);
    setSelection({ kind: 'project', id: projectId });
    if (projectListRef.current) projectListRef.current.scrollTop = 0;
  }, []);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );

  useEffect(() => {
    setMemberQuery(null);
    setProjectQuery(null);
  }, [activeTeam?.id, currentUser?.id]);

  const feishuTeamId = activeTeam?.id;
  const isFeishuPicker = groupConnector?.platform === 'feishu' && Boolean(services.core.team.listFeishuGroups);
  const isFeishuCalendarPicker = groupConnector?.sourceKind === 'meeting' && groupConnector.provider === 'feishu_meeting'
    && Boolean(services.core.team.listFeishuCalendarMeetings);
  const feishuGroups = feishuDirectory?.teamId === feishuTeamId ? feishuDirectory : null;
  const currentRole = getMemberRole(activeTeam, currentUser?.id);
  const isAdmin = isTeamAdminRole(currentRole);
  const activeCreation = projectCreation?.teamId === feishuTeamId ? projectCreation : null;
  const creationId = activeCreation?.id;
  const creationStatus = activeCreation?.status;
  useEffect(() => {
    const fetchStatus = services.core.team.projectRequest;
    if (!feishuTeamId || !currentUser || !fetchStatus) return;
    const pending = Object.entries(sourceUpdates).filter(([, job]) =>
      job.teamId === feishuTeamId && (job.status === 'pending' || job.status === 'running'));
    if (!pending.length) return;
    const userId = currentUser.id;
    let disposed = false;
    let busy = false;
    const poll = async () => {
      if (busy) return;
      busy = true;
      try {
        const results = await Promise.allSettled(pending.map(async ([projectId, job]) => ({
          projectId, result: await fetchStatus(job.teamId, job.id),
        })));
        const updates = results.flatMap((entry) => entry.status === 'fulfilled'
          && (entry.value.result.status === 'ready' || entry.value.result.status === 'failed') ? [entry.value] : []);
        if (disposed || !updates.length) return;
        if (updates.some(({ result }) => result.status === 'ready')) await loadTeams(userId);
        if (!disposed) setSourceUpdates((previous) => {
          const next = { ...previous };
          for (const { projectId, result } of updates) {
            if (next[projectId]?.id === result.id) next[projectId] = { ...next[projectId], ...result };
          }
          return next;
        });
      } catch {
        // Retry refreshing the workspace on the next poll.
      } finally {
        busy = false;
      }
    };
    void poll();
    const timer = window.setInterval(poll, 1000);
    return () => {
      disposed = true;
      window.clearInterval(timer);
    };
  }, [feishuTeamId, currentUser, sourceUpdates, loadTeams]);
  useEffect(() => {
    const fetchStatus = services.core.team.projectRequest;
    if (!feishuTeamId || !currentUser || !creationId || !fetchStatus
        || (creationStatus !== 'pending' && creationStatus !== 'running')) return;
    const teamId = feishuTeamId;
    const userId = currentUser.id;
    let disposed = false;
    let busy = false;
    const poll = async () => {
      if (busy) return;
      busy = true;
      try {
        const job = await fetchStatus(teamId, creationId);
        if (disposed || job.status === 'pending' || job.status === 'running') return;
        if (job.status === 'ready') await loadTeams(userId);
        if (disposed) return;
        setProjectCreation((previous) => previous?.id === job.id ? { ...previous, ...job } : previous);
        if (job.status === 'ready' && job.project_id && useTeamStore.getState().activeTeamId === teamId) {
          selectCreatedProject(job.project_id);
        }
      } catch {
        // A lost polling request does not change the server's creation state.
      } finally {
        busy = false;
      }
    };
    void poll();
    const timer = window.setInterval(poll, 1000);
    return () => {
      disposed = true;
      window.clearInterval(timer);
    };
  }, [feishuTeamId, currentUser, creationId, creationStatus, loadTeams, selectCreatedProject]);

  useEffect(() => {
    const listGroups = services.core.team.listFeishuGroups;
    if (!currentRole || !feishuTeamId || !listGroups) return;
    const teamId = feishuTeamId;
    let disposed = false;
    let busy = false;
    const refresh = async () => {
      if (busy) return;
      busy = true;
      try {
        const result = await listGroups(teamId);
        if (!disposed) {
          setFeishuDirectory({ ...result, teamId });
          setDirectoryError('');
        }
      } catch {
        if (!disposed) {
          setFeishuDirectory(null);
          setDirectoryError('无法获取飞书群聊，请确认团队已接入飞书且当前账号已绑定。');
        }
      } finally {
        busy = false;
      }
    };
    void refresh();
    const timer = isFeishuPicker ? window.setInterval(refresh, 2500) : undefined;
    window.addEventListener('focus', refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [feishuTeamId, currentRole, isFeishuPicker]);

  useEffect(() => {
    const listMeetings = services.core.team.listFeishuCalendarMeetings;
    if (!currentRole || !feishuTeamId || !listMeetings) return;
    const teamId = feishuTeamId;
    let disposed = false;
    let loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      try {
        const directory = await listMeetings(teamId);
        if (!disposed) setFeishuCalendar({ ...directory, teamId });
      } catch {
        if (!disposed) setFeishuCalendar({ teamId, status: 'unavailable', meetings: [] });
      } finally {
        loading = false;
      }
    };
    void refresh();
    const timer = isFeishuCalendarPicker ? window.setInterval(refresh, 5000) : undefined;
    window.addEventListener('focus', refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [feishuTeamId, currentRole, isFeishuCalendarPicker]);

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
    const projects = isAdmin ? activeTeam.projects : activeTeam.projects.filter((p) => myVisibleProjectSet.has(p.name));
    return [...projects].reverse().sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  }, [activeTeam, isAdmin, myVisibleProjectSet]);

  const memberKeyword = memberQuery?.trim().toLowerCase() ?? '';
  const projectKeyword = projectQuery?.trim().toLowerCase() ?? '';
  const filteredMembers = orderedMembers.filter((member) => member.name.toLowerCase().includes(memberKeyword));
  const filteredProjects = displayedProjects.filter((project) => project.name.toLowerCase().includes(projectKeyword));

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
        if (!(selectingGroup && groupConnector?.sourceKind === 'meeting')) setGroupConnector(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [removingMember, editingProject, deletingProject, groupConnector, selectingGroup]);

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

  useMeetingSourceSync(currentUser?.id, activeTeam?.id, selectedProject?.id,
    activeRightView?.kind === 'project_data_sources'
      && selectedProject?.dataSources?.some(source => source.kind === 'meeting'));
  const removalAction = useCrudAction(`${currentUser?.id}:${activeTeam?.id}:${removingMember?.userId}:${deletingProject?.id}`);
  const memberAction = useCrudAction(`${currentUser?.id}:${activeTeam?.id}:${selectedMember?.userId}`);
  const editAction = useCrudAction(`${currentUser?.id}:${activeTeam?.id}:${editingProject?.id}`);
  const sourceAction = useCrudAction(`${currentUser?.id}:${activeTeam?.id}:${selectedProject?.id}`);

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
    if (activeCreation?.status === 'failed') {
      setNewProjectName(activeCreation.name);
      setNewProjectDesc(activeCreation.description);
      setPrimaryGroupDraft(activeCreation.group);
      setDataSourceDrafts(activeCreation.sources);
      setProjectCreation(null);
      setCreateProjectError(projectCreationReason(activeCreation.error));
    } else {
      setNewProjectName('');
      setNewProjectDesc('');
      setPrimaryGroupDraft(null);
      setDataSourceDrafts([]);
      setCreateProjectError('');
    }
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
    setConnectorError('');
    setSelectedMeetingSources([]);
    const last = mode === 'edit_data_source' && selectedProject ? sourceUpdates[selectedProject.id] : undefined;
    setSelectedFeishuSources(last?.status === 'failed' ? last.sources.flatMap((source) => source.externalRefId ? [{
      id: source.externalRefId,
      platform: 'feishu',
      platformLabel: source.providerLabel,
      groupName: source.name,
      isMultiProject: true,
      isCustom: Boolean(source.customGroup),
    }] : []) : []);
    setGroupConnector({
      mode,
      sourceKind: isPrimary ? 'group_chat' : null,
      platform: null,
      provider: '',
    });
  };

  const handleAddDataSources = async (sources: DraftDataSource[]) => {
    if (!groupConnector) return;
    const append = <T extends ProjectDataSource>(existing: T[], additions: T[]) => {
      const byId = new Map(existing.map((source) => [source.externalRefId ?? source.id, source]));
      for (const source of additions) {
        const key = source.externalRefId ?? source.id;
        if (!byId.has(key)) byId.set(key, source);
      }
      return [...byId.values()];
    };
    if (groupConnector.mode === 'create_data_source') {
      setDataSourceDrafts((prev) => append(prev, sources));
      setCreateProjectError('');
    } else if (groupConnector.mode === 'edit_data_source' && activeTeam && selectedProject) {
      const existing = selectedProject.dataSources ?? [];
      const queueSources = services.core.team.queueProjectSources;
      const projectId = selectedProject.id;
      const teamId = activeTeam.id;
      const keys = new Set(existing.map((source) => source.externalRefId ?? source.id));
      const additions = append([], sources).filter((source) => !keys.has(source.externalRefId ?? source.id));
      if (queueSources && (!isAdmin || additions.some((source) => source.kind === 'group_chat' && source.provider === 'feishu'))) {
        const job = await queueSources(teamId, projectId,
          additions.map(({ customGroup: _custom, ...source }) => source),
          additions.flatMap(({ customGroup }) => customGroup ? [customGroup] : []));
        setSourceUpdates((previous) => ({ ...previous, [projectId]: { ...job, teamId, sources: additions } }));
        if (job.status === 'ready' && currentUser) void loadTeams(currentUser.id).catch(console.warn);
      } else if (additions.length) {
        await updateProjectDataSources(teamId, projectId,
          [...existing, ...additions.map(({ customGroup: _custom, ...source }) => source)],
          additions.flatMap(({ customGroup }) => customGroup ? [customGroup] : []));
      }
    }
    setGroupConnector(null);
    setCustomGroupNameDraft('');
  };
  const handleAddDataSource = (source: DraftDataSource) => handleAddDataSources([source]);

  const handleBindFeishuMeetings = async (sources: ProjectDataSource[]) => {
    if (!sources.length || selectingGroup) return;
    setSelectingGroup(true);
    setConnectorError('');
    try {
      const batchId = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      await handleAddDataSources(sources.map((source, index) => ({ ...source, id: `ds_meeting_${batchId}_${index}` })));
    } catch {
      setConnectorError('会议来源保存失败，请检查项目权限后重试。');
    } finally {
      setSelectingGroup(false);
    }
  };

  const handleSubmitFeishuMinutes = () => {
    if (groupConnector?.provider !== 'feishu_minutes' || selectingGroup || !customGroupNameDraft.trim()) return;
    const existing = groupConnector.mode === 'create_data_source' ? dataSourceDrafts : selectedProject?.dataSources ?? [];
    const seen = new Set(existing.filter((source) => source.provider === 'feishu_minutes')
      .map((source) => parseFeishuMinutesLink(source.externalRefId ?? source.name)?.token));
    const sources: ProjectDataSource[] = [];
    for (const [index, line] of customGroupNameDraft.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      const link = parseFeishuMinutesLink(line);
      if (!link) {
        setConnectorError(`第 ${index + 1} 行需要填写有效的飞书妙记链接。`);
        return;
      }
      if (seen.has(link.token)) continue;
      seen.add(link.token);
      sources.push({ id: link.token, kind: 'meeting', provider: 'feishu_minutes', providerLabel: '飞书妙记',
        name: '飞书妙记', externalRefId: link.url });
    }
    if (!sources.length) {
      setConnectorError('这些妙记已添加到当前项目。');
      return;
    }
    void handleBindFeishuMeetings(sources);
  };

  const groupDataSource = (group: DraftGroupRef): DraftDataSource => ({
    id: `ds_grp_${group.id}`,
    kind: 'group_chat',
    provider: group.platform,
    providerLabel: formatPlatformTag(group.platform, group.platformLabel),
    name: group.groupName,
    externalRefId: group.id,
    customGroup: group.isCustom ? {
      id: group.id, platform: group.platform, platformLabel: group.platformLabel,
      groupName: group.groupName, isMultiProject: group.isMultiProject,
    } : undefined,
  });

  const handleSelectConnectedGroup = async (group: DraftGroupRef) => {
    if (!groupConnector) return;
    const mode = groupConnector.mode;

    if (mode === 'create_primary') {
      setPrimaryGroupDraft(group);
      if (isFeishuPicker) setNewProjectName((name) => name.trim() ? name : group.groupName);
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
    await handleAddDataSource(groupDataSource(group));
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
    if (!activeTeam || !editingProject || editAction.busy) return;
    if (!editProjectName.trim()) {
      setEditProjectError('请输入项目名称');
      return;
    }
    await editAction.run(() => updateProject(activeTeam.id, editingProject.id, {
        name: editProjectName.trim(),
        description: editProjectDesc.trim(),
      }),() => setEditingProject(null));
  };

  const handleRemoveProjectDataSource = async (sourceId: string) => {
    if (!activeTeam || !selectedProject) return;
    const nextSources = (selectedProject.dataSources ?? []).filter((s) => s.id !== sourceId);
    await sourceAction.run(() => updateProjectDataSources(activeTeam.id, selectedProject.id, nextSources));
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
    if (!activeTeam || submittingProject) return;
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
    const input = {
      name: newProjectName.trim(),
      description: newProjectDesc.trim() || undefined,
      boundGroupIds: [primaryGroupDraft.id],
      dataSources: cleanDataSources,
      newExternalGroups: customGroups,
    };
    setSubmittingProject(true);
    try {
      const { queueProject } = services.core.team;
      if (queueProject && (primaryGroupDraft.platform === 'feishu'
          || cleanDataSources.some((source) => source.kind === 'group_chat' && source.provider === 'feishu'))) {
        const job = await queueProject(activeTeam.id, input);
        setProjectCreation({ ...job, teamId: activeTeam.id, name: input.name, description: newProjectDesc,
          group: primaryGroupDraft, sources: dataSourceDrafts });
        if (job.status === 'ready' && job.project_id && currentUser) {
          await loadTeams(currentUser.id);
          if (useTeamStore.getState().activeTeamId === activeTeam.id) selectCreatedProject(job.project_id);
        } else {
          exitCreateProjectView();
        }
        return;
      }
      const created = await createProject(activeTeam.id, input);
      selectCreatedProject(created.id);
    } catch (err) {
      setCreateProjectError(err instanceof Error ? err.message : '创建项目失败');
    } finally {
      setSubmittingProject(false);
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
          <div className="shrink-0 px-4 pt-2 pb-1.5">
            <TeamListSearch label="Member" searchLabel="搜索成员" query={memberQuery} onChange={setMemberQuery} />
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 pb-2.5">
            {filteredMembers.length > 0 ? (
              filteredMembers.map((member) => {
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
              <div className="px-2.5 py-1.5 text-[12px] text-tertiary">{memberKeyword ? '未找到匹配成员' : '暂无成员'}</div>
            )}
          </div>
        </div>

        {/* 下栏：Project */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-1 px-4 pt-3 pb-1.5">
            <TeamListSearch label="Project" searchLabel="搜索项目" query={projectQuery} onChange={setProjectQuery} />
            {isAdmin && (
              <button
                type="button"
                aria-label="新建项目"
                title="新建项目"
                disabled={activeCreation?.status === 'pending' || activeCreation?.status === 'running'}
                onClick={openCreateProjectView}
                style={{
                  backgroundColor:
                    selection?.kind === 'create_project' ? 'var(--se-row-active)' : undefined,
                }}
                className="-mr-0.5 flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <Plus className="size-[16px]" />
              </button>
            )}
          </div>

          <div ref={projectListRef} className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 pb-3">
            {activeCreation && activeCreation.status !== 'ready' && (
              <p role="status" className={`px-2 py-1 text-[12px] ${activeCreation.status === 'failed' ? 'text-danger' : 'text-tertiary'}`}>
                {activeCreation.status === 'failed'
                  ? `「${activeCreation.name}」创建失败。${projectCreationReason(activeCreation.error)}`
                  : `正在核验「${activeCreation.name}」的飞书群聊…`}
              </p>
            )}
            {filteredProjects.length > 0 ? (
              filteredProjects.map((proj) => {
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
              <div className="px-2.5 py-1.5 text-[12px] text-tertiary">{projectKeyword ? '未找到匹配项目' : '暂无项目'}</div>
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

  const selectedSourceUpdate = selectedProject ? sourceUpdates[selectedProject.id] : undefined;
  const selectedSourcesPending = selectedSourceUpdate?.status === 'pending' || selectedSourceUpdate?.status === 'running';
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
  const canAddProjectSources = isAdmin || (canViewProjectSpace && Boolean(services.core.team.queueProjectSources));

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
                <TeamSwitcherMenu actionsRef={teamActionsRef} showTrigger={false} />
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
              currentRole === 'owner' &&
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
                        void memberAction.run(() => updateMemberRole(activeTeam.id, selectedMember.userId, 'admin'))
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
                        void memberAction.run(() => updateMemberRole(activeTeam.id, selectedMember.userId, 'member'))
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
                {memberAction.error && <p role="alert" className="mb-3 text-center text-[12px] text-danger">{memberAction.error}</p>}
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
                    disabled={submittingProject}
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

              {canAddProjectSources && (
                <Button
                  variant="soft"
                  color="secondary"
                  size="xs"
                  pill={false}
                  disabled={selectedSourcesPending}
                  onClick={() => openGroupConnector('edit_data_source')}
                >
                  <Plus className="size-[13px]" />
                  <span>添加来源</span>
                </Button>
              )}
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[540px] px-6 py-6 sm:px-10">
                {sourceAction.error && <p role="alert" className="mb-3 text-[12px] text-danger">{sourceAction.error}</p>}
                {selectedSourcesPending && (
                  <p role="status" className="mb-3 text-[12.5px] text-tertiary">正在核验新添加的飞书来源…</p>
                )}
                {selectedSourceUpdate?.status === 'failed' && (
                  <p role="status" className="mb-3 text-[12.5px] text-danger">
                    添加来源失败。{projectCreationReason(selectedSourceUpdate.error)}
                  </p>
                )}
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
                          <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="truncate text-[14px] text-primary">{selectedProject.meetingSourceStates?.[source.id]?.title || source.name}</span>
                              <span style={{ backgroundColor: 'var(--se-row-active)' }}
                                className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-secondary">{source.providerLabel}</span>
                            </div>
                            {groupConnectionLabel(selectedProject.sourceStates?.[source.id]?.status) && (
                              <div role="status" className="mt-0.5 text-[11px] text-tertiary">
                                {groupConnectionLabel(selectedProject.sourceStates?.[source.id]?.status)}
                              </div>
                            )}
                            {source.kind === 'meeting' && meetingSourceLabel(selectedProject.meetingSourceStates?.[source.id]) && (
                              <div role="status" className={`mt-0.5 text-[11px] ${selectedProject.meetingSourceStates?.[source.id]?.status === 'failed' ? 'text-danger' : 'text-tertiary'}`}>
                                {meetingSourceLabel(selectedProject.meetingSourceStates?.[source.id])}
                              </div>
                            )}
                          </div>
                        </div>

                        {isAdmin && (
                          <button
                            type="button"
                            aria-label={`移除来源 ${source.name}`}
                            disabled={sourceAction.busy}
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
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] text-primary">{selectedPrimaryGroup.groupName}</div>
                              {groupConnectionLabel(selectedProject.primaryGroupState?.status) && (
                                <div role="status" className="mt-0.5 text-[11px] text-tertiary">
                                  {groupConnectionLabel(selectedProject.primaryGroupState?.status, true)}
                                </div>
                              )}
                            </div>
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

            <p role="alert" className="mt-3 min-h-[18px] text-[12px] text-danger">{removalAction.error ?? ''}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRemovingMember(null)}
                disabled={removalAction.busy}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                disabled={removalAction.busy}
                onClick={() => {
                  const targetUserId = removingMember.userId;
                  void removalAction.run(() => removeMember(activeTeam.id, targetUserId),() => setRemovingMember(null));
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

              {(editProjectError || editAction.error) && <p role="alert" className="text-[12px] text-danger">{editProjectError || editAction.error}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setEditingProject(null)}
                disabled={editAction.busy}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitEditProject()}
                disabled={editAction.busy}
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
              ，停止该项目的访问和后台任务；资料与历史记录会保留。
            </p>

            <p role="alert" className="mt-3 min-h-[18px] text-[12px] text-danger">{removalAction.error ?? ''}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setDeletingProject(null)}
                disabled={removalAction.busy}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="danger"
                size="sm"
                pill={false}
                disabled={removalAction.busy}
                onClick={() => {
                  const targetProjectId = deletingProject.id;
                  void removalAction.run(() => deleteProject(activeTeam.id, targetProjectId),() => setDeletingProject(null));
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

        const groups: DraftGroupRef[] = isFeishuPicker
          ? (feishuGroups?.groups ?? [])
              .filter((group) => isPrimary ? !group.isMultiProject : group.id !== activePrimaryId)
              .map((group) => ({
                ...group,
                platform: 'feishu',
                platformLabel: '飞书',
                isMultiProject: !isPrimary || group.isMultiProject,
                isCustom: !activeTeam.externalGroups.some((current) => current.id === group.id),
              }))
          : activeChannel
          ? activeTeam.externalGroups.filter((g) => {
              if (g.platform !== activeChannel.platform) return false;
              if (isPrimary) return !g.isMultiProject;
              return g.id !== activePrimaryId;
            })
          : [];
        const platformGroups = isPrimary ? groups.filter((group) =>
          group.id === activePrimaryId || !groupBoundProjectMap.has(group.id)) : groups;
        const isFeishuSourcePicker = isFeishuPicker && !isPrimary;
        const selectedSources = selectedFeishuSources.filter((selected) =>
          platformGroups.some((group) => group.id === selected.id)
          && !activeSourceGroupRefSet.has(selected.id));

        const meetingProvider = groupConnector.sourceKind === 'meeting'
          ? PLACEHOLDER_SOURCE_PROVIDERS.meeting.find((item) => item.provider === groupConnector.provider)
          : undefined;
        const savingMeetings = groupConnector.sourceKind === 'meeting' && selectingGroup;
        const canStepBack =
          Boolean(activeChannel) || (!isPrimary && groupConnector.sourceKind !== null);

        const handleConnectorBack = () => {
          setCustomGroupNameDraft('');
          setConnectorError('');
          setSelectedFeishuSources([]);
          setSelectedMeetingSources([]);
          if (activeChannel) {
            setGroupConnector({ ...groupConnector, platform: null });
          } else if (meetingProvider) {
            setGroupConnector({ ...groupConnector, provider: '' });
          } else if (!isPrimary && groupConnector.sourceKind !== null) {
            setGroupConnector({ ...groupConnector, sourceKind: null, platform: null, provider: '' });
          }
        };

        const modalTitle = activeChannel
          ? activeChannel.label
          : groupConnector.sourceKind === 'document'
            ? '文档来源'
            : groupConnector.sourceKind === 'meeting'
              ? meetingProvider?.label ?? '会议来源'
              : groupConnector.sourceKind === 'group_chat'
                ? isPrimary
                  ? '关联群聊'
                  : '群聊来源'
                : '数据来源';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            onClick={() => { if (!savingMeetings) setGroupConnector(null); }}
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
              className="flex h-[432px] max-h-[calc(100dvh-2rem)] w-full max-w-[380px] flex-col rounded-[16px] border p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 顶栏 */}
              <div className="flex shrink-0 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  {canStepBack && (
                    <button
                      type="button"
                      aria-label="返回上一步"
                      disabled={savingMeetings}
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
                  disabled={savingMeetings}
                  onClick={() => setGroupConnector(null)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                >
                  <CloseBold className="size-[13px]" />
                </button>
              </div>

              <div
                key={modalTitle}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              >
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
                          item.kind === 'document' ? PLACEHOLDER_SOURCE_PROVIDERS.document[0].provider : '';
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
              ) : groupConnector.sourceKind === 'meeting' && !meetingProvider ? (
                <div className="mt-3 space-y-1.5">
                  {PLACEHOLDER_SOURCE_PROVIDERS.meeting.filter((provider) => isAdmin
                    || provider.provider === 'feishu_meeting' || provider.provider === 'feishu_minutes').map((provider) => (
                    <button
                      key={provider.provider}
                      type="button"
                      onClick={() => setGroupConnector({ ...groupConnector, provider: provider.provider })}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex w-full items-center justify-between gap-3 rounded-[12px] border px-3.5 py-3 text-left transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-primary">{provider.label}</div>
                        <div className="mt-0.5 text-[12px] text-tertiary">{provider.subtitle}</div>
                      </div>
                      <ChevronRight className="size-[15px] shrink-0 text-tertiary" />
                    </button>
                  ))}
                </div>
              ) : groupConnector.sourceKind === 'document' ||
                groupConnector.sourceKind === 'meeting' ? (
                (() => {
                  const providers = PLACEHOLDER_SOURCE_PROVIDERS[groupConnector.sourceKind];
                  const activeProvider = groupConnector.provider || providers[0].provider;
                  const isDoc = groupConnector.sourceKind === 'document';
                  const isFeishuMeeting = activeProvider === 'feishu_meeting';
                  const isFeishuMinutes = activeProvider === 'feishu_minutes';
                  const bindsFeishu = isFeishuMeeting || isFeishuMinutes;
                  const existing = isEditMode ? selectedProject?.dataSources ?? [] : dataSourceDrafts;
                  const savedReferences = new Set(existing.filter((source) => source.provider === activeProvider).map((source) => source.externalRefId));
                  const selectedMeetings = selectedMeetingSources.filter((source) => !savedReferences.has(source.externalRefId));
                  const selectedReferences = new Set(selectedMeetings.map((source) => source.externalRefId));
                  const calendar = isFeishuMeeting && feishuCalendar?.teamId === activeTeam.id ? feishuCalendar : null;
                  const availableSources = new Map<string, { source: ProjectDataSource; detail: string }>();
                  for (const meeting of calendar?.meetings ?? []) {
                    availableSources.set(meeting.meetingNumber, {
                      source: { id: meeting.meetingNumber, kind: 'meeting', provider: 'feishu_meeting',
                        providerLabel: '飞书会议', name: meeting.name, externalRefId: meeting.meetingNumber },
                      detail: new Date(meeting.startsAt).toLocaleString('zh-CN', {
                        month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
                      }),
                    });
                  }
                  if (isFeishuMeeting && isAdmin) {
                    for (const project of activeTeam.projects) {
                      for (const source of project.dataSources ?? []) {
                        const reference = source.externalRefId;
                        if (source.kind === 'meeting' && source.provider === activeProvider && reference
                          && !savedReferences.has(reference) && !availableSources.has(reference)) {
                          availableSources.set(reference, { source, detail: project.name });
                        }
                      }
                    }
                  }
                  for (const source of selectedMeetings) {
                    const reference = source.externalRefId;
                    if (reference && !availableSources.has(reference)) {
                      availableSources.set(reference, { source, detail: '' });
                    }
                  }
                  return (
                    <div className="mt-3 space-y-3">
                      <div
                        style={{ borderColor: 'var(--se-divider)' }}
                        className="rounded-[10px] border border-dashed px-3 py-2 text-[12px] leading-[1.55] text-tertiary"
                      >
                        {isFeishuMeeting ? (
                          <>
                            没找到要接入的会议？
                            <br />
                            可以
                            <a
                              className="text-[var(--se-link-color)] hover:underline"
                              href={FEISHU_CALENDAR_URL}
                              target="_blank"
                              rel="noreferrer"
                            >
                              打开飞书日历
                            </a>
                            ，创建会议日程。
                          </>
                        ) : isFeishuMinutes ? '每行输入一个飞书妙记链接，添加后后台开始收录。'
                          : '预留接口：后续与后端及 Bot 外部接入流程联调，当前可先添加占位来源。'}
                      </div>

                      {isDoc && <div className="flex items-center gap-1.5">
                        {providers.map((p) => {
                          const active = activeProvider === p.provider;
                          return (
                            <button
                              key={p.provider}
                              type="button"
                              onClick={() => setGroupConnector({ ...groupConnector, provider: p.provider })}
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
                      </div>}

                      {isFeishuMeeting && (
                        <div
                          className="h-[188px] overflow-y-auto overscroll-contain rounded-[12px] border"
                          style={{ borderColor: 'var(--se-divider)' }}
                        >
                          {[...availableSources].map(([reference, { source, detail }]) => {
                            const added = savedReferences.has(reference);
                            const checked = selectedReferences.has(reference);
                            return (
                              <button
                                key={reference}
                                type="button"
                                disabled={selectingGroup || added}
                                aria-pressed={checked}
                                onClick={() => {
                                  setConnectorError('');
                                  setSelectedMeetingSources((previous) => previous.some((item) => item.externalRefId === reference)
                                    ? previous.filter((item) => item.externalRefId !== reference) : [...previous, source]);
                                }}
                                style={{
                                  borderColor: 'var(--se-divider)',
                                  backgroundColor: checked ? 'var(--se-row-active)' : undefined,
                                }}
                                className="flex w-full items-center justify-between gap-2 border-b px-3 py-2.5 text-left text-[13px] last:border-b-0 hover:bg-[var(--se-row-hover)] disabled:opacity-55"
                              >
                                <span className="min-w-0 truncate text-primary">{source.name}</span>
                                <span className="flex max-w-[45%] shrink-0 items-center gap-2 text-[11.5px] text-tertiary">
                                  {checked && <Check className="size-[14px] shrink-0 text-primary" />}
                                  <span className="truncate">{added ? '已添加' : detail}</span>
                                </span>
                              </button>
                            );
                          })}
                          {availableSources.size === 0 && (
                            <p role="status" className="flex h-full items-center justify-center px-4 text-center text-[12.5px] text-tertiary">
                              {!isFeishuCalendarPicker ? '暂无可绑定的飞书会议。' : !calendar ? '正在读取日程…' : {
                                ready: '暂无可绑定的飞书会议。',
                                permission_required: '飞书应用需要开通日历和日程读取权限。',
                                calendar_access_required: '机器人需要获得项目日历的查看权限。',
                                unavailable: '暂时无法读取飞书日历，请稍后重试。',
                              }[calendar.status]}
                            </p>
                          )}
                        </div>
                      )}

                      {isFeishuMinutes && (
                        <textarea
                          aria-label="飞书妙记链接，每行一个"
                          aria-invalid={Boolean(connectorError) || undefined}
                          disabled={selectingGroup}
                          rows={6}
                          value={customGroupNameDraft}
                          onChange={(e) => {
                            setCustomGroupNameDraft(e.target.value);
                            setConnectorError('');
                          }}
                          placeholder="每行粘贴一个妙记链接"
                          style={{ borderColor: 'var(--se-divider)' }}
                          className="block w-full resize-none rounded-[12px] border bg-transparent px-3 py-2 text-[13.5px] leading-[1.6] text-primary outline-none focus:border-[var(--alpha-30)]"
                        />
                      )}
                      {!bindsFeishu && (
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
                      )}
                      {isFeishuMinutes ? (
                        <div className="h-8 overflow-y-auto text-[12px] leading-4 text-danger">
                          {connectorError && <p role="alert">{connectorError}</p>}
                        </div>
                      ) : isFeishuMeeting && connectorError && (
                        <p role="alert" className="text-[12px] text-danger">{connectorError}</p>
                      )}
                      {bindsFeishu && (
                        <div className="flex justify-end">
                          <Button
                            variant="solid"
                            color="primary"
                            size="sm"
                            pill={false}
                            disabled={selectingGroup || (isFeishuMinutes ? !customGroupNameDraft.trim() : !selectedMeetings.length)}
                            onClick={isFeishuMinutes ? handleSubmitFeishuMinutes : () => void handleBindFeishuMeetings(selectedMeetings)}
                          >
                            添加来源{isFeishuMeeting && selectedMeetings.length ? `（${selectedMeetings.length}）` : ''}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : !activeChannel ? (
                /* 群聊渠道选择（跨软件 / 非跨软件扩展入口） */
                <div className="mt-3 space-y-1.5">
                  {GROUP_CONNECTOR_CHANNELS.filter((ch) => isAdmin || ch.platform === 'feishu').map((ch) => (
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
                    {isFeishuPicker ? (
                      feishuGroups ? (
                        <>
                          没找到要接入的群聊？请先
                          <a
                            className="text-[var(--se-link-color)] hover:underline"
                            href={`https://applink.feishu.cn/client/bot/open?appId=${encodeURIComponent(feishuGroups.appId)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            在飞书群内添加机器人
                          </a>
                          。
                          <br />
                          添加后，群聊列表将自动更新。
                        </>
                      ) : '正在核对飞书连接'
                    ) : activeChannel.slotHint}
                  </div>
                  {isFeishuPicker && (connectorError || directoryError) && (
                    <p role="status" className="text-[12px] text-danger">{connectorError || directoryError}</p>
                  )}

                  {activeChannel.platform !== 'internal' && (
                    <div
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="h-[188px] overflow-y-auto overscroll-contain rounded-[12px] border"
                    >
                      {platformGroups.length === 0 ? (
                        <div className="flex h-full items-center justify-center px-4 text-center text-[12.5px] text-tertiary">
                          {isFeishuPicker
                            ? directoryError ? '群列表暂不可用'
                              : feishuGroups?.ready ? '暂无可关联的飞书群' : '飞书群名单正在同步…'
                            : `当前暂无已同步的${activeChannel.platformLabel}群，可在下方模拟接入新群`}
                        </div>
                      ) : (
                        platformGroups.map((g) => {
                          const boundTo = groupBoundProjectMap.get(g.id);
                          const alreadyAdded = !isPrimary && activeSourceGroupRefSet.has(g.id);
                          const isCurrentPrimary = isPrimary && activePrimaryId === g.id;
                          const isSelectedSource = isFeishuSourcePicker && selectedSources.some((item) => item.id === g.id);
                          const disabled = (isPrimary && Boolean(boundTo) && !isCurrentPrimary) || alreadyAdded || selectingGroup;

                          return (
                            <button
                              key={g.id}
                              type="button"
                              disabled={disabled}
                              aria-pressed={isFeishuSourcePicker ? isSelectedSource : undefined}
                              onClick={() => {
                                if (isFeishuSourcePicker) {
                                  setSelectedFeishuSources((prev) => prev.some((item) => item.id === g.id)
                                    ? prev.filter((item) => item.id !== g.id) : [...prev, g]);
                                  return;
                                }
                                setSelectingGroup(true);
                                void handleSelectConnectedGroup(g)
                                  .catch((error) => setConnectorError(error instanceof ApiError && error.code
                                    ? projectCreationReason(error.code)
                                    : '群聊关联失败，请确认 Bot 已入群且该群未被占用。'))
                                  .finally(() => setSelectingGroup(false));
                              }}
                              style={{
                                borderColor: 'var(--se-divider)',
                                backgroundColor: isCurrentPrimary || isSelectedSource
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
                                {boundTo ? (
                                  <div className="truncate text-[11px] text-tertiary" title={boundTo.name}>
                                    已绑定 · {boundTo.name}
                                  </div>
                                ) : g.isMultiProject && (
                                  <div className="text-[11px] text-tertiary">跨项目群</div>
                                )}
                              </div>
                              <span className="flex shrink-0 items-center gap-2 text-[11.5px] text-tertiary">
                                {isSelectedSource && <Check className="size-[14px] text-primary" />}
                                {alreadyAdded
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

                  {isFeishuSourcePicker && (
                    <div className="flex justify-end">
                      <Button
                        variant="solid"
                        color="primary"
                        size="sm"
                        pill={false}
                        disabled={!selectedSources.length || selectingGroup}
                        onClick={() => {
                          setSelectingGroup(true);
                          setConnectorError('');
                          void handleAddDataSources(selectedSources.map(groupDataSource))
                            .catch(() => setConnectorError('数据来源保存失败，请检查群聊权限后重试。'))
                            .finally(() => setSelectingGroup(false));
                        }}
                      >
                        添加来源{selectedSources.length ? `（${selectedSources.length}）` : ''}
                      </Button>
                    </div>
                  )}

                  {/* 预留模拟回调输入：支持直接填入任意外部/内部新群名 */}
                  {!isFeishuPicker && <div className="flex items-center gap-2">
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
                  </div>}
                </div>
              )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
