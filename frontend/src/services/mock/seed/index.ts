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
  SpaceItem,
  TeamWorkspace,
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
    accessibleProjectIds: ['general', 'proj-xinghe', 'proj-jiguang'],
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
    id: 'session-xinghe-timeline',
    title: '星河规则演进时间线',
    category: 'general',
    projectLabel: '星河会员体系',
    updatedAt: 'Today 14:20',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'tl-m-1',
        role: 'user',
        dateGroupLabel: 'Today 14:20',
        content: '帮我按时间线梳理一下星河会员补贴和黑卡规则最近的演进记录',
        createdAt: '14:20',
      },
      {
        id: 'tl-m-2',
        role: 'assistant',
        workedDuration: 'Worked for 6s',
        thoughtSummary: '已按时间顺序汇总 7 条跨来源事实（文档、会议纪要、群聊记录），点击节点可核对原文',
        timeline: {
          title: '星河会员规则演进 · 2026.11—12',
          legend: [
            { key: 'document', label: '文档', tone: 'blue' },
            { key: 'meeting', label: '会议纪要', tone: 'green' },
            { key: 'group_chat', label: '群聊记录', tone: 'coral' },
          ],
          events: [
            {
              id: 'ev-1',
              date: '2026.11.10',
              title: '黑卡权益手册发布',
              subtitle: '生日券支持叠加满减',
              categoryKey: 'document',
              citationId: 'cit-tl-vip',
            },
            {
              id: 'ev-2',
              date: '2026.11.18',
              title: '补贴审批规范入库',
              subtitle: '单笔超 ¥1,000 走总监审批',
              categoryKey: 'document',
              citationId: 'cit-tl-sub',
            },
            {
              id: 'ev-3',
              date: '2026.11.24',
              title: '策略双周会复盘',
              subtitle: '延续 ¥1,000 审批线至月末',
              categoryKey: 'meeting',
              citationId: 'cit-tl-q4',
            },
            {
              id: 'ev-4',
              date: '2026.12.01',
              title: '跨项目 SLA 更新',
              subtitle: '紧急响应缩短至 12 小时',
              categoryKey: 'document',
              citationId: 'cit-tl-sla',
            },
            {
              id: 'ev-5',
              date: '2026.12.02 10:30',
              title: '12月风控对齐会',
              subtitle: '黑卡拟改发 ¥200 无门槛券',
              categoryKey: 'meeting',
              citationId: 'cit-tl-mtg12',
            },
            {
              id: 'ev-6',
              date: '2026.12.02 14:10',
              title: '策略群提出收紧门槛',
              subtitle: '单笔超 ¥500 拟走总监审批',
              categoryKey: 'group_chat',
              citationId: 'cit-tl-grp',
            },
            {
              id: 'ev-7',
              date: '2026.12.02 14:15',
              title: '群内补充黑卡方案',
              subtitle: '取消叠加待下周例会再议',
              categoryKey: 'group_chat',
              citationId: 'cit-tl-grp',
            },
          ],
        },
        content:
          '采用横向时间轴、事件上下交错排列，按**信息来源类型**（文档 / 会议纪要 / 群聊记录）着色，保留全部 7 条事实记录。节点等距分布，点击任意卡片可在右侧 Sources 中核对对应原文，便于你自行判断最新口径。',
        createdAt: '14:20',
        answerStatus: 'answered',
        citations: [
          {
            id: 'cit-tl-vip',
            targetType: 'document',
            targetId: 'doc-xh-vip',
            sourceTitle: '星河黑卡权益手册.md',
            snippet: '黑卡会员生日当月可享 1 张专属礼遇券，支持与平台常规满减活动叠加使用。',
          },
          {
            id: 'cit-tl-sub',
            targetType: 'document',
            targetId: 'doc-xh-subsidy',
            sourceTitle: '星河会员补贴与审批规范.md',
            snippet: '第三条：单笔用户补贴金额超过 ¥1,000（不含）时，须经业务总监线上审批后方可发放。',
          },
          {
            id: 'cit-tl-q4',
            targetType: 'meeting',
            targetId: 'mtg-xh-q4',
            sourceTitle: '11月星河会员策略双周会纪要',
            snippet: '单笔补贴 ¥1,000 总监审批门槛继续沿用至本月末，下月复盘后再评估是否收紧。',
          },
          {
            id: 'cit-tl-sla',
            targetType: 'document',
            targetId: 'doc-gen-onboarding',
            sourceTitle: '新员工协作与提单手册.md',
            snippet: '紧急需求须在 12 小时内完成首次响应并指派明确接口人。',
          },
          {
            id: 'cit-tl-mtg12',
            targetType: 'meeting',
            targetId: 'mtg-xh-pending',
            sourceTitle: '星河 12 月会员权益与风控对齐会',
            snippet: '下周一起倾向改为发一张 200 元无门槛专属券，不再叠加满减。',
          },
          {
            id: 'cit-tl-grp',
            targetType: 'group_message',
            targetId: 'grp-xinghe',
            sourceTitle: '星河会员策略群 · 12月2日讨论归档',
            snippet: '下周起星河单笔补贴超过 ¥500 就需要总监审批，原来 ¥1,000 的老标准准备调整。',
          },
        ],
      },
    ],
  },
  {
    id: 'session-subsidy-rules',
    title: '星河会员补贴审批门槛核对',
    category: 'general',
    projectLabel: '星河会员体系',
    updatedAt: 'Today 11:01',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        dateGroupLabel: 'Today 11:01',
        content: '星河会员体系目前的单笔补贴审批门槛是多少？',
        createdAt: '11:01',
      },
      {
        id: 'm-2',
        role: 'assistant',
        workedDuration: 'Worked for 8s',
        thoughtSummary: '已回答 · 检索范围：通用知识、星河会员体系（命中现行规范 v1）',
        content:
          '当前生效的标准为：**单笔补贴超过 `¥1,000` 需提交总监审批**，`¥1,000` 及以下由项目组长直接通过即可。\n\n注意该标准仅适用于 `星河会员体系`，`极光增长活动` 的拉新补贴采用独立额度，不可混用。',
        createdAt: '11:01',
        answerStatus: 'answered',
        citations: [
          {
            id: 'cit-xh-1',
            targetType: 'document',
            targetId: 'doc-xh-subsidy',
            sourceTitle: '星河会员补贴与审批规范 (v1)',
            snippet:
              '第三条：单笔用户补贴金额超过 ¥1,000（不含）时，须经业务总监线上审批后方可发放；¥1,000 及以下由项目组长直接审批通过。',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
          {
            id: 'cit-xh-2',
            targetType: 'meeting',
            targetId: 'mtg-xh-q4',
            sourceTitle: '11月星河会员策略双周会纪要',
            snippet: '决议 1：继续沿用单笔 ¥1,000 总监审批线至本月末，下月视大促复盘结果评估是否收紧。',
            projectName: '星河会员体系',
          },
        ],
      },
      {
        id: 'm-3',
        role: 'user',
        content: '那补贴超额走审批要提前几天提交？',
        createdAt: '11:04',
      },
      {
        id: 'm-4',
        role: 'assistant',
        workedDuration: 'Worked for 4s',
        thoughtSummary: '需要澄清 · 命中多项目差异化 SLA，等待确认所属项目',
        content:
          '不同项目的审批提前量存在差异，想先确认你问的是哪一个项目：\n\n- `星河会员体系`：常规会员补贴审批\n- `极光增长活动`：大促加急预算审批\n\n直接回复项目名称即可，我马上给你对应现行规则。',
        createdAt: '11:04',
        answerStatus: 'needs_clarification',
      },
      {
        id: 'm-5',
        role: 'user',
        content: '星河黑卡会员生日月还能叠加满减券吗？',
        createdAt: '11:05',
      },
      {
        id: 'm-6',
        role: 'assistant',
        workedDuration: 'Worked for 14s',
        thoughtSummary: '待确认（存在冲突） · 现行文档 v1 与昨日群聊提议不一致，等待 Owner 拍板',
        content:
          '该规则目前存在**新旧口径冲突**，尚待项目 Owner 确认：\n\n- **现行文档（`v1`）**：允许黑卡生日礼遇券与平台满减叠加使用。\n- **最新群聊提议（未生效）**：建议下周起取消叠加，改为发放 `¥200` 无门槛专属券。\n\n在沈明远正式确认前，请暂按现行 `v1` 口径执行。',
        createdAt: '11:05',
        answerStatus: 'pending_confirmation',
        citations: [
          {
            id: 'cit-vip-1',
            targetType: 'document',
            targetId: 'doc-xh-vip',
            sourceTitle: '星河黑卡权益手册 (v1)',
            snippet: '黑卡会员生日当月可享 1 张专属礼遇券，当前版本支持与常规满减活动叠加使用。',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
          {
            id: 'cit-vip-2',
            targetType: 'group_message',
            targetId: 'grp-xinghe',
            sourceTitle: '星河会员策略群 · 昨日讨论',
            snippet: '下周起建议取消黑卡生日券叠加满减，统一换成 200 元无门槛券，等明远拍板确认。',
            projectName: '星河会员体系',
          },
        ],
      },
    ],
  },
  {
    id: 'session-overseas-rebate',
    title: 'Q1 海外渠道联名返利比例查询',
    category: 'general',
    projectLabel: '通用知识',
    updatedAt: '昨天',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'm-ov-1',
        role: 'user',
        dateGroupLabel: 'Yesterday 16:40',
        content: 'Q1 海外渠道的联名返利比例定下来了吗？',
        createdAt: '16:40',
      },
      {
        id: 'm-ov-2',
        role: 'assistant',
        workedDuration: 'Worked for 6s',
        thoughtSummary: '证据不足 · 当前可访问文档、群聊与会议纪要均无明确结论',
        content:
          '当前知识库与你可访问的项目群聊、会议纪要中，暂未检索到 `Q1 海外渠道联名返利比例` 的正式结论或待确认草案。\n\n为避免误导，暂不给出估算数值。你可以补充对应会议记录，或在项目群中发起确认。',
        createdAt: '16:40',
        answerStatus: 'insufficient_evidence',
      },
    ],
  },
  {
    id: 'session-private-delivery',
    title: '星河核心商户保底返佣阶梯',
    category: 'private_delivery',
    projectLabel: '私密定向投递',
    updatedAt: '昨天',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'pm-1',
        role: 'user',
        dateGroupLabel: 'Yesterday 11:05',
        originTag: '来自群聊 · 跨项目联调群',
        content: '星河核心商户的保底返佣阶梯具体怎么算？',
        createdAt: '11:05',
      },
      {
        id: 'pm-2',
        role: 'assistant',
        workedDuration: 'Worked for 5s',
        thoughtSummary: '私密定向投递 · 原群聊含无权限成员，完整内容已隔离发送至个人会话',
        content:
          '由于原群聊包含无权查看星河内部商务条款的成员，完整规则已私密发送给你：\n\n- 月 GMV `50万–200万`：保底返佣 **4.5%**\n- 月 GMV `200万以上`：保底返佣 **6.0%**，次月 `10 日` 前自动结算\n\n你可以直接在这里继续追问，内容不会回传原群聊。',
        createdAt: '11:05',
        answerStatus: 'private_delivery',
        citations: [
          {
            id: 'cit-rebate-1',
            targetType: 'document',
            targetId: 'doc-xh-subsidy',
            sourceTitle: '星河会员补贴与审批规范 (内部保密)',
            snippet: '核心商户月度 GMV 达 50 万起享 4.5% 保底返佣，达 200 万起升级为 6.0%，次月 10 日前结算。',
            projectName: '星河会员体系',
            docVersion: 'v1',
          },
        ],
      },
    ],
  },
  {
    id: 'session-sla-check',
    title: '跨项目紧急需求响应 SLA 规范',
    category: 'general',
    projectLabel: '通用知识',
    updatedAt: '11月28日',
    ownerUserId: 'user-newhire',
    messages: [
      {
        id: 'sla-1',
        role: 'user',
        dateGroupLabel: 'Nov 28 15:20',
        content: '跨项目提紧急协作工单，要求多久内首次响应？',
        createdAt: '15:20',
      },
      {
        id: 'sla-2',
        role: 'assistant',
        workedDuration: 'Worked for 3s',
        thoughtSummary: '已回答 · 命中通用协作手册 v3（已生效）',
        content:
          '按最新生效的通用协作规范（`v3`），紧急跨项目协作工单须在 **12 小时内** 完成首次响应并指派明确接口人（原 `24 小时` 标准已废止）。',
        createdAt: '15:20',
        answerStatus: 'answered',
        citations: [
          {
            id: 'cit-sla-1',
            targetType: 'document',
            targetId: 'doc-gen-onboarding',
            sourceTitle: '新员工协作与提单手册 (v3)',
            snippet: '跨项目提单响应时效：紧急需求须在 12 小时内完成首响并指派明确接口人。',
            projectName: '通用知识',
            docVersion: 'v3',
          },
        ],
      },
    ],
  },
  {
    id: 'session-jiguang-cap',
    title: '极光双十二裂变邀请奖励上限',
    category: 'general',
    projectLabel: '极光增长活动',
    updatedAt: '11月26日',
    ownerUserId: 'user-owner',
    messages: [
      {
        id: 'jg-1',
        role: 'user',
        dateGroupLabel: 'Nov 26 18:10',
        content: '双十二极光拉新裂变，单个用户最多能领多少人奖励？',
        createdAt: '18:10',
      },
      {
        id: 'jg-2',
        role: 'assistant',
        workedDuration: 'Worked for 5s',
        thoughtSummary: '已回答 · 命中极光双十二投放规则 v2',
        content:
          '单用户活动期间最多领取 **`10` 位**新客邀请奖励，超额部分不计入返现池，风控侧已上线自动校验。',
        createdAt: '18:10',
        answerStatus: 'answered',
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
    memberIds: ['user-owner', 'user-proj-b', 'user-newhire'],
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

export const SEED_TEAMS: TeamWorkspace[] = [
  {
    id: 'team-growth',
    name: '增长业务部',
    inviteCode: 'SE-GROWTH-2026',
    description: '负责会员体系、增长活动与内部效能的多项目并行部门',
    createdAt: '2026-09-12',
    members: [
      {
        userId: 'user-owner',
        name: '沈明远',
        title: '增长业务部 · 部门负责人',
        gender: 'male',
        avatarText: '沈',
        avatarColor: 'danger',
        role: 'owner',
        joinedAt: '2026-09-12',
        phone: '138-0013-9001',
        email: 'shenmingyuan@superemployee.cn',
        feishuId: 'ou_7c41d9a2e301',
        wechatId: 'wxid_shenmy',
      },
      {
        userId: 'user-proj-b',
        name: '周叙白',
        title: '极光增长活动 · 产品经理',
        gender: 'male',
        avatarText: '周',
        avatarColor: 'secondary',
        role: 'admin',
        joinedAt: '2026-09-18',
        phone: '139-2218-6402',
        email: 'zhouxubai@superemployee.cn',
        feishuId: 'ou_5b92a1f4c812',
        wechatId: 'wxid_zhouxb',
      },
      {
        userId: 'user-newhire',
        name: '林小鱼',
        title: '新入职 · 运营专员',
        gender: 'female',
        avatarText: '林',
        avatarColor: 'primary',
        role: 'member',
        joinedAt: '2026-11-05',
        phone: '136-8840-3105',
        email: 'linxiaoyu@superemployee.cn',
        feishuId: 'ou_8a91c4e2f107',
        wechatId: 'wxid_linxy',
      },
      {
        userId: 'user-chen',
        name: '陈知行',
        title: '会员策略与效能 · 高级架构运营',
        gender: 'male',
        avatarText: '陈',
        avatarColor: 'info',
        role: 'member',
        joinedAt: '2026-09-25',
        phone: '137-6091-4520',
        email: 'chenzhixing@superemployee.cn',
        feishuId: 'ou_3f18b7d9a420',
        wechatId: 'wxid_chenzx',
      },
      {
        userId: 'user-aning',
        name: '阿宁',
        title: '渠道增长 · 投放运营',
        gender: 'female',
        avatarText: '宁',
        avatarColor: 'success',
        role: 'member',
        joinedAt: '2026-10-14',
        phone: '135-4410-8839',
        email: 'aning@superemployee.cn',
        feishuId: 'ou_9e24c6b1d739',
        wechatId: 'wxid_aning',
      },
      {
        userId: 'user-lu',
        name: '陆景明',
        title: '数据分析 · 增长分析师',
        gender: 'male',
        avatarText: '陆',
        avatarColor: 'info',
        role: 'member',
        joinedAt: '2026-09-28',
        phone: '138-5521-7014',
        email: 'lujingming@superemployee.cn',
        feishuId: 'ou_4a83e2c9b114',
        wechatId: 'wxid_lujm',
      },
      {
        userId: 'user-su',
        name: '苏晚晴',
        title: '会员权益 · 产品运营',
        gender: 'female',
        avatarText: '苏',
        avatarColor: 'discovery',
        role: 'member',
        joinedAt: '2026-10-03',
        phone: '139-7120-6635',
        email: 'suwanqing@superemployee.cn',
        feishuId: 'ou_6d19f4a7c235',
        wechatId: 'wxid_suwq',
      },
      {
        userId: 'user-gu',
        name: '顾承安',
        title: '风控策略 · 算法工程师',
        gender: 'male',
        avatarText: '顾',
        avatarColor: 'secondary',
        role: 'member',
        joinedAt: '2026-10-09',
        phone: '137-3048-9211',
        email: 'guchengan@superemployee.cn',
        feishuId: 'ou_2c75a8e1d911',
        wechatId: 'wxid_guca',
      },
      {
        userId: 'user-xu',
        name: '许知夏',
        title: '活动视觉 · 交互设计师',
        gender: 'female',
        avatarText: '许',
        avatarColor: 'primary',
        role: 'member',
        joinedAt: '2026-10-18',
        phone: '136-1190-5482',
        email: 'xuzhixia@superemployee.cn',
        feishuId: 'ou_8f30c2b6e482',
        wechatId: 'wxid_xuzx',
      },
      {
        userId: 'user-tang',
        name: '唐亦辰',
        title: '后端研发 · 高级工程师',
        gender: 'male',
        avatarText: '唐',
        avatarColor: 'info',
        role: 'member',
        joinedAt: '2026-10-21',
        phone: '135-9823-4176',
        email: 'tangyichen@superemployee.cn',
        feishuId: 'ou_1e62d9f3a176',
        wechatId: 'wxid_tangyc',
      },
      {
        userId: 'user-jiang',
        name: '姜语桐',
        title: '客服策略 · 体验专家',
        gender: 'female',
        avatarText: '姜',
        avatarColor: 'success',
        role: 'member',
        joinedAt: '2026-10-27',
        phone: '138-6409-2318',
        email: 'jiangyutong@superemployee.cn',
        feishuId: 'ou_7b48a1c5e318',
        wechatId: 'wxid_jiangyt',
      },
      {
        userId: 'user-song',
        name: '宋怀远',
        title: '商业合作 · 商务经理',
        gender: 'male',
        avatarText: '宋',
        avatarColor: 'danger',
        role: 'member',
        joinedAt: '2026-11-01',
        phone: '139-4051-7890',
        email: 'songhuaiyuan@superemployee.cn',
        feishuId: 'ou_3a91e7d2b890',
        wechatId: 'wxid_songhy',
      },
      {
        userId: 'user-ye',
        name: '叶清澜',
        title: '前端研发 · 资深工程师',
        gender: 'female',
        avatarText: '叶',
        avatarColor: 'discovery',
        role: 'member',
        joinedAt: '2026-11-08',
        phone: '137-8215-6043',
        email: 'yeqinglan@superemployee.cn',
        feishuId: 'ou_5c04b3f8d043',
        wechatId: 'wxid_yeql',
      },
      {
        userId: 'user-he',
        name: '何景行',
        title: '测试效能 · QA 负责人',
        gender: 'male',
        avatarText: '何',
        avatarColor: 'secondary',
        role: 'member',
        joinedAt: '2026-11-12',
        phone: '136-7734-1925',
        email: 'hejingxing@superemployee.cn',
        feishuId: 'ou_9d56c8a4f925',
        wechatId: 'wxid_hejx',
      },
      {
        userId: 'user-qiao',
        name: '乔安然',
        title: '内容增长 · 创意策划',
        gender: 'female',
        avatarText: '乔',
        avatarColor: 'primary',
        role: 'member',
        joinedAt: '2026-11-19',
        phone: '135-2987-5361',
        email: 'qiaoanran@superemployee.cn',
        feishuId: 'ou_6e12f9b3c361',
        wechatId: 'wxid_qiaoar',
      },
    ],
    projects: [
      {
        id: 'proj-xinghe',
        teamId: 'team-growth',
        name: '星河会员体系',
        description: '高价值会员分级权益、补贴审批与留存策略',
        boundGroupIds: ['ext-grp-xinghe'],
        dataSources: [
          {
            id: 'ds-xh-cross',
            kind: 'group_chat',
            provider: 'feishu',
            providerLabel: '飞书',
            name: '跨项目联调群',
            externalRefId: 'ext-grp-cross',
          },
          {
            id: 'ds-xh-doc',
            kind: 'document',
            provider: 'feishu_doc',
            providerLabel: '飞书文档',
            name: '星河会员知识库',
          },
          {
            id: 'ds-xh-mtg',
            kind: 'meeting',
            provider: 'feishu_minutes',
            providerLabel: '飞书妙记',
            name: '星河策略例会',
          },
        ],
        createdAt: '2026-09-12',
      },
      {
        id: 'proj-jiguang',
        teamId: 'team-growth',
        name: '极光增长活动',
        description: '拉新裂变活动规则、投放预算与渠道风控',
        boundGroupIds: ['ext-grp-jiguang'],
        dataSources: [
          {
            id: 'ds-jg-cross',
            kind: 'group_chat',
            provider: 'feishu',
            providerLabel: '飞书',
            name: '跨项目联调群',
            externalRefId: 'ext-grp-cross',
          },
          {
            id: 'ds-jg-promo',
            kind: 'group_chat',
            provider: 'wechat',
            providerLabel: '企微',
            name: '双十二大促联动总群',
            externalRefId: 'ext-grp-promo',
          },
        ],
        createdAt: '2026-09-20',
      },
      {
        id: 'proj-infra',
        teamId: 'team-growth',
        name: '效能平台',
        description: '构建流水线提速与自动化回归验证体系',
        boundGroupIds: ['ext-grp-infra'],
        dataSources: [],
        createdAt: '2026-10-08',
      },
    ],
    externalGroups: [
      {
        id: 'ext-grp-xinghe',
        platform: 'feishu',
        platformLabel: '飞书',
        groupName: '星河会员策略群',
        memberCount: 14,
        memberUserIds: [
          'user-owner',
          'user-newhire',
          'user-chen',
          'user-lu',
          'user-su',
          'user-gu',
          'user-jiang',
        ],
        isMultiProject: false,
      },
      {
        id: 'ext-grp-jiguang',
        platform: 'wechat',
        platformLabel: '企业微信',
        groupName: '极光增长活动群',
        memberCount: 11,
        memberUserIds: [
          'user-owner',
          'user-proj-b',
          'user-newhire',
          'user-aning',
          'user-lu',
          'user-xu',
          'user-song',
          'user-qiao',
        ],
        isMultiProject: false,
      },
      {
        id: 'ext-grp-infra',
        platform: 'feishu',
        platformLabel: '飞书',
        groupName: '效能平台研发群',
        memberCount: 8,
        memberUserIds: [
          'user-owner',
          'user-newhire',
          'user-chen',
          'user-gu',
          'user-tang',
          'user-ye',
          'user-he',
        ],
        isMultiProject: false,
      },
      {
        id: 'ext-grp-channel',
        platform: 'feishu',
        platformLabel: '飞书',
        groupName: '渠道商务合作专群',
        memberCount: 9,
        memberUserIds: ['user-owner', 'user-newhire', 'user-proj-b'],
        isMultiProject: false,
      },
      {
        id: 'ext-grp-risk',
        platform: 'feishu',
        platformLabel: '飞书',
        groupName: '会员风控专项群',
        memberCount: 6,
        memberUserIds: ['user-owner', 'user-proj-b', 'user-newhire', 'user-chen'],
        isMultiProject: false,
      },
      {
        id: 'ext-grp-cross',
        platform: 'feishu',
        platformLabel: '飞书',
        groupName: '跨项目联调群',
        memberCount: 28,
        memberUserIds: ['user-owner', 'user-proj-b', 'user-newhire', 'user-chen', 'user-aning'],
        isMultiProject: true,
      },
      {
        id: 'ext-grp-promo',
        platform: 'wechat',
        platformLabel: '企业微信',
        groupName: '双十二大促联动总群',
        memberCount: 42,
        memberUserIds: ['user-owner', 'user-proj-b', 'user-newhire', 'user-chen', 'user-aning'],
        isMultiProject: true,
      },
    ],
  },
];

export const SEED_SPACE_TAGS: string[] = ['星河会员体系', '极光增长活动', '效能平台'];

export const SEED_SPACE_ITEMS: SpaceItem[] = [
  {
    id: 'grp-xinghe',
    teamId: 'team-growth',
    type: 'group_chat',
    title: '星河会员策略群 · 12月2日讨论归档',
    content: `# 星河会员策略群 · 讨论记录

> 来源：飞书群聊自动同步 · 共 14 位成员参与

---

**14:10 · 沈明远**  
大家同步一下，大促复盘完发现小额补贴审批太分散了，下周起星河单笔补贴超过 ¥500 就需要总监审批，原来 ¥1,000 的老标准准备调整。

**14:12 · 林小鱼**  
收到，我这边把客服侧和运营侧的常用问答先留意一下，等新口径落地同步更新。

**14:15 · 陈知行**  
另外黑卡生日礼遇券那边，昨天也聊到想取消满减叠加、统一换成 ¥200 无门槛券，下周例会再最后确认下。`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系'],
    personalTags: ['待跟进'],
    sourceKind: 'external_auto',
    authorName: '飞书群同步',
    authorAvatarText: '飞',
    authorAvatarColor: 'info',
    sourceDetail: '外部群聊 · 自动写入',
    sizeLabel: '6.4 KB',
    updatedAt: '今天 14:15',
    updatedOrder: 100,
    ingestState: 'ready',
  },
  {
    id: 'mtg-xh-pending',
    teamId: 'team-growth',
    type: 'meeting',
    title: '星河 12 月会员权益与风控对齐会',
    content: `# 星河 12 月会员权益与风控对齐会

- **时间**：今天 10:30（42 分钟）
- **参会人**：沈明远、林小鱼、运营策略组
- **收录方式**：飞书妙记自动写入

## 会议要点
1. 复盘大促期间黑卡生日礼遇券核销毛利情况，讨论由「满减叠加」调整为「¥200 无门槛专属券」的方案。
2. 客服与运营侧 QA 手册需在口径最终确定后同步更新。

## 原始转写摘录
- **[10:32 沈明远]** 各位，今天主要过两件事。第一是黑卡生日礼遇，之前允许和满减券叠加导致毛利偏低，下周一起倾向改为发一张 200 元无门槛专属券，不再叠加满减。
- **[10:45 林小鱼]** 收到，那客服侧的 QA 文档也要一起同步，不然新人会按旧版答复。
- **[10:48 沈明远]** 对，先把今天讨论的原文记下来，方便大家检索查证。`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系'],
    personalTags: ['待细读'],
    sourceKind: 'external_auto',
    authorName: '飞书妙记',
    authorAvatarText: '妙',
    authorAvatarColor: 'discovery',
    sourceDetail: '外部会议 · 自动写入',
    sizeLabel: '14.2 KB',
    updatedAt: '今天 11:15',
    updatedOrder: 95,
    ingestState: 'ready',
  },
  {
    id: 'mtg-xh-jg-promo',
    teamId: 'team-growth',
    type: 'meeting',
    title: '双十二星河 × 极光联合大促复盘会',
    content: `# 双十二星河 × 极光联合大促复盘会

- **时间**：昨天 20:10（50 分钟）
- **关联项目**：星河会员体系、极光增长活动（参与任一项目的成员均可查看）
- **收录方式**：飞书妙记自动写入

## 核心复盘要点
1. 极光拉新导入的新客在首单后 7 日内转化星河会员的比例达到 **18.4%**，高于常规渠道 5.2 个百分点。
2. 联合券包在双十二峰值期间出现补贴预算归口歧义，后续统一以领券入口对应项目结算。`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系', '极光增长活动'],
    personalTags: ['复盘'],
    sourceKind: 'external_auto',
    authorName: '飞书妙记',
    authorAvatarText: '妙',
    authorAvatarColor: 'discovery',
    sourceDetail: '外部会议 · 自动写入',
    sizeLabel: '9.8 KB',
    updatedAt: '昨天 20:15',
    updatedOrder: 92,
    ingestState: 'ready',
  },
  {
    id: 'doc-jg-growth',
    teamId: 'team-growth',
    type: 'document',
    title: '极光双十二裂变投放规则.md',
    content: `# 极光双十二裂变投放规则

## 1. 邀请封顶机制
单用户活动期间最多领取 **10 位** 新客邀请奖励，超额部分不计入返现池，风控侧已上线自动校验。

## 2. 渠道预算分配
- 信息流核心素材：占比 60%
- 老带新裂变池：占比 30%
- 备用机动预算：占比 10%（大促加急需提前 1 个工作日备案）`,
    projectId: 'proj-jiguang',
    tags: ['极光增长活动'],
    personalTags: ['常用'],
    sourceKind: 'manual',
    authorName: '周叙白',
    authorAvatarText: '周',
    authorAvatarColor: 'secondary',
    sourceDetail: '团队文档 · 手动创建',
    sizeLabel: '8.1 KB',
    updatedAt: '昨天 19:00',
    updatedOrder: 90,
    ingestState: 'ready',
  },
  {
    id: 'grp-jiguang',
    teamId: 'team-growth',
    type: 'group_chat',
    title: '极光增长活动群 · 12月1日讨论归档',
    content: `# 极光增长活动群 · 讨论记录

> 来源：企业微信群自动同步 · 共 11 位成员参与

---

**18:36 · 渠道运营-阿宁**  
双十二拉新裂变邀请人数上限最后定的是 10 人还是 15 人？物料马上要提审。

**18:40 · 周叙白**  
双十二裂变邀请封顶奖励已确认 **10 人上限**，风控侧已经同步上线校验，物料按 10 人走。`,
    projectId: 'proj-jiguang',
    tags: ['极光增长活动'],
    personalTags: [],
    sourceKind: 'external_auto',
    authorName: '微信群同步',
    authorAvatarText: '微',
    authorAvatarColor: 'success',
    sourceDetail: '外部群聊 · 自动写入',
    sizeLabel: '4.7 KB',
    updatedAt: '昨天 18:40',
    updatedOrder: 85,
    ingestState: 'ready',
  },
  {
    id: 'doc-gen-onboarding',
    teamId: 'team-growth',
    type: 'document',
    title: '新员工协作与提单手册.md',
    content: `# 新员工协作与提单手册

## 1. 跨项目提单响应时效
紧急需求须在 **12 小时内** 完成首次响应并指派明确接口人（常规需求保持 24 小时内响应）。

## 2. 知识检索与协作建议
- 团队文档、会议纪要与群聊记录会持续沉淀在 Space 中，未绑定具体项目的通用资料对全体团队成员可见。
- 遇到不同时间点的口径差异时，可在 Chat 中直接提问核对各来源原文及时间。`,
    projectId: 'general',
    tags: ['通用'],
    personalTags: ['常用'],
    sourceKind: 'manual',
    authorName: '沈明远',
    authorAvatarText: '沈',
    authorAvatarColor: 'danger',
    sourceDetail: '团队文档 · 手动编辑',
    sizeLabel: '11.8 KB',
    updatedAt: '昨天 17:35',
    updatedOrder: 80,
    ingestState: 'ready',
  },
  {
    id: 'grp-cross',
    teamId: 'team-growth',
    type: 'group_chat',
    title: '跨项目联调群 · 12月1日讨论归档',
    content: `# 跨项目联调群 · 讨论记录

> 来源：飞书群聊自动同步 · 共 28 位成员参与（跨项目群，仅归档记录，不具单一项目权限效力）

---

**10:52 · 林小鱼**  
紧急提单接口人排班表这周更新了吗？下午有个联调单要发。

**10:58 · 沈明远**  
已更新，紧急跨组协防统一按 12 小时内首响执行，排班在协作手册里直接查。`,
    projectId: 'general',
    tags: ['通用'],
    personalTags: [],
    sourceKind: 'external_auto',
    authorName: '飞书群同步',
    authorAvatarText: '飞',
    authorAvatarColor: 'info',
    sourceDetail: '外部群聊 · 自动写入',
    sizeLabel: '5.2 KB',
    updatedAt: '昨天 11:05',
    updatedOrder: 75,
    ingestState: 'ready',
  },
  {
    id: 'mtg-xh-q4',
    teamId: 'team-growth',
    type: 'meeting',
    title: '11月星河会员策略双周会纪要',
    content: `# 11月星河会员策略双周会纪要

- **时间**：11月24日 15:00（55 分钟）
- **参会人**：沈明远、产品组、风控组
- **收录方式**：腾讯会议自动写入

## 会议纪要
复盘了 11 月星河会员复购率与补贴成本，明确月末前维持现行审批线，并同步跨项目紧急响应 SLA 升级至 12 小时。

## 关键记录
1. 单笔补贴 **¥1,000** 总监审批门槛继续沿用至本月末，下月复盘后再评估是否收紧。
2. 紧急跨项目协防工单首响 SLA 统一由 24 小时缩短为 **12 小时**。
3. 沈明远月底前拉齐 12 月补贴预算上限。`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系'],
    personalTags: ['复盘'],
    sourceKind: 'external_auto',
    authorName: '腾讯会议',
    authorAvatarText: '会',
    authorAvatarColor: 'discovery',
    sourceDetail: '外部会议 · 自动写入',
    sizeLabel: '18.6 KB',
    updatedAt: '11月24日',
    updatedOrder: 70,
    ingestState: 'ready',
  },
  {
    id: 'doc-xh-subsidy',
    teamId: 'team-growth',
    type: 'document',
    title: '星河会员补贴与审批规范.md',
    content: `# 星河会员补贴与审批规范

## 审批门槛
第三条：单笔用户补贴金额超过 **¥1,000**（不含）时，须经业务总监线上审批后方可发放；¥1,000 及以下由项目组长直接审批通过。

## 核心商户保底返佣
- 月度 GMV 50万–200万：享 **4.5%** 保底返佣
- 月度 GMV 200万以上：升级为 **6.0%**，次月 10 日前自动结算`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系'],
    personalTags: ['常用'],
    sourceKind: 'upload',
    authorName: '林小鱼',
    authorAvatarText: '林',
    authorAvatarColor: 'primary',
    sourceDetail: '本地上传 · Markdown',
    sizeLabel: '13.5 KB',
    updatedAt: '11月18日',
    updatedOrder: 65,
    ingestState: 'ready',
  },
  {
    id: 'doc-xh-vip',
    teamId: 'team-growth',
    type: 'document',
    title: '星河黑卡权益手册.md',
    content: `# 星河黑卡权益手册

## 生日月礼遇
黑卡会员生日当月可享 1 张专属礼遇券，支持与平台常规满减活动叠加使用。

## 专属客服通道
黑卡会员进线自动路由至高优队列，平均等待时长控制在 30 秒内。`,
    projectId: 'proj-xinghe',
    tags: ['星河会员体系'],
    personalTags: ['待细读'],
    sourceKind: 'upload',
    authorName: '林小鱼',
    authorAvatarText: '林',
    authorAvatarColor: 'primary',
    sourceDetail: '本地上传 · Markdown',
    sizeLabel: '9.4 KB',
    updatedAt: '11月10日',
    updatedOrder: 60,
    ingestState: 'ready',
  },
  {
    id: 'doc-rd-guide',
    teamId: 'team-growth',
    type: 'document',
    title: '研发值班与发布规范.md',
    content: `# 研发值班与发布规范

## 1. 常规发布窗口
每周二、周四 14:00–17:00 为标准发布窗口，周五 16:00 后原则上不进行非紧急线上变更。

## 2. 告警响应
P0 告警须在 **5 分钟内** 认领，15 分钟内给出初步止损方案。`,
    projectId: 'general',
    tags: ['通用'],
    personalTags: ['常用'],
    sourceKind: 'manual',
    authorName: '沈明远',
    authorAvatarText: '沈',
    authorAvatarColor: 'danger',
    sourceDetail: '团队文档 · 手动创建',
    sizeLabel: '4.6 KB',
    updatedAt: '昨天 16:20',
    updatedOrder: 88,
    ingestState: 'ready',
  },
  {
    id: 'doc-rd-ci',
    teamId: 'team-growth',
    type: 'document',
    title: 'CI 流水线提速方案.md',
    content: `# CI 流水线提速方案

## 阶段目标
通过远程缓存与增量单测分片，将主干 PR 平均构建时长由 18 分钟压缩至 **6 分钟以内**。`,
    projectId: 'proj-infra',
    tags: ['效能平台'],
    personalTags: [],
    sourceKind: 'manual',
    authorName: '陈知行',
    authorAvatarText: '陈',
    authorAvatarColor: 'info',
    sourceDetail: '团队文档 · 手动创建',
    sizeLabel: '5.1 KB',
    updatedAt: '11月29日',
    updatedOrder: 72,
    ingestState: 'ready',
  },
];
