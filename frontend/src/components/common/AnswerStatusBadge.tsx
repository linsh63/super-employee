import { Lock } from 'lucide-react';
import type { AnswerStatus } from '@/types/domain';

const STATUS_META: Record<
  AnswerStatus,
  {
    label: string;
    dotColor: string;
    isPrivate?: boolean;
  }
> = {
  answered: {
    label: '已回答',
    dotColor: 'var(--dot-answered)',
  },
  needs_clarification: {
    label: '需要澄清',
    dotColor: 'var(--dot-clarify)',
  },
  pending_confirmation: {
    label: '待确认 · 存在冲突',
    dotColor: 'var(--dot-conflict)',
  },
  insufficient_evidence: {
    label: '证据不足',
    dotColor: 'var(--dot-insufficient)',
  },
  private_delivery: {
    label: '私密定向投递',
    dotColor: 'var(--dot-private)',
    isPrivate: true,
  },
};

export function AnswerStatusBadge({ status }: { status: AnswerStatus }) {
  const { label, dotColor, isPrivate } = STATUS_META[status];
  return (
    <span
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-default)',
        color: 'var(--ink-secondary)',
      }}
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium"
    >
      {isPrivate ? (
        <Lock className="h-3 w-3 shrink-0" style={{ color: 'var(--ink-secondary)' }} strokeWidth={1.8} />
      ) : (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
      {label}
    </span>
  );
}
