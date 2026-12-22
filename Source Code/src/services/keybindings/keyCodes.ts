export const isMac =
  typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

const MODIFIERS = ['Ctrl', 'Alt', 'Shift', 'Meta'];

const KEY_NAMES: Record<string, string> = {
  ' ': 'Space',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
};

/** Physical keys whose character changes with Shift, by KeyboardEvent.code */
const PUNCTUATION: Record<string, string> = {
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Slash: '/',
  Equal: '=',
  Minus: '-',
  Comma: ',',
  Period: '.',
  NumpadAdd: '=',
  NumpadSubtract: '-',
};

function keyName(e: KeyboardEvent): string {
  // With Shift held, e.key is the shifted character ("+", "{", "!"): use the physical key
  if (e.shiftKey || e.code.startsWith('Numpad')) {
    if (PUNCTUATION[e.code]) return PUNCTUATION[e.code];
    if (/^(Digit|Numpad)\d$/.test(e.code)) return e.code.slice(-1);
  }
  const key = KEY_NAMES[e.key] ?? e.key;
  return key.length === 1 ? key.toUpperCase() : key;
}

/** 'Ctrl+S', 'Ctrl+Shift+P', 'Alt+Down'; empty when only a modifier is pressed */
export function eventToChord(e: KeyboardEvent): string {
  if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return '';
  const held = [e.ctrlKey, e.altKey, e.shiftKey, e.metaKey];
  return [...MODIFIERS.filter((_, i) => held[i]), keyName(e)].join('+');
}

/** Resolves 'Mod' for this platform and puts modifiers in one fixed order */
export function normalizeChord(chord: string): string {
  const aliases: Record<string, string> = { Mod: isMac ? 'Meta' : 'Ctrl', Cmd: 'Meta', Opt: 'Alt' };
  return chord
    .trim()
    .split(/\s+/)
    .map((stroke) => {
      const parts = stroke.split('+').map((part) => aliases[part] ?? part);
      const key = parts.filter((part) => !MODIFIERS.includes(part));
      return [...MODIFIERS.filter((m) => parts.includes(m)), ...key].join('+');
    })
    .join(' ');
}

/** 'Mod+S' as the user reads it: 'Ctrl+S', or '⌘S' on macOS */
export function formatChordForDisplay(chord: string): string {
  const normalized = normalizeChord(chord);
  if (!isMac) return normalized;
  const symbols: Record<string, string> = { Meta: '⌘', Ctrl: '⌃', Alt: '⌥', Shift: '⇧' };
  return normalized.replace(/Meta|Ctrl|Alt|Shift/g, (m) => symbols[m]).replace(/\+/g, '');
}
