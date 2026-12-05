import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@openai/apps-sdk-ui/components/Button';
import { useAuthStore } from '@/stores/useAuthStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { demoUsers, switchDemoUser, loginWithCredentials } = useAuthStore();
  const demoName = demoUsers[0]?.name;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(username || demoName || '', password);
    navigate('/chat', { replace: true });
  };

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
        className="w-full max-w-[360px] rounded-2xl border p-6"
      >
        <h1 className="text-[18px] font-semibold text-primary">Super Employee</h1>
        <p className="mt-1 text-xs text-secondary">登录以进入团队工作台</p>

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
      </div>
    </div>
  );
}
