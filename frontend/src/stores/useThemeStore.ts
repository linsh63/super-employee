import { applyDocumentTheme } from '@openai/apps-sdk-ui/theme';
import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'se_chat_theme_v2';

interface ThemeState {
  mode: ThemeMode;
  toggleMode: () => void;
}

const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
const initialMode: ThemeMode = stored === 'light' ? 'light' : 'dark';
applyDocumentTheme(initialMode);

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: initialMode,
  toggleMode() {
    const next: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    applyDocumentTheme(next);
    set({ mode: next });
  },
}));
