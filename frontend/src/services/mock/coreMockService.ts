import type { ICoreServices } from '@/services/contracts/core';
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUserId,
  setStoredAuth,
} from '@/services/api/httpClient';
import {
  SEED_AI_SESSIONS,
  SEED_DECISIONS,
  SEED_DOCUMENTS,
  SEED_FOLDERS,
  SEED_GROUPS,
  SEED_MEETINGS,
  SEED_ONBOARDING_PROMPTS,
  SEED_PROJECTS,
  SEED_USERS,
} from '@/services/mock/seed';
import type { AuthSession, UserProfile } from '@/types/domain';

function findUserOrFallback(userId?: string | null): UserProfile {
  if (userId) {
    const matched = SEED_USERS.find((u) => u.id === userId || u.roleType === userId);
    if (matched) return matched;
  }
  return SEED_USERS[0];
}

function issueMockSession(user: UserProfile): AuthSession {
  const token = `tp_mock_${user.id}_${Date.now().toString(36)}`;
  setStoredAuth(token, user.id);
  return { token, user };
}

export const coreMockService: ICoreServices = {
  auth: {
    async listDemoUsers() {
      return SEED_USERS;
    },
    async bootstrapSession(preferredRoleId?: string) {
      if (preferredRoleId) {
        return issueMockSession(findUserOrFallback(preferredRoleId));
      }
      const existingToken = getStoredToken();
      const existingUserId = getStoredUserId();
      if (existingToken && existingUserId) {
        return {
          token: existingToken,
          user: findUserOrFallback(existingUserId),
        };
      }
      return issueMockSession(SEED_USERS[0]);
    },
    async switchDemoUser(userId: string) {
      return issueMockSession(findUserOrFallback(userId));
    },
    async loginWithCredentials(username: string, _password: string) {
      const normalized = username.trim().toLowerCase();
      const matched =
        SEED_USERS.find(
          (u) =>
            u.name.toLowerCase() === normalized ||
            u.id.toLowerCase() === normalized ||
            u.roleType.toLowerCase() === normalized,
        ) ?? SEED_USERS[0];
      return issueMockSession(matched);
    },
    async logout() {
      clearStoredAuth();
    },
  },
  workspace: {
    async listProjects(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_PROJECTS.filter((p) => user.accessibleProjectIds.includes(p.id));
    },
  },
  chat: {
    async listSessions(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_AI_SESSIONS.filter(
        (s) => s.category !== 'private_delivery' || s.ownerUserId === user.id,
      );
    },
    async listOnboardingPrompts() {
      return SEED_ONBOARDING_PROMPTS;
    },
  },
  messages: {
    async listGroups(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_GROUPS.filter((g) => g.memberIds.includes(user.id));
    },
  },
  decisions: {
    async listDecisions(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_DECISIONS.filter((d) => d.targetUserIds.includes(user.id));
    },
  },
  documents: {
    async listFolders(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_FOLDERS.filter((f) => user.accessibleProjectIds.includes(f.projectId));
    },
    async listDocuments(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_DOCUMENTS.filter((d) => user.accessibleProjectIds.includes(d.projectId));
    },
  },
  meetings: {
    async listMeetings(userId: string) {
      const user = findUserOrFallback(userId);
      return SEED_MEETINGS.filter((m) => user.accessibleProjectIds.includes(m.projectId));
    },
  },
};
