import { ThemeMode } from '../types';

/** Whether the app is currently showing a dark theme (resolving 'system'). */
export function isDarkTheme(theme: ThemeMode): boolean {
  return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
