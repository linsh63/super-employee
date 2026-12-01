import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuthStore } from '@/stores/useAuthStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { demoUsers, switchDemoUser, loginWithCredentials } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(username || '林小鱼', password);
    navigate('/ai-chat', { replace: true });
  };

  return (
    <div
      style={{ backgroundColor: 'var(--bg-panel)' }}
      className="flex min-h-screen items-center justify-center p-6"
    >
      <div
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-popover)',
        }}
        className="w-full max-w-[380px] rounded-xl border p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <BrandMark size={34} />
          <div>
            <h1 className="text-base font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
              Super Employee
            </h1>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              多项目团队协作工作台
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
              账号
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="输入成员姓名（如 林小鱼）"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-default)',
              }}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="原型模式任意密码即可"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-default)',
              }}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <button
            type="submit"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-fg)',
            }}
            className="w-full rounded-lg py-2 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
          >
            登录
          </button>
        </form>

        <div className="mt-5 border-t pt-4">
          <div className="mb-2 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            演示角色快捷进入
          </div>
          <div className="space-y-1.5">
            {demoUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={async () => {
                  await switchDemoUser(user.id);
                  navigate('/ai-chat', { replace: true });
                }}
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-primary)',
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <span>{user.name}</span>
                <span style={{ color: 'var(--ink-muted)' }}>{user.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
