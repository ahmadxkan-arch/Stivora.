import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATALOG_STORIES } from '../data/catalogStories';
import { apiGetHealth, type ApiHealthStatus } from '../services/apiClient';
import {
  clearAllHistoryStorage,
  loadCustomStories,
  loadFavorites,
  loadHistory,
  loadParentalControls,
  loadThemePreference,
  loadUserSettings,
  saveCustomStories,
  saveFavorites,
  saveHistory,
  saveParentalControls,
  saveThemePreference,
  saveUserSettings,
} from '../services/storageService';
import type {
  ParentalControlsConfig,
  Story,
  StoryHistoryEntry,
  UserSettings,
} from '../types/story';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface StivoraContextValue {
  theme: 'light' | 'dark';
  setTheme: (next: 'light' | 'dark') => void;
  toggleTheme: () => void;
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  apiHealth: ApiHealthStatus;
  allStories: Story[];
  customStories: Story[];
  getStoryById: (id: string) => Story | undefined;
  saveStory: (story: Story) => void;
  history: StoryHistoryEntry[];
  getHistoryForStory: (storyId: string) => StoryHistoryEntry | undefined;
  recordReadingProgress: (story: Story, lastParagraphIndex: number, scrollPercentage: number) => void;
  recordListeningProgress: (
    story: Story,
    currentTimeSec: number,
    totalDurationSec: number,
    playbackSpeed: number,
    lastLineId: string | null
  ) => void;
  resetStoryProgress: (storyId: string) => void;
  removeFromHistory: (storyId: string) => void;
  clearHistory: () => void;
  favorites: string[];
  toggleFavorite: (storyId: string) => void;
  isFavorite: (storyId: string) => boolean;
  parentalControls: ParentalControlsConfig;
  setParentalControls: (next: ParentalControlsConfig) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

const StivoraContext = createContext<StivoraContextValue | null>(null);

export function StivoraProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [apiHealth, setApiHealth] = useState<ApiHealthStatus>({
    ok: true,
    aiStoryConfigured: false,
    premiumTtsConfigured: false,
    activeTtsProvider: 'stivora-local-synth',
  });
  const [customStories, setCustomStories] = useState<Story[]>(() => loadCustomStories());
  const [history, setHistory] = useState<StoryHistoryEntry[]>(() => loadHistory());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [parentalControls, setParentalControlsState] = useState<ParentalControlsConfig>(() =>
    loadParentalControls()
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    apiGetHealth().then(setApiHealth);
  }, []);

  const setTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveUserSettings(next);
      return next;
    });
  }, []);

  const showToast = useCallback(
    (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = Date.now();
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3600);
    },
    []
  );

  const allStories = useMemo(() => {
    const map = new Map<string, Story>();
    for (const s of customStories) map.set(s.id, s);
    for (const s of CATALOG_STORIES) {
      if (!map.has(s.id)) map.set(s.id, s);
    }
    return Array.from(map.values());
  }, [customStories]);

  const getStoryById = useCallback(
    (id: string) => allStories.find((s) => s.id === id || s.slug === id),
    [allStories]
  );

  const saveStory = useCallback((story: Story) => {
    setCustomStories((prev) => {
      const idx = prev.findIndex((s) => s.id === story.id);
      const next = idx >= 0 ? prev.map((s) => (s.id === story.id ? story : s)) : [story, ...prev];
      saveCustomStories(next);
      return next;
    });
  }, []);

  const getHistoryForStory = useCallback(
    (storyId: string) => history.find((h) => h.storyId === storyId),
    [history]
  );

  const recordReadingProgress = useCallback(
    (story: Story, lastParagraphIndex: number, scrollPercentage: number) => {
      setHistory((prev) => {
        const existing = prev.find((h) => h.storyId === story.id);
        const totalLines = Math.max(1, story.lines.length);
        const paraPct = Math.round(((lastParagraphIndex + 1) / totalLines) * 100);
        const readPercentage = Math.min(
          100,
          Math.max(paraPct, Math.round(scrollPercentage), existing?.reading.readPercentage ?? 0)
        );
        const completed = readPercentage >= 95;

        const updated: StoryHistoryEntry = {
          storyId: story.id,
          title: story.title,
          category: story.genre,
          language: story.language,
          storyType: story.storyType,
          cover: story.cover,
          reading: {
            lastParagraphIndex: Math.max(lastParagraphIndex, existing?.reading.lastParagraphIndex ?? 0),
            scrollPercentage: Math.max(Math.round(scrollPercentage), existing?.reading.scrollPercentage ?? 0),
            readPercentage,
            completed: Boolean(existing?.reading.completed || completed),
          },
          listening: existing?.listening ?? {
            currentTimeSec: 0,
            totalDurationSec: story.totalDurationSec,
            playbackSpeed: settings.defaultPlaybackSpeed,
            lastLineId: null,
            completed: false,
          },
          lastOpenedAt: new Date().toISOString(),
          userId: null,
          syncStatus: 'local',
        };

        const next = [updated, ...prev.filter((h) => h.storyId !== story.id)].slice(0, 40);
        saveHistory(next);
        return next;
      });
    },
    [settings.defaultPlaybackSpeed]
  );

  const recordListeningProgress = useCallback(
    (
      story: Story,
      currentTimeSec: number,
      totalDurationSec: number,
      playbackSpeed: number,
      lastLineId: string | null
    ) => {
      setHistory((prev) => {
        const existing = prev.find((h) => h.storyId === story.id);
        const safeTotal = Math.max(1, totalDurationSec || story.totalDurationSec);
        const completed = currentTimeSec >= safeTotal - 1;

        const updated: StoryHistoryEntry = {
          storyId: story.id,
          title: story.title,
          category: story.genre,
          language: story.language,
          storyType: story.storyType,
          cover: story.cover,
          reading: existing?.reading ?? {
            lastParagraphIndex: 0,
            scrollPercentage: 0,
            readPercentage: 0,
            completed: false,
          },
          listening: {
            currentTimeSec: Math.min(safeTotal, Math.max(0, Math.round(currentTimeSec))),
            totalDurationSec: Math.round(safeTotal),
            playbackSpeed,
            lastLineId,
            completed: Boolean(existing?.listening.completed || completed),
          },
          lastOpenedAt: new Date().toISOString(),
          userId: null,
          syncStatus: 'local',
        };

        const next = [updated, ...prev.filter((h) => h.storyId !== story.id)].slice(0, 40);
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const resetStoryProgress = useCallback((storyId: string) => {
    setHistory((prev) => {
      const next = prev.map((h) =>
        h.storyId === storyId
          ? {
              ...h,
              reading: { lastParagraphIndex: 0, scrollPercentage: 0, readPercentage: 0, completed: false },
              listening: { ...h.listening, currentTimeSec: 0, lastLineId: null, completed: false },
              lastOpenedAt: new Date().toISOString(),
            }
          : h
      );
      saveHistory(next);
      return next;
    });
  }, []);

  const removeFromHistory = useCallback((storyId: string) => {
    setHistory((prev) => {
      const next = prev.filter((h) => h.storyId !== storyId);
      saveHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    clearAllHistoryStorage();
  }, []);

  const toggleFavorite = useCallback((storyId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(storyId);
      const next = exists ? prev.filter((id) => id !== storyId) : [storyId, ...prev];
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (storyId: string) => favorites.includes(storyId),
    [favorites]
  );

  const setParentalControls = useCallback((next: ParentalControlsConfig) => {
    setParentalControlsState(next);
    saveParentalControls(next);
  }, []);

  const value: StivoraContextValue = {
    theme,
    setTheme,
    toggleTheme,
    settings,
    updateSettings,
    apiHealth,
    allStories,
    customStories,
    getStoryById,
    saveStory,
    history,
    getHistoryForStory,
    recordReadingProgress,
    recordListeningProgress,
    resetStoryProgress,
    removeFromHistory,
    clearHistory,
    favorites,
    toggleFavorite,
    isFavorite,
    parentalControls,
    setParentalControls,
    toast,
    showToast,
  };

  return <StivoraContext.Provider value={value}>{children}</StivoraContext.Provider>;
}

export function useStivora() {
  const ctx = useContext(StivoraContext);
  if (!ctx) throw new Error('useStivora must be used within StivoraProvider');
  return ctx;
}
