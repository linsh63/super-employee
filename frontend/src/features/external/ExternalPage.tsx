import { useEffect, useState } from 'react';
import { Plug, SlidersHorizontal, Check } from 'lucide-react';
import { services } from '@/services/registry';
import type { AutomationMemoryPolicy, DelegationLevel, ExternalChannelBinding } from '@/types/domain';

const DELEGATION_OPTIONS: Array<{
  level: DelegationLevel;
  title: string;
  desc: string;
}> = [
  {
    level: 'strict_confirm',
    title: '保守全确认（磨合初期）',
    desc: '所有知识变更与外部同步均形成草案，待 Owner 确认后生效。',
  },
  {
    level: 'tiered_auto',
    title: '分级自动化（推荐）',
    desc: '低风险增量材料自动入库留痕；正式规则冲突强制由 Owner 显性拍板。',
  },
  {
    level: 'progressive_trusted',
    title: '高信任渐进放权',
    desc: '结合长期记忆与历史采纳偏好，常规项目同步自动闭环，仅高风险冲突打扰 Owner。',
  },
];

function NativeSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex items-center gap-2 text-xs cursor-pointer"
      style={{ color: checked ? 'var(--ink-primary)' : 'var(--ink-muted)' }}
    >
      <span
        style={{
          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--border-default)',
        }}
        className="relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full transition-colors"
      >
        <span
          style={{
            backgroundColor: checked ? 'var(--accent-fg)' : 'var(--bg-elevated)',
            transform: checked ? 'translateX(15px)' : 'translateX(2px)',
          }}
          className="inline-block h-[14px] w-[14px] rounded-full transition-transform"
        />
      </span>
      <span className="font-medium">{label}</span>
    </button>
  );
}

export function ExternalPage() {
  const [tab, setTab] = useState<'channels' | 'memory'>('channels');
  const [bindings, setBindings] = useState<ExternalChannelBinding[]>([]);
  const [policy, setPolicy] = useState<AutomationMemoryPolicy | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      services.external.channels.listBindings(),
      services.external.automation.getPolicy(),
    ]).then(([bindingList, policyData]) => {
      if (!active) return;
      setBindings(bindingList);
      setPolicy(policyData);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleCap = async (
    bindingId: string,
    key: keyof ExternalChannelBinding['capabilities'],
  ) => {
    const updated = await services.external.channels.toggleCapability(bindingId, key);
    setBindings((prev) => prev.map((item) => (item.id === bindingId ? updated : item)));
  };

  const handleSelectDelegation = async (level: DelegationLevel) => {
    const updated = await services.external.automation.updatePolicy({ delegationLevel: level });
    setPolicy(updated);
  };

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* 第二栏：设置分组 */}
      <section
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[256px] shrink-0 flex-col border-r"
      >
        <div className="flex h-[52px] shrink-0 items-center px-4">
          <h2 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            外部接入
          </h2>
        </div>

        <div className="space-y-0.5 px-2">
          <button
            type="button"
            onClick={() => setTab('channels')}
            style={{
              backgroundColor: tab === 'channels' ? 'var(--bg-elevated)' : 'transparent',
              borderColor: tab === 'channels' ? 'var(--border-subtle)' : 'transparent',
              color: tab === 'channels' ? 'var(--ink-primary)' : 'var(--ink-secondary)',
            }}
            className="flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[13px] font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <Plug className="h-4 w-4" strokeWidth={1.6} />
            外部渠道与 Bot 绑定
          </button>

          <button
            type="button"
            onClick={() => setTab('memory')}
            style={{
              backgroundColor: tab === 'memory' ? 'var(--bg-elevated)' : 'transparent',
              borderColor: tab === 'memory' ? 'var(--border-subtle)' : 'transparent',
              color: tab === 'memory' ? 'var(--ink-primary)' : 'var(--ink-secondary)',
            }}
            className="flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[13px] font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
            记忆与渐进放权
          </button>
        </div>
      </section>

      {/* 第三栏：干净的原生设置面板 */}
      <section className="flex-1 overflow-y-auto px-9 py-7">
        <div className="mx-auto max-w-[740px]">
          {tab === 'channels' ? (
            <>
              <div className="mb-5 border-b pb-4">
                <h1 className="text-[16px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                  外部渠道与 Bot 绑定
                </h1>
                <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  管理 Super Employee 在飞书、微信、QQ 与外部会议中的账号接入、信息同步及外部问答与代发文件权限。
                </p>
              </div>

              <div className="divide-y rounded-lg border" style={{ borderColor: 'var(--border-default)' }}>
                {bindings.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                    }}
                    className="p-4 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-primary)',
                          }}
                          className="rounded px-2 py-0.5 text-[11px] font-medium"
                        >
                          {item.platformLabel}
                        </span>
                        <span className="text-[14px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                          {item.channelName}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: item.connected
                              ? 'var(--dot-answered)'
                              : 'var(--dot-insufficient)',
                          }}
                        />
                        {item.connected ? `已连接 · ${item.lastSyncAt}` : '未连接'}
                      </span>
                    </div>

                    <div className="mt-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      账号：{item.accountName} · 映射至「{item.mappedProjectName}」
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-5">
                      <NativeSwitch
                        checked={item.capabilities.inboundSync}
                        onChange={() => handleToggleCap(item.id, 'inboundSync')}
                        label="信息源同步"
                      />
                      <NativeSwitch
                        checked={item.capabilities.outboundQa}
                        onChange={() => handleToggleCap(item.id, 'outboundQa')}
                        label="外部直接问答"
                      />
                      <NativeSwitch
                        checked={item.capabilities.outboundFileSend}
                        onChange={() => handleToggleCap(item.id, 'outboundFileSend')}
                        label="按权限代发文件"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            policy && (
              <>
                <div className="mb-5 border-b pb-4">
                  <h1 className="text-[16px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                    记忆演进与渐进式放权
                  </h1>
                  <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                    Super Employee 随着团队记忆积累逐渐适应协作节奏，Owner 可按信任程度逐步放权。
                  </p>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                  className="mb-5 rounded-lg border p-4 text-[13px] leading-relaxed"
                >
                  <div className="mb-1 text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    当前记忆适应摘要
                  </div>
                  {policy.memoryAdaptationSummary}
                </div>

                <div className="space-y-2.5">
                  {DELEGATION_OPTIONS.map((opt) => {
                    const selected = policy.delegationLevel === opt.level;
                    return (
                      <button
                        key={opt.level}
                        type="button"
                        onClick={() => handleSelectDelegation(opt.level)}
                        style={{
                          backgroundColor: selected ? 'var(--bg-elevated)' : 'var(--bg-canvas)',
                          borderColor: selected ? 'var(--accent-primary)' : 'var(--border-default)',
                        }}
                        className="flex w-full items-start justify-between rounded-lg border p-4 text-left transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div>
                          <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                            {opt.title}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            {opt.desc}
                          </p>
                        </div>
                        <span
                          style={{
                            borderColor: selected ? 'var(--accent-primary)' : 'var(--border-strong)',
                            backgroundColor: selected ? 'var(--accent-primary)' : 'transparent',
                            color: 'var(--accent-fg)',
                          }}
                          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                        >
                          {selected && <Check className="h-2.5 w-2.5" strokeWidth={2.6} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )
          )}
        </div>
      </section>
    </div>
  );
}
