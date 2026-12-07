# Team-Pulse 前端技术与架构文档（ARCHITECTURE）

> **文档状态**：v1.1（SDD 基准版，已同步权限三态防侧信道、静默修订过渡期引用与渐进放权模型）  
> **关联文档**：[PRD.md](./PRD.md) | [ROADMAP.md](./ROADMAP.md)  
> **架构目标**：零 SSR 纯静态 SPA、彻底解耦的 Adapter 服务层、全链路非阻塞异步状态引擎、支持视觉实样切换与无缝对接 Python FastAPI 后端。

---

## 1. 技术栈与硬性工程约束

### 1.1 选型清单
| 类别 | 选型 | 选型理由 |
| :--- | :--- | :--- |
| 构建与运行时 | **Vite + React 18+ + TypeScript** | 纯静态构建产出 `dist/`，开发热更新极快，类型约束严密 |
| 样式体系 | **Tailwind CSS + CSS Custom Properties（Design Tokens）** | 无重型组件库束缚，可自由打造有辨识度且克制的视觉语言，并支持多套配色实样热切换 |
| 状态管理 | **Zustand** | 极轻量全局“共享黑板”，天然承载跨模块联动、后台异步任务回填与切页不丢态 |
| 路由管理 | **React Router v6（BrowserRouter / HashRouter 可配）** | 支撑三栏深链接路由与引用跳转定位协议 |
| 图标库 | **Lucide React** | 线条干净统一、轻量化，适合现代协作软件与 Gemini 风格对话界面 |
| Markdown 排版 | 轻量 Markdown 渲染与块级快捷编辑组件（如 `react-markdown` + 自定义轻量编辑器） | 类飞书清爽编写体验与清晰引用渲染，控制包体积 |

Space 可编辑文档目前使用 Tiptap。表格采用同版本的
[`@tiptap/extension-table` 3.35.1](https://tiptap.dev/docs/editor/extensions/nodes/table)
及 [`turndown-plugin-gfm` 1.0.2](https://github.com/mixmark-io/turndown-plugin-gfm)
的表格转换规则，两者均为 MIT 许可。打开时保留行列；保存时去除列宽布局节点，
保留 GFM 表头、空单元格、对齐、单元格换行及转义竖线。引用定位只做展示，
不触发保存。相关浏览器回归见 `frontend/tests/space_tables_browser.py`：启动 Vite 后，
使用安装了 Playwright 及 Chromium 的 Python 运行该脚本，可通过 `--base-url` 指定端口，
通过 `--markdown-file` 检查实际导出的 Markdown。测试只在浏览器内编辑，不写入业务 API。

### 1.2 三条硬性部署与对接约束
1. **纯静态 SPA 交付**：最终 `npm run build` 产出纯静态 `dist/` 目录，直接交给 Python FastAPI（`StaticFiles` + SPA HTML fallback）单进程托管；**严禁引入任何依赖 Node 服务端运行时的 SSR、Server Actions 或 BFF 层**。
2. **本地开发代理**：`vite.config.ts` 预留 `/api/v1` 代理配置指向本地 FastAPI 地址（如 `VITE_API_PROXY_TARGET=http://127.0.0.1:8000`）。
3. **鉴权零 Cookie 化**：`Bearer Token` 严格存储在 `sessionStorage`（key: `tp_auth_token`），支持同一浏览器多标签页以不同角色同时登录，互不串扰。

---

## 2. 分层架构与 Adapter 解耦设计

### 2.1 整体架构图

```mermaid
flowchart TB
    subgraph UI["UI 视图层（src/features & src/components）"]
        V1["三栏 AppShell & 角色切换器"]
        V2["5 大业务模块视图（消息 / 文档 / 会议 / AI会话 / 外部接入）"]
        V3["通用能力（引用直达跳转 / 异步进度轻提示）"]
    end

    subgraph STORE["状态与异步编排层（src/stores — Zustand）"]
        S1["useAuthStore（角色 / sessionStorage Token）"]
        S2["useAsyncTaskStore（全局非阻塞异步任务引擎）"]
        S3["领域 Stores（Message / Decision / Doc / Meeting / Chat / External）"]
    end

    subgraph SERVICE["服务适配层（src/services — Adapter Pattern）"]
        direction TB
        C1["核心实连契约（Core Contracts）"]
        C2["外部扩展契约（External & Extended Contracts）"]
        M1["MockService（含可插拔 MockSeed 数据集）"]
        A1["ApiService（HttpClient + DTO-to-Domain Mappers）"]
    end

    UI --> STORE
    STORE --> C1
    STORE --> C2
    C1 -. "VITE_DATA_MODE=mock" .-> M1
    C1 -. "VITE_DATA_MODE=api" .-> A1
    C2 -. "独立边界，可按需切实连或保留 Mock" .-> M1
    C2 -. "可选对接" .-> A1
```

### 2.2 严格解耦红线
- **UI 组件禁令**：`src/features/` 与 `src/components/` 中**禁止直接调用 `fetch` / `axios`**，**禁止出现后端原始字段名（如 `snake_case` DTO 结构）**，组件只消费 `src/types/domain.ts` 中定义的干净领域模型。
- **核心与扩展双边界**：
  - **核心实连区（Core Contracts）**：`IAuthService`、`IChatService`、`IMessageService`、`IDecisionService`、`IDocumentService`、`IMeetingService`、`ITaskService`。后期对接真实后端时，只需将 `serviceRegistry` 切换到 `ApiService` 实现即可，UI 层零改动。
  - **外部扩展区（Extended Contracts）**：`IExternalChannelService`、`IAutomationService`。在服务注册层允许独立开关数据源（例如核心走 `ApiService`，外部扩展区继续由 `MockService` 驱动直至后端补齐），前端体验保持 100% 完整一致。

---

## 3. 目录结构规划

```text
frontend/                          # 前端应用根目录（独立 SPA 工程）
├── index.html
├── vite.config.ts                 # /api/v1 代理 + 静态构建配置
├── tailwind.config.ts             # 绑定 CSS Design Tokens
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx                    # 路由装配与全局任务引擎挂载
    ├── styles/
    │   ├── tokens.css             # 语义化 Design Tokens + Step 0.5 多套实样主题
    │   └── global.css
    ├── types/
    │   └── domain.ts              # 唯一前端领域模型定义（干净语义化接口）
    ├── services/
    │   ├── registry.ts            # 按环境变量装配 MockService / ApiService
    │   ├── contracts/             # Service 接口契约（Core 与 External 分文件）
    │   │   ├── core.ts
    │   │   └── external.ts
    │   ├── mock/
    │   │   ├── seed/              # ★ 可插拔多项目并行样例数据目录（替换即生效）
    │   │   │   ├── index.ts
    │   │   │   ├── roles.ts
    │   │   │   ├── projects.ts
    │   │   │   ├── groups.ts
    │   │   │   ├── docs.ts
    │   │   │   ├── meetings.ts
    │   │   │   ├── decisions.ts
    │   │   │   ├── sessions.ts
    │   │   │   └── external.ts
    │   │   ├── mockRuntime.ts     # 内存可变状态库 + 异步任务模拟器（含跨动作联动）
    │   │   ├── coreMockService.ts
    │   │   └── externalMockService.ts
    │   └── api/
    │       ├── httpClient.ts      # 自动注入 Bearer Token（读自 sessionStorage）
    │       ├── mappers.ts         # 后端 DTO <-> 前端 Domain Model 映射层
    │       └── coreApiService.ts  # 预留真实 FastAPI 接口适配骨架
    ├── stores/
    │   ├── useAuthStore.ts        # 登录态、角色切换、多标签页 URL Role 引导
    │   ├── useAsyncTaskStore.ts   # 全链路非阻塞异步任务中心
    │   ├── useMessageStore.ts     # 群聊消息 & 待确定事项状态
    │   ├── useDocumentStore.ts    # 文档目录树、正文与异步修订状态
    │   ├── useMeetingStore.ts     # 会议列表、转写与异步纪要生成状态
    │   ├── useChatStore.ts        # AI 会话、开局引导、私密投递与回归对照
    │   └── useExternalStore.ts    # 外部渠道绑定、能力开关与自动化设置
    ├── hooks/
    │   └── useCitationNavigator.ts # 统一引用直达跳转与高亮定位钩子
    ├── components/
    │   ├── layout/                # 三栏 AppShell、左侧主导航 Rail、角色切换弹层
    │   ├── citation/              # 简洁引用标签、悬浮预览、站内返回浮条
    │   ├── async/                 # 非阻塞处理中占位态、轻量任务进度胶囊
    │   └── theme/                 # Step 0.5 视觉方案实样切换器（定稿后可收起或移除）
    └── features/
        ├── messages/              # 消息（内部项目群聊 + 内嵌待确定事项勾图标视图）
        ├── documents/             # 文档（类飞书文件夹树 + 清爽正文编辑 + 上传）
        ├── meetings/              # 会议（历史纪要文件 + 未生成会议一键异步生成）
        ├── ai-chat/               # AI 会话（Gemini 风格对话 + 5态 + 私密投递 + 回归对照）
        └── external/              # 外部接入（Bot 绑定 + 外部群/会议双向开关 + 自动化配置）
```

---

## 4. 核心领域模型设计（`src/types/domain.ts`）

> 所有字段面向前端体验语义命名，天然承接 6 条业务不变量，不耦合数据库表结构。

### 4.1 身份、项目与权限边界
```ts
export type RoleType = 'new_hire' | 'project_owner' | 'project_member';

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  avatarText: string;
  roleType: RoleType;
  accessibleProjectIds: string[]; // 'general'（通用知识）默认全员可读
  ownedProjectIds: string[];      // 拥有规则拍板权的项目列表
}

export interface ProjectSpace {
  id: string;                     // 如 'general' | 'proj-a' | 'proj-b'
  name: string;
  code: string;
  isGeneral?: boolean;
  accentColorToken: string;
}
```

### 4.2 问答 5 态、引用直达与回归对照
```ts
export type AnswerStatus =
  | 'answered'              // 已回答
  | 'needs_clarification'   // 需要澄清
  | 'pending_confirmation'  // 待确认（存在冲突 / 未拍板）
  | 'insufficient_evidence' // 证据不足
  | 'private_delivery';     // 私密定向投递

export type CitationTargetType = 'group_message' | 'document' | 'meeting';

export interface EvidenceCitation {
  id: string;
  targetType: CitationTargetType;
  targetId: string;               // groupId / docId / meetingId
  anchorId?: string;              // messageId / sectionId / minuteItemId
  sourceTitle: string;            // 出处标题（如“项目A策略规则 v2”或“已确认决议 · 项目A群聊”）
  snippet: string;                // 原文关键片段（用于轻预览与高亮核对）
  sourceStage?: 'confirmed_decision' | 'published_document'; // 过渡期引决议 -> 修订完毕切新版文档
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
```

### 4.3 群聊消息与 0 泄露三态（防侧信道）
```ts
export type GroupMessageKind =
  | 'user_text'           // 普通群聊发言（可能异步触发后台变更检测）
  | 'bot_pending'         // 提问后的非阻塞思考中占位
  | 'bot_public_answer'   // 全员有权，或提问者本人无权时的「证据不足/受限范围」礼貌回复
  | 'bot_redacted_notice' // 提问者有权但群内有人无权：中性脱敏提示（绝不含敏感正文/项目名/文档名）
  | 'bot_change_hint';    // 机器人后台检测到变更后的自然轻量提示

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  isBot: boolean;
  kind: GroupMessageKind;
  content: string;        // bot_redacted_notice 时必须为中性脱敏话术，杜绝侧信道泄露
  createdAt: string;
  taskId?: string;
  answerStatus?: AnswerStatus;
  citations?: EvidenceCitation[];
  // 仅当 kind === 'bot_redacted_notice' 时存在（前端按当前 userId 严格控制按钮可见性；严禁附带敏感项目/文档名）
  redactedMeta?: {
    requesterUserId: string;
    targetAiSessionId: string; // 点击直接跳入含原提问与完整回答的 AI 会话
  };
  linkedDecisionId?: string;
}
```

### 4.4 待确定事项与后台文档异步巡查
```ts
export type DecisionKind = 'owner_approval' | 'member_ack';
export type DecisionStatus = 'pending' | 'approved' | 'rejected' | 'acknowledged';

export interface DocPatrolProgress {
  docId: string;
  docTitle: string;
  status: 'queued' | 'patrolling' | 'updated';
  updatedVersion?: string;
}

export interface PendingDecision {
  id: string;
  kind: DecisionKind;
  projectId: string;
  title: string;
  summary: string;
  changeSource: {
    channel: 'group_chat' | 'meeting' | 'document' | 'external';
    citation: EvidenceCitation; // 可点击直达触发变更的原始处
  };
  status: DecisionStatus;
  targetUserIds: string[];      // 有权看到/处理该事项的人员
  affectedDocs: DocPatrolProgress[];
  patrolState?: 'idle' | 'running' | 'completed';
  regressionSessionId?: string; // 完成后关联到 AI 会话中的回归对照记录
  createdAt: string;
  resolvedAt?: string;
}
```

### 4.5 文档、会议与外部接入
```ts
export type DocLifecycleStatus = 'active' | 'pending_review' | 'outdated';

export interface DocumentItem {
  id: string;
  folderId: string;
  projectId: string;
  title: string;
  content: string;              // Markdown / 清爽块正文
  lifecycleStatus: DocLifecycleStatus;
  version: string;
  visibilityLabel: string;
  ingestState: 'ready' | 'processing';      // 上传/编辑后异步解析态
  lastRevisedByBotNote?: string;            // 后台静默修订完成后的低调留痕（不展示喧闹修订过程）
  updatedAt: string;
}

export interface MeetingItem {
  id: string;
  projectId: string;
  title: string;
  heldAt: string;
  participants: string[];
  minutesState: 'not_generated' | 'generating' | 'generated';
  rawTranscript: string;
  minutesFile?: {
    summary: string;
    keyDecisions: Array<{ id: string; text: string }>;
    actionItems: Array<{ id: string; owner: string; text: string }>;
    extractedDecisionIds: string[]; // 自动流入待确定事项的变更单
  };
}

export interface ExternalChannelBinding {
  id: string;
  platform: 'feishu' | 'wechat' | 'qq' | 'external_meeting';
  accountName: string;
  connected: boolean;
  mappedProjectId: string;
  channelName: string;
  capabilities: {
    inboundSync: boolean;       // 信息源：接收通知、群消息与会议内容
    outboundQa: boolean;        // 外部服务：直接在外部软件响应问答
    outboundFileSend: boolean;  // 外部服务：按权限响应索要文件并发送
  };
}

export type DelegationLevel = 'strict_confirm' | 'tiered_auto' | 'progressive_trusted';

export interface AutomationMemoryPolicy {
  delegationLevel: DelegationLevel;  // 保守确认 / 低风险增量自动生效 / 高信任渐进放权
  memoryAdaptationSummary: string;   // 体现后端记忆能力随协作磨合适应团队节奏
  autoApplyLowRiskDocs: boolean;     // 低风险无冲突增量是否不打扰 Owner 自动生效
  digestFrequency: 'daily' | 'weekly' | 'off';
  enabledMemoryProjectIds: string[];
}
```

---

## 5. 关键机制设计

### 5.1 全链路非阻塞异步引擎（`INV-01` 核心实现）

Chat 发送后立即插入占位消息，Space 上传后显示处理中条目。Store 用本地任务 ID 跟踪交互。Chat 的服务契约返回回答结果，Space 的服务契约返回条目和索引就绪结果。远程任务 ID 和请求方式由适配层处理。

```mermaid
sequenceDiagram
    participant U as 用户界面（任意模块）
    participant S as Zustand 领域 Store
    participant T as useAsyncTaskStore
    participant SVC as Service Adapter（Mock / Api）

    U->>S: 发起提问或上传
    S->>SVC: 提交异步请求
    S->>U: 显示思考中或处理中
    S->>T: 跟踪本地任务
    Note over U,T: 用户可自由继续输入、切换会话或跳转其他一级模块
    SVC-->>S: 返回回答或已就绪的资料
    S->>T: 更新任务状态
    S-->>U: 回填原会话或资料条目
```

- **覆盖的 5 类核心异步任务**：
  1. `ai_qa`：AI 会话与群聊 `@Team-Pulse` 问答（含 0 泄露三态分流）；
  2. `group_change_detect`：普通群消息发出后的后台静默变更检测；
  3. `doc_ingest`：文档新建编辑保存或上传本地文件后的异步解析入库；
  4. `meeting_minutes_gen`：点击「一键生成会议纪要」后的结构化提炼与变更提取；
  5. `owner_confirm_patrol`：Owner 显性确认后的三线异步推进（新决议即刻启用、过渡期问答先引已确认决议/原出处；后台**静默**巡查并修订关联文档直至新版落定且切换引用；同步推送成员异步知悉待办 + 生成 AI 会话回归对照）。

### 5.2 多标签页鉴权与演示角色隔离
- **存储方式**：完全基于 `sessionStorage`（`tp_auth_token` + `tp_role_id`），绝不写 `document.cookie` 或跨标签页污染的 `localStorage` 登录态。
- **零门槛 Demo 启动**：
  - 首次打开页面若 `sessionStorage` 无 Token，自动检查 URL Query（如 `?role=project_owner`），若无则默认以预设的「新入职成员」角色自动签发 Mock Bearer Token 直接进入工作台；
  - 点击左下角「在新标签页打开某角色」时，打开 `/?role=<targetRoleId>`，新标签页自动写入独立 `sessionStorage` Token，即可左右双窗口实时验证**跨项目权限隔离**与**群聊 0 泄露三态**。
- **无缝对接真实登录**：当切换为 `VITE_DATA_MODE=api` 且无有效 Token 时，自动导向轻量 `/login` 视图获取后端 `Bearer Token` 写入 `sessionStorage`。

### 5.3 跨模块引用直达协议（`INV-04`）
通过统一 Hook `useCitationNavigator()` 驱动，确保点击 AI 会话或群聊中的任意引用标签都能精准跳到站内原处：
- **路由规范**：
  - 群聊消息：`/messages?group=<groupId>&highlight=<msgId>&returnTo=<encodedPath>`
  - 文档段落：`/docs?doc=<docId>&highlight=<anchorId>&returnTo=<encodedPath>`
  - 会议纪要：`/meetings?meeting=<meetingId>&highlight=<itemId>&returnTo=<encodedPath>`
- **定位体验**：目标页挂载后自动选中对应列表项、滚动至被引用元素并给予 2.5 秒柔和脉冲高亮；页面顶部展示克制的悬浮返回条（`← 返回刚才的 AI 会话`），点击一键回到原位。

### 5.4 Design Tokens 视觉实样体系
为了兑现“有特色但不艳丽、先看实样再敲定”的视觉需求，所有颜色、圆角、阴影和排版层级均不写死在组件中，而是全部绑定 `src/styles/tokens.css` 的语义变量：
- 通过根元素 `data-theme` 切换（如 `editorial-slate` / `warm-paper` / `deep-botanical` 等 3 套克制且具辨识度的候选方案）；
- 在 **Step 0.5** 搭好三栏骨架和典型卡片实样后，提供顶部临时视觉切换条让用户直接对比选中，定稿后将胜出方案固化为默认主题。

---

## 6. FastAPI 静态托管与后端联调对接契约

1. **构建产物**：运行 `npm run build` 生成纯静态 `frontend/dist/`，FastAPI 侧只需挂载 `/assets` 并对非 `/api/*` 路径回退返回 `dist/index.html` 即可单进程托管。
2. **环境变量切换**：
   - `VITE_DATA_MODE=mock`（原型与 Demo 默认模式）：全部由 `MockService` + `MockSeed` 驱动，支持完整演示闭环。
   - `VITE_DATA_MODE=api`（联调模式）：核心模块走 `coreApiService`（经 `/api/v1` 代理携带 `Authorization: Bearer <token>`），外部接入模块可通过 `VITE_EXTERNAL_MODE=mock|api` 独立控制是否先保留前端交互态。
3. **MockSeed 样例数据热替换**：所有模拟的多项目数据（角色、项目、群聊历史、文件夹文档、历史/待生成会议、外部绑定源、开局引导与回归用例）集中存放在 `src/services/mock/seed/`，待用户提供并行项目数据时直接按接口结构替换该目录即可，**无需改动任何组件或业务逻辑**。

Chat 页面和 Store 通过 `IChatService` 接收回答。Harness 在 FastAPI 进程里运行，浏览器请求由 `/api/v1` 代理转发。接入现有 Harness 时，适配层负责把 `/qa/ask` 的会话、正文和引用转换为前端模型。
