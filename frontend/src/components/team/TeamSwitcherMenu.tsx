import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import {
  Check,
  ChevronUpDown,
  CloseBold,
  Copy,
  EditPencil,
  Plus,
  UserAdd,
} from '@openai/apps-sdk-ui/components/Icon';
import { Input } from '@openai/apps-sdk-ui/components/Input';
import { Menu } from '@openai/apps-sdk-ui/components/Menu';
import { useAuthStore } from '@/stores/useAuthStore';
import { getMemberRole, useTeamStore } from '@/stores/useTeamStore';
import { useCrudAction } from '@/hooks/useCrudAction';

export interface TeamSwitcherActions {
  openCreateTeam: () => void;
  openJoinTeam: () => void;
}

interface TeamSwitcherMenuProps {
  onSelectTeam?: () => void;
  actionsRef?: React.MutableRefObject<TeamSwitcherActions | null>;
  showTrigger?: boolean;
}

/**
 * 统一的团队切换与管理菜单（Space 与 Team 侧边栏顶栏共用）
 */
export function TeamSwitcherMenu({ onSelectTeam, actionsRef, showTrigger = true }: TeamSwitcherMenuProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const { teams, activeTeamId, selectTeam, createTeam, joinTeam, renameTeam } = useTeamStore();

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId],
  );
  const currentRole = useMemo(
    () => getMemberRole(activeTeam, currentUser?.id),
    [activeTeam, currentUser?.id],
  );
  const isOwner = currentRole === 'owner';

  const [copiedInvite, setCopiedInvite] = useState(false);

  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [createTeamError, setCreateTeamError] = useState('');

  const [joinTeamOpen, setJoinTeamOpen] = useState(false);
  const [joinCodeDraft, setJoinCodeDraft] = useState('');
  const [joinError, setJoinError] = useState('');

  const [renameTeamOpen, setRenameTeamOpen] = useState(false);
  const [renameTeamDraft, setRenameTeamDraft] = useState('');
  const renameAction=useCrudAction(`${currentUser?.id}:${activeTeamId}:${renameTeamOpen}`);

  const createTeamInputRef = useRef<HTMLInputElement>(null);
  const joinCodeInputRef = useRef<HTMLInputElement>(null);
  const renameTeamInputRef = useRef<HTMLInputElement>(null);

  const openCreateTeamModal = () => {
    setNewTeamName('');
    setNewTeamDesc('');
    setCreateTeamError('');
    setCreateTeamOpen(true);
    window.setTimeout(() => createTeamInputRef.current?.focus(), 30);
  };

  const openJoinTeamModal = () => {
    setJoinCodeDraft('');
    setJoinError('');
    setJoinTeamOpen(true);
    window.setTimeout(() => joinCodeInputRef.current?.focus(), 30);
  };

  const openRenameTeamModal = () => {
    if (!activeTeam) return;
    setRenameTeamDraft(activeTeam.name);
    setRenameTeamOpen(true);
    window.setTimeout(() => {
      const input = renameTeamInputRef.current;
      if (!input) return;
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }, 30);
  };

  useEffect(() => {
    if (!actionsRef) return;
    actionsRef.current = {
      openCreateTeam: openCreateTeamModal,
      openJoinTeam: openJoinTeamModal,
    };
    return () => {
      actionsRef.current = null;
    };
  }, [actionsRef]);

  useEffect(() => {
    if (!createTeamOpen && !joinTeamOpen && !renameTeamOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCreateTeamOpen(false);
        setJoinTeamOpen(false);
        setRenameTeamOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createTeamOpen, joinTeamOpen, renameTeamOpen]);

  const handleCopyInviteCode = () => {
    if (!activeTeam) return;
    void navigator.clipboard?.writeText(activeTeam.inviteCode).catch(() => {});
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 1600);
  };

  const handleSubmitCreateTeam = async () => {
    if (!currentUser) return;
    if (!newTeamName.trim()) {
      setCreateTeamError('请输入团队名称');
      return;
    }
    try {
      await createTeam({
        userId: currentUser.id,
        name: newTeamName.trim(),
        description: newTeamDesc.trim() || undefined,
      });
      setCreateTeamOpen(false);
    } catch (err) {
      setCreateTeamError(err instanceof Error ? err.message : '创建团队失败');
    }
  };

  const handleSubmitJoinTeam = async () => {
    if (!currentUser) return;
    if (!joinCodeDraft.trim()) {
      setJoinError('请输入团队邀请码');
      return;
    }
    try {
      await joinTeam({
        userId: currentUser.id,
        inviteCode: joinCodeDraft.trim(),
      });
      setJoinTeamOpen(false);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : '加入团队失败');
    }
  };

  const handleSubmitRenameTeam = async () => {
    if (!activeTeam) return;
    const trimmed = renameTeamDraft.trim();
    if (trimmed && trimmed !== activeTeam.name) {
      await renameAction.run(() => renameTeam(activeTeam.id, trimmed),() => setRenameTeamOpen(false));
    } else setRenameTeamOpen(false);
  };

  return (
    <>
      {currentUser && showTrigger && (
        <Menu>
          <Menu.Trigger>
            <Button
              variant="ghost"
              color="secondary"
              size="sm"
              uniform
              pill={false}
              aria-label="切换或管理团队"
              title={activeTeam ? `当前团队：${activeTeam.name}` : '团队选项'}
              className="-mr-1 rounded-lg text-secondary hover:text-primary"
            >
              <ChevronUpDown className="size-[16px]" />
            </Button>
          </Menu.Trigger>
          <Menu.Content
            side="bottom"
            align="end"
            sideOffset={6}
            width={180}
            minWidth={180}
          >
            {teams.map((t) => {
              const isSelected = t.id === activeTeam?.id;
              return (
                <Menu.Item
                  key={t.id}
                  onSelect={() => {
                    selectTeam(t.id);
                    onSelectTeam?.();
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate text-[13px]">{t.name}</span>
                    {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                  </div>
                </Menu.Item>
              );
            })}

            {activeTeam && (
              <>
                <Menu.Separator />
                <Menu.Item onSelect={handleCopyInviteCode}>
                  <div className="flex items-center gap-2 text-[13px]">
                    {copiedInvite ? (
                      <Check className="size-4 text-primary" />
                    ) : (
                      <Copy className="size-4 text-secondary" />
                    )}
                    <span>{copiedInvite ? '已复制邀请码' : '复制邀请码'}</span>
                  </div>
                </Menu.Item>
              </>
            )}

            {isOwner && (
              <Menu.Item onSelect={openRenameTeamModal}>
                <div className="flex items-center gap-2 text-[13px]">
                  <EditPencil className="size-4 text-secondary" />
                  <span>重命名团队</span>
                </div>
              </Menu.Item>
            )}

            <Menu.Item onSelect={openCreateTeamModal}>
              <div className="flex items-center gap-2 text-[13px]">
                <Plus className="size-4 text-secondary" />
                <span>创建团队</span>
              </div>
            </Menu.Item>

            <Menu.Item className="team-switcher-join-option" onSelect={openJoinTeamModal}>
              <div className="flex items-center gap-2 text-[13px]">
                <UserAdd className="size-4 text-secondary" />
                <span>加入团队</span>
              </div>
            </Menu.Item>
          </Menu.Content>
        </Menu>
      )}

      {/* 弹窗：创建团队 */}
      {createTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setCreateTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="create-team-title" className="text-[15px] font-semibold text-primary">
                创建团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setCreateTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <Input
                ref={createTeamInputRef}
                value={newTeamName}
                onChange={(e) => {
                  setNewTeamName(e.target.value);
                  setCreateTeamError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitCreateTeam();
                  }
                }}
                size="lg"
                placeholder="团队 / 部门名称"
              />
              <Input
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                size="lg"
                placeholder="简介（可选）"
              />
              {createTeamError && <p className="text-[12px] text-danger">{createTeamError}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setCreateTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitCreateTeam()}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 弹窗：加入团队 */}
      {joinTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setJoinTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="join-team-title" className="text-[15px] font-semibold text-primary">
                加入团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setJoinTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <Input
                ref={joinCodeInputRef}
                value={joinCodeDraft}
                onChange={(e) => {
                  setJoinCodeDraft(e.target.value);
                  setJoinError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitJoinTeam();
                  }
                }}
                size="lg"
                placeholder="输入团队邀请码"
              />
              {joinError && <p className="text-[12px] text-danger">{joinError}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setJoinTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitJoinTeam()}
              >
                Join
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 弹窗：重命名团队 */}
      {renameTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          onClick={() => setRenameTeamOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-team-title"
            style={{
              backgroundColor: 'var(--se-card-bg)',
              borderColor: 'var(--se-divider)',
              boxShadow: 'var(--se-popover-shadow)',
            }}
            className="w-full max-w-[380px] rounded-[16px] border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="rename-team-title" className="text-[15px] font-semibold text-primary">
                重命名团队
              </h2>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setRenameTeamOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer"
              >
                <CloseBold className="size-[13px]" />
              </button>
            </div>

            <div className="mt-4">
              <Input
                ref={renameTeamInputRef}
                value={renameTeamDraft}
                onChange={(e) => setRenameTeamDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void handleSubmitRenameTeam();
                  }
                }}
                size="lg"
                placeholder="输入团队名称"
              />
              {renameAction.error && <p role="alert" className="mt-2 text-[12px] text-danger">{renameAction.error}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="soft"
                color="secondary"
                size="sm"
                pill={false}
                onClick={() => setRenameTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="solid"
                color="primary"
                size="sm"
                pill={false}
                onClick={() => void handleSubmitRenameTeam()}
                disabled={renameAction.busy}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
