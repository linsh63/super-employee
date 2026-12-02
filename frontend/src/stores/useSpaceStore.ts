import { create } from 'zustand';
import { services } from '@/services/registry';
import { useAsyncTaskStore } from '@/stores/useAsyncTaskStore';
import type { SpaceItem } from '@/types/domain';

export interface SpaceLocateTarget {
  itemId: string;
  snippet: string;
  nonce: number;
}

interface SpaceState {
  items: SpaceItem[];
  tags: string[];
  recentIds: string[];
  loadedForUserId: string | null;
  selectedTag: string | null;
  activeItemId: string | null;
  editingOnOpen: boolean;
  /** Chat 引用跳转查看原文时的定位目标（存于全局 Store，不受 StrictMode 二次挂载影响） */
  locateTarget: SpaceLocateTarget | null;

  loadSpace: (userId: string) => Promise<void>;
  selectAllView: () => void;
  selectTagView: (tag: string) => void;
  openItem: (
    itemId: string,
    options?: { startEditing?: boolean; preserveRecentsOrder?: boolean },
  ) => void;
  openItemWithLocate: (itemId: string, snippet: string) => void;
  clearLocateTarget: () => void;
  closeItem: () => void;
  consumeEditingOnOpen: () => void;

  createTag: (tag: string) => Promise<string>;
  renameTag: (oldTag: string, newTag: string) => Promise<void>;
  deleteTag: (tag: string) => Promise<void>;
  createDocument: (userId: string, initialTag?: string | null) => Promise<SpaceItem>;
  uploadFiles: (userId: string, files: File[], initialTag?: string | null) => Promise<void>;
  updateDocument: (params: {
    itemId: string;
    userId: string;
    title: string;
    content: string;
  }) => Promise<void>;
  renameItem: (itemId: string, title: string) => Promise<void>;
  updateItemTags: (itemId: string, tags: string[]) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
}

export const useSpaceStore = create<SpaceState>((set, get) => ({
  items: [],
  tags: [],
  recentIds: [],
  loadedForUserId: null,
  selectedTag: null,
  activeItemId: null,
  editingOnOpen: false,
  locateTarget: null,

  async loadSpace(userId) {
    const [items, tags] = await Promise.all([
      services.core.space.listItems(userId),
      services.core.space.listTags(userId),
    ]);
    const itemIdSet = new Set(items.map((it) => it.id));
    const currentActive = get().activeItemId;
    const currentLocate = get().locateTarget;
    const currentRecents = get().recentIds.filter((id) => itemIdSet.has(id));
    const nextRecents =
      currentRecents.length > 0 ? currentRecents : items.slice(0, 3).map((it) => it.id);

    set({
      items,
      tags,
      recentIds: nextRecents,
      loadedForUserId: userId,
      activeItemId: currentActive && itemIdSet.has(currentActive) ? currentActive : null,
      locateTarget: currentLocate && itemIdSet.has(currentLocate.itemId) ? currentLocate : null,
      selectedTag:
        get().selectedTag && tags.includes(get().selectedTag!) ? get().selectedTag : null,
    });
  },

  selectAllView() {
    set({ selectedTag: null, activeItemId: null, editingOnOpen: false, locateTarget: null });
  },

  selectTagView(tag) {
    set({ selectedTag: tag, activeItemId: null, editingOnOpen: false, locateTarget: null });
  },

  openItem(itemId, options) {
    const startEditing = options?.startEditing ?? false;
    const preserveRecentsOrder = options?.preserveRecentsOrder ?? false;
    set((state) => {
      const alreadyInRecents = state.recentIds.includes(itemId);
      const nextRecents =
        preserveRecentsOrder || alreadyInRecents
          ? state.recentIds
          : [itemId, ...state.recentIds].slice(0, 6);
      return {
        activeItemId: itemId,
        editingOnOpen: startEditing,
        locateTarget: null,
        recentIds: nextRecents,
      };
    });
  },

  openItemWithLocate(itemId, snippet) {
    const trimmed = snippet.trim();
    set((state) => {
      const alreadyInRecents = state.recentIds.includes(itemId);
      const nextRecents = alreadyInRecents
        ? state.recentIds
        : [itemId, ...state.recentIds].slice(0, 6);
      return {
        activeItemId: itemId,
        editingOnOpen: false,
        locateTarget: trimmed ? { itemId, snippet: trimmed, nonce: Date.now() } : null,
        recentIds: nextRecents,
      };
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

  async createTag(tag) {
    const normalized = await services.core.space.createTag(tag);
    if (!normalized) return '';
    set((state) => ({
      tags: state.tags.includes(normalized) ? state.tags : [...state.tags, normalized],
    }));
    return normalized;
  },

  async renameTag(oldTag, newTag) {
    const next = newTag.trim().replace(/^#/, '');
    if (!next || next === oldTag) return;
    set((state) => ({
      tags: Array.from(new Set(state.tags.map((t) => (t === oldTag ? next : t)))),
      selectedTag: state.selectedTag === oldTag ? next : state.selectedTag,
      items: state.items.map((it) =>
        it.tags.includes(oldTag)
          ? { ...it, tags: Array.from(new Set(it.tags.map((t) => (t === oldTag ? next : t)))) }
          : it,
      ),
    }));
    await services.core.space.renameTag(oldTag, next);
  },

  async deleteTag(tag) {
    set((state) => ({
      tags: state.tags.filter((t) => t !== tag),
      selectedTag: state.selectedTag === tag ? null : state.selectedTag,
      items: state.items.map((it) =>
        it.tags.includes(tag) ? { ...it, tags: it.tags.filter((t) => t !== tag) } : it,
      ),
    }));
    await services.core.space.deleteTag(tag);
  },

  async createDocument(userId, initialTag) {
    const tags = initialTag ? [initialTag] : [];
    const created = await services.core.space.createDocument({
      userId,
      title: '未命名文档.md',
      content: '',
      tags,
    });
    set((state) => ({
      items: [created, ...state.items],
      tags: Array.from(new Set([...state.tags, ...created.tags])),
      activeItemId: created.id,
      editingOnOpen: true,
      recentIds: [created.id, ...state.recentIds.filter((id) => id !== created.id)].slice(0, 6),
    }));
    return created;
  },

  async uploadFiles(userId, files, initialTag) {
    const taskStore = useAsyncTaskStore.getState();
    const initialTags = initialTag ? [initialTag] : [];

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
        fileName: file.name,
        content,
        sizeBytes: file.size,
        tags: initialTags,
      });

      const taskId = taskStore.enqueueTask({
        type: 'doc_ingest',
        label: `收录 ${file.name}`,
      });

      set((state) => ({
        items: [item, ...state.items],
        tags: Array.from(new Set([...state.tags, ...item.tags])),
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

  async updateItemTags(itemId, nextTags) {
    const cleanTags = Array.from(
      new Set(nextTags.map((t) => t.trim().replace(/^#/, '')).filter(Boolean)),
    );
    set((state) => ({
      items: state.items.map((it) => (it.id === itemId ? { ...it, tags: cleanTags } : it)),
      tags: Array.from(new Set([...state.tags, ...cleanTags])),
    }));
    await services.core.space.updateItemTags(itemId, cleanTags);
  },

  async deleteItem(itemId) {
    set((state) => ({
      items: state.items.filter((it) => it.id !== itemId),
      recentIds: state.recentIds.filter((id) => id !== itemId),
      activeItemId: state.activeItemId === itemId ? null : state.activeItemId,
      editingOnOpen: state.activeItemId === itemId ? false : state.editingOnOpen,
    }));
    await services.core.space.deleteItem(itemId);
  },
}));
