import type {
  AiMessage,
  AiSession,
  ChatStreamUpdate,
  AuthSession,
  DocFolder,
  DocumentItem,
  GroupChat,
  MeetingItem,
  PendingDecision,
  ProjectDataSource,
  ProjectSpace,
  ScheduledDecision,
  ScheduledDecisionChoice,
  SpaceItem,
  SpaceTagGroups,
  SpaceTagScope,
  TeamProject,
  TeamRole,
  TeamWorkspace,
  UserProfile,
} from '@/types/domain';

/**
 * 核心实连区服务契约（Core Contracts）
 * 后续对接 Python FastAPI 后端时，仅替换此契约对应的 ApiService 实现即可，UI 组件零改动。
 */
export interface AuthRuntimeConfig {
  auth_mode: 'feishu' | 'password';
  feishu_enabled: boolean;
  password_login_enabled: boolean;
  feishu_app_id?: string | null;
}

export interface FeishuDeviceStartResult {
  provider: string;
  device_code: string;
  user_code: string;
  verification_url: string;
  verification_uri_complete: string;
  expires_in: number;
  interval: number;
}

export interface FeishuDevicePollResult {
  status: 'authorization_pending' | 'approved';
  slow_down?: boolean;
  session?: AuthSession;
}

export interface IAuthService {
  workspaceRevisions?(): Promise<{ access: number; team: number; content: number; schedule?: number }>;
  accessRevision?(): Promise<number>;
  getAuthConfig?(): Promise<AuthRuntimeConfig>;
  startFeishuDeviceLogin?(): Promise<FeishuDeviceStartResult>;
  pollFeishuDeviceLogin?(deviceCode: string): Promise<FeishuDevicePollResult>;
  listDemoUsers(): Promise<UserProfile[]>;
  bootstrapSession(preferredRoleId?: string): Promise<AuthSession | null>;
  switchDemoUser(userId: string): Promise<AuthSession>;
  loginWithCredentials(username: string, password: string): Promise<AuthSession>;
  logout(): Promise<void>;
}

export interface IWorkspaceService {
  listProjects(userId: string): Promise<ProjectSpace[]>;
}

export interface IChatService {
  listSessions(userId: string, teamId?: string): Promise<AiSession[]>;
  listOnboardingPrompts(userId: string): Promise<Array<{ id: string; tag: string; prompt: string }>>;
  askQuestion(params: {
    userId: string;
    teamId?: string;
    sessionId: string;
    content: string;
    requestId?: string;
    signal?: AbortSignal;
    onUpdate?: (update: ChatStreamUpdate) => void;
  }): Promise<AiMessage>;
  cancelQuestion?(sessionId: string, teamId?: string, requestId?: string): Promise<void>;
  renameSession(sessionId: string, title: string, teamId?: string): Promise<void>;
  deleteSession(sessionId: string, teamId?: string): Promise<void>;
}

export interface IMessageService {
  listGroups(userId: string): Promise<GroupChat[]>;
}

export interface IDecisionService {
  listDecisions(userId: string): Promise<PendingDecision[]>;
}

export interface IDocumentService {
  listFolders(userId: string): Promise<DocFolder[]>;
  listDocuments(userId: string): Promise<DocumentItem[]>;
}

export interface IMeetingService {
  listMeetings(userId: string): Promise<MeetingItem[]>;
}

export interface NewExternalGroupInput {
  id: string;
  platform: 'feishu' | 'wechat' | 'qq' | 'internal';
  platformLabel: string;
  groupName: string;
  isMultiProject: boolean;
}

export interface ProjectCreateInput {
  name: string;
  description?: string;
  boundGroupIds: string[];
  dataSources?: ProjectDataSource[];
  newExternalGroups?: NewExternalGroupInput[];
}

export interface ProjectCreationRequest {
  id: string;
  status: 'pending' | 'running' | 'ready' | 'failed';
  project_id: string | null;
  error: string | null;
}

export interface FeishuCalendarDirectory {
  status: 'ready' | 'permission_required' | 'calendar_access_required' | 'unavailable';
  meetings: Array<{ meetingNumber: string; name: string; startsAt: string }>;
}

export interface ITeamService {
  listTeams(userId: string): Promise<TeamWorkspace[]>;
  listFeishuGroups?(teamId: string): Promise<{
    appId: string;
    ready: boolean;
    groups: Array<{ id: string; groupName: string; memberCount: number; isMultiProject: boolean }>;
  }>;
  listFeishuCalendarMeetings?(teamId: string): Promise<FeishuCalendarDirectory>;
  meetingSourceStates?(teamId: string, projectId: string): Promise<NonNullable<TeamProject['meetingSourceStates']>>;
  queueProject?(teamId: string, input: ProjectCreateInput): Promise<ProjectCreationRequest>;
  queueProjectSources?(teamId: string, projectId: string, sources: ProjectDataSource[],
    newExternalGroups: NewExternalGroupInput[]): Promise<ProjectCreationRequest>;
  projectRequest?(teamId: string, requestId: string): Promise<ProjectCreationRequest>;
  createTeam(params: {
    userId: string;
    name: string;
    description?: string;
  }): Promise<TeamWorkspace>;
  joinTeam(params: { userId: string; inviteCode: string }): Promise<TeamWorkspace>;
  renameTeam(teamId: string, name: string): Promise<void>;
  updateMemberRole(
    teamId: string,
    targetUserId: string,
    role: Extract<TeamRole, 'admin' | 'member'>,
  ): Promise<void>;
  removeMember(teamId: string, targetUserId: string): Promise<void>;
  createProject(
    teamId: string,
    params: ProjectCreateInput,
  ): Promise<TeamProject>;
  renameProject(teamId: string, projectId: string, name: string): Promise<void>;
  updateProject(
    teamId: string,
    projectId: string,
    params: { name: string; description?: string },
  ): Promise<void>;
  updateProjectGroups(
    teamId: string,
    projectId: string,
    boundGroupIds: string[],
    newExternalGroups?: NewExternalGroupInput[],
    expectedBoundGroupId?: string,
  ): Promise<void>;
  updateProjectDataSources(
    teamId: string,
    projectId: string,
    dataSources: ProjectDataSource[],
    newExternalGroups?: NewExternalGroupInput[],
    expectedDataSources?: ProjectDataSource[],
  ): Promise<void>;
  deleteProject(teamId: string, projectId: string): Promise<void>;
}

export interface ISpaceService {
  listItems(userId: string, teamId: string): Promise<SpaceItem[]>;
  getItem?(itemId: string): Promise<SpaceItem>;
  revision?(teamId: string): Promise<number>;
  listTags(userId: string, teamId: string): Promise<SpaceTagGroups>;
  findItemTeamId(itemId: string): Promise<string | null>;
  createTag(tag: string, scope: SpaceTagScope, teamId?: string): Promise<string>;
  renameTag(oldTag: string, newTag: string, scope: SpaceTagScope, teamId?: string): Promise<void>;
  deleteTag(tag: string, scope: SpaceTagScope, teamId?: string): Promise<void>;
  waitUntilReady?(itemId: string): Promise<SpaceItem>;
  createDocument(params: {
    userId: string;
    teamId: string;
    title: string;
    content: string;
    tags?: string[];
    personalTags?: string[];
  }): Promise<SpaceItem>;
  uploadFile(params: {
    userId: string;
    teamId: string;
    fileName: string;
    content: string;
    sizeBytes: number;
    tags?: string[];
    personalTags?: string[];
  }): Promise<{ item: SpaceItem; readyPromise: Promise<SpaceItem> }>;
  updateDocument(params: {
    itemId: string;
    userId: string;
    title: string;
    content: string;
    expectedRevision?: number;
  }): Promise<SpaceItem>;
  renameItem(itemId: string, title: string, expectedRevision?: number): Promise<void>;
  /**
   * 分别更新 Project 可见范围（tags）或个人标签（personalTags）。
   * 更新 tags 时由后端校验文档的协作权限和新增项目范围；personalTags 只影响当前成员。
   */
  updateItemTags(
    itemId: string,
    payload: { tags?: string[]; personalTags?: string[]; expectedRevision?: number },
  ): Promise<void>;
  deleteItem(itemId: string): Promise<void>;
}

export interface IScheduledService {
  disputeReview(reviewId: string, reason: string): Promise<{ review_id: string; replacement_review_id: string }>;
  listDecisions(teamId: string): Promise<ScheduledDecision[]>;
  getDecision(reviewId: string): Promise<ScheduledDecision>;
  voteDecision(
    reviewId: string,
    choice: ScheduledDecisionChoice,
    contentDigest: string,
  ): Promise<ScheduledDecision>;
  withdrawDecisionVote(
    reviewId: string,
    contentDigest?: string,
  ): Promise<ScheduledDecision>;
}

export interface ICoreServices {
  auth: IAuthService;
  workspace: IWorkspaceService;
  team: ITeamService;
  chat: IChatService;
  messages: IMessageService;
  decisions: IDecisionService;
  documents: IDocumentService;
  meetings: IMeetingService;
  space: ISpaceService;
  scheduled?: IScheduledService;
}
