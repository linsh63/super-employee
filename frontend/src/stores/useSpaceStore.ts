import { create } from 'zustand';
import { ApiError } from '@/services/api/httpClient';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { SpaceItem, SpaceTagScope } from '@/types/domain';

/** 内置「通用」可见范围标签（显式勾选，不再把空数组自动视为通用） */
export const GENERAL_SCOPE_TAG = '通用';
export const GENERAL_PROJECT_FILTER = GENERAL_SCOPE_TAG;

export function resolveSpaceItem(items: SpaceItem[], id: string) {
  return items.find((item) => item.id === id || item.sourceIds?.includes(id)
    || item.archiveMessages?.some((message) => message.id === id));
}

let loadSequence = 0;

export function clearSpaceSession() {
  loadSequence += 1;
  useSpaceStore.setState(useSpaceStore.getInitialState());
}

function refreshWhenIndexed(item: SpaceItem) {
  const wait = services.core.space.waitUntilReady;
  if (!wait || item.ingestState !== 'processing') return;
  void wait(item.id)
    .then((ready) => useSpaceStore.setState((state) => ({
      items: state.items.map((current) => current === item ? ready : current),
    })))
    .catch(() => {});
}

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
  tagScope: { userId: string; teamId: string } | null;
  loadFailure: { userId: string; teamId: string } | null;
  /** 两个独立维度：支持同时选中（取交集），也支持单独取消其中一个 */
  selectedProject: string | null;
  selectedTag: string | null;
  activeItemId: string | null;
  detailOnlyItemId: string | null;
  itemLoadFailure: 'unavailable' | 'retry' | null;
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

function clearItemView(state: SpaceState) {
  return {
    items: state.detailOnlyItemId ? state.items.filter((item) => item.id !== state.detailOnlyItemId) : state.items,
    activeItemId: null,
    detailOnlyItemId: null,
    itemLoadFailure: null,
    editingOnOpen: false,
    locateTarget: null,
  };
}

export const useSpaceStore = create<SpaceState>((set, get) => ({
  items: [],
  projects: [],
  personalTags: [],
  loadedForUserId: null,
  loadedForTeamId: null,
  tagScope: null,
  loadFailure: null,
  selectedProject: null,
  selectedTag: null,
  activeItemId: null,
  detailOnlyItemId: null,
  itemLoadFailure: null,
  editingOnOpen: false,
  locateTarget: null,

  async loadSpace(userId, teamId) {
    const sequence = ++loadSequence;
    const tagScope = get().tagScope;
    if (tagScope && (tagScope.teamId !== teamId || tagScope.userId !== userId)) {
      set({ items: [], projects: [], personalTags: [], tagScope: null, activeItemId: null, selectedProject: null, selectedTag: null,
        loadedForUserId: null, loadedForTeamId: null, detailOnlyItemId: null, itemLoadFailure: null });
    }
    set({ loadFailure: null });
    const tags = services.core.space.listTags(userId, teamId).then((groups) => {
      if (sequence === loadSequence) set({ projects: groups.team, personalTags: groups.personal, tagScope: { userId, teamId } });
      return groups;
    });
    const [items, tagGroups] = await Promise.all([services.core.space.listItems(userId, teamId), tags]).catch((error) => {
      if (sequence === loadSequence) {
        if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
          loadSequence += 1;
          set({ items: [], projects: [], personalTags: [], tagScope: null,
            loadedForUserId: null, loadedForTeamId: null, activeItemId: null, detailOnlyItemId: null,
            itemLoadFailure: get().activeItemId || get().locateTarget ? 'unavailable' : null, locateTarget: null });
        }
        set({ loadFailure: { userId, teamId } });
      }
      throw error;
    });
    if (sequence !== loadSequence) return;
    const requested = get();
    const requestId = requested.locateTarget?.itemId ?? requested.activeItemId;
    const getItem = services.core.space.getItem;
    let detail: SpaceItem | undefined;
    let lookupFailure: SpaceState['itemLoadFailure'] = null;

    // A list refresh can omit a cited source. Ask the detail endpoint to check current access.
    if (requestId && !resolveSpaceItem(items, requestId) && getItem) {
      try {
        detail = await getItem(requestId);
      } catch (error) {
        lookupFailure = error instanceof ApiError && [401, 403, 404].includes(error.status)
          ? 'unavailable' : 'retry';
      }
      if (sequence !== loadSequence) return;
    }

    const prevTeamId = get().loadedForTeamId;
    const switchedTeam = prevTeamId !== null && prevTeamId !== teamId;
    const currentActive = get().activeItemId;
    const currentLocate = get().locateTarget;
    const targetId = currentLocate?.itemId ?? currentActive;
    const stillRequested = currentActive === requested.activeItemId
      && (currentLocate === requested.locateTarget || currentLocate === null);
    const listedItem = targetId ? resolveSpaceItem(items, targetId) : undefined;
    const verifiedDetail = !listedItem && stillRequested && detail?.teamId === teamId ? detail : undefined;
    const activeItem = listedItem ?? verifiedDetail;
    const pending = Boolean(targetId && !activeItem && (!stillRequested
      || lookupFailure === 'retry' || (currentLocate && detail && detail.teamId !== teamId)));
    const preserveFailure = !targetId && stillRequested;
    const currentProject = switchedTeam ? null : get().selectedProject;
    const currentTag = switchedTeam ? null : get().selectedTag;

    set({
      items: verifiedDetail ? [verifiedDetail, ...items.filter((item) => item.id !== verifiedDetail.id)] : items,
      projects: tagGroups.team,
      personalTags: tagGroups.personal,
      loadedForUserId: userId,
      loadedForTeamId: teamId,
      activeItemId: activeItem?.id ?? (pending ? targetId : null),
      detailOnlyItemId: verifiedDetail && !items.some((item) => item.id === verifiedDetail.id) ? verifiedDetail.id : null,
      itemLoadFailure: preserveFailure ? get().itemLoadFailure : (stillRequested && !activeItem ? lookupFailure : null),
      locateTarget: activeItem || pending ? currentLocate : null,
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
      ...clearItemView(get()),
      selectedProject: null,
      selectedTag: null,
    });
  },

  selectProjectFilter(name) {
    set({
      ...clearItemView(get()),
      selectedProject: name,
      selectedTag: null,
    });
  },

  toggleProjectFilter(name) {
    set((state) => {
      const clickingActiveInList = state.selectedProject === name && !state.activeItemId;
      return {
        ...clearItemView(state),
        selectedProject: clickingActiveInList ? null : name,
      };
    });
  },

  toggleTagFilter(name) {
    set((state) => {
      const clickingActiveInList = state.selectedTag === name && !state.activeItemId;
      return {
        ...clearItemView(state),
        selectedTag: clickingActiveInList ? null : name,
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
    const cleared = clearItemView(get());
    set({
      ...cleared,
      activeItemId: resolveSpaceItem(cleared.items, itemId)?.id ?? itemId,
      editingOnOpen: startEditing,
    });
  },

  openItemWithLocate(itemId, snippet) {
    const cleared = clearItemView(get());
    set({
      ...cleared,
      activeItemId: resolveSpaceItem(cleared.items, itemId)?.id ?? itemId,
      locateTarget: { itemId, snippet: snippet.trim(), nonce: Date.now() },
    });
  },

  clearLocateTarget() {
    set({ locateTarget: null });
  },

  closeItem() {
    set(clearItemView(get()));
  },

  consumeEditingOnOpen() {
    if (get().editingOnOpen) {
      set({ editingOnOpen: false });
    }
  },

  async createTag(tag, scope) {
    const normalized = await services.core.space.createTag(tag, scope, get().loadedForTeamId ?? undefined);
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
    await services.core.space.renameTag(oldTag, next, scope, get().loadedForTeamId ?? undefined);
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
  },

  async deleteTag(tag, scope) {
    await services.core.space.deleteTag(tag, scope, get().loadedForTeamId ?? undefined);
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
    set((state) => {
      const cleared = clearItemView(state);
      return {
        ...cleared,
        items: [created, ...cleared.items],
        personalTags: Array.from(new Set([...state.personalTags, ...created.personalTags])),
        activeItemId: created.id,
        editingOnOpen: true,
      };
    });
    refreshWhenIndexed(created);
    return created;
  },

  async uploadFiles(userId, teamId, files, initialFilters) {
    const taskStore = useAsyncTaskStore.getState();
    const initialProjects = initialFilters?.project ? [initialFilters.project] : [];
    const initialPersonalTags = initialFilters?.tag ? [initialFilters.tag] : [];

    for (const file of files) {
      const taskId = taskStore.enqueueTask({ type: 'doc_ingest', label: `收录 ${file.name}` });
      try {
        let content = '';
        if (services.mode === 'api') {
          if (file.size > 2_000_000) throw new Error('文件超过大小限制');
          content = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        } else {
          try {
            content = await file.text();
          } catch {
            content = `# ${file.name}\n\n（已收录文件，大小 ${file.size} 字节）`;
          }
          if (!content.trim()) content = `# ${file.name}\n\n（空文件）`;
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
      } catch {
        useAsyncTaskStore.getState().markFailed(taskId);
      }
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
    refreshWhenIndexed(updated);
  },

  async renameItem(itemId, title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    await services.core.space.renameItem(itemId, trimmed);
    const item = get().items.find((current) => current.id === itemId);
    if (!item) return;
    const updated = { ...item, title: trimmed };
    if (services.mode === 'api' && item.tags.length) updated.ingestState = 'processing';
    set((state) => ({
      items: state.items.map((it) => (it.id === itemId ? updated : it)),
    }));
    refreshWhenIndexed(updated);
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
    await services.core.space.updateItemTags(itemId, { tags: cleanProjects, personalTags: cleanPersonal });
    const { loadedForUserId, loadedForTeamId } = get();
    if (services.mode === 'api' && loadedForUserId && loadedForTeamId) {
      await get().loadSpace(loadedForUserId, loadedForTeamId);
      return;
    }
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
  },

  async deleteItem(itemId) {
    await services.core.space.deleteItem(itemId);
    set((state) => ({
      items: state.items.filter((it) => it.id !== itemId),
      activeItemId: state.activeItemId === itemId ? null : state.activeItemId,
      editingOnOpen: state.activeItemId === itemId ? false : state.editingOnOpen,
    }));
  },
}));
