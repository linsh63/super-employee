import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  FileText,
  Video,
  BotMessageSquare,
  Plug,
  ExternalLink,
  Check,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import { useThemeStore, type AccentPreset } from '@/stores/useThemeStore';
import { services } from '@/services/registry';
import type { UserProfile } from '@/types/domain';

const NAV_ITEMS = [
  { to: '/messages', label: '消息', Icon: MessageSquare },
  { to: '/docs', label: '文档', Icon: FileText },
  { to: '/meetings', label: '会议', Icon: Video },
  { to: '/ai-chat', label: 'AI 会话', Icon: BotMessageSquare },
  { to: '/external', label: '外部接入', Icon: Plug },
];

const ACCENT_OPTIONS: Array<{ id: AccentPreset; label: string; swatch: string }> = [
  { id: 'mono', label: '纯黑白', swatch: '#18181b' },
  { id: 'vermilion', label: '朱红单点', swatch: '#d94625' },
  { id: 'cobalt', label: '钴蓝单点', swatch: '#2563eb' },
];

function avatarStyle(tone: UserProfile['avatarTone']) {
  if (tone === 'terracotta') {
    return { backgroundColor: 'var(--avatar-2-bg)', color: '#ffffff' };
  }
  if (tone === 'slate') {
    return { backgroundColor: 'var(--avatar-3-bg)', color: '#ffffff' };
  }
  return { backgroundColor: 'var(--avatar-1-bg)', color: 'var(--ink-inverse)' };
}

export function AppShell() {
  const navigate = useNavigate();
  const { currentUser, demoUsers, token, switchDemoUser, openRoleInNewTab, logout } = useAuthStore();
  const { mode, toggleMode, accent, setAccent } = useThemeStore();
  const tasks = useAsyncTaskStore((s) => s.tasks);
  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.silent && t.status === 'running'),
    [tasks],
  );
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [pendingDecisionCount, setPendingDecisionCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    services.core.decisions.listDecisions(currentUser.id).then((list) => {
      if (!active) return;
      setPendingDecisionCount(list.filter((d) => d.status === 'pending').length);
    });
    return () => {
      active = false;
    };
  }, [currentUser]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
    }
    if (roleMenuOpen) {
      window.addEventListener('mousedown', handleClickOutside);
    }
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [roleMenuOpen]);

  return (
    <div
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-primary)' }}
      className="flex h-screen w-screen overflow-hidden"
    >
      {/* 第一栏：极简原生软件风主导航 Rail */}
      <aside
        style={{
          backgroundColor: 'var(--bg-rail)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[64px] shrink-0 flex-col items-center justify-between border-r py-3.5 select-none"
      >
        <div className="flex w-full flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/ai-chat')}
            className="cursor-pointer transition-opacity hover:opacity-85"
            title="Super Employee"
          >
            <BrandMark size={30} />
          </button>

          <nav className="flex w-full flex-col items-center gap-1 px-1.5">
            {NAV_ITEMS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className="relative flex w-full flex-col items-center gap-1 rounded-lg py-2 text-[10.5px] font-medium transition-colors hover:bg-[var(--bg-hover)]"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                  color: isActive ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  boxShadow: isActive ? 'inset 0 0 0 1px var(--border-subtle)' : 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <div className="relative">
                      <Icon className="h-[17px] w-[17px]" strokeWidth={isActive ? 2 : 1.6} />
                      {to === '/messages' && pendingDecisionCount > 0 && (
                        <span
                          style={{
                            backgroundColor: 'var(--dot-alert)',
                            color: '#ffffff',
                          }}
                          className="tp-tabular absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-1 text-[9.5px] font-semibold"
                        >
                          {pendingDecisionCount}
                        </span>
                      )}
                    </div>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* 底部：日/夜间一键切换 + 演示角色菜单 */}
        <div className="relative flex flex-col items-center gap-2.5" ref={menuRef}>
          {activeTasks.length > 0 && (
            <div
              title={activeTasks.map((t) => t.label).join('、')}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className="h-2 w-2 animate-pulse rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
            </div>
          )}

          <button
            type="button"
            onClick={toggleMode}
            title={mode === 'light' ? '切换至夜间模式' : '切换至日间模式'}
            style={{ color: 'var(--ink-secondary)' }}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            {mode === 'light' ? (
              <Moon className="h-[16px] w-[16px]" strokeWidth={1.7} />
            ) : (
              <Sun className="h-[16px] w-[16px]" strokeWidth={1.7} />
            )}
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={() => setRoleMenuOpen((open) => !open)}
              className="flex flex-col items-center gap-1 cursor-pointer"
              title={`当前角色：${currentUser.name}（点击切换角色或外观）`}
            >
              <div
                style={{
                  ...avatarStyle(currentUser.avatarTone),
                  boxShadow: roleMenuOpen ? '0 0 0 2px var(--bg-rail), 0 0 0 3.5px var(--accent-primary)' : 'none',
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-opacity hover:opacity-85"
              >
                {currentUser.avatarText}
              </div>
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="max-w-[54px] truncate text-[10px]"
              >
                {currentUser.name}
              </span>
            </button>
          )}

          {roleMenuOpen && currentUser && (
            <div
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-default)',
                boxShadow: 'var(--shadow-popover)',
              }}
              className="absolute bottom-0 left-[58px] z-50 w-76 rounded-xl border p-3"
            >
              <div className="mb-2.5 border-b pb-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {currentUser.name}
                  </span>
                  <span
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                    className="rounded px-1.5 py-0.5 text-[10.5px]"
                  >
                    {currentUser.title}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                  sessionStorage · {token?.slice(0, 14)}…
                </p>
              </div>

              <div className="mb-1.5 text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                切换角色（支持右侧新标签页并行对比）
              </div>
              <div className="flex flex-col gap-1">
                {demoUsers.map((user) => {
                  const isCurrent = user.id === currentUser.id;
                  return (
                    <div
                      key={user.id}
                      style={{
                        backgroundColor: isCurrent ? 'var(--bg-subtle)' : 'transparent',
                      }}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      <button
                        type="button"
                        onClick={async () => {
                          await switchDemoUser(user.id);
                          setRoleMenuOpen(false);
                        }}
                        className="flex flex-1 items-center gap-2 text-left cursor-pointer"
                      >
                        <span
                          style={avatarStyle(user.avatarTone)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                        >
                          {user.avatarText}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--ink-primary)' }}>
                            <span>{user.name}</span>
                            {isCurrent && <Check className="h-3 w-3" style={{ color: 'var(--accent-primary)' }} />}
                          </div>
                          <div className="truncate text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                            {user.title}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => openRoleInNewTab(user.id)}
                        title={`在新标签页以「${user.name}」打开`}
                        style={{ color: 'var(--ink-muted)' }}
                        className="rounded-md p-1 transition-colors hover:bg-[var(--bg-active)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 外观与单点色微调 */}
              <div className="mt-2.5 border-t pt-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span>强调色风格</span>
                  <span>{mode === 'light' ? '纯白日间' : '沉浸夜间'}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = accent === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAccent(opt.id)}
                        style={{
                          backgroundColor: active ? 'var(--bg-subtle)' : 'transparent',
                          borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                          color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                        }}
                        className="flex items-center justify-center gap-1.5 rounded-md border py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: opt.swatch }}
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t pt-2">
                <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Super Employee
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setRoleMenuOpen(false);
                    navigate('/login');
                  }}
                  style={{ color: 'var(--ink-secondary)' }}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  独立登录页
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* 第二栏 + 第三栏 */}
      <main className="flex min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
