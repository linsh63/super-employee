# K3 实连同步验收

基于前端 `34d19d9` 与后端 `e0ba022`，在两仓 `feat/k3-api-integration` 分支实现。不改变现有页面布局或添加说明横幅，仅复用现有按钮/保存状态显示「索引中…」。

## 数据与生命周期

- `governanceApi` 与后端八项路由、snake_case 字段、CAS 请求体及 `Idempotency-Key` 对齐。`api` 模式应用/回滚先获得 `task_id`，随后轮询 `/space/tasks/{task_id}`，每 500ms 一次，整体最多 60 秒；`ready` 才结束索引状态。超时不取消服务器任务，由既有 4 秒 Space revision 轮询继续接管。
- 页面卸载、切号与切团队会取消请求。Store 保存会话世代并检查 Space 的当前用户/团队；即使传输层忽略取消，旧响应也不能回填新会话。退出登录先清理敏感状态，再等待注销请求。
- 成功应用/回滚后刷新 Space、文档治理详情与治理队列，更新编辑器正文和编辑基准。后台自动起草或自动应用通过 revision 变化刷新角标与提示条；`processing → ready` 也能触发正文同步，不依赖版本数字再次变化。
- 后台更新不会自动覆盖正在编辑、正在保存或保留失败草稿的本地正文。普通项目使用 Team 返回的项目名，「通用」只映射 `sharedProjectId`；无法解析项目名时不悄悄新建无归属文档。
- `mock` 保持独立内存资料，应用/回滚不发真实 HTTP、不轮询伪任务；仍同步 Space 本地正文与版本。

## 离线检查

```bash
export PATH="/home/linsih/.local/bin:$PATH"
cd /media/data2/linsih/super-employee/frontend
VITE_DATA_MODE=mock npm run build
VITE_DATA_MODE=api npm run build
node scripts/check-space-hidden-detail.mjs
node scripts/check-space-archives.mjs
node scripts/check-crud-races.mjs
node scripts/check-autonomy-state.mjs
node scripts/check-governance-sync.mjs
```

新增治理脚本直接执行实际 API 适配器和 Zustand store，用延迟传输覆盖任务就绪、超时、取消、登出、迟到响应、403/404 失效、请求序列与 mock 模式隔离。

真实 HTTP 烟测：

```bash
cd /media/data2/linsih/compose
PYTHONPATH=.:tests /media/data2/linsih/compose_ref/rag/.m2-venv/bin/python -B \
  scripts/k3_http_smoke.py --frontend-dir /media/data2/linsih/super-employee/frontend
```

烟测通过 Vite proxy 运行实际 `httpClient/coreApiService/governanceApi`，背后是真实 FastAPI 与 BackgroundWorker；仅模型与编码器注入确定性夹具。工作区和端口临时隔离，结束清理，0 付费模型调用。包含 67 次真实请求、零 HTTP 错误，验证登录、团队/文档、通用/普通项目名、治理队列、编译/忽略/应用、索引就绪、回滚、未纳管文档纳管和真实 qa_runs 缺口的新建/忽略。

服务器真实体验的三终端启动、GPU/CuDNN/代理配置与 SSH 转发命令见后端 `docs/K3-EXPERIENCE.md`。该体验使用真实模型，需用户在 API 与 Worker 终端分别安全输入 Key；本轮未调用真实付费模型。
