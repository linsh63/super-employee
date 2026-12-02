import type { ICoreServices } from '@/services/contracts/core';
import { apiRequest, clearStoredAuth, setStoredAuth } from '@/services/api/httpClient';
import type { AiMessage, AuthSession, SpaceItem, SpaceTagGroups, SpaceTagScope, UserProfile } from '@/types/domain';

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
    async askQuestion({ sessionId, content }) {
      const task = await apiRequest<{ task_id: string }>('/chat/ask', {
        method: 'POST',
        body: JSON.stringify({ session_id: sessionId, content }),
      });
      return apiRequest<AiMessage>(`/chat/tasks/${encodeURIComponent(task.task_id)}`);
    },
    async renameSession(sessionId, title) {
      await apiRequest(`/chat/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ title }),
      });
    },
    async deleteSession(sessionId) {
      await apiRequest(`/chat/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      });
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
  space: {
    async listItems() {
      return apiRequest<SpaceItem[]>('/space/items');
    },
    async listTags() {
      return apiRequest<SpaceTagGroups>('/space/tags');
    },
    async createTag(tag: string, scope: SpaceTagScope) {
      const res = await apiRequest<{ tag: string }>('/space/tags', {
        method: 'POST',
        body: JSON.stringify({ tag, scope }),
      });
      return res.tag;
    },
    async renameTag(oldTag: string, newTag: string, scope: SpaceTagScope) {
      await apiRequest(`/space/tags/${encodeURIComponent(oldTag)}`, {
        method: 'PATCH',
        body: JSON.stringify({ tag: newTag, scope }),
      });
    },
    async deleteTag(tag: string, scope: SpaceTagScope) {
      await apiRequest(`/space/tags/${encodeURIComponent(tag)}?scope=${encodeURIComponent(scope)}`, {
        method: 'DELETE',
      });
    },
    async createDocument({ title, content, tags, personalTags }) {
      return apiRequest<SpaceItem>('/space/documents', {
        method: 'POST',
        body: JSON.stringify({
          title,
          content,
          tags: tags ?? [],
          personal_tags: personalTags ?? [],
        }),
      });
    },
    async uploadFile({ fileName, content, sizeBytes, tags, personalTags }) {
      const res = await apiRequest<{ item: SpaceItem; task_id: string }>('/space/upload', {
        method: 'POST',
        body: JSON.stringify({
          file_name: fileName,
          content,
          size_bytes: sizeBytes,
          tags: tags ?? [],
          personal_tags: personalTags ?? [],
        }),
      });
      return {
        item: res.item,
        readyPromise: apiRequest<SpaceItem>(
          `/space/tasks/${encodeURIComponent(res.task_id)}`,
        ),
      };
    },
    async updateDocument({ itemId, title, content }) {
      return apiRequest<SpaceItem>(`/space/items/${encodeURIComponent(itemId)}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content }),
      });
    },
    async renameItem(itemId, title) {
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}/rename`, {
        method: 'PATCH',
        body: JSON.stringify({ title }),
      });
    },
    async updateItemTags(itemId, { tags, personalTags }) {
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}/tags`, {
        method: 'PATCH',
        body: JSON.stringify({ tags, personal_tags: personalTags }),
      });
    },
    async deleteItem(itemId) {
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
      });
    },
  },
};
