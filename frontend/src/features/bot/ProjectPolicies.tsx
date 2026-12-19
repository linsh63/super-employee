import type { PolicyAction, ProjectPolicy } from '@/services/api/botSettingsApi';

export const POLICY_STATUS: Record<ProjectPolicy['status'], string> = {
  proposed: '待批准', active: '生效中', paused: '已暂停', tripped: '已熔断', rejected: '已拒绝', revoked: '已撤销',
};
export function policyActions(policy: ProjectPolicy): Array<{ action: PolicyAction; label: string }> {
  if (policy.status === 'proposed') return [{ action: 'approve', label: '批准' }, { action: 'reject', label: '拒绝' }, { action: 'revoke', label: '撤销' }];
  if (policy.status === 'active') return [{ action: 'pause', label: '暂停' }, { action: 'revoke', label: '撤销' }];
  if (policy.status === 'paused') return [{ action: 'resume', label: '恢复' }, { action: 'revoke', label: '撤销' }];
  if (policy.status === 'tripped' && policy.cooldown_cleared_at == null) return [{ action: 'clear_cooldown', label: '解除冷却' }];
  if (policy.status === 'tripped') return [{ action: 'revoke', label: '撤销' }];
  return [];
}
export function ProjectPolicies({ policies, projectNames, ownerProjectIds, busy, error, onDecide }: {
  policies: ProjectPolicy[]; projectNames: Record<string, string>; ownerProjectIds: string[]; busy: boolean; error: string | null;
  onDecide: (policy: ProjectPolicy, action: PolicyAction) => void;
}) {
  return <div className="mt-5">
    <h3 className="mb-2 px-1 text-[13px] font-medium text-secondary">项目自动化策略</h3>
    {error && <p role="status" className="px-1 pb-2 text-[12px] text-secondary">{error}</p>}
    <div className="overflow-hidden rounded-[14px] border" style={{ backgroundColor: 'var(--se-card-bg)', borderColor: 'var(--se-divider)' }}>
      {policies.length === 0 ? <p className="px-4 py-3.5 text-[12.5px] text-tertiary">暂无可见策略</p> : policies.map(policy => <div key={policy.id} className="border-b px-4 py-3.5 last:border-b-0" style={{ borderColor: 'var(--se-divider)' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><p className="text-[13.5px] text-primary">{policy.scope_label}</p><p className="mt-1 text-[12px] text-tertiary">{projectNames[policy.project_id] ?? '项目'}{policy.visibility === 'owners' ? ' · 仅项目负责人' : ''}</p></div>
          <span className="shrink-0 text-[12px] text-secondary">{POLICY_STATUS[policy.status]}</span>
        </div>
        <p className="mt-2 text-[12px] text-secondary">{policy.replay_metrics.replay_true_positive == null ? '人工授权' : `历史全票 ${policy.replay_metrics.replay_true_positive} 次 · 误放行 ${policy.replay_metrics.replay_false_allow ?? 0} 次`}</p>
        {!policy.live && <p className="mt-1 text-[12px] text-tertiary">当前授权或证据已失效，无法自动执行</p>}
        {policy.status === 'tripped' && policy.cooldown_cleared_at != null && <p className="mt-1 text-[12px] text-tertiary">冷却已解除，策略尚未恢复生效</p>}
        {ownerProjectIds.includes(policy.project_id) && <div className="mt-2 flex flex-wrap gap-3">{policyActions(policy).map(item => <button type="button" key={item.action} disabled={busy || ((item.action === 'approve' || item.action === 'resume') && !policy.live)} onClick={() => onDecide(policy, item.action)} className="text-[12px] text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed">{item.label}</button>)}</div>}
      </div>)}
    </div>
  </div>;
}
