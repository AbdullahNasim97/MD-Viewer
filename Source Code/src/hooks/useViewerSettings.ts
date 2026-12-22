import { useState, useEffect, useCallback } from 'react';
import { ViewerSettings, ThemeMode } from '../types';

const STORAGE_SETTINGS_KEY = 'luminamd_settings_v1';
const STORAGE_THEME_KEY = 'luminamd_theme_v1';

const DEFAULT_SETTINGS: ViewerSettings = {
  fontSize: 'md',
  fontFamily: 'sans',
  contentWidth: 'standard',
  lineNumbers: true,
  wordWrap: true,
  showWordCount: true,
  autoSave: true,
  pageMargin: 'normal',
  pageSize: 'a4',
};

function loadSettings(): ViewerSettings {
  try {
    // Merge so keys added in newer versions fall back to their defaults
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || '{}') };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The setting still applies until the app closes
  }
}

export function useViewerSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const [savedTheme, setSavedTheme] = useState<ThemeMode>(
    () => (localStorage.getItem(STORAGE_THEME_KEY) as ThemeMode | null) ?? 'dark'
  );
  /** Used by exports to draw the document in light colours without changing the preference */
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const theme = themeOverride ?? savedTheme;

  const setTheme = useCallback((next: ThemeMode) => {
    setSavedTheme(next);
    store(STORAGE_THEME_KEY, next);
  }, []);

  useEffect(() => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const applied = theme === 'system' ? (systemDark.matches ? 'dark' : 'light') : theme;
      document.documentElement.classList.remove('dark', 'light', 'sepia');
      document.documentElement.classList.add(applied);
    };
    apply();
    systemDark.addEventListener('change', apply);
    return () => systemDark.removeEventListener('change', apply);
  }, [theme]);

  const updateSettings = useCallback((changes: Partial<ViewerSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...changes };
      store(STORAGE_SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { settings, updateSettings, theme, setTheme, setThemeOverride, zoomLevel, setZoomLevel };
}
