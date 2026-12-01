import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Lock, ArrowUp, MessageSquareText } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { services } from '@/services/registry';
import { BrandMark } from '@/components/common/BrandMark';
import { AnswerStatusBadge } from '@/components/common/AnswerStatusBadge';
import { CitationStrip } from '@/components/citation/CitationStrip';
import type { AiSession } from '@/types/domain';

function renderRichLines(text: string) {
  return text.split('\n').map((line, index) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={index} className={index > 0 ? 'mt-2' : ''}>
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} style={{ color: 'var(--ink-primary)' }} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </p>
    );
  });
}

export function AiChatPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sessions, setSessions] = useState<AiSession[]>([]);
  const [prompts, setPrompts] = useState<Array<{ id: string; tag: string; prompt: string }>>([]);
  const [selectedId, setSelectedId] = useState<string | null>('session-showcase-states');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  const paramSession = searchParams.get('session');
  const isNewMode = searchParams.get('new') === '1';

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    Promise.all([
      services.core.chat.listSessions(currentUser.id),
      services.core.chat.listOnboardingPrompts(currentUser.id),
    ]).then(([sessionList, promptList]) => {
      if (!active) return;
      setSessions(sessionList);
      setPrompts(promptList);
      setSelectedId((prev) => {
        if (isNewMode) return null;
        if (paramSession && sessionList.some((s) => s.id === paramSession)) {
          return paramSession;
        }
        if (prev && sessionList.some((s) => s.id === prev)) {
          return prev;
        }
        return sessionList[0]?.id ?? null;
      });
    });
    return () => {
      active = false;
    };
  }, [currentUser, paramSession, isNewMode]);

  const filteredSessions = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return sessions;
    return sessions.filter((s) => s.title.toLowerCase().includes(keyword));
  }, [sessions, query]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === selectedId) ?? null,
    [sessions, selectedId],
  );

  const handleSelectSession = (id: string | null) => {
    setSelectedId(id);
    if (id) {
      setSearchParams({ session: id }, { replace: true });
    } else {
      setSearchParams({ new: '1' }, { replace: true });
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* 第二栏：历史会话列表 */}
      <section
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[264px] shrink-0 flex-col border-r"
      >
        <div className="flex items-center justify-between px-3.5 pt-3.5 pb-2.5">
          <h2 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            AI 会话
          </h2>
          <button
            type="button"
            onClick={() => handleSelectSession(null)}
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-default)',
              color: 'var(--ink-primary)',
            }}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            新建
          </button>
        </div>

        <div className="px-3 pb-2.5">
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
            className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5"
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-muted)' }} strokeWidth={1.7} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索会话…"
              className="w-full bg-transparent text-xs outline-none placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {filteredSessions.map((session) => {
            const isSelected = session.id === selectedId;
            return (
              <button
                key={session.id}
                type="button"
                onClick={() => handleSelectSession(session.id)}
                style={{
                  backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: isSelected ? 'var(--border-subtle)' : 'transparent',
                }}
                className="w-full rounded-lg border px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  {session.category === 'private_delivery' ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-muted)' }} strokeWidth={1.7} />
                  ) : (
                    <MessageSquareText
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: isSelected ? 'var(--accent-ink)' : 'var(--ink-muted)' }}
                      strokeWidth={1.7}
                    />
                  )}
                  <span
                    style={{ color: 'var(--ink-primary)' }}
                    className="truncate text-[13px] font-medium"
                  >
                    {session.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between pl-5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span className="truncate">{session.projectLabel ?? '全项目'}</span>
                  <span className="tp-tabular shrink-0">{session.updatedAt}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 第三栏：极简现代对话主画布 */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {activeSession ? (
          <>
            <header
              style={{ borderColor: 'var(--border-subtle)' }}
              className="flex h-[52px] shrink-0 items-center justify-between border-b px-6"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <h1 className="truncate text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                  {activeSession.title}
                </h1>
                {activeSession.category === 'private_delivery' && (
                  <AnswerStatusBadge status="private_delivery" />
                )}
              </div>
              <span className="shrink-0 text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                Super Employee
              </span>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-7">
              <div className="mx-auto flex max-w-[740px] flex-col gap-7">
                {activeSession.messages.map((msg) =>
                  msg.role === 'user' ? (
                    <div key={msg.id} className="flex flex-col items-end gap-1.5">
                      {msg.originTag && (
                        <span
                          style={{
                            borderColor: 'var(--border-default)',
                            color: 'var(--ink-muted)',
                          }}
                          className="rounded-md border px-2 py-0.5 text-[11px]"
                        >
                          {msg.originTag}
                        </span>
                      )}
                      <div
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-primary)',
                        }}
                        className="max-w-[82%] rounded-xl px-4 py-2.5 text-[14px] leading-relaxed"
                      >
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start gap-3">
                      <BrandMark size={26} />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="text-[13px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                            Super Employee
                          </span>
                          {msg.answerStatus && <AnswerStatusBadge status={msg.answerStatus} />}
                          <span className="tp-tabular text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {msg.createdAt}
                          </span>
                        </div>
                        <div
                          style={{ color: 'var(--ink-primary)' }}
                          className="text-[14.5px] leading-[1.72]"
                        >
                          {renderRichLines(msg.content)}
                        </div>
                        {msg.citations && <CitationStrip citations={msg.citations} />}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10">
            <div className="w-full max-w-[660px]">
              <div className="mb-6 flex items-center gap-3">
                <BrandMark size={34} />
                <div>
                  <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                    你好，{currentUser?.name ?? '伙伴'}
                  </h1>
                  <p className="mt-0.5 text-[13px]" style={{ color: 'var(--ink-secondary)' }}>
                    历史群聊、文档与会议记录已就绪，可以直接提问或从以下场景开始。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {prompts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDraft(item.prompt)}
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-default)',
                    }}
                    className="rounded-lg border p-3.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="mb-1 text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                      {item.tag}
                    </div>
                    <p className="text-[13px] leading-snug font-medium" style={{ color: 'var(--ink-primary)' }}>
                      {item.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 底部干净输入条 */}
        <div className="px-6 pb-5 pt-2">
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-composer)',
            }}
            className="mx-auto flex max-w-[740px] items-end gap-2 rounded-xl border px-3.5 py-2 focus-within:border-[var(--accent-primary)]"
          >
            <textarea
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="向 Super Employee 提问…"
              className="max-h-32 flex-1 resize-none bg-transparent py-1 text-[14px] leading-relaxed outline-none placeholder:text-[var(--ink-muted)]"
            />
            <button
              type="button"
              onClick={() => setDraft('')}
              disabled={!draft.trim()}
              style={{
                backgroundColor: draft.trim() ? 'var(--accent-primary)' : 'var(--bg-subtle)',
                color: draft.trim() ? 'var(--accent-fg)' : 'var(--ink-muted)',
              }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              title="发送"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
