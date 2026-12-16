import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { AppsSDKUIProvider } from '@openai/apps-sdk-ui/components/AppsSDKUIProvider';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AiChatPage } from '@/features/ai-chat/AiChatPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { BotPage } from '@/features/bot/BotPage';
import { ScheduledPage } from '@/features/scheduled/ScheduledPage';
import { SpacePage } from '@/features/space/SpacePage';
import { TeamPage } from '@/features/team/TeamPage';
import { useAuthStore } from '@/stores/useAuthStore';

declare global {
  interface AppsSDKUIConfig {
    LinkComponent: typeof Link;
  }
}

function AuthBootstrapper({ children }: { children: React.ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialized = useAuthStore((s) => s.initialized);
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    const preferredRole = searchParams.get('role') ?? undefined;
    void bootstrap(preferredRole).then(() => {
      if (preferredRole) {
        const next = new URLSearchParams(searchParams);
        next.delete('role');
        setSearchParams(next, { replace: true });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!initialized) {
    return (
      <div
        style={{ backgroundColor: 'var(--se-canvas-bg)' }}
        className="flex h-screen items-center justify-center text-sm text-secondary"
      >
        正在进入 Super Employee…
      </div>
    );
  }

  return <>{children}</>;
}

export function App() {
  const currentUser = useAuthStore((state) => state.currentUser);
  return (
    <BrowserRouter>
      <AppsSDKUIProvider linkComponent={Link}>
        <AuthBootstrapper>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={currentUser ? <AppShell /> : <Navigate to="/login" replace />}>
              <Route path="/" element={<Navigate to="/chat" replace />} />
              <Route path="/chat" element={<AiChatPage />} />
              <Route path="/scheduled" element={<ScheduledPage />} />
              <Route path="/space" element={<SpacePage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/bot" element={<BotPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/chat" replace />} />
          </Routes>
        </AuthBootstrapper>
      </AppsSDKUIProvider>
    </BrowserRouter>
  );
}
