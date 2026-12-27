import { useEffect, useId, useState } from 'react';
import { ChevronRight } from '@openai/apps-sdk-ui/components/Icon';
import { ShimmerText } from '@openai/apps-sdk-ui/components/ShimmerText';
import { isVisibleProgressStep, progressLabel } from '@/services/api/chatMessage';
import type { AiMessage } from '@/types/domain';

export function AnswerProgress({ message }: { message: AiMessage }) {
  const { isPending, workStartedAt, workedDuration, progress, thoughtSummary, content } = message;
  const pending = Boolean(isPending);
  const [override, setOverride] = useState<{ pending: boolean; expanded: boolean }>();
  const expanded = override?.pending === pending ? override.expanded : pending;
  const [elapsed, setElapsed] = useState(0);
  const detailsId = useId();

  useEffect(() => {
    if (!isPending || workStartedAt === undefined) return;
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - workStartedAt) / 1000)));
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [isPending, workStartedAt]);

  if (!isPending && !workedDuration) return null;

  const steps = progress?.filter(isVisibleProgressStep) ?? [];
  const labels = isPending || !thoughtSummary
    ? steps.map((step) => ({ text: progressLabel(step), running: isPending && step.status === 'running' }))
    : thoughtSummary.split('\n').map((text) => ({ text, running: false }));

  return (
    <div className="w-full">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setOverride({ pending, expanded: !expanded })}
          className="inline-flex items-center gap-1 text-[13px] text-tertiary transition-colors hover:text-secondary cursor-pointer"
        >
          <span className="tabular-nums">{isPending ? `Worked for ${elapsed}s` : workedDuration}</span>
          <ChevronRight className={`size-3.5 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </button>
        {isPending && content && <span className="text-[12px] text-tertiary">草稿核对中</span>}
      </div>
      <div
        id={detailsId}
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            role={isPending && expanded ? 'status' : undefined}
            style={{ borderColor: 'var(--se-divider)' }}
            className="mt-2 border-l-2 pl-3 text-[12.5px] leading-relaxed text-secondary"
          >
            {labels.length ? labels.map(({ text, running }, index) => (
              <div key={index}>{running ? <ShimmerText as="span">{text}…</ShimmerText> : text}</div>
            )) : isPending && <ShimmerText as="span">正在处理…</ShimmerText>}
          </div>
        </div>
      </div>
    </div>
  );
}
