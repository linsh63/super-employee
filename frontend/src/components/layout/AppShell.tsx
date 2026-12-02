import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Check,
  ExternalLink,
  Home,
  Logout,
  Moon,
  Sidebar,
  Sun,
} from '@openai/apps-sdk-ui/components/Icon';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useThemeStore } from '@/stores/useThemeStore';

/**
 * 选中态实心填充 Home 图标（与 ChatGPT 桌面端左窄栏视觉一致）
 */
function HomeFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.12 2.94a1.5 1.5 0 0 1 1.76 0l7.5 5.45c.39.28.62.74.62 1.22v9.14A2.25 2.25 0 0 1 18.75 21h-3.5a1.25 1.25 0 0 1-1.25-1.25v-4.25a2 2 0 1 0-4 0v4.25A1.25 1.25 0 0 1 8.75 21h-3.5A2.25 2.25 0 0 1 3 18.75V9.61c0-.48.23-.94.62-1.22l7.5-5.45Z" />
    </svg>
  );
}

export function AppShell() {
  const navigate = useNavigate();
  const { currentUser, demoUsers, switchDemoUser, openRoleInNewTab, logout } = useAuthStore();
  const { toggleSidebar, syncViewport } = useLayoutStore();
  const { mode, toggleMode } = useThemeStore();

  useEffect(() => {
    const onResize = () => syncViewport(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncViewport]);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: 'var(--se-canvas-bg)' }}
    >
      {/* 最左侧极窄栏（Rail）：仅保留折叠按钮 + 聊天入口（选中实心填充）+ 底部头像 */}
      <aside
        style={{
          backgroundColor: 'var(--se-rail-bg)',
          borderColor: 'var(--se-divider)',
        }}
        className="flex w-[52px] shrink-0 flex-col items-center justify-between border-r py-2.5 select-none"
      >
        <div className="flex flex-col items-center gap-3">
          <Button
            variant="ghost"
            color="secondary"
            size="md"
            uniform
            pill={false}
            aria-label="折叠或展开侧边栏"
            onClick={toggleSidebar}
            className="rounded-lg text-secondary hover:text-primary"
          >
            <Sidebar className="size-[18px]" />
          </Button>

          <nav className="flex flex-col items-center gap-1.5" aria-label="主导航">
            <NavLink
              to="/chat"
              title="聊天"
              className="flex size-9 items-center justify-center rounded-[10px] transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--se-rail-active)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) =>
                isActive ? (
                  <HomeFilledIcon className="size-[18px]" />
                ) : (
                  <Home className="size-[18px]" />
                )
              }
            </NavLink>
          </nav>
        </div>

        {/* 底部个人头像（点击切换演示角色 / 多标签页登录） */}
        {currentUser && (
          <Menu>
            <Menu.Trigger>
              <button
                type="button"
                className="flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-90 cursor-pointer outline-none"
                title={currentUser.name}
              >
                <Avatar
                  name={currentUser.avatarText}
                  size={28}
                  variant="solid"
                  color="danger"
                />
              </button>
            </Menu.Trigger>

            <Menu.Content
              side="right"
              align="end"
              sideOffset={8}
              width={208}
              minWidth={208}
            >
              <div className="flex items-center gap-2.5 px-2 py-1.5">
                <Avatar
                  name={currentUser.avatarText}
                  size={24}
                  variant="solid"
                  color="danger"
                />
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium leading-tight text-primary">
                    {currentUser.name}
                  </div>
                  <div className="truncate text-[11px] leading-tight text-tertiary">
                    {currentUser.title}
                  </div>
                </div>
              </div>

              <Menu.Separator />

              {demoUsers.map((user) => {
                const isCurrent = user.id === currentUser.id;
                return (
                  <Menu.Item
                    key={user.id}
                    onSelect={() => {
                      void switchDemoUser(user.id);
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-1.5">
                      <span className="truncate text-[13px]">{user.name}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        {isCurrent && <Check className="size-3.5 text-primary" />}
                        <span
                          role="button"
                          tabIndex={0}
                          title={`在新标签页打开 ${user.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            openRoleInNewTab(user.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.stopPropagation();
                              openRoleInNewTab(user.id);
                            }
                          }}
                          className="rounded p-0.5 text-tertiary hover:bg-[var(--se-row-hover)] hover:text-primary"
                        >
                          <ExternalLink className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </Menu.Item>
                );
              })}

              <Menu.Separator />

              <Menu.Item onSelect={toggleMode}>
                <div className="flex items-center gap-2 text-[13px]">
                  {mode === 'dark' ? (
                    <Sun className="size-[15px] text-secondary" />
                  ) : (
                    <Moon className="size-[15px] text-secondary" />
                  )}
                  <span>{mode === 'dark' ? '浅色模式' : '深色模式'}</span>
                </div>
              </Menu.Item>

              <Menu.Item
                onSelect={() => {
                  void logout().then(() => navigate('/login'));
                }}
              >
                <div className="flex items-center gap-2 text-[13px]">
                  <Logout className="size-[15px] text-secondary" />
                  <span>Log out</span>
                </div>
              </Menu.Item>
            </Menu.Content>
          </Menu>
        )}
      </aside>

      {/* 右侧主容器 */}
      <main className="relative flex min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
