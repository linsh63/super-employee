import { useEffect } from 'react';
import { services } from '@/services/registry';
import { useTeamStore } from '@/stores/useTeamStore';

/** Refresh the existing source rows without reloading the project form or its drafts. */
export function useMeetingSourceSync(userId?: string, teamId?: string, projectId?: string, enabled = false) {
  useEffect(() => {
    if (!enabled || services.mode !== 'api' || !userId || !teamId || !projectId) return;
    let stopped = false, busy = false;
    const refresh = async () => {
      if (busy || stopped || document.hidden) return;
      busy = true;
      try {
        await useTeamStore.getState().refreshMeetingSources(userId, teamId, projectId, () => !stopped);
      } catch {
        // A transport failure never claims an import succeeded or changes source permissions.
      } finally {
        busy = false;
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [userId, teamId, projectId, enabled]);
}
