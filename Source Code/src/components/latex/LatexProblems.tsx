import React from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import type { CompilerDiagnostic } from '../../latex/types';

interface LatexProblemsProps {
  problems: CompilerDiagnostic[];
  onJumpToLine: (line?: number) => void;
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Problems found while reading the document; a click opens the line */
export const LatexProblems: React.FC<LatexProblemsProps> = ({ problems, onJumpToLine }) => {
  if (problems.length === 0) return null;
  const errors = problems.filter((p) => p.type === 'error').length;
  const summary = [errors > 0 && count(errors, 'error'), problems.length > errors && count(problems.length - errors, 'warning')].filter(Boolean);
  return (
    <details open={errors > 0} className="no-print mt-4 text-xs font-sans rounded border border-neutral-200 dark:border-line bg-white dark:bg-surface text-neutral-800 dark:text-neutral-200 select-none">
      <summary className="px-3 py-2 cursor-pointer font-semibold">{summary.join(', ')}</summary>
      <ul className="max-h-48 overflow-y-auto border-t border-neutral-200 dark:border-line">
        {problems.map((problem) => (
          <li key={problem.id}>
            <button type="button" onClick={() => onJumpToLine(problem.line)} className="w-full px-3 py-1.5 flex items-start gap-2 text-left hover:bg-neutral-100 dark:hover:bg-hover">
              {problem.type === 'error' ? (
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" aria-label="Error" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-label="Warning" />
              )}
              <span className="flex-1">{problem.message}</span>
              <span className="shrink-0 text-muted">Line {problem.line}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
};
