import { useEffect, useMemo, useState } from 'react';
import type { PolicyAction, ProjectPolicy } from '@/services/api/botSettingsApi';

export type RulesTab = 'active' | 'proposed';

export const POLICY_STATUS: Record<ProjectPolicy['status'], string> = {
  proposed: '待审批',
  active: '已生效',
  paused: '已取消',
  tripped: '已取消',
  rejected: '已拒绝',
  revoked: '已取消',
};

export function policyActions(policy: ProjectPolicy): Array<{ action: PolicyAction; label: string }> {
  if (policy.status === 'proposed') {
    return [
      { action: 'approve', label: '通过' },
      { action: 'reject', label: '拒绝' },
    ];
  }
  if (policy.status === 'active') {
    return [{ action: 'revoke', label: '取消' }];
  }
  if (policy.status === 'tripped' && policy.cooldown_cleared_at == null) {
    return [{ action: 'clear_cooldown', label: '解除限制' }];
  }
  return [];
}

function formatRuleSubtitle(memberName: string, summary: string): string {
  const clean = summary.trim().replace(/[。.]$/, '');
  if (!clean) return `仅放行 ${memberName}`;
  const withoutDup = clean.startsWith(`${memberName}发起的`)
    ? clean.slice(`${memberName}发起的`.length).trim()
    : clean;
  return withoutDup ? `仅放行 ${memberName} · ${withoutDup}` : `仅放行 ${memberName}`;
}

function BackChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-[16px]" aria-hidden="true">
      <path
        d="M10 3.5L5.5 8L10 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProjectScopeIcon({ isGeneral }: { isGeneral: boolean }) {
  if (isGeneral) {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-[15px] shrink-0 text-secondary" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="8" cy="8" rx="2.7" ry="6" stroke="currentColor" strokeWidth="1.4" />
        <path d="M2.4 8h11.2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-[15px] shrink-0 text-secondary" aria-hidden="true">
      <path
        d="M2.25 4.25A1.25 1.25 0 0 1 3.5 3h2.85c.38 0 .74.18.97.48l.68.92h4.5A1.25 1.25 0 0 1 13.75 5.65v6.1A1.25 1.25 0 0 1 12.5 13h-9a1.25 1.25 0 0 1-1.25-1.25v-7.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectPoliciesPage({
  tab,
  onTabChange,
  selectedProjectId,
  isGeneralProject = false,
  onClearProject,
  onBack,
  policies,
  projectNames,
  memberNames,
  ownerProjectIds,
  busy,
  error,
  onDecide,
  onVote,
}: {
  tab: RulesTab;
  onTabChange?: (tab: RulesTab) => void;
  selectedProjectId: string | null;
  isGeneralProject?: boolean;
  onClearProject?: () => void;
  onBack?: () => void;
  policies: ProjectPolicy[];
  projectNames: Record<string, string>;
  memberNames: Record<string, string>;
  ownerProjectIds: string[];
  busy: boolean;
  error: string | null;
  onDecide: (policy: ProjectPolicy, action: PolicyAction) => void;
  onVote?: (policy: ProjectPolicy, vote: 'agree' | 'oppose') => void;
}) {
  const [query, setQuery] = useState('');
  const [activePolicyId, setActivePolicyId] = useState<string | null>(null);

  const scopedPolicies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return policies.filter((p) => {
      if (selectedProjectId && p.project_id !== selectedProjectId) return false;
      if (!q) return true;
      const proj = (projectNames[p.project_id] ?? '').toLowerCase();
      const member = (memberNames[p.authorized_user_id] ?? p.authorized_user_id).toLowerCase();
      return (
        p.scope_label.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        proj.includes(q) ||
        member.includes(q)
      );
    });
  }, [policies, selectedProjectId, query, projectNames, memberNames]);

  const activePolicies = useMemo(
    () => scopedPolicies.filter((p) => p.status === 'active'),
    [scopedPolicies],
  );
  const proposedPolicies = useMemo(
    () => scopedPolicies.filter((p) => p.status === 'proposed'),
    [scopedPolicies],
  );
  const displayedPolicies = tab === 'active' ? activePolicies : proposedPolicies;

  useEffect(() => {
    setActivePolicyId(null);
  }, [tab, selectedProjectId]);

  const activePolicy = useMemo(
    () => (activePolicyId ? displayedPolicies.find((p) => p.id === activePolicyId) ?? null : null),
    [activePolicyId, displayedPolicies],
  );

  const selectedProjectName = selectedProjectId ? (projectNames[selectedProjectId] ?? '项目') : null;
  const heading = tab === 'active' ? '已生效' : '待审批';

  if (activePolicy) {
    const isOwner = ownerProjectIds.includes(activePolicy.project_id);
    const projectName = projectNames[activePolicy.project_id] ?? '项目';
    const memberName =
      memberNames[activePolicy.authorized_user_id] ?? activePolicy.authorized_user_id;
    const isActive = activePolicy.status === 'active';

    return (
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header
          style={{ borderColor: 'var(--se-divider)' }}
          className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setActivePolicyId(null)}
              aria-label={`返回${heading}列表`}
              title="返回列表"
              className="-ml-1 flex size-7 shrink-0 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
            >
              <BackChevronIcon />
            </button>
            <h1 className="truncate text-[14px] font-medium text-primary">
              {activePolicy.scope_label}
            </h1>
          </div>
          <span
            style={
              isActive
                ? { backgroundColor: 'var(--se-tl-green-bg)', color: 'var(--se-tl-green-accent)' }
                : { backgroundColor: 'var(--se-row-active)', color: 'var(--color-text-secondary)' }
            }
            className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-medium"
          >
            {POLICY_STATUS[activePolicy.status]}
          </span>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[700px] space-y-6 px-6 py-8 sm:px-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-tertiary">
                <span
                  style={{ backgroundColor: 'var(--se-row-active)' }}
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-secondary"
                >
                  {projectName}
                </span>
                <span>·</span>
                <span>仅放行 {memberName}</span>
                {activePolicy.visibility === 'owners' && (
                  <>
                    <span>·</span>
                    <span>仅负责人</span>
                  </>
                )}
              </div>
              <h2 className="mt-3 text-[20px] font-semibold leading-snug text-primary">
                {activePolicy.scope_label}
              </h2>
              {activePolicy.summary && (
                <p className="mt-2.5 text-[14px] leading-[1.7] text-secondary">
                  {activePolicy.summary}
                </p>
              )}
            </div>

            {isActive ? (
              isOwner && (
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      onDecide(activePolicy, 'revoke');
                      setActivePolicyId(null);
                    }}
                    style={{
                      borderColor: 'var(--se-divider)',
                      backgroundColor: 'var(--se-card-bg)',
                    }}
                    className="rounded-lg border px-3.5 py-1.5 text-[13px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    取消自动规则
                  </button>
                </div>
              )
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-[13px] text-secondary tabular-nums">
                  {activePolicy.agree_count ?? 0} 赞成 · {activePolicy.oppose_count ?? 0} 反对
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy || !activePolicy.live}
                    onClick={() => {
                      if (onVote) onVote(activePolicy, 'agree');
                      else {
                        onDecide(activePolicy, 'approve');
                        setActivePolicyId(null);
                      }
                    }}
                    style={{
                      backgroundColor:
                        activePolicy.my_vote === 'agree'
                          ? 'var(--se-tl-green-bg)'
                          : 'var(--se-row-active)',
                      color:
                        activePolicy.my_vote === 'agree'
                          ? 'var(--se-tl-green-accent)'
                          : undefined,
                      borderColor: 'var(--se-divider)',
                    }}
                    className="rounded-lg border px-3.5 py-1.5 text-[13px] font-medium text-primary transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {activePolicy.my_vote === 'agree' ? '已赞成' : '赞成'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (onVote) onVote(activePolicy, 'oppose');
                      else {
                        onDecide(activePolicy, 'reject');
                        setActivePolicyId(null);
                      }
                    }}
                    style={{
                      backgroundColor:
                        activePolicy.my_vote === 'oppose'
                          ? 'var(--se-tl-coral-bg)'
                          : 'var(--se-card-bg)',
                      color:
                        activePolicy.my_vote === 'oppose'
                          ? 'var(--se-tl-coral-accent)'
                          : undefined,
                      borderColor: 'var(--se-divider)',
                    }}
                    className="rounded-lg border px-3.5 py-1.5 text-[13px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {activePolicy.my_vote === 'oppose' ? '已反对' : '反对'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
      <header
        style={{ borderColor: 'var(--se-divider)' }}
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
      >
        <div className="flex min-w-0 items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回 Bot 设置"
              title="返回 Bot"
              className="-ml-1 flex size-7 shrink-0 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
            >
              <BackChevronIcon />
            </button>
          )}
          <span className="truncate text-[14px] font-medium text-primary">自动规则</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1040px] px-6 pt-7 pb-12 sm:px-10">
          {/* 顶栏：All / 当前筛选项目胶囊（对齐 Space） + Search */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {!selectedProjectName ? (
                <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                  All
                </h1>
              ) : (
                <span
                  style={{
                    backgroundColor: 'var(--se-row-active)',
                    color: 'var(--se-sidebar-title)',
                  }}
                  className="inline-flex h-9 max-w-[320px] items-center gap-2 rounded-full pl-3.5 pr-2.5 text-[15px] font-semibold"
                >
                  <ProjectScopeIcon isGeneral={isGeneralProject} />
                  <span className="truncate">{selectedProjectName}</span>
                  {onClearProject && (
                    <button
                      type="button"
                      aria-label={`取消筛选项目 ${selectedProjectName}`}
                      title="取消 Project 筛选"
                      onClick={onClearProject}
                      className="flex size-5 shrink-0 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                    >
                      <svg viewBox="0 0 12 12" fill="none" className="size-[11px]" aria-hidden="true">
                        <path
                          d="M3 3l6 6M9 3L3 9"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  )}
                </span>
              )}
            </div>

            <div className="relative w-full sm:w-[250px]">
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-[15px] -translate-y-1/2 text-tertiary"
              >
                <circle cx="7.25" cy="7.25" r="4.75" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M11 11l3 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                style={{
                  borderColor: 'var(--se-divider)',
                }}
                className="h-9 w-full rounded-full border bg-transparent pl-9 pr-8 text-[13.5px] text-primary placeholder:text-tertiary outline-none transition-colors focus:border-[var(--alpha-30)]"
              />
              {query && (
                <button
                  type="button"
                  aria-label="清空搜索"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-tertiary hover:text-primary cursor-pointer"
                >
                  <svg viewBox="0 0 12 12" fill="none" className="size-[12px]" aria-hidden="true">
                    <path
                      d="M3 3l6 6M9 3L3 9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* 状态切换：已生效 / 待审批（对齐 Decisions / Space 胶囊标签栏） */}
          <div className="mt-5 flex items-center gap-1 select-none">
            {(
              [
                { key: 'active', label: '已生效', count: activePolicies.length },
                { key: 'proposed', label: '待审批', count: proposedPolicies.length },
              ] as Array<{ key: RulesTab; label: string; count: number }>
            ).map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onTabChange?.(item.key)}
                  style={{
                    backgroundColor: active ? 'var(--se-row-active)' : 'transparent',
                    color: active ? 'var(--se-sidebar-title)' : 'var(--color-text-secondary)',
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                >
                  <span>{item.label}</span>
                  <span className="text-[12px] text-tertiary tabular-nums">{item.count}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <p role="status" className="mt-3 text-[12.5px] text-secondary">
              {error}
            </p>
          )}

          <div className="mt-5">
            <div
              style={{ borderColor: 'var(--se-divider)' }}
              className="hidden items-center gap-6 border-b pb-2.5 text-[12px] font-medium text-tertiary md:flex"
            >
              <div className="min-w-0 flex-1">Rule</div>
              <div className="w-[180px] shrink-0">Project</div>
              <div className="w-[132px] shrink-0 text-right">Action</div>
            </div>

            {displayedPolicies.length === 0 ? (
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="mt-6 rounded-[16px] border border-dashed py-14 text-center"
              >
                <p className="text-[14px] text-tertiary">
                  {tab === 'active' ? '当前暂无已生效的自动规则' : '当前暂无待审批的提权规则'}
                </p>
              </div>
            ) : (
              <div>
                {displayedPolicies.map((policy) => {
                  const isOwner = ownerProjectIds.includes(policy.project_id);
                  const projectName = projectNames[policy.project_id] ?? '项目';
                  const memberName =
                    memberNames[policy.authorized_user_id] ?? policy.authorized_user_id;

                  return (
                    <div
                      key={policy.id}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="border-b py-1 last:border-b-0"
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setActivePolicyId(policy.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActivePolicyId(policy.id);
                          }
                        }}
                        className="group -mx-2.5 flex flex-col gap-2.5 rounded-[10px] px-2.5 py-2.5 transition-[background-color] hover:bg-[var(--se-row-hover)] cursor-pointer outline-none md:flex-row md:items-center md:gap-6"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium leading-snug text-primary">
                            {policy.scope_label}
                          </div>
                          <div className="mt-0.5 truncate text-[12px] text-tertiary">
                            {formatRuleSubtitle(memberName, policy.summary)}
                          </div>
                        </div>

                        <div className="truncate text-[13px] text-secondary md:w-[180px] md:shrink-0">
                          {projectName}
                        </div>

                        <div className="flex items-center justify-end gap-1.5 md:w-[132px] md:shrink-0">
                          {tab === 'active' ? (
                            isOwner ? (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDecide(policy, 'revoke');
                                }}
                                style={{ borderColor: 'var(--se-divider)' }}
                                className="h-7 rounded-lg border px-2.5 text-[12px] font-medium text-secondary transition-colors hover:bg-[var(--se-card-bg)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                              >
                                取消
                              </button>
                            ) : (
                              <span className="text-[12px] text-tertiary">
                                {POLICY_STATUS[policy.status]}
                              </span>
                            )
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={busy || !policy.live}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onVote) onVote(policy, 'agree');
                                  else onDecide(policy, 'approve');
                                }}
                                style={{
                                  backgroundColor:
                                    policy.my_vote === 'agree'
                                      ? 'var(--se-tl-green-bg)'
                                      : 'var(--se-row-active)',
                                  color:
                                    policy.my_vote === 'agree'
                                      ? 'var(--se-tl-green-accent)'
                                      : undefined,
                                  borderColor: 'var(--se-divider)',
                                }}
                                className="h-7 rounded-lg border px-2.5 text-[12px] font-medium text-primary transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                              >
                                {policy.my_vote === 'agree' ? '已赞成' : '赞成'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onVote) onVote(policy, 'oppose');
                                  else onDecide(policy, 'reject');
                                }}
                                style={{
                                  backgroundColor:
                                    policy.my_vote === 'oppose'
                                      ? 'var(--se-tl-coral-bg)'
                                      : undefined,
                                  color:
                                    policy.my_vote === 'oppose'
                                      ? 'var(--se-tl-coral-accent)'
                                      : undefined,
                                  borderColor: 'var(--se-divider)',
                                }}
                                className="h-7 rounded-lg border px-2.5 text-[12px] font-medium text-secondary transition-colors hover:bg-[var(--se-card-bg)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                              >
                                {policy.my_vote === 'oppose' ? '已反对' : '反对'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
