import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AiChatPage } from '@/features/ai-chat/AiChatPage';
import { MessagesPage } from '@/features/messages/MessagesPage';
import { DocumentsPage } from '@/features/documents/DocumentsPage';
import { MeetingsPage } from '@/features/meetings/MeetingsPage';
import { ExternalPage } from '@/features/external/ExternalPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { useAuthStore } from '@/stores/useAuthStore';

function AuthBootstrapper({ children }: { children: React.ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialized = useAuthStore((s) => s.initialized);
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    const preferredRole = searchParams.get('role') ?? undefined;
    bootstrap(preferredRole).then(() => {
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
        style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-muted)' }}
        className="flex h-screen items-center justify-center text-sm"
      >
        正在进入 Super Employee…
      </div>
    );
  }

  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthBootstrapper>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/ai-chat" replace />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/docs" element={<DocumentsPage />} />
            <Route path="/meetings" element={<MeetingsPage />} />
            <Route path="/ai-chat" element={<AiChatPage />} />
            <Route path="/external" element={<ExternalPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/ai-chat" replace />} />
        </Routes>
      </AuthBootstrapper>
    </BrowserRouter>
  );
}
