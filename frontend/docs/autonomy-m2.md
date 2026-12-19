# M2 最小前端闭环

对应后端分支 `feat/autonomy-m2`，前端分支 `feat/autonomy-m2-ui`。本次不合并 main，不执行 Holdout，也不更改后端默认开关。

## 已接入

- Bot 设置通过团队 GET/PUT 读取、保存；每次 PUT 携带 `expected_revision`。409 自动重拉最新状态并提示用户确认，不重试覆盖他人的修改。API 设置不读取或写入旧 localStorage。
- store 按账号和团队隔离，切团队、登录、登出使旧请求失效。登出立即清空 Bot 并移除当前前端身份；旧登出响应不会删除新登录的令牌或状态。
- 设置只允许团队 owner/admin 修改。策略治理只对 `ownedProjectIds` 中的项目显示操作，团队管理员不自动等于项目 Owner；后端仍独立验权。
- 策略列表展示当前可见策略、状态、回放次数和误放行数，支持批准、拒绝、暂停、恢复、撤销、解除冷却。解除冷却不会被描述成已经恢复生效。设置保存后立即刷新策略状态，窗口聚焦和定时刷新用于同步其他成员的变更。
- Scheduled 映射自动审批、策略、异议与影响字段，展示“自动通过（知悉）”、关联文档提示和原单异议记录。
- 已自动通过且未异议的审单可填写原因发起异议。成功后刷新已处理原单和待处理复投单。请求序号与账号 epoch 保护投票、轮询、异议及登出之间的竞争。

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
