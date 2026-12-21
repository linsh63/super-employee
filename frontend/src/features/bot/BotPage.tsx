import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bolt,
  Brain,
  Folder,
  Globe,
  Link as LinkIcon,
  SettingsSlider,
  Stack,
} from '@openai/apps-sdk-ui/components/Icon';
import { SidebarListSearch } from '@/components/sidebar/SidebarListSearch';
import { TeamSwitcherMenu } from '@/components/team/TeamSwitcherMenu';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  DEFAULT_BOT_SETTINGS,
  useBotSettingsStore,
  type BotAutonomyLevel,
  type BotCapabilities,
} from '@/stores/useBotSettingsStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { ProjectPoliciesPage, type RulesTab } from './ProjectPolicies';
import { getMemberRole, isTeamAdminRole, useTeamStore } from '@/stores/useTeamStore';

type BotSectionId = 'autonomy' | 'capabilities' | 'memory' | 'channels';

const BOT_SECTIONS: Array<{
  id: BotSectionId;
  label: string;
  Icon: typeof SettingsSlider;
}> = [
  { id: 'autonomy', label: '自动化程度', Icon: SettingsSlider },
  { id: 'capabilities', label: '核心能力', Icon: Bolt },
  { id: 'memory', label: '记忆与总结', Icon: Brain },
  { id: 'channels', label: '外部渠道', Icon: LinkIcon },
];

const AUTONOMY_OPTIONS: Array<{
  value: BotAutonomyLevel;
  label: string;
}> = [
  { value: 'manual', label: '需审批' },
  { value: 'auto', label: '部分审批' },
  { value: 'full_access', label: '自动' },
];

const CAPABILITY_ITEMS: Array<{
  key: keyof BotCapabilities;
  label: string;
}> = [
  { key: 'groupQaZeroLeak', label: '群内 @ 问答' },
  { key: 'silentChangeMonitor', label: '自动监测变更' },
  { key: 'autoArchiveMeetings', label: '自动归档会议' },
  { key: 'permissionedFileSend', label: '群内代发文件' },
];

const MEMORY_ITEMS: Array<{
  key: keyof BotCapabilities;
  label: string;
}> = [
  { key: 'teamMemory', label: '团队记忆适应' },
  { key: 'scheduledDigest', label: '定时总结' },
];

const PENDING_CHANNELS = ['企业微信', 'QQ', '腾讯会议'] as const;

function IosSwitch({
  checked,
  label,
  onChange,
  disabled = false,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      style={{
        backgroundColor: checked ? 'var(--se-switch-on)' : 'var(--se-switch-off)',
      }}
      className="relative inline-flex h-[25px] w-[42px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200 ease-out cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-link-color)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-card-bg)]"
    >
      <span
        style={{
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.28), 0 0 1px rgba(0, 0, 0, 0.08)',
        }}
        className={`pointer-events-none block size-[21px] rounded-full bg-white transition-transform duration-200 ease-out ${
          checked ? 'translate-x-[17px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function BotPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const { teams, activeTeamId, loadedForUserId, loadTeams } = useTeamStore();
  const bot = useBotSettingsStore();
  const byTeam = bot.byTeam;
  const setAutonomyLevel = useBotSettingsStore((s) => s.setAutonomyLevel);
  const toggleCapability = useBotSettingsStore((s) => s.toggleCapability);
  const {
    isNarrow,
    desktopSidebarOpen,
    mobileDrawerOpen,
    sidebarWidth,
    closeMobileDrawer,
    setSidebarWidth,
    resetSidebarWidth,
  } = useLayoutStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState<BotSectionId>('autonomy');
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [rulesTab, setRulesTab] = useState<RulesTab>('active');
  const [selectedRuleProjectId, setSelectedRuleProjectId] = useState<string | null>(null);
  const [ruleProjectQuery, setRuleProjectQuery] = useState<string | null>(null);
  const viewingPolicies = searchParams.get('view') === 'rules';

  const openPoliciesPage = () => {
    const next = new URLSearchParams(searchParams);
    next.set('view', 'rules');
    setSearchParams(next);
    void bot.refreshPolicies();
  };

  const closePoliciesPage = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('view');
    setSearchParams(next, { replace: true });
    setSelectedRuleProjectId(null);
    setRuleProjectQuery(null);
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<BotSectionId, HTMLDivElement | null>>({
    autonomy: null,
    capabilities: null,
    memory: null,
    channels: null,
  });
  const scrollLockUntilRef = useRef(0);

  useEffect(() => {
    if (currentUser && loadedForUserId !== currentUser.id) {
      void loadTeams(currentUser.id).catch(console.warn);
    }
  }, [currentUser, loadedForUserId, loadTeams]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );

  const teamKey = activeTeam?.id ?? '';
  const canEdit = isTeamAdminRole(getMemberRole(activeTeam, currentUser?.id));
  const ownerProjectIds = currentUser?.ownedProjectIds ?? [];
  const projectKey = activeTeam?.projects.map(p => p.id).sort().join(',') ?? '';
  const ownerKey = ownerProjectIds.slice().sort().join(',');
  const authorityRevision = currentUser?.accessRevision;
  const teamRevision = currentUser?.teamRevision;
  const botScopeReady = bot.userId === currentUser?.id && bot.teamId === teamKey && bot.ready;
  const disabled = !canEdit || !botScopeReady || bot.loading || bot.saving || bot.policyBusy;
  const visiblePolicies = botScopeReady ? bot.policies : [];
  const activePolicyCount = useMemo(
    () => visiblePolicies.filter((p) => p.status === 'active').length,
    [visiblePolicies],
  );
  const currentMember = useMemo(
    () => activeTeam?.members.find((m) => m.userId === currentUser?.id) ?? null,
    [activeTeam, currentUser],
  );
  const currentVoter = useMemo(
    () =>
      currentUser
        ? {
            userId: currentUser.id,
            userName: currentMember?.name ?? currentUser.name,
            avatarText: currentMember?.avatarText ?? currentUser.avatarText,
            avatarColor: currentMember?.avatarColor ?? 'primary',
          }
        : undefined,
    [currentUser, currentMember],
  );
  const memberNames = useMemo(
    () => Object.fromEntries((activeTeam?.members ?? []).map((m) => [m.userId, m.name])),
    [activeTeam],
  );
  const projectNames = useMemo(() => {
    const map: Record<string, string> = {};
    if (activeTeam?.sharedProjectId) map[activeTeam.sharedProjectId] = '通用';
    for (const p of activeTeam?.projects ?? []) map[p.id] = p.name;
    return map;
  }, [activeTeam]);
  const sidebarProjects = useMemo(
    () => (activeTeam?.projects ?? []).filter((p) => p.id !== activeTeam?.sharedProjectId),
    [activeTeam],
  );
  const ruleProjectKeyword = (ruleProjectQuery ?? '').trim().toLowerCase();
  const filteredRuleProjects = useMemo(
    () =>
      ruleProjectKeyword
        ? sidebarProjects.filter((p) => p.name.toLowerCase().includes(ruleProjectKeyword))
        : sidebarProjects,
    [sidebarProjects, ruleProjectKeyword],
  );
  const showRuleGeneralScope =
    Boolean(activeTeam?.sharedProjectId) &&
    (!ruleProjectKeyword || '通用'.includes(ruleProjectKeyword));
  useEffect(() => {
    setSelectedRuleProjectId(null);
    setRuleProjectQuery(null);
  }, [currentUser?.id, teamKey]);
  useEffect(() => {
    if (!currentUser || !teamKey || loadedForUserId !== currentUser.id) return;
    const refresh = () => void useBotSettingsStore.getState().load(currentUser.id, teamKey, canEdit, projectKey ? projectKey.split(',') : [], ownerKey ? ownerKey.split(',') : []);
    refresh();
    window.addEventListener('focus', refresh);
    return () => { window.removeEventListener('focus', refresh); };
  }, [currentUser?.id, teamKey, canEdit, projectKey, ownerKey, loadedForUserId, authorityRevision, teamRevision]);
  const settings = useMemo(
    () => botScopeReady ? byTeam[teamKey] ?? DEFAULT_BOT_SETTINGS : DEFAULT_BOT_SETTINGS,
    [byTeam, teamKey, botScopeReady],
  );

  const feishuStatusText = useMemo(() => {
    if (!activeTeam) return '已连接';
    const feishuGroupIds = new Set(
      activeTeam.externalGroups
        .filter((g) => g.platform === 'feishu')
        .map((g) => g.id),
    );
    const boundFeishuGroups = new Set<string>();
    let meetingCount = 0;

    for (const proj of activeTeam.projects) {
      for (const gid of proj.boundGroupIds) {
        if (feishuGroupIds.has(gid)) boundFeishuGroups.add(gid);
      }
      for (const ds of proj.dataSources ?? []) {
        if (ds.kind === 'group_chat' && ds.provider === 'feishu') {
          boundFeishuGroups.add(ds.externalRefId || ds.id);
        } else if (
          ds.kind === 'meeting' &&
          (ds.provider === 'feishu_meeting' || ds.provider === 'feishu_minutes')
        ) {
          meetingCount += 1;
        }
      }
    }

    const parts: string[] = ['已连接'];
    if (boundFeishuGroups.size > 0) parts.push(`${boundFeishuGroups.size} 个群聊`);
    if (meetingCount > 0) parts.push(`${meetingCount} 场会议`);
    return parts.join(' · ');
  }, [activeTeam]);

  const sidebarDocked = !isNarrow && desktopSidebarOpen;
  const showOverlayDrawer = isNarrow && mobileDrawerOpen;

  const startSidebarResize = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    setIsResizingSidebar(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent: MouseEvent) => {
      setSidebarWidth(startWidth + (moveEvent.clientX - startX));
    };

    const onMouseUp = () => {
      setIsResizingSidebar(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const scrollToSection = (id: BotSectionId) => {
    setActiveSection(id);
    if (viewingPolicies) {
      closePoliciesPage();
      window.setTimeout(() => {
        scrollLockUntilRef.current = Date.now() + 600;
        sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      scrollLockUntilRef.current = Date.now() + 600;
      sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    closeMobileDrawer();
  };

  const handleCanvasScroll = () => {
    if (Date.now() < scrollLockUntilRef.current) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const atBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <= 8;
    if (atBottom && container.scrollTop > 0) {
      setActiveSection('channels');
      return;
    }

    const containerTop = container.getBoundingClientRect().top;
    let current: BotSectionId = 'autonomy';
    for (const sec of BOT_SECTIONS) {
      const el = sectionRefs.current[sec.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 72) {
        current = sec.id;
      }
    }
    setActiveSection(current);
  };

  const sidebarContent = viewingPolicies ? (
    <div
      style={{
        width: sidebarDocked ? sidebarWidth : 248,
        backgroundColor: 'var(--se-sidebar-bg)',
        borderColor: 'var(--se-divider)',
      }}
      className="relative flex h-full shrink-0 flex-col border-r select-none"
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Bot
        </span>

        <TeamSwitcherMenu onSelectTeam={closeMobileDrawer} />
      </div>

      {/* 主导航：All（对齐 Space） */}
      <div className="px-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            setSelectedRuleProjectId(null);
            closeMobileDrawer();
          }}
          style={{
            backgroundColor:
              selectedRuleProjectId === null ? 'var(--se-row-active)' : undefined,
            color:
              selectedRuleProjectId === null
                ? 'var(--se-sidebar-title)'
                : 'var(--se-sidebar-item)',
          }}
          className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
        >
          <Stack className="size-[16px] shrink-0 text-secondary" />
          <span>All</span>
        </button>
      </div>

      {/* 按项目筛选（单选 + 搜索） */}
      <div className="flex-1 overflow-y-auto pt-4 pb-4">
        <div className="flex items-center px-4 pb-1.5">
          <SidebarListSearch
            label="Project"
            searchLabel="搜索项目"
            query={ruleProjectQuery}
            onChange={setRuleProjectQuery}
          />
        </div>
        <div className="space-y-0.5 px-2">
          {showRuleGeneralScope && activeTeam?.sharedProjectId && (
            <>
              {(() => {
                const sid = activeTeam.sharedProjectId!;
                const isSelected = selectedRuleProjectId === sid;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRuleProjectId((prev) => (prev === sid ? null : sid));
                      closeMobileDrawer();
                    }}
                    style={{
                      backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                      color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
                  >
                    <Globe
                      className={`size-[14px] shrink-0 ${
                        isSelected ? 'text-primary' : 'text-secondary'
                      }`}
                    />
                    <span className="truncate font-medium">通用</span>
                  </button>
                );
              })()}

              {filteredRuleProjects.length > 0 && (
                <div
                  aria-hidden="true"
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="mx-2.5 my-1.5 border-t border-dashed"
                />
              )}
            </>
          )}

          {filteredRuleProjects.map((proj) => {
            const isSelected = selectedRuleProjectId === proj.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedRuleProjectId((prev) => (prev === proj.id ? null : proj.id));
                  closeMobileDrawer();
                }}
                style={{
                  backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                  color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
              >
                <Folder
                  className={`size-[14px] shrink-0 ${
                    isSelected ? 'text-primary' : 'text-secondary'
                  }`}
                />
                <span className="truncate">{proj.name}</span>
              </button>
            );
          })}

          {ruleProjectKeyword && !showRuleGeneralScope && filteredRuleProjects.length === 0 && (
            <div className="px-2.5 py-1.5 text-[12px] text-tertiary">未找到匹配项目</div>
          )}
        </div>
      </div>
    </div>
  ) : (
    <div
      style={{
        width: sidebarDocked ? sidebarWidth : 248,
        backgroundColor: 'var(--se-sidebar-bg)',
        borderColor: 'var(--se-divider)',
      }}
      className="relative flex h-full shrink-0 flex-col border-r select-none"
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span
          style={{ color: 'var(--se-sidebar-title)' }}
          className="text-[18px] font-semibold tracking-tight"
        >
          Bot
        </span>

        <TeamSwitcherMenu onSelectTeam={closeMobileDrawer} />
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pt-1 pb-4" aria-label="Bot 设置导航">
        {BOT_SECTIONS.map(({ id, label, Icon }) => {
          const isSelected = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              style={{
                backgroundColor: isSelected ? 'var(--se-row-active)' : undefined,
                color: isSelected ? 'var(--se-sidebar-title)' : 'var(--se-sidebar-item)',
              }}
              className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
            >
              <Icon
                className={`size-[14px] shrink-0 ${
                  isSelected ? 'text-primary' : 'text-tertiary'
                }`}
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {sidebarDocked && (
        <div className="relative flex h-full shrink-0">
          {sidebarContent}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="拖拽调整侧边栏宽度（双击恢复默认）"
            title="拖拽调整宽度，双击重置"
            onMouseDown={startSidebarResize}
            onDoubleClick={resetSidebarWidth}
            className="group absolute top-0 -right-[3px] bottom-0 z-20 flex w-[7px] cursor-col-resize items-stretch justify-center"
          >
            <span
              style={{
                backgroundColor: isResizingSidebar ? 'var(--alpha-30)' : undefined,
              }}
              className="w-[2px] transition-colors group-hover:bg-[var(--alpha-25)]"
            />
          </div>
        </div>
      )}

      {showOverlayDrawer && (
        <div className="absolute inset-0 z-40 flex">
          {sidebarContent}
          <div
            className="flex-1 bg-black/45"
            onClick={closeMobileDrawer}
            aria-hidden="true"
          />
        </div>
      )}

      {viewingPolicies ? (
        <section
          style={{ backgroundColor: 'var(--se-canvas-bg)' }}
          className="relative flex min-w-0 flex-1 flex-col overflow-hidden"
        >
          <ProjectPoliciesPage
            tab={rulesTab}
            onTabChange={setRulesTab}
            selectedProjectId={selectedRuleProjectId}
            isGeneralProject={
              Boolean(selectedRuleProjectId && selectedRuleProjectId === activeTeam?.sharedProjectId)
            }
            onClearProject={() => setSelectedRuleProjectId(null)}
            onBack={closePoliciesPage}
            policies={visiblePolicies}
            projectNames={projectNames}
            memberNames={memberNames}
            ownerProjectIds={botScopeReady ? ownerProjectIds : []}
            busy={bot.loading || bot.saving || bot.policyBusy}
            error={bot.policyError}
            onDecide={(policy, action) => void bot.decide(policy, action)}
            onVote={(policy, vote) => void bot.votePolicy(policy, vote, currentVoter)}
          />
        </section>
      ) : (
      <section
        ref={scrollContainerRef}
        onScroll={handleCanvasScroll}
        style={{ backgroundColor: 'var(--se-canvas-bg)' }}
        className="relative flex min-w-0 flex-1 flex-col overflow-y-auto"
      >
        <div className="mx-auto w-full max-w-[560px] space-y-8 px-6 pt-10 pb-24 sm:px-10">
          {bot.notice && <p role="status" className="px-1 text-[12px] text-secondary">{bot.notice}</p>}
          {/* 自动化程度 */}
          <div
            ref={(el) => {
              sectionRefs.current.autonomy = el;
            }}
            className="scroll-mt-10"
          >
            <h2 className="mb-2 px-1 text-[13px] font-medium text-secondary">自动化程度</h2>
            <div
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border px-5 py-4"
            >
              {AUTONOMY_OPTIONS.map((option) => {
                const selected = settings.autonomyLevel === option.value;
                return (
                  <div key={option.value} className="flex items-center gap-3">
                    <span className="text-[13.5px] font-medium text-primary">{option.label}</span>
                    <IosSwitch
                      disabled={disabled}
                      checked={selected}
                      label={option.label}
                      onChange={() => setAutonomyLevel(teamKey, option.value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 核心能力 */}
          <div
            ref={(el) => {
              sectionRefs.current.capabilities = el;
            }}
            className="scroll-mt-10"
          >
            <h2 className="mb-2 px-1 text-[13px] font-medium text-secondary">核心能力</h2>
            <div
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="overflow-hidden rounded-[14px] border"
            >
              {CAPABILITY_ITEMS.map((item) => (
                <div
                  key={item.key}
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex items-center justify-between gap-4 border-b px-4 py-3.5 last:border-b-0"
                >
                  <span className="text-[13.5px] text-primary">{item.label}</span>
                  <IosSwitch
                    disabled={disabled}
                    checked={settings.capabilities[item.key]}
                    label={item.label}
                    onChange={() => toggleCapability(teamKey, item.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 记忆与总结 */}
          <div
            ref={(el) => {
              sectionRefs.current.memory = el;
            }}
            className="scroll-mt-10"
          >
            <h2 className="mb-2 px-1 text-[13px] font-medium text-secondary">记忆与总结</h2>
            <div
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="overflow-hidden rounded-[14px] border"
            >
              {MEMORY_ITEMS.map((item) => (
                <div
                  key={item.key}
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex items-center justify-between gap-4 border-b px-4 py-3.5"
                >
                  <span className="text-[13.5px] text-primary">{item.label}</span>
                  <IosSwitch
                    disabled={disabled}
                    checked={settings.capabilities[item.key]}
                    label={item.label}
                    onChange={() => toggleCapability(teamKey, item.key)}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={openPoliciesPage}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
              >
                <span className="text-[13.5px] text-primary">自动规则</span>
                <span className="flex shrink-0 items-center gap-1 text-[12.5px] text-tertiary">
                  {activePolicyCount > 0 && <span className="tabular-nums">{activePolicyCount}</span>}
                  <span aria-hidden="true">›</span>
                </span>
              </button>
            </div>
          </div>

          {/* 外部渠道 */}
          <div
            ref={(el) => {
              sectionRefs.current.channels = el;
            }}
            className="scroll-mt-10"
          >
            <h2 className="mb-2 px-1 text-[13px] font-medium text-secondary">外部渠道</h2>
            <div
              style={{
                backgroundColor: 'var(--se-card-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="overflow-hidden rounded-[14px] border"
            >
              <div
                style={{ borderColor: 'var(--se-divider)' }}
                className="flex items-center justify-between gap-4 border-b px-4 py-3.5"
              >
                <span className="text-[13.5px] text-primary">飞书</span>
                <span className="flex shrink-0 items-center gap-2 text-[12.5px] text-secondary">
                  <span
                    style={{ backgroundColor: 'var(--se-switch-on)' }}
                    className="size-[7px] rounded-full"
                    aria-hidden="true"
                  />
                  <span>{feishuStatusText}</span>
                </span>
              </div>

              {PENDING_CHANNELS.map((name) => (
                <div
                  key={name}
                  style={{ borderColor: 'var(--se-divider)' }}
                  className="flex items-center justify-between gap-4 border-b px-4 py-3.5 last:border-b-0"
                >
                  <span className="text-[13.5px] text-primary">{name}</span>
                  <span className="shrink-0 text-[12.5px] text-tertiary">待接入</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
