import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import { services } from '@/services/registry';
import type { FeishuDeviceStartResult } from '@/services/contracts/core';
import { useAuthStore } from '@/stores/useAuthStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { demoUsers, authConfig, switchDemoUser, loginWithCredentials, completeAuthSession } = useAuthStore();
  const demoName = demoUsers[0]?.name;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [feishuFlow, setFeishuFlow] = useState<FeishuDeviceStartResult | null>(null);
  const [feishuBusy, setFeishuBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current);
      }
    };
  }, []);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const schedulePoll = (deviceCode: string, delayMs: number) => {
    stopPolling();
    pollTimerRef.current = window.setTimeout(async () => {
      if (!services.core.auth.pollFeishuDeviceLogin) return;
      try {
        const res = await services.core.auth.pollFeishuDeviceLogin(deviceCode);
        if (res.status === 'approved' && res.session) {
          completeAuthSession(res.session);
          navigate('/chat', { replace: true });
          return;
        }
        const nextDelay = res.slow_down ? delayMs + 2000 : delayMs;
        schedulePoll(deviceCode, nextDelay);
      } catch (err) {
        setFeishuFlow(null);
        setErrorMsg(err instanceof Error ? err.message : '飞书授权已取消或过期，请重试。');
      }
    }, delayMs);
  };

  const handleStartFeishuLogin = async () => {
    if (!services.core.auth.startFeishuDeviceLogin) return;
    setErrorMsg(null);
    setFeishuBusy(true);
    try {
      const started = await services.core.auth.startFeishuDeviceLogin();
      setFeishuFlow(started);
      window.open(started.verification_url, '_blank', 'noopener,noreferrer');
      schedulePoll(started.device_code, Math.max(2000, (started.interval || 3) * 1000));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '无法发起飞书登录，请稍后重试。');
    } finally {
      setFeishuBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await loginWithCredentials(username || demoName || '', password);
      navigate('/chat', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '登录失败，请检查账号或改用飞书登录。');
    }
  };

  const feishuOnly = authConfig.auth_mode === 'feishu' && !authConfig.password_login_enabled;

  return (
    <div
      style={{ backgroundColor: 'var(--se-canvas-bg)' }}
      className="flex min-h-screen items-center justify-center p-6"
    >
      <div
        style={{
          backgroundColor: 'var(--se-sidebar-bg)',
          borderColor: 'var(--se-divider)',
        }}
        className="w-full max-w-[380px] rounded-2xl border p-6"
      >
        <h1 className="text-[18px] font-semibold text-primary">Knowledger</h1>
        <p className="mt-1 text-xs text-secondary">
          {feishuOnly ? '使用企业飞书账号一键登录团队工作台' : '登录以进入团队工作台'}
        </p>

        {(authConfig.feishu_enabled || authConfig.auth_mode === 'feishu') && (
          <div className="mt-5 space-y-3">
            {!feishuFlow ? (
              <Button
                type="button"
                color="primary"
                variant="solid"
                size="lg"
                block
                disabled={feishuBusy}
                onClick={handleStartFeishuLogin}
              >
                {feishuBusy ? '正在连接飞书...' : '使用飞书账号登录'}
              </Button>
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--se-composer-bg)',
                  borderColor: 'var(--se-divider)',
                }}
                className="space-y-3 rounded-xl border p-4 text-xs"
              >
                <div className="text-secondary">请在弹出的飞书官方页面点击「同意授权」：</div>
                <div className="font-mono text-base font-semibold tracking-wider text-primary">
                  {feishuFlow.user_code}
                </div>
                <a
                  href={feishuFlow.verification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-medium underline text-primary"
                >
                  打开飞书授权页面
                </a>
                <div className="flex items-center justify-between pt-1 text-[11px] text-tertiary">
                  <span>等待飞书确认中...</span>
                  <button
                    type="button"
                    className="underline cursor-pointer"
                    onClick={() => {
                      stopPolling();
                      setFeishuFlow(null);
                    }}
                  >
                    取消重来
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {authConfig.password_login_enabled && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={demoName ? `账号（如 ${demoName}）` : '邮箱'}
              style={{
                backgroundColor: 'var(--se-composer-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="h-10 w-full rounded-xl border px-3 text-sm text-primary outline-none placeholder:text-tertiary"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              style={{
                backgroundColor: 'var(--se-composer-bg)',
                borderColor: 'var(--se-divider)',
              }}
              className="h-10 w-full rounded-xl border px-3 text-sm text-primary outline-none placeholder:text-tertiary"
            />
            <Button type="submit" color="primary" variant="solid" size="lg" block>
              登录
            </Button>
          </form>
        )}

        {errorMsg && (
          <p className="mt-3 text-xs text-red-600" role="alert">
            {errorMsg}
          </p>
        )}

        {!feishuOnly && demoUsers.length > 0 && (
          <div
            style={{ borderColor: 'var(--se-divider)' }}
            className="mt-5 space-y-1.5 border-t pt-4"
          >
            <div className="text-xs text-tertiary">演示角色快捷进入</div>
            {demoUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={async () => {
                  await switchDemoUser(user.id);
                  navigate('/chat', { replace: true });
                }}
                className="flex h-9 w-full items-center justify-between rounded-lg px-3 text-xs text-primary transition-colors hover:bg-[var(--se-row-hover)] cursor-pointer"
              >
                <span>{user.name}</span>
                <span className="text-secondary">{user.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
