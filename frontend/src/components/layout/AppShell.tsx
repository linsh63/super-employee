import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Check,
  ExternalLink,
  Group,
  GroupFilled,
  Home,
  Logout,
  Moon,
  RobotHead,
  Sidebar,
  Sun,
} from '@openai/apps-sdk-ui/components/Icon';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { services } from '@/services/registry';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import {
  createSeedScheduledData,
  getMyDecisionChoice,
  useScheduledStore,
} from '@/stores/useScheduledStore';
import { GENERAL_SCOPE_TAG, useSpaceStore } from '@/stores/useSpaceStore';
import {
  getMemberRole,
  getMemberVisibleProjectNames,
  isTeamAdminRole,
  useTeamStore,
} from '@/stores/useTeamStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { usePermissionSync } from '@/hooks/usePermissionSync';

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

/**
 * Space 堆叠文档图标（未选中线条 / 选中实心填充，与 ChatGPT Space 窄栏图标一致）
 */
function SpaceOutlineIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.5 3.5H8.25A2.25 2.25 0 0 0 6 5.75v10.5A2.25 2.25 0 0 0 8.25 18.5h7.5A2.25 2.25 0 0 0 18 16.25V7.75L14.5 3.5Z" />
      <path d="M14 3.75V7.5a.75.75 0 0 0 .75.75h3" />
      <path d="M15.5 18.5v.25A2.25 2.25 0 0 1 13.25 21h-6A2.25 2.25 0 0 1 5 18.75V8.5" />
    </svg>
  );
}

function SpaceFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14.2 3H8.5A2.5 2.5 0 0 0 6 5.5v10.75a2.5 2.5 0 0 0 2.5 2.5h7.25a2.5 2.5 0 0 0 2.5-2.5V8.05a1.5 1.5 0 0 0-.44-1.06l-2.55-2.55A1.5 1.5 0 0 0 14.2 3Zm-.45 2.15 2.6 2.6h-1.85a.75.75 0 0 1-.75-.75V5.15Z" />
      <path
        opacity="0.55"
        d="M4.5 8.25a.75.75 0 0 0-1.5 0v10.25A3.25 3.25 0 0 0 6.25 21.75h7.25a.75.75 0 0 0 0-1.5H6.25a1.75 1.75 0 0 1-1.75-1.75V8.25Z"
      />
    </svg>
  );
}

function ScheduledOutlineIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v3.2M16 3v3.2M3.5 9.5h17" />
      <path d="m9.2 14.8 1.9 1.9 3.8-4.1" />
    </svg>
  );
}

function ScheduledFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 2.25a.9.9 0 0 1 .9.9V4.5h6.2V3.15a.9.9 0 0 1 1.8 0V4.5h.6A3.75 3.75 0 0 1 21.25 8.25v9.25a3.75 3.75 0 0 1-3.75 3.75h-11a3.75 3.75 0 0 1-3.75-3.75V8.25A3.75 3.75 0 0 1 6.5 4.5h.6V3.15a.9.9 0 0 1 .9-.9Zm-3.45 7.5v7.75c0 1.08.87 1.95 1.95 1.95h11c1.08 0 1.95-.87 1.95-1.95V9.75H4.55Zm11.09 2.21a.9.9 0 0 1 .04 1.27l-3.9 4.15a.9.9 0 0 1-1.3.02l-2.05-2.05a.9.9 0 0 1 1.27-1.27l1.39 1.39 3.28-3.47a.9.9 0 0 1 1.27-.04Z"
      />
    </svg>
  );
}

function BotFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.00009C12.5523 2.00009 13 2.44781 13 3.00009V4.00009H18.5C20.1569 4.00009 21.5 5.34324 21.5 7.00009V9.26766C22.0978 9.61347 22.5 10.2598 22.5 11.0001V12.0001C22.5 12.7404 22.0978 13.3867 21.5 13.7325V15.0001C21.5 17.7615 19.2614 20.0001 16.5 20.0001H7.5C4.73858 20.0001 2.5 17.7615 2.5 15.0001V13.7325C1.9022 13.3867 1.5 12.7404 1.5 12.0001V11.0001C1.5 10.2598 1.9022 9.61347 2.5 9.26766V7.00009C2.5 5.34324 3.84315 4.00009 5.5 4.00009H11V3.00009C11 2.44781 11.4477 2.00009 12 2.00009ZM10 10.0001C10 10.8285 9.32843 11.5001 8.5 11.5001C7.67157 11.5001 7 10.8285 7 10.0001C7 9.17166 7.67157 8.50009 8.5 8.50009C9.32843 8.50009 10 9.17166 10 10.0001ZM17 10.0001C17 10.8285 16.3284 11.5001 15.5 11.5001C14.6716 11.5001 14 10.8285 14 10.0001C14 9.17166 14.6716 8.50009 15.5 8.50009C16.3284 8.50009 17 9.17166 17 10.0001ZM9.07751 14.1141C9.29069 13.6046 9.87653 13.3644 10.386 13.5776C11.5253 14.0543 12.4747 14.0543 13.614 13.5776C14.1235 13.3644 14.7093 13.6046 14.9225 14.1141C15.1357 14.6236 14.8955 15.2094 14.386 15.4226C12.7528 16.106 11.2472 16.106 9.61399 15.4226C9.10451 15.2094 8.86432 14.6236 9.07751 14.1141Z"
      />
    </svg>
  );
}

export function AppShell() {
  const navigate = useNavigate();
  const { currentUser, demoUsers, switchDemoUser, openRoleInNewTab, logout } = useAuthStore();
  const { toggleSidebar, syncViewport } = useLayoutStore();
  const { mode, toggleMode } = useThemeStore();
  const { teams, activeTeamId, loadTeams } = useTeamStore();
  const scheduledByTeam = useScheduledStore((s) => s.byTeam);
  const loadDecisions = useScheduledStore((s) => s.loadDecisions);
  usePermissionSync(currentUser);

  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null;
  const isDecisionsApi = services.mode === 'api' && Boolean(services.core.scheduled);

  useEffect(() => {
    if (isDecisionsApi && currentUser?.id && activeTeam?.id) {
      void loadDecisions(activeTeam.id, { silent: true });
    }
  }, [isDecisionsApi, currentUser?.id, activeTeam?.id, loadDecisions]);

  const hasPendingDecisions = (() => {
    if (!activeTeam || !currentUser) return false;
    const decisions = isDecisionsApi
      ? (scheduledByTeam[activeTeam.id]?.decisions ?? [])
      : (scheduledByTeam[activeTeam.id] ?? createSeedScheduledData(activeTeam.id)).decisions;
    if (isDecisionsApi) {
      return decisions.some(
        (d) => d.status === 'pending' && getMyDecisionChoice(d, currentUser.id) === null,
      );
    }
    const role = getMemberRole(activeTeam, currentUser.id);
    const visible = new Set(
      isTeamAdminRole(role)
        ? activeTeam.projects.map((p) => p.name)
        : getMemberVisibleProjectNames(activeTeam, currentUser.id),
    );
    return decisions.some(
      (d) =>
        d.status === 'pending' &&
        (d.projectName === GENERAL_SCOPE_TAG || visible.has(d.projectName)) &&
        getMyDecisionChoice(d, currentUser.id) === null,
    );
  })();

  useEffect(() => {
    const onResize = () => syncViewport(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncViewport]);

  useEffect(() => {
    if (currentUser?.id) {
      void loadTeams(currentUser.id).catch(console.warn);
    }
  }, [currentUser?.id, loadTeams]);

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
            size="sm"
            uniform
            pill={false}
            aria-label="折叠或展开侧边栏"
            onClick={toggleSidebar}
            className="rounded-lg text-secondary hover:text-primary"
          >
            <Sidebar className="size-[15px]" />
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

            <NavLink
              to="/scheduled"
              title="Scheduled"
              className="relative flex size-9 items-center justify-center rounded-[10px] transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--se-rail-active)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <ScheduledFilledIcon className="size-[18px]" />
                  ) : (
                    <ScheduledOutlineIcon className="size-[18px]" />
                  )}
                  {hasPendingDecisions && (
                    <span
                      style={{
                        backgroundColor: 'var(--se-link-color)',
                        boxShadow: '0 0 0 2px var(--se-rail-bg)',
                      }}
                      className="pointer-events-none absolute top-1.5 right-1.5 size-1.5 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>

            <NavLink
              to="/space"
              title="团队空间 (Space)"
              onClick={() => useSpaceStore.getState().clearLocateTarget()}
              className="flex size-9 items-center justify-center rounded-[10px] transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--se-rail-active)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) =>
                isActive ? (
                  <SpaceFilledIcon className="size-[18px]" />
                ) : (
                  <SpaceOutlineIcon className="size-[18px]" />
                )
              }
            </NavLink>

            <NavLink
              to="/team"
              title="团队与项目 (Team)"
              className="flex size-9 items-center justify-center rounded-[10px] transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--se-rail-active)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) =>
                isActive ? (
                  <GroupFilled className="size-[18px]" />
                ) : (
                  <Group className="size-[18px]" />
                )
              }
            </NavLink>

            <NavLink
              to="/bot"
              title="SuperEmployee (Bot)"
              className="flex size-9 items-center justify-center rounded-[10px] transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--se-rail-active)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) =>
                isActive ? (
                  <BotFilledIcon className="size-[18px]" />
                ) : (
                  <RobotHead className="size-[18px]" />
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
