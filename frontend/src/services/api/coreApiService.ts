import type { ICoreServices } from '@/services/contracts/core';
import { apiRequest, clearStoredAuth, setStoredAuth } from '@/services/api/httpClient';
import type {
  AiMessage,
  AuthSession,
  ProjectDataSource,
  SpaceItem,
  SpaceTagGroups,
  SpaceTagScope,
  TeamProject,
  TeamRole,
  TeamWorkspace,
  UserProfile,
} from '@/types/domain';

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
  team: {
    async listTeams() {
      return apiRequest<TeamWorkspace[]>('/teams');
    },
    async createTeam({ name, description }) {
      return apiRequest<TeamWorkspace>('/teams', {
        method: 'POST',
        body: JSON.stringify({ name, description }),
      });
    },
    async joinTeam({ inviteCode }) {
      return apiRequest<TeamWorkspace>('/teams/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code: inviteCode }),
      });
    },
    async renameTeam(teamId: string, name: string) {
      await apiRequest(`/teams/${encodeURIComponent(teamId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ name }),
      });
    },
    async updateMemberRole(teamId: string, targetUserId: string, role: Extract<TeamRole, 'admin' | 'member'>) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(targetUserId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ role }),
        },
      );
    },
    async removeMember(teamId: string, targetUserId: string) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(targetUserId)}`,
        {
          method: 'DELETE',
        },
      );
    },
    async createProject(teamId: string, { name, description, boundGroupIds, dataSources }) {
      return apiRequest<TeamProject>(`/teams/${encodeURIComponent(teamId)}/projects`, {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          bound_group_ids: boundGroupIds,
          data_sources: dataSources ?? [],
        }),
      });
    },
    async renameProject(teamId: string, projectId: string, name: string) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ name }),
        },
      );
    },
    async updateProject(
      teamId: string,
      projectId: string,
      { name, description }: { name: string; description?: string },
    ) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ name, description }),
        },
      );
    },
    async updateProjectGroups(teamId: string, projectId: string, boundGroupIds: string[]) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/groups`,
        {
          method: 'PUT',
          body: JSON.stringify({ bound_group_ids: boundGroupIds }),
        },
      );
    },
    async updateProjectDataSources(
      teamId: string,
      projectId: string,
      dataSources: ProjectDataSource[],
    ) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/data-sources`,
        {
          method: 'PUT',
          body: JSON.stringify({ data_sources: dataSources }),
        },
      );
    },
    async deleteProject(teamId: string, projectId: string) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'DELETE',
        },
      );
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
    async listItems(_userId: string, teamId: string) {
      return apiRequest<SpaceItem[]>(`/space/items?team_id=${encodeURIComponent(teamId)}`);
    },
    async listTags(_userId: string, teamId: string) {
      return apiRequest<SpaceTagGroups>(`/space/tags?team_id=${encodeURIComponent(teamId)}`);
    },
    async findItemTeamId(itemId: string) {
      const res = await apiRequest<{ team_id: string | null }>(
        `/space/items/${encodeURIComponent(itemId)}/team`,
      );
      return res.team_id;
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
    async createDocument({ teamId, title, content, tags, personalTags }) {
      return apiRequest<SpaceItem>('/space/documents', {
        method: 'POST',
        body: JSON.stringify({
          team_id: teamId,
          title,
          content,
          tags: tags ?? [],
          personal_tags: personalTags ?? [],
        }),
      });
    },
    async uploadFile({ teamId, fileName, content, sizeBytes, tags, personalTags }) {
      const res = await apiRequest<{ item: SpaceItem; task_id: string }>('/space/upload', {
        method: 'POST',
        body: JSON.stringify({
          team_id: teamId,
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
      const body: Record<string, string[]> = {};
      if (tags !== undefined) body.tags = tags;
      if (personalTags !== undefined) body.personal_tags = personalTags;
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}/tags`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
    },
    async deleteItem(itemId) {
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
      });
    },
  },
};
