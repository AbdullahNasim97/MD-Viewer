import { indentLines, outdentLines, TextOperation, TextState } from './lineOperations';

const PAIRS: Record<string, string> = { '{': '}', '[': ']', '(': ')', '"': '"', $: '$' };
const CLOSERS = new Set(Object.values(PAIRS));

function insertTab({ text, start, end }: TextState): TextState {
  return { text: `${text.slice(0, start)}  ${text.slice(end)}`, start: start + 2, end: start + 2 };
}

/** What a typed character should do instead of just being inserted; null for normal typing */
function typeCharacter(key: string, { text, start, end }: TextState): TextState | null {
  const next = text[end] ?? '';
  if (start === end && next === key && CLOSERS.has(key)) return { text, start: start + 1, end: start + 1 };

  const closer = PAIRS[key];
  if (!closer) return null;
  if (start !== end) {
    const wrapped = `${key}${text.slice(start, end)}${closer}`;
    return { text: text.slice(0, start) + wrapped + text.slice(end), start: start + 1, end: end + 1 };
  }
  // Pair only where a new group can start: not in front of a word, nor for a quote or $ that ends one
  const endsWord = closer === key && /[\p{L}\p{N}\\]/u.test(text[start - 1] ?? '');
  if (endsWord || (next && !/[\s)\]}.,;:]/.test(next))) return null;
  return { text: text.slice(0, start) + key + closer + text.slice(end), start: start + 1, end: start + 1 };
}

/** Auto-closing pairs and Tab indentation for a key press in the source editor */
export function typingAssist(key: string, shiftKey: boolean): TextOperation {
  return (state) => {
    if (key !== 'Tab') return typeCharacter(key, state);
    if (shiftKey) return outdentLines(state);
    return state.start === state.end ? insertTab(state) : indentLines(state);
  };
}
