import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'mono' | 'vermilion' | 'cobalt';

interface ThemeState {
  mode: ThemeMode;
  accent: AccentPreset;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentPreset) => void;
}

function applyThemeToDom(mode: ThemeMode, accent: AccentPreset) {
  document.documentElement.setAttribute('data-mode', mode);
  document.documentElement.setAttribute('data-accent', accent);
}

const initialMode: ThemeMode =
  (window.localStorage.getItem('se_theme_mode') as ThemeMode | null) === 'dark' ? 'dark' : 'light';
const initialAccent: AccentPreset =
  (window.localStorage.getItem('se_theme_accent') as AccentPreset | null) ?? 'mono';

applyThemeToDom(initialMode, initialAccent);

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: initialMode,
  accent: initialAccent,
  setMode(mode) {
    window.localStorage.setItem('se_theme_mode', mode);
    applyThemeToDom(mode, get().accent);
    set({ mode });
  },
  toggleMode() {
    const next: ThemeMode = get().mode === 'light' ? 'dark' : 'light';
    window.localStorage.setItem('se_theme_mode', next);
    applyThemeToDom(next, get().accent);
    set({ mode: next });
  },
  setAccent(accent) {
    window.localStorage.setItem('se_theme_accent', accent);
    applyThemeToDom(get().mode, accent);
    set({ accent });
  },
}));
