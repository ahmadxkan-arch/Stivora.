import type {
  ContentReport,
  ParentalControlsConfig,
  Story,
  StoryHistoryEntry,
  UserSettings,
} from '../types/story';

const KEYS = {
  theme: 'stivora_theme',
  customStories: 'stivora_custom_stories_v1',
  history: 'stivora_history_v1',
  favorites: 'stivora_favorites_v1',
  parental: 'stivora_parental_v1',
  reports: 'stivora_reports_v1',
  settings: 'stivora_settings_v1',
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  defaultLanguage: 'en',
  defaultNarratorVoiceId: 'narrator-warm-storyteller',
  defaultPlaybackSpeed: 1,
  textSize: 'medium',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function loadUserSettings(): UserSettings {
  const saved = readJson<Partial<UserSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_USER_SETTINGS,
    ...saved,
  };
}

export function saveUserSettings(settings: UserSettings): void {
  writeJson(KEYS.settings, settings);
}

export function loadCustomStories(): Story[] {
  return readJson<Story[]>(KEYS.customStories, []);
}

export function saveCustomStories(stories: Story[]): void {
  writeJson(KEYS.customStories, stories);
}

export function loadHistory(): StoryHistoryEntry[] {
  return readJson<StoryHistoryEntry[]>(KEYS.history, []);
}

export function saveHistory(entries: StoryHistoryEntry[]): void {
  writeJson(KEYS.history, entries);
}

export function clearAllHistoryStorage(): void {
  writeJson(KEYS.history, []);
}

export function loadFavorites(): string[] {
  return readJson<string[]>(KEYS.favorites, []);
}

export function saveFavorites(ids: string[]): void {
  writeJson(KEYS.favorites, ids);
}

export function loadParentalControls(): ParentalControlsConfig {
  return readJson<ParentalControlsConfig>(KEYS.parental, {
    safeModeEnabled: true,
    maxAgeGroup: '18+',
  });
}

export function saveParentalControls(config: ParentalControlsConfig): void {
  writeJson(KEYS.parental, config);
}

export function saveLocalReport(report: ContentReport): void {
  const existing = readJson<ContentReport[]>(KEYS.reports, []);
  writeJson(KEYS.reports, [report, ...existing]);
}
