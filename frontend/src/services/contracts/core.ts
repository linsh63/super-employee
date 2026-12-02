import type {
  AiMessage,
  AiSession,
  AuthSession,
  DocFolder,
  DocumentItem,
  GroupChat,
  MeetingItem,
  PendingDecision,
  ProjectSpace,
  SpaceItem,
  SpaceTagGroups,
  SpaceTagScope,
  UserProfile,
} from '@/types/domain';

/**
 * 核心实连区服务契约（Core Contracts）
 * 后续对接 Python FastAPI 后端时，仅替换此契约对应的 ApiService 实现即可，UI 组件零改动。
 */
export interface IAuthService {
  listDemoUsers(): Promise<UserProfile[]>;
  bootstrapSession(preferredRoleId?: string): Promise<AuthSession>;
  switchDemoUser(userId: string): Promise<AuthSession>;
  loginWithCredentials(username: string, password: string): Promise<AuthSession>;
  logout(): Promise<void>;
}

export interface IWorkspaceService {
  listProjects(userId: string): Promise<ProjectSpace[]>;
}

export interface IChatService {
  listSessions(userId: string): Promise<AiSession[]>;
  listOnboardingPrompts(userId: string): Promise<Array<{ id: string; tag: string; prompt: string }>>;
  askQuestion(params: {
    userId: string;
    sessionId: string;
    content: string;
  }): Promise<AiMessage>;
  renameSession(sessionId: string, title: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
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

export interface ISpaceService {
  listItems(userId: string): Promise<SpaceItem[]>;
  listTags(userId: string): Promise<SpaceTagGroups>;
  createTag(tag: string, scope: SpaceTagScope): Promise<string>;
  renameTag(oldTag: string, newTag: string, scope: SpaceTagScope): Promise<void>;
  deleteTag(tag: string, scope: SpaceTagScope): Promise<void>;
  createDocument(params: {
    userId: string;
    title: string;
    content: string;
    tags?: string[];
    personalTags?: string[];
  }): Promise<SpaceItem>;
  uploadFile(params: {
    userId: string;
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
  }): Promise<SpaceItem>;
  renameItem(itemId: string, title: string): Promise<void>;
  updateItemTags(
    itemId: string,
    payload: { tags: string[]; personalTags: string[] },
  ): Promise<void>;
  deleteItem(itemId: string): Promise<void>;
}

export interface ICoreServices {
  auth: IAuthService;
  workspace: IWorkspaceService;
  chat: IChatService;
  messages: IMessageService;
  decisions: IDecisionService;
  documents: IDocumentService;
  meetings: IMeetingService;
  space: ISpaceService;
}
