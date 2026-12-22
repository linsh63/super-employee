import { useState } from 'react';
import { ChevronDown, ChevronLeft } from '@openai/apps-sdk-ui/components/Icon';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import type {
  GovernanceClause,
  GovernanceDocumentItem,
  GovernanceDraftDetail,
} from '@/services/api/governanceApi';

function formatUnixTimestamp(sec: number): string {
  if (!sec) return '—';
  const d = new Date(sec * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 单行极简提示条：仅当文档有待确认草案或待同步规则更新时渲染，无多余解释。 */
export function SpaceDocGovernanceBar({
  detail,
  compiling,
  error,
  onOpenDraft,
  onCompileDraft,
}: {
  detail: GovernanceDocumentItem | null | undefined;
  compiling: boolean;
  error: string | null;
  onOpenDraft: (draftId: string) => void;
  onCompileDraft: () => void;
}) {
  if (!detail) return null;
  const pendingDraft = detail.drafts[0] ?? null;
  const updateCount = detail.superseded.length + detail.stale_recheck.length + detail.expired_ttl.length;
  if (!pendingDraft && updateCount === 0 && detail.open_conflict_count === 0) return null;

  const hasDraft = Boolean(pendingDraft);
  const dotColor = hasDraft
    ? 'var(--se-tl-green-accent)'
    : detail.open_conflict_count > 0
      ? 'var(--se-tl-coral-accent)'
      : 'var(--se-tl-amber-accent)';

  const label = pendingDraft
    ? pendingDraft.summary || '有修订草案待确认'
    : updateCount > 0
      ? `发现 ${updateCount} 项规则更新待同步`
      : `存在 ${detail.open_conflict_count} 项未决冲突`;

  return (
    <div
      style={{
        borderColor: 'var(--se-divider)',
        backgroundColor: 'var(--se-card-bg)',
      }}
      className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2 sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          style={{ backgroundColor: dotColor }}
          className="size-2 shrink-0 rounded-full"
          aria-hidden="true"
        />
        <span className="truncate text-[13px] text-primary">{label}</span>
        {error && <span className="truncate text-[12px] text-danger">{error}</span>}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {pendingDraft ? (
          <button
            type="button"
            onClick={() => onOpenDraft(pendingDraft.id)}
            style={{
              backgroundColor: 'var(--se-row-active)',
              borderColor: 'var(--se-divider)',
            }}
            className="h-7 rounded-lg border px-3 text-[12.5px] font-medium text-primary transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
          >
            查看 Diff
          </button>
        ) : updateCount > 0 && detail.can_edit ? (
          <button
            type="button"
            disabled={compiling}
            onClick={onCompileDraft}
            style={{
              backgroundColor: 'var(--se-row-active)',
              borderColor: 'var(--se-divider)',
            }}
            className="h-7 rounded-lg border px-3 text-[12.5px] font-medium text-primary transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            {compiling ? '生成中…' : '生成修订草案'}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** 独立主区红绿 Unified Diff 审阅视图。 */
export function SpaceRevisionDiffView({
  draft,
  detail,
  applying,
  indexing = false,
  error,
  onBack,
  onApply,
  onDismiss,
}: {
  draft: GovernanceDraftDetail;
  detail: GovernanceDocumentItem | null | undefined;
  applying: boolean;
  indexing?: boolean;
  error: string | null;
  onBack: () => void;
  onApply: () => void;
  onDismiss: () => void;
}) {
  const [showClauses, setShowClauses] = useState(false);

  const diffLines = draft.diff_text
    .split('\n')
    .filter((line) => !line.startsWith('--- ') && !line.startsWith('+++ '))
    .filter((line, idx, arr) => !(idx === arr.length - 1 && line === ''));

  const clauses: GovernanceClause[] = [
    ...(detail?.superseded ?? []),
    ...(detail?.stale_recheck ?? []),
    ...(detail?.expired_ttl ?? []),
  ];

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
      <header
        style={{ borderColor: 'var(--se-divider)' }}
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            color="secondary"
            size="sm"
            uniform
            pill={false}
            aria-label="返回文档"
            title="返回文档"
            onClick={onBack}
            className="-ml-1 rounded-lg text-secondary hover:text-primary"
          >
            <ChevronLeft className="size-[16px]" />
          </Button>
          <span className="truncate text-[14px] font-medium text-primary">{draft.title}</span>
          <span
            style={{ backgroundColor: 'var(--se-row-active)' }}
            className="shrink-0 rounded-full px-2 py-0.5 text-[11.5px] text-secondary"
          >
            {draft.origin_mode === 'auto_draft' ? '自动起草' : '手动草案'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={applying}
            onClick={onDismiss}
            style={{ borderColor: 'var(--se-divider)' }}
            className="h-8 rounded-lg border px-3 text-[13px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary disabled:opacity-40 cursor-pointer"
          >
            忽略
          </button>
          <button
            type="button"
            disabled={applying}
            onClick={onApply}
            style={{
              backgroundColor: 'var(--se-tl-green-bg)',
              color: 'var(--se-tl-green-accent)',
              borderColor: 'var(--se-tl-green-border)',
            }}
            className="h-8 rounded-lg border px-3.5 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            {indexing ? '索引中…' : applying ? '应用中…' : '应用并升版'}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-10">
        <div className="mx-auto w-full max-w-[820px] space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[17px] font-semibold text-primary">{draft.summary}</h2>
            <span className="shrink-0 text-[12px] text-tertiary tabular-nums">
              v{draft.base_version} → v{draft.base_version + 1}
            </span>
          </div>

          {error && (
            <p role="status" className="text-[13px] text-danger">
              {error}
            </p>
          )}

          {/* Unified Diff 正文 */}
          <div
            style={{
              borderColor: 'var(--se-divider)',
              backgroundColor: 'var(--se-card-bg)',
            }}
            className="overflow-hidden rounded-xl border font-mono text-[13px] leading-[1.7]"
          >
            {diffLines.map((line, idx) => {
              const isHunk = line.startsWith('@@');
              const isAdd = line.startsWith('+');
              const isDel = line.startsWith('-');
              const style = isAdd
                ? {
                    backgroundColor: 'var(--se-tl-green-bg)',
                    color: 'var(--se-tl-green-accent)',
                  }
                : isDel
                  ? {
                      backgroundColor: 'var(--se-tl-coral-bg)',
                      color: 'var(--se-tl-coral-accent)',
                    }
                  : isHunk
                    ? {
                        backgroundColor: 'var(--se-row-hover)',
                        color: 'var(--color-text-tertiary)',
                      }
                    : undefined;
              return (
                <div
                  key={idx}
                  style={style}
                  className={`px-4 py-0.5 whitespace-pre-wrap break-words ${
                    !isAdd && !isDel && !isHunk ? 'text-secondary' : ''
                  }`}
                >
                  {line || ' '}
                </div>
              );
            })}
          </div>

          {/* 依据条款（默认折叠） */}
          {clauses.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setShowClauses((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[12.5px] text-tertiary transition-colors hover:text-primary cursor-pointer"
              >
                <ChevronDown
                  className={`size-[13px] transition-transform ${showClauses ? 'rotate-180' : '-rotate-90'}`}
                />
                <span>依据条款 ({clauses.length})</span>
              </button>

              {showClauses && (
                <div
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mt-2.5 divide-y rounded-xl border"
                >
                  {clauses.map((c) => (
                    <div
                      key={c.edge_id}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="px-4 py-3 text-[13px]"
                    >
                      <div className="font-medium text-primary">{c.subject}</div>
                      {c.replacement ? (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px]">
                          <span className="line-through text-tertiary">{c.value}</span>
                          <span className="text-tertiary">→</span>
                          <span style={{ color: 'var(--se-tl-green-accent)' }}>
                            {c.replacement.value}
                          </span>
                        </div>
                      ) : c.stale_by ? (
                        <div className="mt-1 text-[12.5px] text-secondary">
                          上游变更：{c.stale_by.value}
                        </div>
                      ) : (
                        <div className="mt-1 text-[12.5px] text-tertiary">{c.value}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** 文档版本历史与一键回滚视图（由文档右上角 ··· 菜单进入）。 */
export function SpaceVersionHistoryView({
  detail,
  rollingBack,
  indexing = false,
  error,
  onBack,
  onRollback,
}: {
  detail: GovernanceDocumentItem;
  rollingBack: boolean;
  indexing?: boolean;
  error: string | null;
  onBack: () => void;
  onRollback: (targetVersion: number) => void;
}) {
  const versions = detail.versions ?? [];

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
      <header
        style={{ borderColor: 'var(--se-divider)' }}
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            color="secondary"
            size="sm"
            uniform
            pill={false}
            aria-label="返回文档"
            title="返回文档"
            onClick={onBack}
            className="-ml-1 rounded-lg text-secondary hover:text-primary"
          >
            <ChevronLeft className="size-[16px]" />
          </Button>
          <span className="truncate text-[14px] font-medium text-primary">
            版本历史 · {detail.title}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-10">
        <div className="mx-auto w-full max-w-[760px]">
          {error && (
            <p role="status" className="mb-4 text-[13px] text-danger">
              {error}
            </p>
          )}

          {versions.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-tertiary">暂无版本记录</div>
          ) : (
            <div>
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="flex items-center gap-6 border-b px-3 pb-2.5 text-[12px] font-medium text-tertiary"
              >
                <span className="min-w-0 flex-1">Version</span>
                <span className="w-[150px] shrink-0">Time</span>
                <span className="w-[88px] shrink-0 text-right">Action</span>
              </div>

              <div className="divide-y" style={{ borderColor: 'var(--se-divider)' }}>
                {versions.map((ver) => {
                  const isCurrent = ver.version === detail.active_version;
                  return (
                    <div
                      key={ver.version}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="flex items-center gap-6 px-3 py-3.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span className="text-[14px] font-medium text-primary tabular-nums">
                          v{ver.version}
                        </span>
                        {isCurrent && (
                          <span
                            style={{
                              backgroundColor: 'var(--se-tl-green-bg)',
                              color: 'var(--se-tl-green-accent)',
                            }}
                            className="rounded-full px-2 py-0.5 text-[11.5px] font-medium"
                          >
                            当前
                          </span>
                        )}
                        {ver.origin_draft_id && (
                          <span
                            style={{ backgroundColor: 'var(--se-row-active)' }}
                            className="rounded-full px-2 py-0.5 text-[11.5px] text-secondary"
                          >
                            治理修订
                          </span>
                        )}
                      </div>

                      <div className="w-[150px] shrink-0 text-[12.5px] text-tertiary tabular-nums">
                        {formatUnixTimestamp(ver.created_at)}
                      </div>

                      <div className="flex w-[88px] shrink-0 justify-end">
                        {isCurrent || !detail.can_edit ? (
                          <span className="text-[12px] text-tertiary">—</span>
                        ) : (
                          <button
                            type="button"
                            disabled={rollingBack}
                            onClick={() => onRollback(ver.version)}
                            style={{ borderColor: 'var(--se-divider)' }}
                            className="h-7 rounded-lg border px-2.5 text-[12px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary disabled:opacity-40 cursor-pointer"
                          >
                            {indexing ? '索引中…' : rollingBack ? '回滚中…' : '回滚'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
