import { create } from 'zustand';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { SpaceItem, SpaceTagScope } from '@/types/domain';

/** 内置「通用」可见范围标签（显式勾选，不再把空数组自动视为通用） */
export const GENERAL_SCOPE_TAG = '通用';
export const GENERAL_PROJECT_FILTER = GENERAL_SCOPE_TAG;

export interface SpaceLocateTarget {
  itemId: string;
  snippet: string;
  nonce: number;
}

interface SpaceState {
  items: SpaceItem[];
  /** 当前用户在当前团队可见的 Project 列表（对应 SpaceItem.tags） */
  projects: string[];
  /** Tag 列表（对应 SpaceItem.personalTags） */
  personalTags: string[];
  loadedForUserId: string | null;
  loadedForTeamId: string | null;
  /** 两个独立维度：支持同时选中（取交集），也支持单独取消其中一个 */
  selectedProject: string | null;
  selectedTag: string | null;
  activeItemId: string | null;
  editingOnOpen: boolean;
  /** Chat 引用跳转查看原文时的定位目标（存于全局 Store，不受 StrictMode 二次挂载影响） */
  locateTarget: SpaceLocateTarget | null;

  loadSpace: (userId: string, teamId: string) => Promise<void>;
  selectAllView: () => void;
  selectProjectFilter: (name: string) => void;
  toggleProjectFilter: (name: string) => void;
  toggleTagFilter: (name: string) => void;
  clearProjectFilter: () => void;
  clearTagFilter: () => void;
  openItem: (itemId: string, startEditing?: boolean) => void;
  openItemWithLocate: (itemId: string, snippet: string) => void;
  clearLocateTarget: () => void;
  closeItem: () => void;
  consumeEditingOnOpen: () => void;

  createTag: (tag: string, scope: SpaceTagScope) => Promise<string>;
  renameTag: (oldTag: string, newTag: string, scope: SpaceTagScope) => Promise<void>;
  deleteTag: (tag: string, scope: SpaceTagScope) => Promise<void>;
  createDocument: (
    userId: string,
    teamId: string,
    initialFilters?: { project?: string | null; tag?: string | null },
  ) => Promise<SpaceItem>;
  uploadFiles: (
    userId: string,
    teamId: string,
    files: File[],
    initialFilters?: { project?: string | null; tag?: string | null },
  ) => Promise<void>;
  updateDocument: (params: {
    itemId: string;
    userId: string;
    title: string;
    content: string;
  }) => Promise<void>;
  renameItem: (itemId: string, title: string) => Promise<void>;
  updateItemTags: (
    itemId: string,
    payload: { tags?: string[]; personalTags?: string[] },
  ) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
}

export const useSpaceStore = create<SpaceState>((set, get) => ({
  items: [],
  projects: [],
  personalTags: [],
  loadedForUserId: null,
  loadedForTeamId: null,
  selectedProject: null,
  selectedTag: null,
  activeItemId: null,
  editingOnOpen: false,
  locateTarget: null,

  async loadSpace(userId, teamId) {
    const [items, tagGroups] = await Promise.all([
      services.core.space.listItems(userId, teamId),
      services.core.space.listTags(userId, teamId),
    ]);
    const itemIdSet = new Set(items.map((it) => it.id));
    const prevTeamId = get().loadedForTeamId;
    const switchedTeam = prevTeamId !== null && prevTeamId !== teamId;
    const currentActive = get().activeItemId;
    const currentLocate = get().locateTarget;
    const currentProject = switchedTeam ? null : get().selectedProject;
    const currentTag = switchedTeam ? null : get().selectedTag;

    set({
      items,
      projects: tagGroups.team,
      personalTags: tagGroups.personal,
      loadedForUserId: userId,
      loadedForTeamId: teamId,
      activeItemId: currentActive && itemIdSet.has(currentActive) ? currentActive : null,
      locateTarget: currentLocate && itemIdSet.has(currentLocate.itemId) ? currentLocate : null,
      selectedProject:
        currentProject === GENERAL_PROJECT_FILTER ||
        (currentProject && tagGroups.team.includes(currentProject))
          ? currentProject
          : null,
      selectedTag:
        currentTag && tagGroups.personal.includes(currentTag) ? currentTag : null,
    });
  },

  selectAllView() {
    set({
      selectedProject: null,
      selectedTag: null,
      activeItemId: null,
      editingOnOpen: false,
      locateTarget: null,
    });
  },

  selectProjectFilter(name) {
    set({
      selectedProject: name,
      selectedTag: null,
      activeItemId: null,
      editingOnOpen: false,
      locateTarget: null,
    });
  },

  toggleProjectFilter(name) {
    set((state) => {
      const clickingActiveInList = state.selectedProject === name && !state.activeItemId;
      return {
        selectedProject: clickingActiveInList ? null : name,
        activeItemId: null,
        editingOnOpen: false,
        locateTarget: null,
      };
    });
  },

  toggleTagFilter(name) {
    set((state) => {
      const clickingActiveInList = state.selectedTag === name && !state.activeItemId;
      return {
        selectedTag: clickingActiveInList ? null : name,
        activeItemId: null,
        editingOnOpen: false,
        locateTarget: null,
      };
    });
  },

  clearProjectFilter() {
    set({ selectedProject: null, locateTarget: null });
  },

  clearTagFilter() {
    set({ selectedTag: null, locateTarget: null });
  },

  openItem(itemId, startEditing = false) {
    set({
      activeItemId: itemId,
      editingOnOpen: startEditing,
      locateTarget: null,
    });
  },

  openItemWithLocate(itemId, snippet) {
    const trimmed = snippet.trim();
    set({
      activeItemId: itemId,
      editingOnOpen: false,
      locateTarget: trimmed ? { itemId, snippet: trimmed, nonce: Date.now() } : null,
    });
  },

  clearLocateTarget() {
    set({ locateTarget: null });
  },

  closeItem() {
    set({ activeItemId: null, editingOnOpen: false, locateTarget: null });
  },

  consumeEditingOnOpen() {
    if (get().editingOnOpen) {
      set({ editingOnOpen: false });
    }
  },

  async createTag(tag, scope) {
    const normalized = await services.core.space.createTag(tag, scope);
    if (!normalized) return '';
    set((state) =>
      scope === 'personal'
        ? {
            personalTags: state.personalTags.includes(normalized)
              ? state.personalTags
              : [...state.personalTags, normalized],
          }
        : {
            projects: state.projects.includes(normalized)
              ? state.projects
              : [...state.projects, normalized],
          },
    );
    return normalized;
  },

  async renameTag(oldTag, newTag, scope) {
    const next = newTag.trim().replace(/^#/, '');
    if (!next || next === oldTag) return;
    set((state) => ({
      projects:
        scope === 'team'
          ? Array.from(new Set(state.projects.map((t) => (t === oldTag ? next : t))))
          : state.projects,
      personalTags:
        scope === 'personal'
          ? Array.from(new Set(state.personalTags.map((t) => (t === oldTag ? next : t))))
          : state.personalTags,
      selectedProject:
        scope === 'team' && state.selectedProject === oldTag ? next : state.selectedProject,
      selectedTag:
        scope === 'personal' && state.selectedTag === oldTag ? next : state.selectedTag,
      items: state.items.map((it) => {
        if (scope === 'personal') {
          return it.personalTags.includes(oldTag)
            ? {
                ...it,
                personalTags: Array.from(
                  new Set(it.personalTags.map((t) => (t === oldTag ? next : t))),
                ),
              }
            : it;
        }
        return it.tags.includes(oldTag)
          ? { ...it, tags: Array.from(new Set(it.tags.map((t) => (t === oldTag ? next : t)))) }
          : it;
      }),
    }));
    await services.core.space.renameTag(oldTag, next, scope);
  },

  async deleteTag(tag, scope) {
    set((state) => ({
      projects:
        scope === 'team' ? state.projects.filter((t) => t !== tag) : state.projects,
      personalTags:
        scope === 'personal'
          ? state.personalTags.filter((t) => t !== tag)
          : state.personalTags,
      selectedProject:
        scope === 'team' && state.selectedProject === tag ? null : state.selectedProject,
      selectedTag:
        scope === 'personal' && state.selectedTag === tag ? null : state.selectedTag,
      items: state.items.map((it) => {
        if (scope === 'personal') {
          return it.personalTags.includes(tag)
            ? { ...it, personalTags: it.personalTags.filter((t) => t !== tag) }
            : it;
        }
        return it.tags.includes(tag)
          ? { ...it, tags: it.tags.filter((t) => t !== tag) }
          : it;
      }),
    }));
    await services.core.space.deleteTag(tag, scope);
  },

  async createDocument(userId, teamId, initialFilters) {
    const tags = initialFilters?.project ? [initialFilters.project] : [];
    const personalTags = initialFilters?.tag ? [initialFilters.tag] : [];
    const created = await services.core.space.createDocument({
      userId,
      teamId,
      title: '未命名文档.md',
      content: '',
      tags,
      personalTags,
    });
    set((state) => ({
      items: [created, ...state.items],
      personalTags: Array.from(new Set([...state.personalTags, ...created.personalTags])),
      activeItemId: created.id,
      editingOnOpen: true,
      locateTarget: null,
    }));
    return created;
  },

  async uploadFiles(userId, teamId, files, initialFilters) {
    const taskStore = useAsyncTaskStore.getState();
    const initialProjects = initialFilters?.project ? [initialFilters.project] : [];
    const initialPersonalTags = initialFilters?.tag ? [initialFilters.tag] : [];

    for (const file of files) {
      let content = '';
      try {
        content = await file.text();
      } catch {
        content = `# ${file.name}\n\n（已收录文件，大小 ${file.size} 字节）`;
      }
      if (!content.trim()) {
        content = `# ${file.name}\n\n（空文件）`;
      }

      const { item, readyPromise } = await services.core.space.uploadFile({
        userId,
        teamId,
        fileName: file.name,
        content,
        sizeBytes: file.size,
        tags: initialProjects,
        personalTags: initialPersonalTags,
      });

      const taskId = taskStore.enqueueTask({
        type: 'doc_ingest',
        label: `收录 ${file.name}`,
      });

      set((state) => ({
        items: [item, ...state.items],
        personalTags: Array.from(new Set([...state.personalTags, ...item.personalTags])),
      }));

      void readyPromise
        .then((completedItem) => {
          set((state) => ({
            items: state.items.map((it) => (it.id === completedItem.id ? completedItem : it)),
          }));
          useAsyncTaskStore.getState().markCompleted(taskId);
        })
        .catch(() => {
          useAsyncTaskStore.getState().markFailed(taskId);
        });
    }
  },

  async updateDocument({ itemId, userId, title, content }) {
    const updated = await services.core.space.updateDocument({
      itemId,
      userId,
      title,
      content,
    });
    set((state) => ({
      items: state.items
        .map((it) => (it.id === itemId ? updated : it))
        .sort((a, b) => b.updatedOrder - a.updatedOrder),
    }));
  },

  async renameItem(itemId, title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    set((state) => ({
      items: state.items.map((it) => (it.id === itemId ? { ...it, title: trimmed } : it)),
    }));
    await services.core.space.renameItem(itemId, trimmed);
  },

  async updateItemTags(itemId, { tags, personalTags }) {
    const cleanProjects =
      tags !== undefined
        ? Array.from(new Set(tags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)))
        : undefined;
    const cleanPersonal =
      personalTags !== undefined
        ? Array.from(new Set(personalTags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)))
        : undefined;
    set((state) => ({
      items: state.items.map((it) =>
        it.id === itemId
          ? {
              ...it,
              tags: cleanProjects ?? it.tags,
              personalTags: cleanPersonal ?? it.personalTags,
            }
          : it,
      ),
      personalTags:
        cleanPersonal !== undefined
          ? Array.from(new Set([...state.personalTags, ...cleanPersonal]))
          : state.personalTags,
    }));
    await services.core.space.updateItemTags(itemId, {
      tags: cleanProjects,
      personalTags: cleanPersonal,
    });
  },

  async deleteItem(itemId) {
    set((state) => ({
      items: state.items.filter((it) => it.id !== itemId),
      activeItemId: state.activeItemId === itemId ? null : state.activeItemId,
      editingOnOpen: state.activeItemId === itemId ? false : state.editingOnOpen,
    }));
    await services.core.space.deleteItem(itemId);
  },
}));
