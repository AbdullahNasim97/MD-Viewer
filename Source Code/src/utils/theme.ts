import { ThemeMode } from '../types';

/** Whether the app is currently showing a dark theme (resolving 'system'). */
export function isDarkTheme(theme: ThemeMode): boolean {
  return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

export const STORAGE_THEME_KEY = 'luminamd_theme_v1';

export const loadTheme = () => (localStorage.getItem(STORAGE_THEME_KEY) as ThemeMode | null) ?? 'light';

export function applyTheme(theme: ThemeMode) {
  const applied = theme === 'sepia' ? 'theme-sepia' : isDarkTheme(theme) ? 'dark' : 'light';
  document.documentElement.classList.remove('dark', 'light', 'theme-sepia');
  document.documentElement.classList.add(applied);
}
