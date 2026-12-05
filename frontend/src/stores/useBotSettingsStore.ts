import { create } from 'zustand';

export type BotAutonomyLevel = 'manual' | 'auto' | 'full_access';

export interface BotCapabilities {
  groupQaZeroLeak: boolean;
  silentChangeMonitor: boolean;
  autoArchiveMeetings: boolean;
  permissionedFileSend: boolean;
  teamMemory: boolean;
  scheduledDigest: boolean;
}

export interface BotTeamSettings {
  autonomyLevel: BotAutonomyLevel;
  capabilities: BotCapabilities;
}

export const DEFAULT_BOT_SETTINGS: BotTeamSettings = {
  autonomyLevel: 'manual',
  capabilities: {
    groupQaZeroLeak: true,
    silentChangeMonitor: true,
    autoArchiveMeetings: true,
    permissionedFileSend: true,
    teamMemory: false,
    scheduledDigest: false,
  },
};

const STORAGE_KEY = 'se_bot_settings_v1';

function normalizeLevel(raw: unknown): BotAutonomyLevel {
  if (raw === 'auto' || raw === 'full_access' || raw === 'manual') return raw;
  return DEFAULT_BOT_SETTINGS.autonomyLevel;
}

function readStoredSettings(): Record<string, BotTeamSettings> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<BotTeamSettings>>;
    const normalized: Record<string, BotTeamSettings> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== 'object') continue;
      normalized[key] = {
        autonomyLevel: normalizeLevel(value.autonomyLevel),
        capabilities: {
          ...DEFAULT_BOT_SETTINGS.capabilities,
          ...(value.capabilities ?? {}),
        },
      };
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeStoredSettings(byTeam: Record<string, BotTeamSettings>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(byTeam));
  } catch {
    // ignore storage errors
  }
}

interface BotSettingsState {
  byTeam: Record<string, BotTeamSettings>;
  setAutonomyLevel: (teamKey: string, level: BotAutonomyLevel) => void;
  toggleCapability: (teamKey: string, key: keyof BotCapabilities) => void;
}

export const useBotSettingsStore = create<BotSettingsState>((set) => ({
  byTeam: readStoredSettings(),

  setAutonomyLevel(teamKey, level) {
    set((state) => {
      const current = state.byTeam[teamKey] ?? DEFAULT_BOT_SETTINGS;
      if (current.autonomyLevel === level) return state;
      const next = {
        ...state.byTeam,
        [teamKey]: { ...current, autonomyLevel: level },
      };
      writeStoredSettings(next);
      return { byTeam: next };
    });
  },

  toggleCapability(teamKey, key) {
    set((state) => {
      const current = state.byTeam[teamKey] ?? DEFAULT_BOT_SETTINGS;
      const next = {
        ...state.byTeam,
        [teamKey]: {
          ...current,
          capabilities: {
            ...current.capabilities,
            [key]: !current.capabilities[key],
          },
        },
      };
      writeStoredSettings(next);
      return { byTeam: next };
    });
  },
}));
