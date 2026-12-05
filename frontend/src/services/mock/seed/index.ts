import type {
  AutomationMemoryPolicy,
  DocFolder,
  DocumentItem,
  ExternalChannelBinding,
  GroupChat,
  MeetingItem,
  PendingDecision,
  ProjectSpace,
} from '@/types/domain';
import { DEMO_SESSIONS, DEMO_SPACE_ITEMS, DEMO_TEAM, DEMO_USERS } from './demoSnapshot';

export const SEED_USERS = DEMO_USERS;
export const SEED_TEAMS = [DEMO_TEAM];
export const SEED_SPACE_ITEMS = DEMO_SPACE_ITEMS;
export const SEED_AI_SESSIONS = DEMO_SESSIONS;

export const SEED_ONBOARDING_PROMPTS = DEMO_SESSIONS.map((session) => ({
  id: session.id,
  tag: session.projectLabel ?? '项目问答',
  prompt: session.messages[0].content,
}));

export const SEED_PROJECTS: ProjectSpace[] = [
  {
    id: DEMO_TEAM.sharedProjectId!,
    name: '通用',
    code: 'GEN',
    isGeneral: true,
    description: '团队通用资料',
    badgeTone: 'neutral',
  },
  ...DEMO_TEAM.projects.map((project): ProjectSpace => ({
    id: project.id,
    name: project.name,
    code: project.id.replace(/^proj-/, '').toUpperCase(),
    description: project.description ?? '',
    badgeTone: 'pine',
  })),
];

export const SEED_GROUPS: GroupChat[] = DEMO_TEAM.externalGroups.map((group) => {
  const projects = DEMO_TEAM.projects.filter((project) =>
    project.boundGroupIds.includes(group.id));
  return {
    id: group.id,
    name: group.groupName,
    projectIds: projects.map((project) => project.id),
    projectTag: projects.map((project) => project.name).join('、'),
    memberIds: [...group.memberUserIds],
    memberCount: group.memberCount,
    unreadCount: 0,
    botName: 'SuperEmployee',
    lastMessagePreview: '',
    lastActiveAt: '',
    messages: [],
  };
});

export const SEED_DECISIONS: PendingDecision[] = [];

export const SEED_FOLDERS: DocFolder[] = SEED_PROJECTS.map((project) => ({
  id: project.id,
  name: project.name,
  projectId: project.id,
  parentId: null,
}));

export const SEED_DOCUMENTS: DocumentItem[] = DEMO_SPACE_ITEMS
  .filter((item) => item.type === 'document')
  .map((item) => ({
    id: item.id,
    folderId: item.projectId,
    projectId: item.projectId,
    title: item.title,
    content: item.content,
    lifecycleStatus: 'active',
    version: '',
    visibilityLabel: item.tags.join('、'),
    ingestState: item.ingestState,
    updatedAt: item.updatedAt,
  }));

export const SEED_MEETINGS: MeetingItem[] = DEMO_SPACE_ITEMS
  .filter((item) => item.type === 'meeting')
  .map((item) => ({
    id: item.id,
    projectId: item.projectId,
    projectName: item.tags[0] ?? '',
    title: item.title,
    heldAt: item.updatedAt,
    durationLabel: '',
    participants: [],
    minutesState: 'generated',
    rawTranscript: item.content,
  }));

export const SEED_EXTERNAL_BINDINGS: ExternalChannelBinding[] = DEMO_TEAM.projects.flatMap((project) => {
  const group = DEMO_TEAM.externalGroups.find((entry) =>
    entry.platform === 'feishu' && project.boundGroupIds.includes(entry.id));
  if (!group) return [];
  return [{
    id: group.id,
    platform: 'feishu',
    platformLabel: '飞书',
    accountName: 'SuperEmployee',
    connected: false,
    mappedProjectId: project.id,
    mappedProjectName: project.name,
    channelName: group.groupName,
    capabilities: { inboundSync: true, outboundQa: true, outboundFileSend: true },
    lastSyncAt: '',
  }];
});

export const SEED_AUTOMATION_POLICY: AutomationMemoryPolicy = {
  delegationLevel: 'strict_confirm',
  memoryAdaptationSummary: '',
  autoApplyLowRiskDocs: false,
  digestFrequency: 'off',
  enabledMemoryProjectIds: [],
};
