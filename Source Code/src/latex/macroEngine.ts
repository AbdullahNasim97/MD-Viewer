import { DocumentGeometry } from './types';

export interface MacroDefinition {
  name: string;
  argsCount: number;
  defaultVal?: string;
  body: string;
}

export interface EnvironmentDefinition {
  name: string;
  argsCount: number;
  defaultVal?: string;
  beginHook: string;
  endHook: string;
}

/**
 * Helper to extract balanced braces {...} starting at startIndex.
 */
export function extractBalancedBraces(text: string, startIndex: number): { content: string; endIndex: number } | null {
  if (text[startIndex] !== '{') return null;
  let depth = 0;
  for (let i = startIndex; i < text.length; i++) {
    if (text[i] === '{' && (i === 0 || text[i - 1] !== '\\')) {
      depth++;
    } else if (text[i] === '}' && (i === 0 || text[i - 1] !== '\\')) {
      depth--;
      if (depth === 0) {
        return { content: text.substring(startIndex + 1, i), endIndex: i + 1 };
      }
    }
  }
  return null;
}

export class MacroEngine {
  private macros = new Map<string, MacroDefinition>();
  private environments = new Map<string, EnvironmentDefinition>();
  private counters = new Map<string, number>();

  constructor() {
    this.reset();
  }

  public reset() {
    this.macros.clear();
    this.environments.clear();
    this.counters.clear();

    // Built-in standard counters
    this.counters.set('page', 1);
    this.counters.set('section', 0);
    this.counters.set('subsection', 0);
    this.counters.set('subsubsection', 0);
    this.counters.set('equation', 0);
    this.counters.set('figure', 0);
    this.counters.set('table', 0);
    this.counters.set('footnote', 0);
  }

  /**
   * Preprocesses raw LaTeX text:
   * 1. Strips comment environments and % comments
   * 2. Extracts geometry & conditional branches
   * 3. Registers counters & expands \the<counter>, \stepcounter, etc.
   * 4. Registers \newcommand / \renewcommand / \def and expands macro calls with arguments
   * 5. Registers \newenvironment and expands custom environment begin/end hooks
   */
  public preprocess(rawText: string): { processedText: string; geometry: DocumentGeometry } {
    // 1. Strip \begin{comment}...\end{comment} blocks (comment package) using balanced nesting
    let text = this.stripCommentEnvironments(rawText);

    // 2. Strip single-line % comments while preserving escaped \%
    const lines = text.split('\n');
    const strippedLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      let commentIdx = -1;
      for (let j = 0; j < line.length; j++) {
        if (line[j] === '%' && (j === 0 || line[j - 1] !== '\\')) {
          commentIdx = j;
          break;
        }
      }
      if (commentIdx !== -1) {
        line = line.substring(0, commentIdx);
      }
      strippedLines.push(line);
    }

    text = strippedLines.join('\n');

    // 3. Extract Document Geometry and Page Layout Settings
    const geometry: DocumentGeometry = {
      paperSize: /a4paper/i.test(text) ? 'a4' : 'letter',
      columns: /twocolumn|\\documentclass(\[[^\]]*twocolumn[^\]]*\])?\{IEEEtran\}|\\begin\{multicols\}\{2\}/i.test(text) ? 2 : 1,
      lineSpacing: /\\doublespacing|\\linespread\{2/i.test(text) ? 2.0 : /\\onehalfspacing|\\linespread\{1\.5/i.test(text) ? 1.5 : 1.0,
      parIndent: /\\setlength\{\\parindent\}\{([^}]+)\}/.exec(text)?.[1] || '1.5em',
      parSkip: /\\setlength\{\\parskip\}\{([^}]+)\}/.exec(text)?.[1] || '0.5em',
      fontScale: /12pt/i.test(text) ? '12pt' : /11pt/i.test(text) ? '11pt' : '10pt',
      hasWatermark: /draftwatermark|\\watermark\{/i.test(text),
      watermarkText: /\\(?:SetWatermarkText|watermark)\{([^}]+)\}/i.exec(text)?.[1] || 'DRAFT',
    };

    // 4. Conditional compilation: \ifdraft ... \else ... \fi or \iffalse ... \fi
    text = text.replace(/\\iffalse[\s\S]*?\\fi/gi, '');
    const isDraft = geometry.hasWatermark || /\\documentclass\[[^\]]*draft[^\]]*\]/i.test(text);
    if (!isDraft) {
      text = text.replace(/\\ifdraft([\s\S]*?)(?:\\else([\s\S]*?))?\\fi/gi, (_match, _draftPart, elsePart) => {
        return elsePart || '';
      });
    } else {
      text = text.replace(/\\ifdraft([\s\S]*?)(?:\\else[\s\S]*?)?\\fi/gi, '$1');
    }

    // 5. Custom Counters: \newcounter{name}, \setcounter{name}{val}, \addtocounter{name}{val}, \stepcounter{name}
    const newCounterRegex = /\\newcounter\{([^}]+)\}/g;
    let counterMatch;
    while ((counterMatch = newCounterRegex.exec(text)) !== null) {
      this.counters.set(counterMatch[1].trim(), 0);
    }
    text = text.replace(/\\newcounter\{[^}]+\}/g, '');

    text = text.replace(/\\setcounter\{([^}]+)\}\{([^}]+)\}/g, (_match, name, val) => {
      const num = parseInt(val, 10);
      if (!isNaN(num)) {
        this.counters.set(name.trim(), num);
      }
      return '';
    });

    text = text.replace(/\\addtocounter\{([^}]+)\}\{([^}]+)\}/g, (_match, name, val) => {
      const num = parseInt(val, 10);
      if (!isNaN(num)) {
        const cur = this.counters.get(name.trim()) ?? 0;
        this.counters.set(name.trim(), cur + num);
      }
      return '';
    });

    text = text.replace(/\\stepcounter\{([^}]+)\}/g, (_match, name) => {
      const cur = this.counters.get(name.trim()) ?? 0;
      this.counters.set(name.trim(), cur + 1);
      return '';
    });

    // Replace \the<counter> with current counter value
    this.counters.forEach((val, name) => {
      const theRegex = new RegExp(`\\\\the${name}(?![a-zA-Z])`, 'g');
      text = text.replace(theRegex, String(val));
    });

    // Replace \value{counter} with numeric string
    text = text.replace(/\\value\{([^}]+)\}/g, (_match, name) => {
      return String(this.counters.get(name.trim()) ?? 0);
    });

    // 6. Custom Environment Definitions: \newenvironment{name}[nargs][default]{begin-code}{end-code}
    text = this.parseNewEnvironments(text);

    // 7. Macro Definitions: \newcommand{\name}[args][default]{body} or \newcommand\name{body} or \def\name
    text = this.parseNewCommands(text);

    // 8. Expand Custom Environments (e.g. \begin{fancybox}...\end{fancybox})
    text = this.expandCustomEnvironments(text);

    // 9. Expand Macros with argument substitution
    text = this.expandMacros(text);

    return { processedText: text, geometry };
  }

  /**
   * Strips \begin{comment}...\end{comment} blocks with balanced nesting.
   */
  private stripCommentEnvironments(input: string): string {
    let result = '';
    let idx = 0;
    while (idx < input.length) {
      const beginIdx = input.indexOf('\\begin{comment}', idx);
      if (beginIdx === -1) {
        result += input.substring(idx);
        break;
      }
      result += input.substring(idx, beginIdx);
      let depth = 1;
      let cur = beginIdx + '\\begin{comment}'.length;
      while (cur < input.length && depth > 0) {
        const nextBegin = input.indexOf('\\begin{comment}', cur);
        const nextEnd = input.indexOf('\\end{comment}', cur);
        if (nextEnd === -1) {
          cur = input.length;
          break;
        }
        if (nextBegin !== -1 && nextBegin < nextEnd) {
          depth++;
          cur = nextBegin + '\\begin{comment}'.length;
        } else {
          depth--;
          cur = nextEnd + '\\end{comment}'.length;
        }
      }
      idx = cur;
    }
    return result;
  }

  /**
   * Parses \newenvironment and \renewenvironment declarations from preamble.
   */
  private parseNewEnvironments(text: string): string {
    const envRegex = /\\(?:newenvironment|renewenvironment)\s*\{([^}]+)\}(?:\[([0-9])\])?(?:\[([^\]]*)\])?/g;
    let match;
    const toRemove: Array<{ start: number; end: number }> = [];

    while ((match = envRegex.exec(text)) !== null) {
      const name = match[1].trim();
      const argsCount = match[2] ? parseInt(match[2], 10) : 0;
      const defaultVal = match[3] !== undefined ? match[3] : undefined;

      let pos = match.index + match[0].length;
      while (pos < text.length && /\s/.test(text[pos])) pos++;

      // Extract beginHook
      const beginResult = extractBalancedBraces(text, pos);
      if (!beginResult) continue;
      const beginHook = beginResult.content;
      pos = beginResult.endIndex;

      while (pos < text.length && /\s/.test(text[pos])) pos++;

      // Extract endHook
      const endResult = extractBalancedBraces(text, pos);
      if (!endResult) continue;
      const endHook = endResult.content;
      pos = endResult.endIndex;

      this.environments.set(name, {
        name,
        argsCount,
        defaultVal,
        beginHook,
        endHook,
      });

      toRemove.push({ start: match.index, end: pos });
    }

    // Remove declarations from source text in reverse order
    for (let i = toRemove.length - 1; i >= 0; i--) {
      text = text.substring(0, toRemove[i].start) + text.substring(toRemove[i].end);
    }

    return text;
  }

  /**
   * Parses \newcommand, \renewcommand, and \def declarations.
   */
  private parseNewCommands(text: string): string {
    // Pattern matches \newcommand{\name} or \newcommand\name
    const cmdRegex = /\\(?:newcommand|renewcommand|providecommand)\s*(?:\{\\([a-zA-Z]+)\}|\\([a-zA-Z]+))\s*(?:\[([0-9])\])?(?:\[([^\]]*)\])?/g;
    let match;
    const toRemove: Array<{ start: number; end: number }> = [];

    while ((match = cmdRegex.exec(text)) !== null) {
      const name = match[1] || match[2];
      const argsCount = match[3] ? parseInt(match[3], 10) : 0;
      const defaultVal = match[4] !== undefined ? match[4] : undefined;

      let pos = match.index + match[0].length;
      while (pos < text.length && /\s/.test(text[pos])) pos++;

      const bodyResult = extractBalancedBraces(text, pos);
      if (!bodyResult) continue;
      const body = bodyResult.content;
      pos = bodyResult.endIndex;

      this.macros.set(name, {
        name,
        argsCount,
        defaultVal,
        body,
      });

      toRemove.push({ start: match.index, end: pos });
    }

    for (let i = toRemove.length - 1; i >= 0; i--) {
      text = text.substring(0, toRemove[i].start) + text.substring(toRemove[i].end);
    }

    return text;
  }

  /**
   * Expands registered custom environments: \begin{env} and \end{env}.
   */
  private expandCustomEnvironments(text: string): string {
    this.environments.forEach((envDef, name) => {
      const beginPattern = new RegExp(`\\\\begin\\{${name}\\}(?:\\[([^\\]]*)\\])?`, 'g');
      text = text.replace(beginPattern, (_match, optArg) => {
        let hook = envDef.beginHook;
        if (envDef.argsCount > 0) {
          const firstVal = optArg !== undefined ? optArg : (envDef.defaultVal || '');
          hook = hook.replace(/#1/g, firstVal);
        }
        return hook;
      });

      const endPattern = new RegExp(`\\\\end\\{${name}\\}`, 'g');
      text = text.replace(endPattern, envDef.endHook);
    });

    return text;
  }

  /**
   * Expands registered macros across text with argument substitution.
   */
  private expandMacros(text: string): string {
    // Up to 5 expansion passes for nested macros
    for (let pass = 0; pass < 5; pass++) {
      let modified = false;

      this.macros.forEach((macro, name) => {
        const pattern = new RegExp(`\\\\${name}(?![a-zA-Z])`, 'g');
        let m;

        while ((m = pattern.exec(text)) !== null) {
          const matchStart = m.index;
          let cur = matchStart + m[0].length;

          if (macro.argsCount === 0) {
            text = text.substring(0, matchStart) + macro.body + text.substring(cur);
            pattern.lastIndex = matchStart + macro.body.length;
            modified = true;
            continue;
          }

          // Arguments extraction
          const args: string[] = [];
          let currentArgIdx = 0;

          // Check for optional first argument if defaultVal is configured
          if (macro.defaultVal !== undefined) {
            while (cur < text.length && /\s/.test(text[cur])) cur++;
            if (cur < text.length && text[cur] === '[') {
              const closeBracket = text.indexOf(']', cur);
              if (closeBracket !== -1) {
                args.push(text.substring(cur + 1, closeBracket));
                cur = closeBracket + 1;
                currentArgIdx = 1;
              } else {
                args.push(macro.defaultVal);
                currentArgIdx = 1;
              }
            } else {
              args.push(macro.defaultVal);
              currentArgIdx = 1;
            }
          }

          // Consume remaining mandatory arguments {...}
          while (currentArgIdx < macro.argsCount && cur < text.length) {
            while (cur < text.length && /\s/.test(text[cur])) cur++;
            if (cur < text.length && text[cur] === '{') {
              const braceResult = extractBalancedBraces(text, cur);
              if (braceResult) {
                args.push(braceResult.content);
                cur = braceResult.endIndex;
                currentArgIdx++;
              } else {
                break;
              }
            } else {
              break;
            }
          }

          if (args.length === macro.argsCount) {
            let expandedBody = macro.body;
            for (let a = 0; a < args.length; a++) {
              expandedBody = expandedBody.replace(new RegExp(`#${a + 1}`, 'g'), args[a]);
            }
            text = text.substring(0, matchStart) + expandedBody + text.substring(cur);
            pattern.lastIndex = matchStart + expandedBody.length;
            modified = true;
          }
        }
      });

      if (!modified) break;
    }

    return text;
  }

  public getCounter(name: string): number {
    return this.counters.get(name) ?? 0;
  }

  public stepCounter(name: string): number {
    const val = (this.counters.get(name) ?? 0) + 1;
    this.counters.set(name, val);
    return val;
  }
}

export const macroEngine = new MacroEngine();
