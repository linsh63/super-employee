import { useEffect, useMemo, useRef, useState } from 'react';
import type { AiTimelineBlock, TimelineTone } from '@/types/domain';

const CARD_WIDTH = 162;
const STEP_X = 104;
const SIDE_PAD = Math.ceil(CARD_WIDTH / 2) + 22;
const AXIS_Y = 124;
const TRACK_HEIGHT = 248;
const STEM_HEIGHT = 36;

interface ToneStyles {
  accent: string;
  bg: string;
  border: string;
  halo: string;
}

const TONE_MAP: Record<TimelineTone, ToneStyles> = {
  coral: {
    accent: 'var(--se-tl-coral-accent)',
    bg: 'var(--se-tl-coral-bg)',
    border: 'var(--se-tl-coral-border)',
    halo: 'var(--se-tl-coral-halo)',
  },
  blue: {
    accent: 'var(--se-tl-blue-accent)',
    bg: 'var(--se-tl-blue-bg)',
    border: 'var(--se-tl-blue-border)',
    halo: 'var(--se-tl-blue-halo)',
  },
  green: {
    accent: 'var(--se-tl-green-accent)',
    bg: 'var(--se-tl-green-bg)',
    border: 'var(--se-tl-green-border)',
    halo: 'var(--se-tl-green-halo)',
  },
  amber: {
    accent: 'var(--se-tl-amber-accent)',
    bg: 'var(--se-tl-amber-bg)',
    border: 'var(--se-tl-amber-border)',
    halo: 'var(--se-tl-amber-halo)',
  },
  neutral: {
    accent: 'var(--se-tl-neutral-accent)',
    bg: 'var(--se-tl-neutral-bg)',
    border: 'var(--se-tl-neutral-border)',
    halo: 'var(--se-tl-neutral-halo)',
  },
};

function HorizontalHintIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 5.5h9.5m0 0L9.75 3.25M12 5.5 9.75 7.75" />
      <path d="M13.5 10.5H4m0 0 2.25-2.25M4 10.5l2.25 2.25" />
    </svg>
  );
}

interface ChatTimelineProps {
  timeline: AiTimelineBlock;
  onSelectCitation?: (citationId: string) => void;
}

/**
 * Chat 横向交错时间线组件（像素级对齐 ChatGPT 桌面端样式）：
 * - 事件上下交错排列、节点等距分布、支持拖拽/滚轮左右滑动
 * - 完全数据驱动：legend 为空时自动单色渲染，传入 legend 时按 categoryKey 自动着色
 * - 若事件携带 citationId，点击卡片可联动右侧 Sources 定位原文出处
 */
export function ChatTimeline({ timeline, onSelectCitation }: ChatTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [scrollEdge, setScrollEdge] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const legend = timeline.legend ?? [];
  const toneByCategory = useMemo(() => {
    const map = new Map<string, TimelineTone>();
    for (const item of legend) {
      map.set(item.key, item.tone);
    }
    return map;
  }, [legend]);

  const trackWidth = useMemo(() => {
    if (timeline.events.length <= 1) return 560;
    return Math.max(560, SIDE_PAD * 2 + (timeline.events.length - 1) * STEP_X);
  }, [timeline.events.length]);

  const syncScrollEdges = () => {
    const el = scrollRef.current;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 4;
    setCanScroll(overflow);
    setScrollEdge({
      left: overflow && el.scrollLeft > 8,
      right: overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
    });
  };

  useEffect(() => {
    syncScrollEdges();
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(syncScrollEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [trackWidth]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMouseMove = (e: MouseEvent) => {
      const el = scrollRef.current;
      const drag = dragStateRef.current;
      if (!el || !drag.active) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 4) {
        drag.moved = true;
      }
      el.scrollLeft = drag.startScrollLeft - dx;
      syncScrollEdges();
    };
    const onMouseUp = () => {
      dragStateRef.current.active = false;
      setIsDragging(false);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging]);

  if (timeline.events.length === 0) return null;

  return (
    <div className="my-1.5 w-full select-none">
      {/* 卡片上方大标题（与原版截图一致） */}
      {timeline.title && (
        <h2 className="mb-3 text-[20px] font-semibold tracking-tight text-primary">
          {timeline.title}
        </h2>
      )}

      {/* 圆角深色时间线容器 */}
      <div
        style={{
          backgroundColor: 'var(--se-tl-surface)',
          borderColor: 'var(--se-divider)',
        }}
        className="relative w-full overflow-hidden rounded-[14px] border"
      >
        {/* 顶部居中图例（未传 legend 时自动隐藏，实现单色极简模式） */}
        {legend.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-4 pt-4 pb-0.5 text-[12px] text-secondary">
            {legend.map((item) => {
              const tone = TONE_MAP[item.tone] ?? TONE_MAP.neutral;
              return (
                <span key={item.key} className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: tone.accent }}
                    className="size-2 shrink-0 rounded-full"
                  />
                  <span>{item.label}</span>
                </span>
              );
            })}
          </div>
        )}

        {/* 横向滚动轨道 */}
        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={syncScrollEdges}
            onMouseDown={handleMouseDown}
            className={`se-no-scrollbar overflow-x-auto px-2 ${
              canScroll ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          >
            <div
              style={{ width: trackWidth, height: TRACK_HEIGHT }}
              className="relative mx-auto"
            >
              {/* 中央横向轴线 */}
              <div
                style={{
                  top: AXIS_Y,
                  backgroundColor: 'var(--se-tl-axis)',
                }}
                className="pointer-events-none absolute right-6 left-6 h-[1.5px] -translate-y-1/2 rounded-full"
              />

              {/* 上下交错节点与卡片 */}
              {timeline.events.map((evt, index) => {
                const isTop = index % 2 === 0;
                const x =
                  timeline.events.length === 1
                    ? trackWidth / 2
                    : SIDE_PAD + index * STEP_X;
                const resolvedTone =
                  evt.categoryKey && toneByCategory.has(evt.categoryKey)
                    ? toneByCategory.get(evt.categoryKey)!
                    : 'neutral';
                const styles = TONE_MAP[resolvedTone];
                const clickable = Boolean(evt.citationId && onSelectCitation);

                const handleCardClick = () => {
                  if (dragStateRef.current.moved) return;
                  if (evt.citationId && onSelectCitation) {
                    onSelectCitation(evt.citationId);
                  }
                };

                return (
                  <div
                    key={evt.id}
                    style={{ left: x }}
                    className="absolute top-0 bottom-0"
                  >
                    {/* 轴上带光晕节点圆点 */}
                    <span
                      style={{
                        top: AXIS_Y,
                        backgroundColor: styles.halo,
                      }}
                      className="pointer-events-none absolute left-0 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                    >
                      <span
                        style={{ backgroundColor: styles.accent }}
                        className="size-2 rounded-full"
                      />
                    </span>

                    {/* 竖向连接细线 */}
                    <span
                      style={{
                        top: isTop ? AXIS_Y - STEM_HEIGHT : AXIS_Y,
                        height: STEM_HEIGHT,
                        backgroundColor: styles.accent,
                      }}
                      className="pointer-events-none absolute left-0 w-[1.5px] -translate-x-1/2 opacity-85"
                    />

                    {/* 事件卡片 */}
                    <div
                      role={clickable ? 'button' : undefined}
                      tabIndex={clickable ? 0 : undefined}
                      data-citation-link={clickable ? 'true' : undefined}
                      onClick={clickable ? handleCardClick : undefined}
                      onKeyDown={
                        clickable
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleCardClick();
                              }
                            }
                          : undefined
                      }
                      style={{
                        width: CARD_WIDTH,
                        bottom: isTop ? TRACK_HEIGHT - (AXIS_Y - STEM_HEIGHT) : undefined,
                        top: isTop ? undefined : AXIS_Y + STEM_HEIGHT,
                        backgroundColor: styles.bg,
                        borderColor: styles.border,
                      }}
                      className={`absolute left-0 -translate-x-1/2 rounded-[10px] border px-3 py-2.5 text-center transition-transform ${
                        clickable
                          ? 'cursor-pointer hover:-translate-y-0.5'
                          : ''
                      }`}
                    >
                      <div className="text-[11px] leading-tight text-secondary">
                        {evt.date}
                      </div>
                      <div
                        style={{ color: styles.accent }}
                        className="mt-1 line-clamp-1 text-[13.5px] font-semibold leading-snug"
                      >
                        {evt.title}
                      </div>
                      {evt.subtitle && (
                        <div className="mt-0.5 line-clamp-1 text-[11.5px] leading-snug text-secondary">
                          {evt.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 边缘渐隐提示（仅在可滚动方向出现） */}
          {scrollEdge.left && (
            <div
              style={{
                background:
                  'linear-gradient(to right, var(--se-tl-surface) 0%, transparent 100%)',
              }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-8"
            />
          )}
          {scrollEdge.right && (
            <div
              style={{
                background:
                  'linear-gradient(to left, var(--se-tl-surface) 0%, transparent 100%)',
              }}
              className="pointer-events-none absolute top-0 bottom-0 right-0 w-10"
            />
          )}
        </div>

        {/* 底部滑动提示 */}
        <div className="flex items-center justify-center gap-1.5 px-4 pt-0.5 pb-3.5 text-[11.5px] text-tertiary">
          <HorizontalHintIcon className="size-3.5" />
          <span>{canScroll ? '左右滑动查看完整时间线' : '按时间顺序排列，点击节点可查看原文来源'}</span>
        </div>
      </div>
    </div>
  );
}
