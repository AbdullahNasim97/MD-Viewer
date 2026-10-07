import { useState, useEffect, useCallback } from 'react';
import { ViewerSettings, ThemeMode } from '../types';

const STORAGE_SETTINGS_KEY = 'luminamd_settings_v1';
const STORAGE_THEME_KEY = 'luminamd_theme_v1';

const DEFAULT_SETTINGS: ViewerSettings = {
  fontSize: 'md',
  fontFamily: 'sans',
  contentWidth: 'standard',
  lineNumbers: true,
  showWordCount: true,
  autoSave: true,
  pageMargin: 'normal',
  pageSize: 'a4',
};

export function useViewerSettings() {
  const [settings, setSettings] = useState<ViewerSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      // Merge so keys added in newer versions fall back to their defaults
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY) as ThemeMode;
      if (saved) return saved;
    } catch {}
    return 'dark';
  });

  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Sync theme with HTML root class
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(STORAGE_THEME_KEY, newTheme);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'sepia');

    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(isDark ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Persist settings
  const updateSettings = useCallback((newSettings: Partial<ViewerSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  return {
    settings,
    updateSettings,
    theme,
    setTheme,
    zoomLevel,
    setZoomLevel,
  };
}
