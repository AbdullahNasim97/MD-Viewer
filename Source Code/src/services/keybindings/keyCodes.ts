// Key code parser and platform normalizer

export const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * Normalizes a single keyboard event into a standardized chord string,
 * e.g., 'Ctrl+S', 'Ctrl+Shift+P', 'Alt+Down', 'Shift+Alt+F', 'Ctrl+K'.
 */
export function eventToChord(e: KeyboardEvent): string {
  const parts: string[] = [];

  // Order: Ctrl, Alt, Shift, Meta
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  if (e.metaKey) parts.push('Meta');

  let key = e.key;

  // Ignore modifier-only key events
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
    return '';
  }

  // Normalize key representations
  if (key === ' ') key = 'Space';
  else if (key === 'ArrowUp') key = 'Up';
  else if (key === 'ArrowDown') key = 'Down';
  else if (key === 'ArrowLeft') key = 'Left';
  else if (key === 'ArrowRight') key = 'Right';
  else if (key === 'Escape') key = 'Escape';
  else if (key === 'Enter') key = 'Enter';
  else if (key === 'Tab') key = 'Tab';
  else if (key === 'Backspace') key = 'Backspace';
  else if (key === 'Delete') key = 'Delete';
  else if (key.length === 1) key = key.toUpperCase();

  parts.push(key);
  return parts.join('+');
}

/**
 * Resolves a platform-neutral chord (e.g., 'Mod+S') to the current platform.
 * On Windows/Linux: 'Mod+S' -> 'Ctrl+S'
 * On macOS: 'Mod+S' -> 'Meta+S'
 */
export function normalizeChord(chord: string): string {
  const primaryMod = isMac ? 'Meta' : 'Ctrl';
  return chord
    .replace(/\bMod\b/g, primaryMod)
    .replace(/\bCmd\b/g, 'Meta')
    .replace(/\bOpt\b/g, 'Alt')
    .trim();
}

/**
 * Converts a chord string to human-friendly display label,
 * e.g., 'Ctrl+K Ctrl+S' on Mac becomes '⌘K ⌘S' or 'Ctrl+K Ctrl+S' on Windows.
 */
export function formatChordForDisplay(chord: string): string {
  if (!chord) return '';
  if (isMac) {
    return chord
      .replace(/\bMeta\b/g, '⌘')
      .replace(/\bCtrl\b/g, '⌃')
      .replace(/\bAlt\b/g, '⌥')
      .replace(/\bShift\b/g, '⇧')
      .replace(/\+/g, '');
  }
  return chord;
}
