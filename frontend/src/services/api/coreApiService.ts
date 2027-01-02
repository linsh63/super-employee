import { chatApi } from '@/services/api/chatApi';
import { scheduledApi } from '@/services/api/scheduledApi';
import type {
  AuthRuntimeConfig,
  FeishuDevicePollResult,
  FeishuDeviceStartResult,
  ICoreServices,
  ProjectCreateInput,
} from '@/services/contracts/core';
import { ApiError, apiRequest, clearStoredAuth, getStoredToken, setStoredAuth } from '@/services/api/httpClient';
import type {
  ProjectDataSource,
  SpaceItem,
  SpaceTagGroups,
  SpaceTagScope,
  TeamProject,
  TeamRole,
  TeamWorkspace,
  UserProfile,
} from '@/types/domain';

function projectCreateBody({ name, description, boundGroupIds, dataSources, newExternalGroups }: ProjectCreateInput) {
  return JSON.stringify({
    name,
    description,
    bound_group_ids: boundGroupIds,
    data_sources: dataSources ?? [],
    new_external_groups: newExternalGroups ?? [],
  });
}

async function currentUser(): Promise<UserProfile> {
  const [actor, projects, authority] = await Promise.all([
    apiRequest<{ id: string; email: string; displayName?: string }>('/auth/me'),
    apiRequest<Array<{ id: string; role: string }>>('/projects'),
    apiRequest<{ revision: number; team_revision?: number; content_revision?: number; schedule_revision?: number }>('/auth/access-revision'),
  ]);
  const name = actor.displayName || actor.email.split('@')[0];
  const owned = projects.filter((project) => project.role === 'owner');
  return {
    id: actor.id, name, title: '', department: '', avatarText: name.slice(0, 1), avatarTone: 'pine',
    roleType: owned.length ? 'project_owner' : projects.length ? 'project_member' : 'new_hire',
    accessibleProjectIds: projects.map((project) => project.id),
    ownedProjectIds: owned.map((project) => project.id),
    accessRevision: authority.revision,
    teamRevision: authority.team_revision,
    contentRevision: authority.content_revision,
    scheduleRevision: authority.schedule_revision,
  };
}

async function waitForIndexedItem(path: string): Promise<SpaceItem> {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    const item = await apiRequest<SpaceItem>(path);
    if (item.ingestState === 'failed') throw new Error('资料收录失败');
    if (item.ingestState === 'ready') return item;
    await new Promise<void>((resolve) => window.setTimeout(resolve, 1000));
  }
  throw new Error('资料索引尚未完成');
}

/**
 * FastAPI 真实后端适配骨架（VITE_DATA_MODE=api 时启用）
 * 后续对接时仅需在此文件与 mappers.ts 中完成 DTO -> Domain 映射，UI 层零改动。
 */
export const coreApiService: ICoreServices = {
  auth: {
    async workspaceRevisions() {
      const result = await apiRequest<{revision:number;team_revision?:number;content_revision?:number;schedule_revision?:number}>('/auth/access-revision');
      return {access:result.revision,team:result.team_revision ?? 0,content:result.content_revision ?? 0,schedule:result.schedule_revision};
    },
    async accessRevision() {
      return (await apiRequest<{ revision: number }>('/auth/access-revision')).revision;
    },
    async getAuthConfig(): Promise<AuthRuntimeConfig> {
      return apiRequest<AuthRuntimeConfig>('/auth/config', { cache: 'no-store' });
    },
    async startFeishuDeviceLogin(): Promise<FeishuDeviceStartResult> {
      const res = await apiRequest<{ ok: boolean; data?: FeishuDeviceStartResult; error?: { message?: string } }>(
        '/auth/feishu/device/start',
        { method: 'POST', body: JSON.stringify({ label: 'knowledger-web' }) },
      );
      if (!res.ok || !res.data) {
        throw new Error(res.error?.message || '无法发起飞书登录，请确认服务端已配置飞书应用。');
      }
      return res.data;
    },
    async pollFeishuDeviceLogin(deviceCode: string): Promise<FeishuDevicePollResult> {
      const res = await apiRequest<{
        ok: boolean;
        data?: { status: string; slow_down?: boolean; access_token?: string };
        error?: { message?: string };
      }>('/auth/feishu/device/token', {
        method: 'POST',
        body: JSON.stringify({ device_code: deviceCode }),
      });
      if (!res.ok || !res.data) {
        throw new Error(res.error?.message || '飞书登录验证失败');
      }
      if (res.data.status !== 'approved' || !res.data.access_token) {
        return { status: 'authorization_pending', slow_down: Boolean(res.data.slow_down) };
      }
      const token = res.data.access_token;
      setStoredAuth(token, '');
      try {
        const user = await currentUser();
        setStoredAuth(token, user.id);
        return { status: 'approved', session: { token, user } };
      } catch (error) {
        clearStoredAuth();
        throw error;
      }
    },
    async listDemoUsers() {
      return [];
    },
    async bootstrapSession() {
      const token = getStoredToken();
      if (!token) return null;
      try {
        const user = await currentUser();
        setStoredAuth(token, user.id);
        return { token, user };
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        clearStoredAuth();
        return null;
      }
    },
    async switchDemoUser() {
      throw new Error('请使用团队账号登录');
    },
    async loginWithCredentials(username: string, password: string) {
      const { access_token: token } = await apiRequest<{ access_token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: username.trim(), password }),
      });
      setStoredAuth(token, '');
      try {
        const user = await currentUser();
        setStoredAuth(token, user.id);
        return { token, user };
      } catch (error) {
        clearStoredAuth();
        throw error;
      }
    },
    async logout() {
      const loggingOutToken = getStoredToken();
      try {
        if (loggingOutToken) await apiRequest<void>('/auth/logout', { method: 'POST' });
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
      } finally {
        if (getStoredToken() === loggingOutToken) clearStoredAuth();
      }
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
    async listFeishuGroups(teamId) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/feishu/groups`);
    },
    async listFeishuCalendarMeetings(teamId) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/feishu/calendar-meetings`);
    },
    async meetingSourceStates(teamId, projectId) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/meeting-sources`, { cache: 'no-store' });
    },
    async queueProject(teamId, input) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/project-requests`, {
        method: 'POST',
        body: projectCreateBody(input),
      });
    },
    async projectRequest(teamId, requestId) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/project-requests/${encodeURIComponent(requestId)}`);
    },
    async queueProjectSources(teamId, projectId, dataSources, newExternalGroups) {
      return apiRequest(`/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/source-requests`, {
        method: 'POST',
        body: JSON.stringify({ data_sources: dataSources, new_external_groups: newExternalGroups }),
      });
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
    async createProject(teamId: string, input) {
      return apiRequest<TeamProject>(`/teams/${encodeURIComponent(teamId)}/projects`, {
        method: 'POST',
        body: projectCreateBody(input),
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
    async updateProjectGroups(teamId, projectId, boundGroupIds, newExternalGroups, expectedBoundGroupId) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/groups`,
        {
          method: 'PUT',
          body: JSON.stringify({ bound_group_ids: boundGroupIds, new_external_groups: newExternalGroups ?? [],
            ...(expectedBoundGroupId ? { expected_bound_group_id: expectedBoundGroupId } : {}),
          }),
        },
      );
    },
    async updateProjectDataSources(
      teamId: string,
      projectId: string,
      dataSources: ProjectDataSource[],
      newExternalGroups,
      expectedDataSources,
    ) {
      await apiRequest(
        `/teams/${encodeURIComponent(teamId)}/projects/${encodeURIComponent(projectId)}/data-sources`,
        {
          method: 'PUT',
          body: JSON.stringify({ data_sources: dataSources, new_external_groups: newExternalGroups ?? [],
            ...(expectedDataSources ? {expected_data_sources:expectedDataSources} : {}),
          }),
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
  chat: chatApi,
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
    async getItem(itemId: string) {
      return apiRequest<SpaceItem>(`/space/items/${encodeURIComponent(itemId)}?group_view=true`, { cache: 'no-store' });
    },
    async revision(teamId) {
      const result = await apiRequest<{ revision: number }>(`/space/revision?team_id=${encodeURIComponent(teamId)}`);
      return result.revision;
    },
    async listTags(_userId: string, teamId: string) {
      return apiRequest<SpaceTagGroups>(`/space/tags?team_id=${encodeURIComponent(teamId)}`);
    },
    async findItemTeamId(itemId: string) {
      try {
        const res = await apiRequest<{ team_id: string }>(`/space/items/${encodeURIComponent(itemId)}/team`);
        return res.team_id;
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    async createTag(tag: string, scope: SpaceTagScope, teamId = '') {
      const res = await apiRequest<{ tag: string }>(`/space/tags?team_id=${encodeURIComponent(teamId)}`, {
        method: 'POST',
        body: JSON.stringify({ tag, scope }),
      });
      return res.tag;
    },
    async renameTag(oldTag: string, newTag: string, scope: SpaceTagScope, teamId = '') {
      await apiRequest(`/space/tags/${encodeURIComponent(oldTag)}?team_id=${encodeURIComponent(teamId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ tag: newTag, scope }),
      });
    },
    async deleteTag(tag: string, scope: SpaceTagScope, teamId = '') {
      const params = new URLSearchParams({ scope, team_id: teamId });
      await apiRequest(`/space/tags/${encodeURIComponent(tag)}?${params}`, {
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
        readyPromise: waitForIndexedItem(
          `/space/tasks/${encodeURIComponent(res.task_id)}`,
        ),
      };
    },
    async waitUntilReady(itemId) {
      return waitForIndexedItem(`/space/items/${encodeURIComponent(itemId)}`);
    },
    async updateDocument({ itemId, title, content, expectedRevision }) {
      return apiRequest<SpaceItem>(`/space/items/${encodeURIComponent(itemId)}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content, expected_revision: expectedRevision }),
      });
    },
    async renameItem(itemId, title, expectedRevision) {
      await apiRequest(`/space/items/${encodeURIComponent(itemId)}/rename`, {
        method: 'PATCH',
        body: JSON.stringify({ title, expected_revision: expectedRevision }),
      });
    },
    async updateItemTags(itemId, { tags, personalTags, expectedRevision }) {
      const body: Record<string, string[] | number> = {};
      if (tags !== undefined) body.tags = tags;
      if (personalTags !== undefined) body.personal_tags = personalTags;
      if (expectedRevision !== undefined) body.expected_revision = expectedRevision;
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
  scheduled: scheduledApi,
};
