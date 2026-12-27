export type RoleType = 'new_hire' | 'project_owner' | 'project_member';

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  department: string;
  avatarText: string;
  avatarTone: 'pine' | 'terracotta' | 'slate';
  roleType: RoleType;
  accessibleProjectIds: string[];
  ownedProjectIds: string[];
  accessRevision?: number;
  teamRevision?: number;
  contentRevision?: number;
  scheduleRevision?: number;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}

export interface ProjectSpace {
  id: string;
  name: string;
  role?: 'owner' | 'member';
  code: string;
  isGeneral?: boolean;
  description: string;
  badgeTone: 'neutral' | 'pine' | 'terracotta' | 'slate';
}

export type AnswerStatus =
  | 'answered'
  | 'needs_clarification'
  | 'pending_confirmation'
  | 'insufficient_evidence'
  | 'private_delivery';

export type CitationTargetType = 'group_message' | 'document' | 'meeting';

export interface EvidenceCitation {
  id: string;
  targetType: CitationTargetType;
  targetId: string;
  anchorId?: string;
  sourceTitle: string;
  snippet: string;
  sourceStage?: 'confirmed_decision' | 'published_document';
  projectName?: string;
  docVersion?: string;
}

export interface RegressionComparison {
  id: string;
  decisionId: string;
  ruleTitle: string;
  sampleQuestion: string;
  beforeAnswer: {
    content: string;
    versionLabel: string;
    citations: EvidenceCitation[];
  };
  afterAnswer: {
    content: string;
    versionLabel: string;
    citations: EvidenceCitation[];
  };
  verifiedAt: string;
}

export type AiSessionCategory = 'general' | 'private_delivery' | 'regression';

/** 横向交错时间线数据契约（供 Chat 回答按需挂载，后端适配直接返回此结构即可） */
export type TimelineTone = 'coral' | 'blue' | 'green' | 'amber' | 'neutral';

export interface TimelineLegendItem {
  key: string;
  label: string;
  tone: TimelineTone;
}

export interface TimelineEventItem {
  id: string;
  date: string;
  title: string;
  subtitle?: string;
  /** 对应 legend.key；未传或未命中时按 neutral 单色渲染 */
  categoryKey?: string;
  /** 可选：关联本条回答 citations[].id，点击卡片可直接联动右侧 Sources 查看原文 */
  citationId?: string;
}

export interface AiTimelineBlock {
  title: string;
  /** 可选图例：为空或不传则不显示图例并采用统一中性单色 */
  legend?: TimelineLegendItem[];
  events: TimelineEventItem[];
}

export interface ChatProgress {
  stage: string;
  status: string;
  project_count?: number;
  evidence_count?: number;
  request_type?: string;
  needs_clarification?: boolean;
  source_names?: string[];
  tool_name?: string;
  elapsed_ms?: number;
  ok?: boolean;
  error_code?: string;
  step?: number;
}

export type AnswerPartRole = 'conclusion' | 'point' | 'analysis';
export interface ChatAnswerPart {
  text: string;
  citationIds: string[];
  role?: AnswerPartRole;
}

export type ChatStreamUpdate =
  | ({ type: 'progress' } & ChatProgress)
  | { type: 'title'; title: string }
  | { type: 'delta'; text: string }
  | { type: 'summary'; text: string }
  | ({ type: 'part'; citations: EvidenceCitation[] } & ChatAnswerPart)
  | { type: 'cancelled'; reason?: string }
  | { type: 'reset' };

export interface AiMessage {
  id: string;
  renderKey?: string;
  workStartedAt?: number;
  numberedDraft?: boolean;
  role: 'user' | 'assistant';
  content: string;
  summary?: string;
  createdAt: string;
  dateGroupLabel?: string;
  originTag?: string;
  isPending?: boolean;
  taskId?: string;
  workedDuration?: string;
  thoughtSummary?: string;
  progress?: ChatProgress[];
  answerStatus?: AnswerStatus;
  citations?: EvidenceCitation[];
  answerParts?: ChatAnswerPart[];
  timeline?: AiTimelineBlock;
  regression?: RegressionComparison;
}

export interface AiSession {
  id: string;
  title: string;
  category: AiSessionCategory;
  projectLabel?: string;
  updatedAt: string;
  ownerUserId: string;
  messages: AiMessage[];
}

export type GroupMessageKind =
  | 'user_text'
  | 'bot_pending'
  | 'bot_public_answer'
  | 'bot_redacted_notice'
  | 'bot_change_hint';

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderAvatarText?: string;
  isBot: boolean;
  kind: GroupMessageKind;
  content: string;
  createdAt: string;
  taskId?: string;
  answerStatus?: AnswerStatus;
  citations?: EvidenceCitation[];
  /**
   * 仅当 kind === 'bot_redacted_notice' 时存在。
   * 严格禁止在此对象中携带敏感项目名或文档标题，杜绝侧信道泄露。
   */
  redactedMeta?: {
    requesterUserId: string;
    targetAiSessionId: string;
  };
  linkedDecisionId?: string;
}

export interface GroupChat {
  id: string;
  name: string;
  projectIds: string[];
  projectTag: string;
  memberIds: string[];
  memberCount: number;
  unreadCount: number;
  botName: string;
  lastMessagePreview: string;
  lastActiveAt: string;
  messages: GroupMessage[];
}

export type DecisionKind = 'owner_approval' | 'member_ack';
export type DecisionStatus = 'pending' | 'approved' | 'rejected' | 'acknowledged';

export interface AffectedDocRef {
  docId: string;
  docTitle: string;
  targetVersion: string;
}

export interface PendingDecision {
  id: string;
  kind: DecisionKind;
  projectId: string;
  projectName: string;
  title: string;
  summary: string;
  changeSource: {
    channel: 'group_chat' | 'meeting' | 'document' | 'external';
    channelLabel: string;
    citation: EvidenceCitation;
  };
  status: DecisionStatus;
  targetUserIds: string[];
  affectedDocs: AffectedDocRef[];
  regressionSessionId?: string;
  createdAt: string;
  resolvedAt?: string;
}

export type DocLifecycleStatus = 'active' | 'pending_review' | 'outdated';

export interface DocFolder {
  id: string;
  name: string;
  projectId: string;
  parentId: string | null;
}

export interface DocumentItem {
  id: string;
  folderId: string;
  projectId: string;
  title: string;
  content: string;
  lifecycleStatus: DocLifecycleStatus;
  version: string;
  visibilityLabel: string;
  ingestState: 'ready' | 'processing' | 'failed';
  lastRevisedByBotNote?: string;
  updatedAt: string;
}

export interface MeetingItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  heldAt: string;
  durationLabel: string;
  participants: string[];
  minutesState: 'not_generated' | 'generating' | 'generated';
  rawTranscript: string;
  minutesFile?: {
    summary: string;
    keyDecisions: Array<{ id: string; text: string }>;
    actionItems: Array<{ id: string; owner: string; text: string }>;
    extractedDecisionIds: string[];
  };
}

export interface ExternalChannelBinding {
  id: string;
  platform: 'feishu' | 'wechat' | 'qq' | 'external_meeting';
  platformLabel: string;
  accountName: string;
  connected: boolean;
  mappedProjectId: string;
  mappedProjectName: string;
  channelName: string;
  capabilities: {
    inboundSync: boolean;
    outboundQa: boolean;
    outboundFileSend: boolean;
  };
  lastSyncAt: string;
}

export type DelegationLevel = 'strict_confirm' | 'tiered_auto' | 'progressive_trusted';

export interface AutomationMemoryPolicy {
  delegationLevel: DelegationLevel;
  memoryAdaptationSummary: string;
  autoApplyLowRiskDocs: boolean;
  digestFrequency: 'daily' | 'weekly' | 'off';
  enabledMemoryProjectIds: string[];
}

export type AsyncTaskType =
  | 'ai_qa'
  | 'group_change_detect'
  | 'doc_ingest'
  | 'meeting_minutes_gen'
  | 'owner_confirm_patrol';

export interface AsyncTaskRecord {
  id: string;
  type: AsyncTaskType;
  label: string;
  silent?: boolean;
  status: 'queued' | 'running' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
}

/** 团队与项目权限管理模型（Team -> Project -> 绑定外部群聊） */
export type TeamRole = 'owner' | 'admin' | 'member';
export type ExternalGroupPlatform = 'feishu' | 'wechat' | 'qq' | 'internal';

export interface TeamMember {
  userId: string;
  name: string;
  title: string;
  gender?: 'male' | 'female';
  avatarText: string;
  avatarColor: 'primary' | 'secondary' | 'success' | 'info' | 'discovery' | 'danger';
  role: TeamRole;
  joinedAt: string;
  phone?: string;
  email?: string;
  feishuId?: string;
  wechatId?: string;
}

export interface ExternalGroupBinding {
  id: string;
  platform: ExternalGroupPlatform;
  platformLabel: string;
  groupName: string;
  memberCount: number;
  /** 群内关联到的本系统团队成员 userId 列表 */
  memberUserIds: string[];
  /** true 表示跨项目/多项目群，仅同步记录，不具备单一项目权限效力 */
  isMultiProject: boolean;
}

/** 项目多源数据接入类型（后续与 Bot 及后端外部接入流程联调扩展） */
export type ProjectDataSourceKind = 'group_chat' | 'document' | 'meeting';

export interface ProjectDataSource {
  id: string;
  kind: ProjectDataSourceKind;
  /** 来源渠道标识，如 feishu / wechat / feishu_doc / feishu_minutes / tencent_meeting / internal */
  provider: string;
  providerLabel: string;
  name: string;
  /** 关联外部资源 ID（如群聊 ID、文档库 ID、会议通道 ID，待后端联调） */
  externalRefId?: string;
}

export interface TeamProject {
  id: string;
  teamId: string;
  name: string;
  description?: string;
  /** 1 对 1 主权限群 ID（必填，决定项目成员可见范围，单个项目严格绑定一个主群） */
  boundGroupIds: string[];
  primaryGroupState?: { status: 'active' | 'bot_removed' | 'disbanded' | 'unavailable'; reason: string | null };
  sourceStates?: Record<string, { status: 'active' | 'bot_removed' | 'disbanded' | 'unavailable'; reason: string | null }>;
  meetingSourceStates?: Record<string, MeetingSourceState>;
  /** 可选多源数据来源（群聊 / 文档 / 会议，待与 Bot 及后端外部接入联调） */
  dataSources?: ProjectDataSource[];
  createdAt: string;
}

export interface MeetingSourceState {
  status: 'waiting' | 'joining' | 'recording' | 'processing' | 'indexing' | 'ready' | 'failed' | 'unavailable';
  reason: string | null;
  title?: string;
  startsAt?: number;
}

export interface TeamWorkspace {
  id: string;
  sharedProjectId?: string;
  name: string;
  inviteCode: string;
  description?: string;
  members: TeamMember[];
  projects: TeamProject[];
  externalGroups: ExternalGroupBinding[];
  createdAt: string;
}

/** 团队空间（Space）统一事实条目模型：天然混排、无审核状态流，Project 决定可见范围，Tag 为个人标签 */
export type SpaceItemType = 'document' | 'meeting' | 'group_chat';
export type SpaceSourceKind = 'manual' | 'upload' | 'external_auto';
export type SpaceTagScope = 'team' | 'personal';

export interface SpaceTagGroups {
  team: string[];
  personal: string[];
}

export interface SpaceItem {
  revision?: number;
  id: string;
  sourceIds?: string[];
  archiveId?: string;
  archiveMessages?: Array<{ id: string; author: string; sentAt: string; text: string; sourceIds: string[] }>;
  editable?: boolean;
  assignable?: boolean;
  /** 所属团队 ID */
  teamId: string;
  type: SpaceItemType;
  title: string;
  content: string;
  /** 兼容历史字段（主权限过滤由 teamId + tags 项目边界决定） */
  projectId: string;
  /** 关联的可见范围列表：默认空数组（未分配）；包含「通用」表示全员可见；包含项目名表示参与任一所选项目的成员可见 */
  tags: string[];
  /** 个人私有标签（不影响可见范围权限） */
  personalTags: string[];
  sourceKind: SpaceSourceKind;
  /** 贡献者或自动同步来源名称，例如「沈明远」「飞书群同步」 */
  authorName: string;
  speakerNames?: Record<string, string>;
  originScopeTag?: string;
  originScopeTags?: string[];
  messageHeader?: { author: string; sentAt: string };
  authorAvatarText: string;
  authorAvatarColor: 'primary' | 'secondary' | 'success' | 'info' | 'discovery' | 'danger';
  sourceDetail: string;
  sizeLabel: string;
  updatedAt: string;
  updatedOrder: number;
  ingestState: 'ready' | 'processing' | 'failed';
}

/** Scheduled 模块：机器人自动识别的项目待决议事项（赞同 - 反对 >= approvalThreshold 自动通过） */
export type ScheduledDecisionChoice = 'approve' | 'reject';
export type ScheduledDecisionStatus = 'pending' | 'approved' | 'rejected' | 'superseded';
export type ScheduledDecisionSourceKind = 'group_chat' | 'meeting' | 'document' | 'auto_rule';

export interface ScheduledDecisionVote {
  userId: string;
  userName: string;
  avatarText: string;
  avatarColor: TeamMember['avatarColor'];
  choice: ScheduledDecisionChoice;
  votedAt: string;
}

export interface ScheduledImpactWarning {
  sourceId: string;
  name?: string;
  summary: string;
  hopDistance?: number;
}

export interface ScheduledDecision {
  id: string;
  teamId: string;
  projectId: string;
  projectName: string;
  title: string;
  summary: string;
  sourceKind: ScheduledDecisionSourceKind;
  sourceLabel: string;
  sourceTitle: string;
  sourceSnippet: string;
  sourceSpaceItemId?: string;
  /** 通过阈值：赞同数 - 反对数 >= approvalThreshold（默认 2） */
  approvalThreshold: number;
  status: ScheduledDecisionStatus;
  votes: ScheduledDecisionVote[];
  createdAt: string;
  resolvedAt?: string;
  /** 以下字段在真实后端 API 模式下填充 */
  contentDigest?: string;
  sourceId?: string;
  agreeCount?: number;
  opposeCount?: number;
  netVotes?: number;
  myVote?: ScheduledDecisionChoice | null;
  evidenceCount?: number;
  candidateStatus?: string | null;
  candidateIndexed?: boolean;
  publishedSourceId?: string | null;
  approvalMode?: 'manual_vote' | 'auto_policy';
  policyId?: string | null;
  autoApprovalState?: string | null;
  disputedAt?: string | null;
  disputedBy?: string | null;
  disputeReason?: string | null;
  impactWarnings?: ScheduledImpactWarning[];
  /** 若该条决议对应 Bot 自动规则（提权审批或已生效规则），关联策略元信息 */
  rulePolicy?: {
    id: string;
    projectId: string;
    authorizedUserName: string;
    status: 'proposed' | 'active' | 'paused' | 'tripped' | 'rejected' | 'revoked';
    live: boolean;
    replayTruePositive?: number;
  };
}

/** Scheduled 模块：成员配置的定时任务（定时提醒 / 定时周报 / 变更监测 / 自定义） */
export type ScheduledTaskKind = 'reminder' | 'digest' | 'monitor' | 'custom';
export type ScheduledTaskFrequency =
  | 'interval'
  | 'daily'
  | 'weekdays'
  | 'weekly'
  | 'custom'
  | 'once'
  | 'monthly'
  | 'monitoring';
export type ScheduledTaskStatus = 'active' | 'paused' | 'completed';
export type ScheduledDeliveryChannel = 'feishu_group' | 'space_doc' | 'in_app';

export interface ScheduledTaskRun {
  id: string;
  ranAt: string;
  status: 'succeeded' | 'skipped' | 'failed';
  summary: string;
}

export interface ScheduledTask {
  id: string;
  teamId: string;
  projectId: string | null;
  projectName: string;
  title: string;
  kind: ScheduledTaskKind;
  frequency: ScheduledTaskFrequency;
  weekday?: number;
  dayOfMonth?: number;
  onceDate?: string;
  intervalMinutes?: number;
  timeOfDay: string;
  prompt: string;
  deliveryChannel: ScheduledDeliveryChannel;
  status: ScheduledTaskStatus;
  nextRunLabel: string;
  createdByUserId: string;
  createdByName: string;
  createdAt: string;
  recentRuns: ScheduledTaskRun[];
}
