/**
 * spellCheckService.ts
 * Lightweight spelling inspection, suggestions, user dictionary, and word replacement.
 */

const COMMON_DICTIONARY = [
  'document', 'markdown', 'latex', 'equation', 'section', 'subsection', 'subsubsection',
  'paragraph', 'abstract', 'introduction', 'conclusion', 'references', 'bibliography',
  'figure', 'table', 'tabular', 'alignment', 'center', 'right', 'left', 'column', 'row',
  'format', 'style', 'context', 'editor', 'viewer', 'preview', 'project', 'workspace',
  'settings', 'keyboard', 'shortcut', 'command', 'palette', 'theorem', 'definition',
  'proof', 'citation', 'footnote', 'header', 'footer', 'syntax', 'highlight', 'compile',
  'render', 'export', 'import', 'author', 'title', 'version', 'history', 'comment',
  'annotation', 'bracket', 'parenthesis', 'package', 'template', 'continuous', 'reader',
  'about', 'above', 'after', 'again', 'against', 'almost', 'along', 'already', 'also',
  'although', 'always', 'among', 'another', 'answer', 'around', 'because', 'before',
  'begin', 'between', 'both', 'bullet', 'button', 'cannot', 'change', 'check', 'clear',
  'close', 'color', 'complete', 'create', 'current', 'custom', 'default', 'delete',
  'different', 'display', 'during', 'either', 'element', 'enough', 'example', 'feature',
  'first', 'follow', 'general', 'global', 'greater', 'height', 'however', 'important',
  'include', 'index', 'insert', 'inside', 'instead', 'italic', 'level', 'lower', 'measure',
  'method', 'middle', 'modal', 'modify', 'neither', 'number', 'offset', 'online',
  'operation', 'option', 'outline', 'outside', 'position', 'possible', 'primary', 'problem',
  'property', 'provide', 'public', 'quick', 'rather', 'recent', 'remove', 'replace',
  'require', 'result', 'return', 'search', 'second', 'select', 'separate', 'service',
  'several', 'should', 'simple', 'single', 'source', 'special', 'standard', 'start',
  'statement', 'status', 'string', 'structure', 'subscript', 'suggest', 'superscript',
  'symbol', 'system', 'target', 'technical', 'through', 'together', 'toggle', 'toolbar',
  'under', 'underline', 'unique', 'update', 'upper', 'useful', 'value', 'variable',
  'vector', 'vertical', 'weight', 'whether', 'while', 'window', 'without', 'wrapper'
];

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = [];

  for (let i = 0; i <= m; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

export interface SpellingInspection {
  word: string;
  isMisspelled: boolean;
  wordStart: number;
  wordEnd: number;
  suggestions: string[];
}

export class SpellCheckService {
  private userDict: Set<string> = new Set();
  private ignoredWords: Set<string> = new Set();

  constructor() {
    this.loadDictionaries();
  }

  private loadDictionaries() {
    try {
      const userSaved = localStorage.getItem('luminamd_user_dictionary');
      if (userSaved) {
        const parsed = JSON.parse(userSaved);
        if (Array.isArray(parsed)) this.userDict = new Set(parsed.map((w) => w.toLowerCase()));
      }
      const ignoredSaved = localStorage.getItem('luminamd_ignored_words');
      if (ignoredSaved) {
        const parsed = JSON.parse(ignoredSaved);
        if (Array.isArray(parsed)) this.ignoredWords = new Set(parsed.map((w) => w.toLowerCase()));
      }
    } catch {}
  }

  public addWordToDictionary(word: string) {
    const clean = word.toLowerCase().trim();
    if (!clean) return;
    this.userDict.add(clean);
    this.ignoredWords.delete(clean);
    try {
      localStorage.setItem('luminamd_user_dictionary', JSON.stringify(Array.from(this.userDict)));
    } catch {}
  }

  public ignoreWord(word: string) {
    const clean = word.toLowerCase().trim();
    if (!clean) return;
    this.ignoredWords.add(clean);
    try {
      localStorage.setItem('luminamd_ignored_words', JSON.stringify(Array.from(this.ignoredWords)));
    } catch {}
  }

  /**
   * Inspects word at cursor position in text
   */
  public inspectWordAtCursor(content: string, cursorPos: number): SpellingInspection {
    const empty: SpellingInspection = {
      word: '',
      isMisspelled: false,
      wordStart: cursorPos,
      wordEnd: cursorPos,
      suggestions: [],
    };

    if (!content || cursorPos < 0 || cursorPos > content.length) return empty;

    // Scan backwards to start of word
    let start = cursorPos;
    while (start > 0 && /[a-zA-Z]/.test(content[start - 1])) {
      start--;
    }

    // Scan forwards to end of word
    let end = cursorPos;
    while (end < content.length && /[a-zA-Z]/.test(content[end])) {
      end++;
    }

    const word = content.substring(start, end);
    // Ignore short words, empty words, or words directly after backslash (LaTeX commands)
    if (word.length < 3 || (start > 0 && content[start - 1] === '\\')) {
      return empty;
    }

    const lower = word.toLowerCase();

    // Check if word is known
    if (
      this.userDict.has(lower) ||
      this.ignoredWords.has(lower) ||
      COMMON_DICTIONARY.includes(lower)
    ) {
      return {
        word,
        isMisspelled: false,
        wordStart: start,
        wordEnd: end,
        suggestions: [],
      };
    }

    // Generate suggestions based on distance
    const candidates = COMMON_DICTIONARY.map((dictWord) => ({
      word: dictWord,
      dist: levenshteinDistance(lower, dictWord),
    }))
      .filter((c) => c.dist <= 2)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 5)
      .map((c) => {
        // Match initial capitalization
        if (word[0] === word[0].toUpperCase()) {
          return c.word[0].toUpperCase() + c.word.slice(1);
        }
        return c.word;
      });

    return {
      word,
      isMisspelled: candidates.length > 0,
      wordStart: start,
      wordEnd: end,
      suggestions: candidates,
    };
  }

  /**
   * Replaces word at coordinates with selected suggestion
   */
  public replaceWord(
    content: string,
    wordStart: number,
    wordEnd: number,
    replacement: string
  ): { newContent: string; newCursor: number } {
    const newContent = content.substring(0, wordStart) + replacement + content.substring(wordEnd);
    return {
      newContent,
      newCursor: wordStart + replacement.length,
    };
  }
}

export const spellCheckService = new SpellCheckService();
