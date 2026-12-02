import { create } from 'zustand';

const WIDE_BREAKPOINT = 1280;
const NARROW_BREAKPOINT = 820;

export const DEFAULT_SIDEBAR_WIDTH = 248;
export const MIN_SIDEBAR_WIDTH = 200;
export const MAX_SIDEBAR_WIDTH = 400;

const SIDEBAR_WIDTH_STORAGE_KEY = 'se_sidebar_width';

export type ViewportTier = 'wide' | 'medium' | 'narrow';

function resolveTier(width: number): ViewportTier {
  if (width >= WIDE_BREAKPOINT) return 'wide';
  if (width >= NARROW_BREAKPOINT) return 'medium';
  return 'narrow';
}

function clampSidebarWidth(width: number): number {
  return Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(width)));
}

function loadInitialSidebarWidth(): number {
  if (typeof window === 'undefined') return DEFAULT_SIDEBAR_WIDTH;
  const raw = window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? clampSidebarWidth(parsed) : DEFAULT_SIDEBAR_WIDTH;
}

interface LayoutState {
  tier: ViewportTier;
  isNarrow: boolean;
  desktopSidebarOpen: boolean;
  mobileDrawerOpen: boolean;
  sidebarWidth: number;
  sourcesPanelOpen: boolean;
  /** 仅记录用户在宽屏下主动点关闭的意图；缩窄导致的自动收起不置为 true */
  userDismissedSources: boolean;
  syncViewport: (width: number) => void;
  toggleSidebar: () => void;
  closeMobileDrawer: () => void;
  setSidebarWidth: (width: number) => void;
  resetSidebarWidth: () => void;
  toggleSourcesPanel: () => void;
  openSourcesPanel: () => void;
  closeSourcesPanel: () => void;
}

const initialWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
const initialTier = resolveTier(initialWidth);

export const useLayoutStore = create<LayoutState>((set, get) => ({
  tier: initialTier,
  isNarrow: initialTier === 'narrow',
  desktopSidebarOpen: true,
  mobileDrawerOpen: false,
  sidebarWidth: loadInitialSidebarWidth(),
  sourcesPanelOpen: initialTier === 'wide',
  userDismissedSources: false,

  syncViewport(width) {
    const nextTier = resolveTier(width);
    const prevTier = get().tier;
    if (nextTier === prevTier) return;

    if (nextTier === 'wide') {
      set({
        tier: nextTier,
        isNarrow: false,
        mobileDrawerOpen: false,
        sourcesPanelOpen: !get().userDismissedSources,
      });
    } else {
      set({
        tier: nextTier,
        isNarrow: nextTier === 'narrow',
        mobileDrawerOpen: false,
        sourcesPanelOpen: false,
      });
    }
  },

  toggleSidebar() {
    if (get().isNarrow) {
      set((s) => ({ mobileDrawerOpen: !s.mobileDrawerOpen }));
    } else {
      set((s) => ({ desktopSidebarOpen: !s.desktopSidebarOpen }));
    }
  },

  closeMobileDrawer() {
    if (get().mobileDrawerOpen) {
      set({ mobileDrawerOpen: false });
    }
  },

  setSidebarWidth(width) {
    const next = clampSidebarWidth(width);
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(next));
    set({ sidebarWidth: next });
  },

  resetSidebarWidth() {
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(DEFAULT_SIDEBAR_WIDTH));
    set({ sidebarWidth: DEFAULT_SIDEBAR_WIDTH });
  },

  toggleSourcesPanel() {
    const next = !get().sourcesPanelOpen;
    set({
      sourcesPanelOpen: next,
      userDismissedSources: get().tier === 'wide' ? !next : get().userDismissedSources,
    });
  },

  openSourcesPanel() {
    set({
      sourcesPanelOpen: true,
      userDismissedSources: false,
    });
  },

  closeSourcesPanel() {
    set({
      sourcesPanelOpen: false,
      userDismissedSources: get().tier === 'wide' ? true : get().userDismissedSources,
    });
  },
}));
