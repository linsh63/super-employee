# M2 最小前端闭环

对应后端分支 `feat/autonomy-m2`，前端分支 `feat/autonomy-m2-ui`。本次不合并 main，不执行 Holdout，也不更改后端默认开关。

## 已接入

- Bot 设置通过团队 GET/PUT 读取、保存；每次 PUT 携带 `expected_revision`。409 自动重拉最新状态并提示用户确认，不重试覆盖他人的修改。API 设置不读取或写入旧 localStorage。
- store 按账号和团队隔离，切团队、登录、登出使旧请求失效。登出立即清空 Bot 并移除当前前端身份；旧登出响应不会删除新登录的令牌或状态。
- 设置只允许团队 owner/admin 修改。自动规则治理分为两层：待审批（`proposed`）规则由全体有权限的项目成员通过「赞成 / 反对」投票表决（净赞成 ≥ 2 自动生效，净反对 ≥ 2 自动拒绝，再次点击可撤回投票）；已生效（`active`）规则的「取消」操作仅对 `ownedProjectIds` 中的项目 Owner 显示，团队管理员不自动等于项目 Owner，后端均独立验权。
- Bot 主画布保持极简（无顶部权限警示横幅）；点进「记忆与总结 → 自动规则」（`/bot?view=rules`）后，中间栏保持 `Bot` 标题并显示 `All` + 单选项目列表（带搜索放大镜），右侧顶栏提供返回按钮、项目状态胶囊、`已生效 / 待审批` 切换与 `Rule / Project / Action` 三列表格。已生效规则只保留 Owner 的「取消」，待审批规则支持全员「赞成 / 反对」投票并展示票数与成员投票记录。
- Scheduled「Decisions」同步纳入待审批与已审批的自动规则（筛选下拉支持 `All / 文档 / 会议纪要 / 群聊记录 / 自动规则`），与普通知识审单沿用统一的成员投票交互；列表保持轻量不触发 M1 逐条扫描，点击具体审单进入详情时按 `id` 异步补拉 `getDecision()` 展示实时 `impact_warnings`；自动生效条目在详情页顶栏提供轻量的「撤销」入口以恢复旧规定并转回待处理核验。

## 验证

在 frontend 目录执行：

```bash
npx tsc --noEmit
npm run build
node scripts/check-autonomy-state.mjs
node scripts/check-api-errors.mjs
node scripts/check-crud-races.mjs
node scripts/check-meeting-source-sync.mjs
```

状态验证脚本使用真实 Zustand store/API 映射与延迟传输，覆盖跨团队、跨账号、旧响应、CAS 冲突、离线失败、权限与异议轮询竞争。原 CRUD 和会议同步检查保持通过。生产构建仍提示已有大包体积警告，未为本步重构打包策略。

本轮另用独立 SQLite 测试团队、真实 HTTP 后端、Vite API 模式和 Chromium 跑了 Owner/普通成员两个浏览器会话。使用确定性模型，无真实飞书或付费调用。临时团队/来源/账号仅用于验收，不改用户数据；测试进程结束后清理。

## 验收与后续边界

API 模式需要设置 `VITE_DATA_MODE=api`，代理指向对应后端实例。mock 模式不向真实后端保存设置，只保留当前内存演示状态。

后端三项环境开关默认均关闭：

- `HARNESS_BOT_AUTOMATION_ENABLED=0`
- `HARNESS_OPERATING_MEMORY_AUTO_EXTRACT=0`
- `HARNESS_CHAT_MEMORY_CONTEXT=0`

本次浏览器验收只在隔离测试进程显式打开自动化总开关，以生成自动审单、影响提示与冷却状态；未启用生产环境。实际验收如要开启自动审批，API/监听/Worker 应使用一致环境配置，不能仅在前端选择档位就假定后台已启用。

其他能力开关本步完成真实持久化，不新增其对应执行器。最终联合 Holdout、真实飞书联调范围、运行开关启用和 main 合并，等待用户另行确认。

## Bot 设置的即时反馈

设置开关先更新本地显示，再串行提交后台 CAS 写入。请求期间的后续修改按字段合并，使用上一条服务端确认的 revision 提交；旧确认之上叠加尚未发送的修改，避免开关跳回或漏掉连续点击。再次选择已选档位不会重复写入。

保存失败恢复到最后一次确认的设置；409 重新读取并提示确认，不自动覆盖他人的更新；撤权和切号取消队列并丢弃旧响应。前端的即时选择不改变后端权限，自动化生效仍以服务端保存结果为准。

设置保存不等待策略列表读取。设置与策略请求使用独立序号，策略列表静默刷新；策略决策/投票先接受服务端的权威结果，后续列表核对不再延长按钮等待。`saving` 仅表示后台未完成的设置保存，不再作为整页禁用条件。

离线回归：`node scripts/check-bot-responsiveness.mjs`（16 项），并保留 `check-autonomy-state.mjs`、`check-crud-races.mjs` 和 `check-governance-sync.mjs`。
