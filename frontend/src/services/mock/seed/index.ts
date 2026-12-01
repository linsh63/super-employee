import type {
  AiSession,
  AutomationMemoryPolicy,
  DocFolder,
  DocumentItem,
  ExternalChannelBinding,
  GroupChat,
  MeetingItem,
  PendingDecision,
  ProjectSpace,
  UserProfile,
} from '@/types/domain';

/**
 * 可热替换的多项目并行占位样例数据（MockSeed）
 * 待用户提供真实多项目并行数据后，直接替换此目录数据即可，无需修改任何组件。
 */

export const SEED_USERS: UserProfile[] = [
  {
    id: 'user-newhire',
    name: '林小鱼',
    title: '新入职 · 运营专员',
    department: '增长与会员运营组',
    avatarText: '林',
    avatarTone: 'pine',
    roleType: 'new_hire',
    accessibleProjectIds: ['general', 'proj-xinghe'],
    ownedProjectIds: [],
  },
  {
    id: 'user-owner',
    name: '沈明远',
    title: '星河项目 Owner',
    department: '核心业务策略组',
    avatarText: '沈',
    avatarTone: 'terracotta',
    roleType: 'project_owner',
    accessibleProjectIds: ['general', 'proj-xinghe', 'proj-jiguang'],
    ownedProjectIds: ['proj-xinghe'],
  },
  {
    id: 'user-proj-b',
    name: '周叙白',
    title: '极光项目 · 产品经理',
    department: '新客活动项目组',
    avatarText: '周',
    avatarTone: 'slate',
    roleType: 'project_member',
    accessibleProjectIds: ['general', 'proj-jiguang'],
    ownedProjectIds: ['proj-jiguang'],
  },
];

export const SEED_PROJECTS: ProjectSpace[] = [
  {
    id: 'general',
    name: '通用知识',
    code: 'GEN',
    isGeneral: true,
    description: '全团队通用协作规范、入职指南与公共流程',
    badgeTone: 'neutral',
  },
  {
    id: 'proj-xinghe',
    name: '星河会员体系',
    code: 'XH',
    description: '高价值会员分级权益、补贴审批与留存策略',
    badgeTone: 'pine',
  },
  {
    id: 'proj-jiguang',
    name: '极光增长活动',
    code: 'JG',
    description: '拉新裂变活动规则、投放预算与渠道风控',
    badgeTone: 'terracotta',
  },
];

export const SEED_ONBOARDING_PROMPTS = [
  {
    id: 'ob-1',
    tag: '常规问答',
    prompt: '星河会员体系目前的单笔补贴审批门槛是多少？',
  },
  {
    id: 'ob-2',
    tag: '需要澄清',
    prompt: '补贴超额走审批要提前几天提交？',
  },
  {
    id: 'ob-3',
    tag: '规则冲突',
    prompt: '星河黑卡会员生日月还能叠加满减券吗？',
  },
  {
    id: 'ob-4',
    tag: '证据不足',
    prompt: 'Q1 海外渠道的联名返利比例定下来了吗？',
  },
];

export const SEED_AI_SESSIONS: AiSession[] = [
  {
    id: 'session-showcase-states',
    title: '星河会员补贴规则与新旧口径核对',
    category: 'general',
    projectLabel: '星河会员体系',
    updatedAt: '今天 14:28',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: '星河会员体系目前的单笔补贴审批门槛是多少？刚入职想核对一下现行标准。',
        createdAt: '14:20',
      },
      {
        id: 'm-2',
        role: 'assistant',
        content:
          '当前生效的标准为：**星河会员体系单笔补贴超过 ¥1,000 需提交总监审批**，¥1,000 及以下由项目组长直接通过即可。\n\n注意该标准仅适用于「星河会员体系」，极光增长活动的拉新补贴有独立额度，切勿混用。',
        createdAt: '14:20',
        answerStatus: 'answered',
        citations: [
          {
            id: 'cit-1',
            targetType: 'document',
            targetId: 'doc-xh-subsidy',
            anchorId: 'sec-threshold',
            sourceTitle: '星河会员补贴与审批规范 v1',
            snippet: '第三条：单笔用户补贴金额超过 ¥1,000（不含）时，须经业务总监线上审批后方可发放。',
            sourceStage: 'published_document',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
          {
            id: 'cit-2',
            targetType: 'meeting',
            targetId: 'mtg-xh-q4',
            anchorId: 'dec-1',
            sourceTitle: '11月星河会员策略双周会纪要',
            snippet: '决议 1：继续沿用单笔 ¥1,000 审批线至本月末，下月视大促复盘结果评估是否收紧。',
            projectName: '星河会员体系',
          },
        ],
      },
      {
        id: 'm-3',
        role: 'user',
        content: '那补贴超额走审批要提前几天提交？',
        createdAt: '14:23',
      },
      {
        id: 'm-4',
        role: 'assistant',
        content:
          '不同项目的审批 SLA 存在差异，为了避免给错口径，想先和你确认一下你问的是哪一个项目？\n\n- **星河会员体系**（常规会员补贴审批）\n- **极光增长活动**（大促加急活动预算审批）\n\n直接回复项目名称，我立刻为你调取对应现行规则。',
        createdAt: '14:23',
        answerStatus: 'needs_clarification',
      },
      {
        id: 'm-5',
        role: 'user',
        content: '星河黑卡会员生日月还能叠加满减券吗？我看老文档和最近群里说的不太一样。',
        createdAt: '14:25',
      },
      {
        id: 'm-6',
        role: 'assistant',
        content:
          '该规则目前存在**新旧口径冲突，尚待项目 Owner 拍板确认**：\n\n1. **现行文档口径（v1）**：允许黑卡生日礼遇与平台满减券叠加使用；\n2. **群聊最新提议（未生效）**：昨日群聊中提议下周起取消叠加，改为发放固定高额无门槛券。\n\n在沈明远（项目 Owner）于「待确定事项」正式确认前，请暂按现行文档 v1 口径对外执行。',
        createdAt: '14:26',
        answerStatus: 'pending_confirmation',
        citations: [
          {
            id: 'cit-3',
            targetType: 'document',
            targetId: 'doc-xh-vip',
            anchorId: 'sec-birthday',
            sourceTitle: '星河黑卡权益手册 v1',
            snippet: '黑卡会员生日当月可享 1 张专属礼遇券，支持与常规满减活动叠加。',
            sourceStage: 'published_document',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
          {
            id: 'cit-4',
            targetType: 'group_message',
            targetId: 'grp-xinghe',
            anchorId: 'gm-xh-2',
            sourceTitle: '星河会员策略群 · 昨日讨论',
            snippet: '下周起建议取消黑卡生日券叠加满减，统一换成 200 元无门槛券，等明远拍板。',
            projectName: '星河会员体系',
          },
        ],
      },
      {
        id: 'm-7',
        role: 'user',
        content: 'Q1 海外渠道的联名返利比例定下来了吗？',
        createdAt: '14:28',
      },
      {
        id: 'm-8',
        role: 'assistant',
        content:
          '当前知识库与你可访问的项目群聊、会议纪要中，**暂未检索到「Q1 海外渠道联名返利比例」的明确结论或草案**。\n\n为避免臆测，我暂不给出估算数值；你可以补充相关会议记录，或在对应项目群内发起讨论并由我跟踪落地。',
        createdAt: '14:28',
        answerStatus: 'insufficient_evidence',
      },
    ],
  },
  {
    id: 'session-private-delivery',
    title: '来自群聊：跨项目联调群的私密回答',
    category: 'private_delivery',
    projectLabel: '私密定向投递',
    updatedAt: '今天 11:05',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'pm-1',
        role: 'user',
        originTag: '来自群聊 · 跨项目联调群',
        content: '@Super Employee 星河核心商户的保底返佣阶梯具体怎么算？',
        createdAt: '11:05',
      },
      {
        id: 'pm-2',
        role: 'assistant',
        content:
          '由于「跨项目联调群」中包含无权查看星河内部商务条款的成员，完整内容已私密投递至你的个人会话：\n\n- **月 GMV 50万–200万**：保底返佣 **4.5%**\n- **月 GMV 200万以上**：保底返佣 **6.0%**，且次月 10 日前自动结算。\n\n你可以在下方直接继续私下追问，不会同步回原群聊。',
        createdAt: '11:05',
        answerStatus: 'private_delivery',
        citations: [
          {
            id: 'cit-5',
            targetType: 'document',
            targetId: 'doc-xh-subsidy',
            anchorId: 'sec-rebate',
            sourceTitle: '星河会员补贴与审批规范 v1（内部保密）',
            snippet: '核心商户月度 GMV 达 50 万起享 4.5% 保底返佣，达 200 万起升级为 6.0%。',
            sourceStage: 'published_document',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
        ],
      },
    ],
  },
];

export const SEED_GROUPS: GroupChat[] = [
  {
    id: 'grp-xinghe',
    name: '星河会员策略群',
    projectIds: ['proj-xinghe'],
    projectTag: '星河会员体系',
    memberIds: ['user-newhire', 'user-owner'],
    memberCount: 14,
    unreadCount: 2,
    botName: 'Super Employee',
    lastMessagePreview: 'Super Employee：已捕捉到潜在规则变动，已整理草案发给 Owner',
    lastActiveAt: '14:12',
    messages: [
      {
        id: 'gm-xh-1',
        groupId: 'grp-xinghe',
        senderId: 'user-owner',
        senderName: '沈明远',
        senderAvatarText: '沈',
        isBot: false,
        kind: 'user_text',
        content: '大家同步一下，大促复盘完发现小额补贴审批太分散了，下周起星河单笔补贴超过 ¥500 就需要总监审批，原来 ¥1,000 的老标准准备作废。',
        createdAt: '14:10',
      },
      {
        id: 'gm-xh-2',
        groupId: 'grp-xinghe',
        senderId: 'bot-team-pulse',
        senderName: 'Super Employee',
        isBot: true,
        kind: 'bot_change_hint',
        content: '已捕捉到「单笔补贴审批门槛：¥1,000 → ¥500」的潜在规则变更，已整理确认草案发送至项目 Owner 的「待确定事项」。',
        createdAt: '14:11',
        linkedDecisionId: 'dec-subsidy-500',
      },
    ],
  },
  {
    id: 'grp-cross',
    name: '跨项目联调群',
    projectIds: ['general', 'proj-xinghe', 'proj-jiguang'],
    projectTag: '跨项目协作',
    memberIds: ['user-newhire', 'user-owner', 'user-proj-b'],
    memberCount: 28,
    unreadCount: 0,
    botName: 'Super Employee',
    lastMessagePreview: 'Super Employee：回答涉及受限范围，已定向送达有权限成员',
    lastActiveAt: '11:05',
    messages: [
      {
        id: 'gm-cr-1',
        groupId: 'grp-cross',
        senderId: 'user-newhire',
        senderName: '林小鱼',
        senderAvatarText: '林',
        isBot: false,
        kind: 'user_text',
        content: '@Super Employee 星河核心商户的保底返佣阶梯具体怎么算？',
        createdAt: '11:04',
      },
      {
        id: 'gm-cr-2',
        groupId: 'grp-cross',
        senderId: 'bot-team-pulse',
        senderName: 'Super Employee',
        isBot: true,
        kind: 'bot_redacted_notice',
        content: '该回答涉及受限范围，为保障信息边界安全，完整结论与出处已定向送达有权限成员。',
        createdAt: '11:05',
        answerStatus: 'private_delivery',
        redactedMeta: {
          requesterUserId: 'user-newhire',
          targetAiSessionId: 'session-private-delivery',
        },
      },
    ],
  },
  {
    id: 'grp-jiguang',
    name: '极光增长活动群',
    projectIds: ['proj-jiguang'],
    projectTag: '极光增长活动',
    memberIds: ['user-owner', 'user-proj-b'],
    memberCount: 11,
    unreadCount: 1,
    botName: 'Super Employee',
    lastMessagePreview: '周叙白：双十二裂变邀请封顶奖励已确认 10 人上限',
    lastActiveAt: '昨天 18:40',
    messages: [
      {
        id: 'gm-jg-1',
        groupId: 'grp-jiguang',
        senderId: 'user-proj-b',
        senderName: '周叙白',
        senderAvatarText: '周',
        isBot: false,
        kind: 'user_text',
        content: '双十二裂变邀请封顶奖励已确认 10 人上限，风控侧已经同步上线校验。',
        createdAt: '昨天 18:40',
      },
    ],
  },
];

export const SEED_DECISIONS: PendingDecision[] = [
  {
    id: 'dec-subsidy-500',
    kind: 'owner_approval',
    projectId: 'proj-xinghe',
    projectName: '星河会员体系',
    title: '补贴审批门槛由 ¥1,000 收紧至 ¥500',
    summary: '星河会员策略群提出下周起将单笔补贴总监审批线从 ¥1,000 调整为 ¥500，旧标准作废。确认后新决议即时生效，后台将静默修订关联规范文档。',
    changeSource: {
      channel: 'group_chat',
      channelLabel: '群聊捕获',
      citation: {
        id: 'cit-dec-1',
        targetType: 'group_message',
        targetId: 'grp-xinghe',
        anchorId: 'gm-xh-1',
        sourceTitle: '星河会员策略群 · 沈明远发言',
        snippet: '下周起星河单笔补贴超过 ¥500 就需要总监审批，原来 ¥1,000 的老标准准备作废。',
      },
    },
    status: 'pending',
    targetUserIds: ['user-owner'],
    affectedDocs: [
      { docId: 'doc-xh-subsidy', docTitle: '星河会员补贴与审批规范', targetVersion: 'v2' },
    ],
    createdAt: '今天 14:11',
  },
  {
    id: 'dec-ack-general',
    kind: 'member_ack',
    projectId: 'general',
    projectName: '通用知识',
    title: '跨项目协作提单 SLA 已更新至 v3',
    summary: '紧急需求响应时效由 24 小时调整为 12 小时内首响；新规已正式生效，请查阅后确认知悉。',
    changeSource: {
      channel: 'meeting',
      channelLabel: '会议纪要',
      citation: {
        id: 'cit-dec-2',
        targetType: 'meeting',
        targetId: 'mtg-xh-q4',
        anchorId: 'dec-2',
        sourceTitle: '11月跨项目周会纪要',
        snippet: '紧急跨组协防工单统一要求 12 小时内首响并明确接口人。',
      },
    },
    status: 'pending',
    targetUserIds: ['user-newhire', 'user-proj-b'],
    affectedDocs: [
      { docId: 'doc-gen-onboarding', docTitle: '新员工协作与提单手册', targetVersion: 'v3' },
    ],
    createdAt: '昨天 17:30',
  },
];

export const SEED_FOLDERS: DocFolder[] = [
  { id: 'fld-general', name: '通用知识', projectId: 'general', parentId: null },
  { id: 'fld-xinghe', name: '星河会员体系', projectId: 'proj-xinghe', parentId: null },
  { id: 'fld-xinghe-rules', name: '现行策略规则', projectId: 'proj-xinghe', parentId: 'fld-xinghe' },
  { id: 'fld-jiguang', name: '极光增长活动', projectId: 'proj-jiguang', parentId: null },
];

export const SEED_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-gen-onboarding',
    folderId: 'fld-general',
    projectId: 'general',
    title: '新员工协作与提单手册',
    content: '# 新员工协作与提单手册\n\n## 1. 跨项目提单响应时效\n紧急需求须在 **12 小时内** 完成首响并指派明确接口人。\n\n## 2. 提问建议\n不确定规则归属哪个项目时，可直接在「AI 会话」向 Super Employee 核对现行生效口径。',
    lifecycleStatus: 'active',
    version: 'v3',
    visibilityLabel: '全员可见',
    ingestState: 'ready',
    lastRevisedByBotNote: '昨日由 Super Employee 依据已确认决议同步更新至 v3',
    updatedAt: '昨天 17:35',
  },
  {
    id: 'doc-xh-subsidy',
    folderId: 'fld-xinghe-rules',
    projectId: 'proj-xinghe',
    title: '星河会员补贴与审批规范',
    content: '# 星河会员补贴与审批规范\n\n## 审批门槛\n第三条：单笔用户补贴金额超过 **¥1,000**（不含）时，须经业务总监线上审批后方可发放。\n\n## 核心商户保底返佣（内部保密）\n月 GMV 50万–200万享 4.5% 保底返佣；200万以上升级为 6.0%。',
    lifecycleStatus: 'active',
    version: 'v1',
    visibilityLabel: '仅星河项目成员',
    ingestState: 'ready',
    updatedAt: '11月18日',
  },
  {
    id: 'doc-xh-vip',
    folderId: 'fld-xinghe-rules',
    projectId: 'proj-xinghe',
    title: '星河黑卡权益手册',
    content: '# 星河黑卡权益手册\n\n## 生日月礼遇\n黑卡会员生日当月可享 1 张专属礼遇券，当前版本支持与常规满减活动叠加。',
    lifecycleStatus: 'pending_review',
    version: 'v1',
    visibilityLabel: '仅星河项目成员',
    ingestState: 'ready',
    updatedAt: '11月10日',
  },
  {
    id: 'doc-jg-growth',
    folderId: 'fld-jiguang',
    projectId: 'proj-jiguang',
    title: '极光双十二裂变投放规则',
    content: '# 极光双十二裂变投放规则\n\n## 邀请封顶机制\n单用户活动期间最多领取 10 位新客邀请奖励，超额部分不计入返现池。',
    lifecycleStatus: 'active',
    version: 'v2',
    visibilityLabel: '仅极光项目成员',
    ingestState: 'ready',
    updatedAt: '昨天 19:00',
  },
];

export const SEED_MEETINGS: MeetingItem[] = [
  {
    id: 'mtg-xh-pending',
    projectId: 'proj-xinghe',
    projectName: '星河会员体系',
    title: '星河 12 月会员权益与风控对齐会',
    heldAt: '今天 10:30',
    durationLabel: '42 分钟',
    participants: ['沈明远', '林小鱼', '运营策略组'],
    minutesState: 'not_generated',
    rawTranscript:
      '[10:32 沈明远] 各位，今天主要过两件事。第一是黑卡生日礼遇，之前允许和满减券叠加导致毛利偏低，下周一起统一改为发一张 200 元无门槛专属券，不再叠加满减。\n[10:45 林小鱼] 收到，那客服侧的 QA 文档也要一起改。\n[10:48 沈明远] 对，会后让 Super Employee 把决议拆出来给我确认一下就行。',
  },
  {
    id: 'mtg-xh-q4',
    projectId: 'proj-xinghe',
    projectName: '星河会员体系',
    title: '11月星河会员策略双周会',
    heldAt: '11月24日 15:00',
    durationLabel: '55 分钟',
    participants: ['沈明远', '产品组', '风控组'],
    minutesState: 'generated',
    rawTranscript: '历史会议原始转写记录已归档。',
    minutesFile: {
      summary: '复盘了 11 月星河会员复购率与补贴成本，明确月末前维持现行审批线，并同步跨项目紧急响应 SLA 升级至 12 小时。',
      keyDecisions: [
        { id: 'dec-1', text: '单笔补贴 ¥1,000 总监审批门槛继续沿用至本月末，下月复盘后再决定是否收紧。' },
        { id: 'dec-2', text: '紧急跨项目协防工单首响 SLA 统一由 24 小时缩短为 12 小时。' },
      ],
      actionItems: [
        { id: 'act-1', owner: '沈明远', text: '月底前拉齐 12 月补贴预算上限' },
      ],
      extractedDecisionIds: ['dec-ack-general'],
    },
  },
];

export const SEED_EXTERNAL_BINDINGS: ExternalChannelBinding[] = [
  {
    id: 'ext-feishu-1',
    platform: 'feishu',
    platformLabel: '飞书 Bot',
    accountName: 'Super Employee · 星河协同助理',
    connected: true,
    mappedProjectId: 'proj-xinghe',
    mappedProjectName: '星河会员体系',
    channelName: '飞书群 · 星河外部合作同步群',
    capabilities: {
      inboundSync: true,
      outboundQa: true,
      outboundFileSend: true,
    },
    lastSyncAt: '5 分钟前',
  },
  {
    id: 'ext-wechat-1',
    platform: 'wechat',
    platformLabel: '微信账号',
    accountName: '小脉助理（企业微信/微信）',
    connected: true,
    mappedProjectId: 'proj-jiguang',
    mappedProjectName: '极光增长活动',
    channelName: '微信群 · 渠道代理沟通群',
    capabilities: {
      inboundSync: true,
      outboundQa: true,
      outboundFileSend: false,
    },
    lastSyncAt: '18 分钟前',
  },
  {
    id: 'ext-meeting-1',
    platform: 'external_meeting',
    platformLabel: '外部会议',
    accountName: '飞书妙记 / 腾讯会议自动参会',
    connected: true,
    mappedProjectId: 'proj-xinghe',
    mappedProjectName: '星河会员体系',
    channelName: '每周星河运营例会（自动录制接入）',
    capabilities: {
      inboundSync: true,
      outboundQa: false,
      outboundFileSend: false,
    },
    lastSyncAt: '今天 11:15',
  },
];

export const SEED_AUTOMATION_POLICY: AutomationMemoryPolicy = {
  delegationLevel: 'tiered_auto',
  memoryAdaptationSummary: '已学习近 14 天团队协作节奏与 18 次 Owner 采纳偏好：低风险增量文档可自动入库留痕，核心规则冲突保持人工拍板。',
  autoApplyLowRiskDocs: true,
  digestFrequency: 'daily',
  enabledMemoryProjectIds: ['general', 'proj-xinghe', 'proj-jiguang'],
};
