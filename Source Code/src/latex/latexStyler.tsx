import React from 'react';
import katex from 'katex';
import { ParsedLatexDocument } from './types';

// In-memory math cache for O(1) KaTeX formula rendering
const mathCache = new Map<string, string>();

export const renderKaTeX = (latexCode: string, displayMode = false): React.ReactNode => {
  const key = `${displayMode ? 'd:' : 'i:'}${latexCode}`;
  const cached = mathCache.get(key);
  if (cached) {
    return <span dangerouslySetInnerHTML={{ __html: cached }} />;
  }
  try {
    const html = katex.renderToString(latexCode, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    mathCache.set(key, html);
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    return <code className="text-red-500 font-mono text-xs">{latexCode}</code>;
  }
};

/**
 * Parses dimension strings like "0.45\textwidth", "10pt", "5mm", "2cm" to CSS units.
 */
export const parseDimension = (dim: string): string => {
  if (!dim) return 'auto';
  const clean = dim.trim();
  if (clean.endsWith('\\textwidth') || clean.endsWith('\\linewidth') || clean.endsWith('\\columnwidth')) {
    const factor = parseFloat(clean) || 1;
    return `${Math.round(factor * 100)}%`;
  }
  if (clean.endsWith('cm')) return `${parseFloat(clean) * 37.8}px`;
  if (clean.endsWith('mm')) return `${parseFloat(clean) * 3.78}px`;
  if (clean.endsWith('in')) return `${parseFloat(clean) * 96}px`;
  if (clean.endsWith('pt')) return `${parseFloat(clean) * 1.33}px`;
  if (clean.endsWith('em')) return `${parseFloat(clean)}em`;
  if (clean.endsWith('ex')) return `${parseFloat(clean)}ex`;
  if (/^\d+(\.\d+)?$/.test(clean)) return `${clean}px`;
  return clean;
};

/**
 * Parses and renders inline LaTeX text formatting into React nodes.
 */
export const formatInlineLatex = (
  text: string,
  doc: ParsedLatexDocument,
  onNavigate?: (id: string) => void
): React.ReactNode => {
  if (!text) return null;

  // 1. Longest-match replacements for standard LaTeX Ligatures, Quotes, and Symbols
  // Notice the (?![a-zA-Z]) lookaheads so \SI, \Section, \TeX, etc. are NOT prematurely matched!
  let formatted = text
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/`/g, '‘')
    .replace(/~/g, '\u00A0')
    .replace(/\\LaTeX(?![a-zA-Z])/g, 'LᴬTᴇX')
    .replace(/\\TeX(?![a-zA-Z])/g, 'TᴇX')
    .replace(/\\copyright(?![a-zA-Z])/g, '©')
    .replace(/\\dag(?![a-zA-Z])/g, '†')
    .replace(/\\ddag(?![a-zA-Z])/g, '‡')
    .replace(/\\S(?![a-zA-Z])/g, '§')
    .replace(/\\P(?![a-zA-Z])/g, '¶')
    .replace(/\\qquad(?![a-zA-Z])/g, '\u2003\u2003')
    .replace(/\\quad(?![a-zA-Z])/g, '\u2003')
    .replace(/\\\,/g, '\u2009')
    .replace(/\\%/g, '%')
    .replace(/\\&/g, '&')
    .replace(/\\#/g, '#')
    .replace(/\\_/g, '_');

  // Strip invisible metadata: \label{...} and \index{...}
  formatted = formatted.replace(/\\label\{[^}]+\}/g, '').replace(/\\index\{[^}]+\}/g, '');

  // 2. Acronym resolution: \gls{id}
  formatted = formatted.replace(/\\gls\{([^}]+)\}/g, (_match, id) => {
    const acr = doc.acronyms.get(id);
    if (acr) {
      if (!acr.used) {
        acr.used = true;
        return `${acr.long} (${acr.short})`;
      }
      return acr.short;
    }
    return id;
  });

  // 3. Handle siunitx \SI{value}{unit}
  formatted = formatted.replace(/\\SI\{([^}]+)\}\{([^}]+)\}/g, (_match, val, unit) => {
    const cleanUnit = unit
      .replace(/\\meter/g, 'm')
      .replace(/\\per/g, '/')
      .replace(/\\second/g, 's')
      .replace(/\\squared/g, '²')
      .replace(/\\cubic/g, '³')
      .replace(/\\kilo/g, 'k')
      .replace(/\\gram/g, 'g')
      .replace(/\\joule/g, 'J')
      .replace(/\\newton/g, 'N');
    return `${val}\u00A0${cleanUnit}`;
  });

  // 4. Tokenizer regex matching commands in order
  const parts: React.ReactNode[] = [];
  const regex =
    /\$([^$]+)\$|\\verb\*?([^a-zA-Z0-9\s])([^\2]*?)\2|\\textbf\{([^}]+)\}|\\textit\{([^}]+)\}|\\emph\{([^}]+)\}|\\sout\{([^}]+)\}|\\underline\{([^}]+)\}|\\texttt\{([^}]+)\}|\\textsc\{([^}]+)\}|\\textsf\{([^}]+)\}|\\textsubscript\{([^}]+)\}|\\textsuperscript\{([^}]+)\}|\\textcolor\{([^}]+)\}\{([^}]+)\}|\\colorbox\{[^}]+\}\{([^}]+)\}|\\fcolorbox\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}|\\fbox\{([^}]+)\}|\\rule(?:\[([^\]]*)\])?\{([^}]+)\}\{([^}]+)\}|\\rotatebox\{([^}]+)\}\{([^}]+)\}|\\scalebox\{([^}]+)\}\{([^}]+)\}|\\hrulefill(?![a-zA-Z])|\\hspace\*?\{([^}]+)\}|\\vspace\*?\{([^}]+)\}|\\hl\{([^}]+)\}|\\(?:tiny|scriptsize|footnotesize|small|large|Large|LARGE|huge|Huge)\{([^}]+)\}|\\href\{([^}]+)\}\{([^}]+)\}|\\url\{([^}]+)\}|\\(?:ref|eqref)\{([^}]+)\}|\\cite\{([^}]+)\}|\\footnote\{([^}]+)\}|(\\[a-zA-Z]+(?:\*|(?:\[[^\]]*\])?(?:\{[^}]*\})*))/g;

  let lastIndex = 0;
  let match;
  let footnoteIdx = 0;

  while ((match = regex.exec(formatted)) !== null) {
    if (match.index > lastIndex) {
      parts.push(formatted.substring(lastIndex, match.index));
    }

    if (match[1]) {
      // Inline math: $ ... $
      parts.push(renderKaTeX(match[1], false));
    } else if (match[2] && match[3] !== undefined) {
      // Inline verbatim: \verb|code|
      parts.push(
        <code key={match.index} className="font-mono text-[11.5px] bg-transparent text-inherit px-0.5">
          {match[3]}
        </code>
      );
    } else if (match[4]) {
      // \textbf{...}
      parts.push(<strong key={match.index} className="font-bold">{match[4]}</strong>);
    } else if (match[5] || match[6]) {
      // \textit{...} or \emph{...}
      parts.push(<em key={match.index} className="italic">{match[5] || match[6]}</em>);
    } else if (match[7]) {
      // \sout{...}
      parts.push(<del key={match.index}>{match[7]}</del>);
    } else if (match[8]) {
      // \underline{...}
      parts.push(<u key={match.index}>{match[8]}</u>);
    } else if (match[9]) {
      // \texttt{...} - Clean monospace, transparent background (no pill badge)
      parts.push(
        <span key={match.index} className="font-mono text-[11.5px] bg-transparent text-inherit">
          {match[9]}
        </span>
      );
    } else if (match[10]) {
      // \textsc{...} - True Small Caps (non-bold, synthesized smcp)
      parts.push(
        <span
          key={match.index}
          style={{ fontVariant: 'small-caps', fontFeatureSettings: '"smcp"' }}
          className="tracking-wide font-normal"
        >
          {match[10]}
        </span>
      );
    } else if (match[11]) {
      // \textsf{...} - Sans-serif
      parts.push(
        <span key={match.index} className="font-sans">
          {match[11]}
        </span>
      );
    } else if (match[12]) {
      // \textsubscript{...}
      parts.push(<sub key={match.index}>{match[12]}</sub>);
    } else if (match[13]) {
      // \textsuperscript{...}
      parts.push(<sup key={match.index}>{match[13]}</sup>);
    } else if (match[14] && match[15]) {
      // \textcolor{color}{text}
      const colorVal = match[14].toLowerCase();
      const styleColor =
        colorVal === 'red' ? '#dc2626' :
        colorVal === 'blue' ? '#2563eb' :
        colorVal === 'green' ? '#16a34a' :
        colorVal === 'gray' ? '#6b7280' : colorVal;
      parts.push(<span key={match.index} style={{ color: styleColor }}>{match[15]}</span>);
    } else if (match[16]) {
      // \colorbox
      parts.push(
        <mark key={match.index} className="bg-yellow-200 dark:bg-yellow-800/60 px-0.5">
          {match[16]}
        </mark>
      );
    } else if (match[17] && match[18] && match[19]) {
      // \fcolorbox{border}{bg}{content}
      parts.push(
        <span
          key={match.index}
          className="inline-block px-1 py-0.5 my-0.5"
          style={{
            borderColor: match[17],
            backgroundColor: match[18],
            borderWidth: '1px',
            borderStyle: 'solid',
          }}
        >
          {formatInlineLatex(match[19], doc, onNavigate)}
        </span>
      );
    } else if (match[20]) {
      // \fbox{content}
      parts.push(
        <span
          key={match.index}
          className="inline-block border border-black dark:border-gray-200 px-1 py-0.5 my-0.5"
        >
          {formatInlineLatex(match[20], doc, onNavigate)}
        </span>
      );
    } else if (match[22] && match[23]) {
      // \rule[raise]{width}{height}
      const w = parseDimension(match[22]);
      const h = parseDimension(match[23]);
      parts.push(
        <span
          key={match.index}
          className="inline-block bg-current align-middle my-0.5"
          style={{ width: w, height: h }}
        />
      );
    } else if (match[24] && match[25]) {
      // \rotatebox{deg}{content}
      const deg = parseFloat(match[24]) || 0;
      parts.push(
        <span
          key={match.index}
          className="inline-block"
          style={{ transform: `rotate(-${deg}deg)` }}
        >
          {formatInlineLatex(match[25], doc, onNavigate)}
        </span>
      );
    } else if (match[26] && match[27]) {
      // \scalebox{factor}{content}
      const factor = parseFloat(match[26]) || 1;
      parts.push(
        <span
          key={match.index}
          className="inline-block"
          style={{ transform: `scale(${factor})` }}
        >
          {formatInlineLatex(match[27], doc, onNavigate)}
        </span>
      );
    } else if (match[0].startsWith('\\hrulefill')) {
      // \hrulefill
      parts.push(
        <span key={match.index} className="inline-block flex-1 border-b border-current mx-1 align-middle" />
      );
    } else if (match[28]) {
      // \hspace{dim}
      parts.push(
        <span key={match.index} className="inline-block" style={{ width: parseDimension(match[28]) }} />
      );
    } else if (match[29]) {
      // \vspace{dim}
      parts.push(
        <span key={match.index} className="block" style={{ height: parseDimension(match[29]) }} />
      );
    } else if (match[30]) {
      // \hl{...}
      parts.push(
        <mark key={match.index} className="bg-yellow-200 dark:bg-yellow-800/60 px-0.5">
          {match[30]}
        </mark>
      );
    } else if (match[31]) {
      // Font sizing: \Huge, \small, etc.
      parts.push(<span key={match.index} className="inline-block">{match[31]}</span>);
    } else if (match[32] && match[33]) {
      // \href{url}{text}
      parts.push(
        <a
          key={match.index}
          href={match[32]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 underline hover:opacity-80"
        >
          {match[33]}
        </a>
      );
    } else if (match[34]) {
      // \url{url}
      parts.push(
        <a
          key={match.index}
          href={match[34]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 font-mono text-[11px] underline hover:opacity-80"
        >
          {match[34]}
        </a>
      );
    } else if (match[35]) {
      // \ref{key} or \eqref{key}
      const refKey = match[35];
      const isEqRef = match[0].startsWith('\\eqref');
      const entry = doc.symbolTable.get(refKey);
      const displayLabel = entry ? (isEqRef ? `(${entry.number})` : `${entry.number}`) : `[?? ${refKey}]`;

      parts.push(
        <a
          key={match.index}
          href={`#${refKey}`}
          onClick={(e) => {
            e.preventDefault();
            const targetEl = document.getElementById(refKey);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            if (onNavigate) onNavigate(refKey);
          }}
          className="text-black dark:text-gray-200 font-semibold hover:underline cursor-pointer"
          title={`Jump to ${refKey}`}
        >
          {displayLabel}
        </a>
      );
    } else if (match[36]) {
      // \cite{key}
      const citeKey = match[36];
      const found = doc.references.find((r) => r.key === citeKey);
      const citeLabel = found ? `[${found.number}]` : `[?? ${citeKey}]`;

      parts.push(
        <a
          key={match.index}
          href={`#ref-${citeKey}`}
          onClick={(e) => {
            e.preventDefault();
            const targetEl = document.getElementById(`ref-${citeKey}`);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }}
          className="text-black dark:text-gray-200 font-serif hover:underline cursor-pointer"
          title={`Citation: ${citeKey}`}
        >
          {citeLabel}
        </a>
      );
    } else if (match[37]) {
      // \footnote{...}
      footnoteIdx++;
      const currentFn = footnoteIdx;
      parts.push(
        <sup key={match.index} className="ml-0.5">
          <a
            href={`#fn-${currentFn}`}
            className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-sans text-[10px]"
            title={match[37]}
          >
            [{currentFn}]
          </a>
        </sup>
      );
    } else if (match[38]) {
      // Unrecognized / unsupported command fallback
      const cmd = match[38];
      // If it's a known formatting or structure macro that takes no action, ignore or format muted
      if (['\\noindent', '\\relax', '\\par'].includes(cmd)) {
        // No-op
      } else {
        parts.push(
          <span
            key={match.index}
            className="text-gray-400 dark:text-gray-500 font-mono text-[11px] px-1 py-0.2 bg-gray-100 dark:bg-gray-800/40 rounded-xs border border-dashed border-gray-300 dark:border-gray-700"
            title={`Unsupported LaTeX command: ${cmd}`}
          >
            [unsupported: {cmd}]
          </span>
        );
      }
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < formatted.length) {
    parts.push(formatted.substring(lastIndex));
  }

  return parts.length > 0 ? parts : formatted;
};
