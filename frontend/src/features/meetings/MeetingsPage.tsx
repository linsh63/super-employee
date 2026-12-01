import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Users, CheckCircle2, FileText } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { services } from '@/services/registry';
import { ReturnBanner } from '@/components/citation/ReturnBanner';
import type { MeetingItem } from '@/types/domain';

export function MeetingsPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const [searchParams, setSearchParams] = useSearchParams();
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const paramMeeting = searchParams.get('meeting');
  const highlightId = searchParams.get('highlight');

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    services.core.meetings.listMeetings(currentUser.id).then((list) => {
      if (!active) return;
      setMeetings(list);
      setSelectedId((prev) => {
        if (paramMeeting && list.some((m) => m.id === paramMeeting)) {
          return paramMeeting;
        }
        if (prev && list.some((m) => m.id === prev)) {
          return prev;
        }
        return list[0]?.id ?? null;
      });
    });
    return () => {
      active = false;
    };
  }, [currentUser, paramMeeting]);

  const activeMeeting = useMemo(
    () => meetings.find((m) => m.id === selectedId) ?? null,
    [meetings, selectedId],
  );

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* 第二栏：单场会议列表 */}
      <section
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[272px] shrink-0 flex-col border-r"
      >
        <div className="flex h-[52px] shrink-0 items-center px-4">
          <h2 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            会议
          </h2>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {meetings.map((meeting) => {
            const isSelected = meeting.id === selectedId;
            const isGenerated = meeting.minutesState === 'generated';
            return (
              <button
                key={meeting.id}
                type="button"
                onClick={() => {
                  setSelectedId(meeting.id);
                  setSearchParams({ meeting: meeting.id }, { replace: true });
                }}
                style={{
                  backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: isSelected ? 'var(--border-subtle)' : 'transparent',
                }}
                className="w-full rounded-lg border px-2.5 py-2.5 text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--ink-secondary)' }}>
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isGenerated ? 'var(--dot-answered)' : 'var(--dot-conflict)',
                      }}
                    />
                    {isGenerated ? '已生成纪要' : '待生成纪要'}
                  </span>
                  <span className="tp-tabular">{meeting.heldAt}</span>
                </div>
                <div className="mt-1.5 text-[13px] font-medium leading-snug" style={{ color: 'var(--ink-primary)' }}>
                  {meeting.title}
                </div>
                <div className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {meeting.projectName} · {meeting.durationLabel}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 第三栏：会议详情 */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ReturnBanner />

        {activeMeeting ? (
          <div className="flex-1 overflow-y-auto px-9 py-7">
            <div className="mx-auto max-w-[740px]">
              <div
                style={{ borderColor: 'var(--border-subtle)' }}
                className="flex flex-wrap items-start justify-between gap-4 border-b pb-5"
              >
                <div>
                  <div className="mb-1 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {activeMeeting.projectName}
                  </div>
                  <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                    {activeMeeting.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {activeMeeting.heldAt}（{activeMeeting.durationLabel}）
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {activeMeeting.participants.join('、')}
                    </span>
                  </div>
                </div>

                {activeMeeting.minutesState === 'not_generated' && (
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-fg)',
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" strokeWidth={1.8} />
                    一键生成会议纪要
                  </button>
                )}
              </div>

              {activeMeeting.minutesFile ? (
                <div className="mt-6 space-y-6">
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                      会议摘要
                    </h3>
                    <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {activeMeeting.minutesFile.summary}
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                      核心决议
                    </h3>
                    <div className="space-y-2">
                      {activeMeeting.minutesFile.keyDecisions.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--border-subtle)',
                          }}
                          className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                            highlightId === item.id ? 'tp-highlight-arrival' : ''
                          }`}
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: 'var(--ink-secondary)' }}
                            strokeWidth={1.7}
                          />
                          <span style={{ color: 'var(--ink-primary)' }}>{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="mb-2.5 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                    原始会议记录
                  </div>
                  <div
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                    }}
                    className="whitespace-pre-line rounded-lg border p-4 text-[13.5px] leading-[1.8]"
                  >
                    {activeMeeting.rawTranscript}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            当前角色下暂无会议记录
          </div>
        )}
      </section>
    </div>
  );
}
