import type { CompilerDiagnostic, ParsedLatexDocument } from './types';

const withoutComment = (line: string) => line.replace(/(?<!\\)%.*$/, '');

/** Environments that are opened but not closed, or closed but not opened */
function checkEnvironments(lines: string[]): CompilerDiagnostic[] {
  const found: CompilerDiagnostic[] = [];
  const open: { env: string; line: number }[] = [];
  let verbatim = '';
  const report = (env: string, line: number, message: string) =>
    found.push({ id: `environment-${env}-${line}-${found.length}`, type: 'error', message, line });

  lines.forEach((raw, index) => {
    const line = index + 1;
    for (const [, kind, env] of withoutComment(raw).matchAll(/\\(begin|end)\{([^}]+)\}/g)) {
      // Code listings can contain LaTeX of their own
      if (verbatim && !(kind === 'end' && env === verbatim)) continue;
      verbatim = kind === 'begin' && /^(?:verbatim|lstlisting|comment)\*?$/.test(env) ? env : '';
      if (kind === 'begin') {
        open.push({ env, line });
        continue;
      }
      const at = open.findLastIndex((entry) => entry.env === env);
      if (at === -1) {
        report(env, line, `\\end{${env}} has no matching \\begin{${env}}`);
        continue;
      }
      open.splice(at).slice(1).forEach((entry) => report(entry.env, entry.line, `\\begin{${entry.env}} is never closed`));
    }
  });
  open.forEach(({ env, line }) => report(env, line, `\\begin{${env}} is never closed`));
  return found;
}

/** \ref and \cite keys that nothing in the document defines, reported once each */
function checkReferences(lines: string[], { symbolTable, references }: Pick<ParsedLatexDocument, 'symbolTable' | 'references'>) {
  const found = new Map<string, CompilerDiagnostic>();
  const defined = new Set(references.map((r) => r.key));
  lines.forEach((raw, index) => {
    for (const [, command, keys] of withoutComment(raw).matchAll(/\\(ref|eqref|autoref|cref|pageref|cite[a-z]*)\*?(?:\[[^\]]*\])*\{([^}#]+)\}/g)) {
      const isCitation = command.startsWith('cite');
      for (const key of keys.split(',').map((k) => k.trim())) {
        const id = `undefined-${isCitation ? 'cite' : 'ref'}-${key}`;
        if (found.has(id) || (isCitation ? defined.has(key) : symbolTable.has(key))) continue;
        const missing = isCitation ? 'the bibliography has no such entry' : `there is no \\label{${key}}`;
        found.set(id, { id, type: 'warning', message: `\\${command}{${key}} is undefined: ${missing}`, line: index + 1 });
      }
    }
  });
  return [...found.values()];
}

export function findProblems(source: string, parsed: Pick<ParsedLatexDocument, 'symbolTable' | 'references'>): CompilerDiagnostic[] {
  const lines = source.split('\n');
  return [...checkEnvironments(lines), ...checkReferences(lines, parsed)].sort((a, b) => a.line - b.line);
}
