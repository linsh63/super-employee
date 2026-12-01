import type { ICoreServices } from '@/services/contracts/core';
import { apiRequest, clearStoredAuth, setStoredAuth } from '@/services/api/httpClient';
import type { AuthSession, UserProfile } from '@/types/domain';

/**
 * FastAPI 真实后端适配骨架（VITE_DATA_MODE=api 时启用）
 * 后续对接时仅需在此文件与 mappers.ts 中完成 DTO -> Domain 映射，UI 层零改动。
 */
export const coreApiService: ICoreServices = {
  auth: {
    async listDemoUsers() {
      return apiRequest<UserProfile[]>('/auth/demo-users');
    },
    async bootstrapSession(preferredRoleId?: string) {
      const session = await apiRequest<AuthSession>(
        preferredRoleId ? `/auth/bootstrap?role=${encodeURIComponent(preferredRoleId)}` : '/auth/bootstrap',
      );
      setStoredAuth(session.token, session.user.id);
      return session;
    },
    async switchDemoUser(userId: string) {
      const session = await apiRequest<AuthSession>('/auth/switch-demo', {
        method: 'POST',
        body: JSON.stringify({ user_id: userId }),
      });
      setStoredAuth(session.token, session.user.id);
      return session;
    },
    async loginWithCredentials(username: string, password: string) {
      const session = await apiRequest<AuthSession>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      setStoredAuth(session.token, session.user.id);
      return session;
    },
    async logout() {
      clearStoredAuth();
    },
  },
  workspace: {
    async listProjects() {
      return apiRequest('/projects');
    },
  },
  chat: {
    async listSessions() {
      return apiRequest('/chat/sessions');
    },
    async listOnboardingPrompts() {
      return apiRequest('/chat/onboarding-prompts');
    },
  },
  messages: {
    async listGroups() {
      return apiRequest('/messages/groups');
    },
  },
  decisions: {
    async listDecisions() {
      return apiRequest('/decisions');
    },
  },
  documents: {
    async listFolders() {
      return apiRequest('/documents/folders');
    },
    async listDocuments() {
      return apiRequest('/documents');
    },
  },
  meetings: {
    async listMeetings() {
      return apiRequest('/meetings');
    },
  },
};
