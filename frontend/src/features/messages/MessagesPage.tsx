import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Users,
  Lock,
  ArrowRight,
  AtSign,
  Send,
  FileText,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { services } from '@/services/registry';
import { BrandMark } from '@/components/common/BrandMark';
import { ReturnBanner } from '@/components/citation/ReturnBanner';
import { CitationStrip } from '@/components/citation/CitationStrip';
import type { GroupChat, PendingDecision } from '@/types/domain';

export function MessagesPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [groups, setGroups] = useState<GroupChat[]>([]);
  const [decisions, setDecisions] = useState<PendingDecision[]>([]);
  const [viewMode, setViewMode] = useState<'decisions' | 'group'>('group');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const paramGroup = searchParams.get('group');
  const highlightId = searchParams.get('highlight');

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    Promise.all([
      services.core.messages.listGroups(currentUser.id),
      services.core.decisions.listDecisions(currentUser.id),
    ]).then(([groupList, decisionList]) => {
      if (!active) return;
      setGroups(groupList);
      setDecisions(decisionList);

      if (paramGroup && groupList.some((g) => g.id === paramGroup)) {
        setViewMode('group');
        setSelectedGroupId(paramGroup);
      } else {
        setSelectedGroupId((prev) =>
          prev && groupList.some((g) => g.id === prev) ? prev : (groupList[0]?.id ?? null),
        );
      }
    });
    return () => {
      active = false;
    };
  }, [currentUser, paramGroup]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? null,
    [groups, selectedGroupId],
  );

  const pendingCount = decisions.filter((d) => d.status === 'pending').length;

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* 第二栏：待确定事项（勾图标）+ 内部项目群聊 */}
      <section
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[272px] shrink-0 flex-col border-r"
      >
        <div className="flex h-[52px] shrink-0 items-center px-4">
          <h2 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            消息
          </h2>
        </div>

        {/* 顶置「待确定事项（勾图标）」原生列表行 */}
        <div className="px-2 pb-2">
          <button
            type="button"
            onClick={() => {
              setViewMode('decisions');
              setSearchParams({}, { replace: true });
            }}
            style={{
              backgroundColor: viewMode === 'decisions' ? 'var(--bg-elevated)' : 'transparent',
              borderColor: viewMode === 'decisions' ? 'var(--border-default)' : 'var(--border-subtle)',
            }}
            className="flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0"
                style={{ color: viewMode === 'decisions' ? 'var(--accent-ink)' : 'var(--ink-secondary)' }}
                strokeWidth={1.8}
              />
              <span className="text-[13px] font-medium" style={{ color: 'var(--ink-primary)' }}>
                待确定事项
              </span>
            </div>
            {pendingCount > 0 && (
              <span
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-primary)',
                  borderColor: 'var(--border-default)',
                }}
                className="tp-tabular rounded-md border px-1.5 py-0.5 text-[11px] font-semibold"
              >
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        <div
          style={{ color: 'var(--ink-muted)' }}
          className="px-3.5 pt-2 pb-1.5 text-[11px] font-medium"
        >
          项目群聊（{groups.length}）
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {groups.map((group) => {
            const isSelected = viewMode === 'group' && group.id === selectedGroupId;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  setViewMode('group');
                  setSelectedGroupId(group.id);
                  setSearchParams({ group: group.id }, { replace: true });
                }}
                style={{
                  backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: isSelected ? 'var(--border-subtle)' : 'transparent',
                }}
                className="w-full rounded-lg border px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {group.name}
                  </span>
                  <span className="tp-tabular shrink-0 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {group.lastActiveAt}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {group.lastMessagePreview}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span>{group.projectTag}</span>
                  <span>{group.memberCount} 人</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 第三栏：待确定事项视图 或 群聊对话流 */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ReturnBanner />

        {viewMode === 'decisions' ? (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div className="mx-auto max-w-[740px]">
              <div className="mb-5 border-b pb-4">
                <h1 className="text-[16px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                  待确定事项
                </h1>
                <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  核心规则变更经 Owner 显性确认后新决议立即生效，关联文档由 Super Employee 在后台静默修订。
                </p>
              </div>

              <div className="space-y-3">
                {decisions.map((decision) => (
                  <article
                    key={decision.id}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-default)',
                    }}
                    className="rounded-lg border p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          style={{
                            borderColor: 'var(--border-default)',
                            color: 'var(--ink-secondary)',
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                decision.kind === 'owner_approval'
                                  ? 'var(--dot-conflict)'
                                  : 'var(--dot-answered)',
                            }}
                          />
                          {decision.kind === 'owner_approval' ? 'Owner 待拍板' : '已生效 · 需知悉'}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {decision.projectName} · {decision.changeSource.channelLabel}
                        </span>
                      </div>
                      <span className="tp-tabular text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {decision.createdAt}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-[14.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      {decision.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {decision.summary}
                    </p>

                    <CitationStrip citations={[decision.changeSource.citation]} />

                    <div
                      style={{ borderColor: 'var(--border-subtle)' }}
                      className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
                    >
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                        <FileText className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>
                          关联文档：
                          {decision.affectedDocs.map((d) => `《${d.docTitle}》→ ${d.targetVersion}`).join('、')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {decision.kind === 'owner_approval' ? (
                          <>
                            <button
                              type="button"
                              style={{
                                borderColor: 'var(--border-default)',
                                color: 'var(--ink-secondary)',
                              }}
                              className="rounded-md border px-3 py-1 text-xs font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
                            >
                              暂缓
                            </button>
                            <button
                              type="button"
                              style={{
                                backgroundColor: 'var(--accent-primary)',
                                color: 'var(--accent-fg)',
                              }}
                              className="rounded-md px-3 py-1 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              确认生效
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            style={{
                              borderColor: 'var(--border-default)',
                              color: 'var(--ink-primary)',
                            }}
                            className="rounded-md border px-3 py-1 text-xs font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
                          >
                            已知悉
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : activeGroup ? (
          <>
            <header
              style={{ borderColor: 'var(--border-subtle)' }}
              className="flex h-[52px] shrink-0 items-center justify-between border-b px-6"
            >
              <div className="flex items-center gap-2.5">
                <h1 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                  {activeGroup.name}
                </h1>
                <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {activeGroup.memberCount}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--dot-answered)' }} />
                Super Employee 在群
              </span>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="mx-auto flex max-w-[760px] flex-col gap-5">
                {activeGroup.messages.map((msg) => {
                  const isHighlighted = highlightId === msg.id;

                  if (msg.kind === 'bot_redacted_notice') {
                    const canOpenPrivate =
                      currentUser && msg.redactedMeta?.requesterUserId === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-3 rounded-lg p-1 ${isHighlighted ? 'tp-highlight-arrival' : ''}`}
                      >
                        <BrandMark size={28} />
                        <div
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--border-default)',
                          }}
                          className="max-w-[520px] rounded-lg border px-4 py-3"
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                              Super Employee
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              <Lock className="h-3 w-3" strokeWidth={1.7} />
                              受限范围保护
                            </span>
                          </div>
                          <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            {msg.content}
                          </p>
                          {canOpenPrivate && msg.redactedMeta && (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/ai-chat?session=${encodeURIComponent(msg.redactedMeta!.targetAiSessionId)}`)
                              }
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-default)',
                                color: 'var(--ink-primary)',
                              }}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                            >
                              前往 AI 会话查看完整回答
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (msg.kind === 'bot_change_hint') {
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-3 rounded-lg p-1 ${isHighlighted ? 'tp-highlight-arrival' : ''}`}
                      >
                        <BrandMark size={28} />
                        <div
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--border-subtle)',
                          }}
                          className="max-w-[560px] rounded-lg border px-4 py-2.5"
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                              Super Employee
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--dot-conflict)' }} />
                              变更捕获
                            </span>
                            <span className="tp-tabular text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                              {msg.createdAt}
                            </span>
                          </div>
                          <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 rounded-lg p-1.5 ${isHighlighted ? 'tp-highlight-arrival' : ''}`}
                    >
                      <div
                        style={{
                          backgroundColor: 'var(--avatar-2-bg)',
                          color: '#ffffff',
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                      >
                        {msg.senderAvatarText ?? msg.senderName.slice(0, 1)}
                      </div>
                      <div className="min-w-0 max-w-[620px]">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                            {msg.senderName}
                          </span>
                          <span className="tp-tabular text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {msg.createdAt}
                          </span>
                        </div>
                        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-6 pb-5 pt-2">
              <div
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-default)',
                  boxShadow: 'var(--shadow-composer)',
                }}
                className="mx-auto max-w-[760px] rounded-xl border px-3.5 py-2"
              >
                <div className="mb-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => (prev.includes('@Super Employee') ? prev : `@Super Employee ${prev}`))
                    }
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <AtSign className="h-3 w-3" />
                    Super Employee
                  </button>
                  <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    提问请 @；普通发言将在后台静默检测规则变更
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`发送消息至 ${activeGroup.name}…`}
                    className="flex-1 bg-transparent py-1 text-[14px] outline-none placeholder:text-[var(--ink-muted)]"
                  />
                  <button
                    type="button"
                    onClick={() => setDraft('')}
                    style={{
                      backgroundColor: draft.trim() ? 'var(--accent-primary)' : 'var(--bg-subtle)',
                      color: draft.trim() ? 'var(--accent-fg)' : 'var(--ink-muted)',
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-xs font-medium cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    发送
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            请选择项目群聊或待确定事项
          </div>
        )}
      </section>
    </div>
  );
}
