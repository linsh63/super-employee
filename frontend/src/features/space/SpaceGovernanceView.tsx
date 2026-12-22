import { useMemo, useState } from 'react';
import {
  CloseBold,
  FileDocument,
  Folder,
  Globe,
  Search,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import type {
  GovernanceDocumentItem,
  GovernanceGapItem,
  GovernanceQueueResponse,
} from '@/services/api/governanceApi';

type GovernanceTab = 'docs' | 'gaps';

function summarizeDocIssues(doc: GovernanceDocumentItem): string {
  const parts: string[] = [];
  if (doc.superseded.length > 0) parts.push(`${doc.superseded.length} 项条款已替代`);
  if (doc.stale_recheck.length > 0) parts.push(`${doc.stale_recheck.length} 项受上游影响`);
  if (doc.expired_ttl.length > 0) parts.push(`${doc.expired_ttl.length} 项临时条款到期`);
  if (doc.open_conflict_count > 0) parts.push(`${doc.open_conflict_count} 项冲突`);
  if (parts.length === 0 && doc.drafts.length > 0) return doc.drafts[0].summary;
  return parts.join(' · ');
}

function docStatusMeta(doc: GovernanceDocumentItem): {
  label: string;
  bg: string;
  color: string;
} {
  if (doc.drafts.length > 0) {
    return {
      label: '待确认草案',
      bg: 'var(--se-tl-green-bg)',
      color: 'var(--se-tl-green-accent)',
    };
  }
  if (doc.open_conflict_count > 0) {
    return {
      label: '待消解冲突',
      bg: 'var(--se-tl-coral-bg)',
      color: 'var(--se-tl-coral-accent)',
    };
  }
  if (doc.stale_recheck.length > 0) {
    return {
      label: '待核对',
      bg: 'var(--se-tl-amber-bg)',
      color: 'var(--se-tl-amber-accent)',
    };
  }
  return {
    label: '待同步',
    bg: 'var(--se-tl-amber-bg)',
    color: 'var(--se-tl-amber-accent)',
  };
}

export function SpaceGovernanceView({
  queue,
  loading,
  error,
  selectedProjectName,
  isGeneralProject,
  projectNamesById,
  onClearProject,
  onOpenDoc,
  onCreateDocFromGap,
  onDismissGap,
}: {
  queue: GovernanceQueueResponse | null;
  loading: boolean;
  error: string | null;
  selectedProjectName: string | null;
  isGeneralProject: boolean;
  projectNamesById: Record<string, string>;
  onClearProject: () => void;
  onOpenDoc: (doc: GovernanceDocumentItem) => void;
  onCreateDocFromGap: (gap: GovernanceGapItem) => void;
  onDismissGap: (gap: GovernanceGapItem) => void;
}) {
  const [tab, setTab] = useState<GovernanceTab>('docs');
  const [searchQuery, setSearchQuery] = useState('');

  const docs = useMemo(() => {
    const raw = queue?.docs ?? [];
    const kw = searchQuery.trim().toLowerCase();
    if (!kw) return raw;
    return raw.filter((doc) => {
      const projLabels = doc.project_ids.map((id) => projectNamesById[id] ?? '').join(' ').toLowerCase();
      return (
        doc.title.toLowerCase().includes(kw) ||
        projLabels.includes(kw) ||
        doc.drafts.some((d) => d.summary.toLowerCase().includes(kw))
      );
    });
  }, [queue?.docs, searchQuery, projectNamesById]);

  const gaps = useMemo(() => {
    const raw = queue?.gaps ?? [];
    const kw = searchQuery.trim().toLowerCase();
    if (!kw) return raw;
    return raw.filter((gap) => {
      const proj = (projectNamesById[gap.project_id] ?? '').toLowerCase();
      return gap.sample_question.toLowerCase().includes(kw) || proj.includes(kw);
    });
  }, [queue?.gaps, searchQuery, projectNamesById]);

  const resolveProjectLabel = (projectIds: string[]) => {
    const labels = projectIds.map((id) => projectNamesById[id]).filter(Boolean);
    return labels.length > 0 ? labels.join('、') : '通用';
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-8 pb-12 sm:px-10">
        {/* 顶栏：待治理 / 当前筛选项目胶囊 + Search */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {!selectedProjectName ? (
              <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                待治理
              </h1>
            ) : (
              <>
                <h1 className="truncate text-[24px] font-semibold tracking-tight text-primary">
                  待治理
                </h1>
                <span
                  style={{
                    backgroundColor: 'var(--se-row-active)',
                    color: 'var(--se-sidebar-title)',
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full pl-3 pr-2 text-[13.5px] font-medium"
                >
                  {isGeneralProject ? (
                    <Globe className="size-[14px] text-secondary" />
                  ) : (
                    <Folder className="size-[14px] text-secondary" />
                  )}
                  <span className="truncate max-w-[200px]">{selectedProjectName}</span>
                  <button
                    type="button"
                    aria-label={`取消筛选项目 ${selectedProjectName}`}
                    onClick={onClearProject}
                    className="flex size-5 items-center justify-center rounded-full text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
                  >
                    <CloseBold className="size-[10px]" />
                  </button>
                </span>
              </>
            )}
          </div>

          <div className="w-[210px] sm:w-[250px]">
            <Input
              pill
              size="lg"
              variant="outline"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              startAdornment={<Search className="size-[15px] text-tertiary" />}
              endAdornment={
                searchQuery ? (
                  <button
                    type="button"
                    aria-label="清空搜索"
                    onClick={() => setSearchQuery('')}
                    className="flex items-center text-tertiary hover:text-primary cursor-pointer"
                  >
                    <CloseBold className="size-[12px]" />
                  </button>
                ) : undefined
              }
            />
          </div>
        </div>

        {/* 双 Tab：文档修订 / 知识缺口 */}
        <div className="mt-5 mb-5 flex items-center gap-1 select-none">
          {(
            [
              { key: 'docs', label: '文档修订', count: docs.length },
              { key: 'gaps', label: '知识缺口', count: gaps.length },
            ] as Array<{ key: GovernanceTab; label: string; count: number }>
          ).map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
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
          <p role="status" className="mb-4 text-[13px] text-danger">
            {error}
          </p>
        )}

        {loading && !queue ? (
          <div className="py-16 text-center text-[13.5px] text-tertiary">正在加载…</div>
        ) : tab === 'docs' ? (
          docs.length === 0 ? (
            <div className="py-16 text-center text-[13.5px] text-tertiary">暂无待修订文档</div>
          ) : (
            <div>
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="hidden items-center gap-6 border-b px-3 pb-2.5 text-[12px] font-medium text-tertiary md:flex"
              >
                <span className="min-w-0 flex-1">Document</span>
                <span className="w-[180px] shrink-0">Project</span>
                <span className="w-[110px] shrink-0 text-right">Status</span>
              </div>

              <div className="divide-y" style={{ borderColor: 'var(--se-divider)' }}>
                {docs.map((doc) => {
                  const status = docStatusMeta(doc);
                  const subtitle = doc.drafts[0]?.summary || summarizeDocIssues(doc);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => onOpenDoc(doc)}
                      style={{ borderColor: 'var(--se-divider)' }}
                      className="group flex w-full items-center gap-6 rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          style={{
                            borderColor: 'var(--se-divider)',
                            backgroundColor: 'var(--se-card-bg)',
                          }}
                          className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border text-secondary"
                        >
                          <FileDocument className="size-[16px]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium text-primary">
                            {doc.title}
                          </div>
                          {subtitle && (
                            <div className="mt-0.5 truncate text-[12.5px] text-tertiary">
                              {subtitle}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="hidden w-[180px] shrink-0 truncate text-[13px] text-secondary md:block">
                        {resolveProjectLabel(doc.project_ids)}
                      </div>

                      <div className="flex w-[110px] shrink-0 justify-end">
                        <span
                          style={{ backgroundColor: status.bg, color: status.color }}
                          className="inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap"
                        >
                          {status.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )
        ) : gaps.length === 0 ? (
          <div className="py-16 text-center text-[13.5px] text-tertiary">暂无知识缺口</div>
        ) : (
          <div>
            <div
              style={{ borderColor: 'var(--se-divider)' }}
              className="hidden items-center gap-6 border-b px-3 pb-2.5 text-[12px] font-medium text-tertiary md:flex"
            >
              <span className="min-w-0 flex-1">Question</span>
              <span className="w-[180px] shrink-0">Project</span>
              <span className="w-[144px] shrink-0 text-right">Action</span>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--se-divider)' }}>
              {gaps.map((gap) => (
                <div
                  key={gap.gap_key}
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex items-center gap-6 rounded-xl px-3 py-3.5 transition-colors hover:bg-[var(--se-row-hover)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium text-primary">
                      {gap.sample_question}
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-tertiary tabular-nums">
                      {gap.count} 次未命中
                    </div>
                  </div>

                  <div className="hidden w-[180px] shrink-0 truncate text-[13px] text-secondary md:block">
                    {projectNamesById[gap.project_id] ?? '通用'}
                  </div>

                  <div className="flex w-[144px] shrink-0 items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onCreateDocFromGap(gap)}
                      style={{
                        borderColor: 'var(--se-divider)',
                        backgroundColor: 'var(--se-row-active)',
                      }}
                      className="h-7 rounded-lg border px-2.5 text-[12px] font-medium text-primary transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
                    >
                      新建文档
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissGap(gap)}
                      style={{
                        borderColor: 'var(--se-divider)',
                      }}
                      className="h-7 rounded-lg border px-2.5 text-[12px] text-secondary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer whitespace-nowrap"
                    >
                      忽略
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
