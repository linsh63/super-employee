import { useState } from 'react';
import { FileText, MessageSquare, Video, ArrowUpRight } from 'lucide-react';
import type { EvidenceCitation } from '@/types/domain';
import { useCitationNavigator } from '@/hooks/useCitationNavigator';

function CitationIcon({ type }: { type: EvidenceCitation['targetType'] }) {
  if (type === 'group_message') return <MessageSquare className="h-3 w-3 shrink-0" strokeWidth={1.7} />;
  if (type === 'meeting') return <Video className="h-3 w-3 shrink-0" strokeWidth={1.7} />;
  return <FileText className="h-3 w-3 shrink-0" strokeWidth={1.7} />;
}

export function CitationStrip({ citations }: { citations: EvidenceCitation[] }) {
  const { jumpToCitation } = useCitationNavigator();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (!citations.length) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      {citations.map((citation, idx) => {
        const isHovered = hoveredId === citation.id;
        return (
          <div
            key={citation.id}
            className="relative"
            onMouseEnter={() => setHoveredId(citation.id)}
            onMouseLeave={() => setHoveredId((prev) => (prev === citation.id ? null : prev))}
          >
            <button
              type="button"
              onClick={() => jumpToCitation(citation)}
              style={{
                backgroundColor: isHovered ? 'var(--bg-hover)' : 'var(--bg-subtle)',
                borderColor: isHovered ? 'var(--border-strong)' : 'var(--border-subtle)',
                color: isHovered ? 'var(--ink-primary)' : 'var(--ink-secondary)',
              }}
              className="group inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] transition-colors cursor-pointer"
            >
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="tp-tabular font-mono text-[10.5px]"
              >
                {idx + 1}
              </span>
              <CitationIcon type={citation.targetType} />
              <span className="max-w-[210px] truncate font-medium">{citation.sourceTitle}</span>
              <ArrowUpRight className="h-3 w-3 opacity-50 transition-opacity group-hover:opacity-100" />
            </button>

            {isHovered && (
              <div
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-default)',
                  boxShadow: 'var(--shadow-popover)',
                }}
                className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-80 rounded-lg border p-3 text-left"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span
                    style={{ color: 'var(--ink-primary)' }}
                    className="truncate text-xs font-medium"
                  >
                    {citation.sourceTitle}
                  </span>
                  {citation.docVersion && (
                    <span
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                      className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                    >
                      {citation.docVersion}
                    </span>
                  )}
                </div>
                <p
                  style={{ color: 'var(--ink-secondary)' }}
                  className="line-clamp-3 text-xs leading-relaxed"
                >
                  “{citation.snippet}”
                </p>
                <div
                  style={{ color: 'var(--ink-muted)' }}
                  className="mt-2 text-[11px]"
                >
                  点击跳转站内出处 →
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
