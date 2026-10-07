import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { CompilerDiagnostic } from './types';

interface LatexDiagnosticsBarProps {
  diagnostics: CompilerDiagnostic[];
  onJumpToLine?: (line: number) => void;
}

export const LatexDiagnosticsBar: React.FC<LatexDiagnosticsBarProps> = ({
  diagnostics,
  onJumpToLine,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const errors = diagnostics.filter((d) => d.type === 'error');
  const warnings = diagnostics.filter((d) => d.type === 'warning');

  const hasIssues = diagnostics.length > 0;

  return (
    <div className="no-print mt-6 border border-gray-200 dark:border-[#272d3b] rounded-sm bg-white dark:bg-[#13161f] text-xs font-sans select-none overflow-hidden transition-all shadow-xs">
      {/* Header Summary Bar */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`px-3 py-2 flex items-center justify-between cursor-pointer transition-colors ${
          errors.length > 0
            ? 'bg-red-50/70 dark:bg-red-950/40 text-red-800 dark:text-red-300'
            : warnings.length > 0
            ? 'bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
            : 'bg-gray-50 dark:bg-[#181c26] text-gray-700 dark:text-gray-300'
        }`}
      >
        <div className="flex items-center space-x-2 font-medium">
          {errors.length > 0 ? (
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          ) : warnings.length > 0 ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}

          <span>
            {errors.length > 0
              ? `${errors.length} Error${errors.length > 1 ? 's' : ''}, ${warnings.length} Warning${warnings.length > 1 ? 's' : ''}`
              : warnings.length > 0
              ? `${warnings.length} Warning${warnings.length > 1 ? 's' : ''} (Compiler Clean)`
              : 'LaTeX Compilation Status: 0 Errors, 0 Warnings'}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-gray-400 dark:text-gray-500">
          <span className="text-[11px] font-mono">
            {hasIssues ? (isOpen ? 'Hide Diagnostics' : 'View Diagnostics') : 'Clean Build'}
          </span>
          {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </div>
      </div>

      {/* Expandable Diagnostics Drawer */}
      {isOpen && hasIssues && (
        <div className="max-h-48 overflow-y-auto divide-y divide-gray-100 dark:divide-[#202534] bg-white dark:bg-[#10131b]">
          {diagnostics.map((diag) => (
            <div
              key={diag.id}
              onClick={() => onJumpToLine && onJumpToLine(diag.line)}
              className="px-3 py-2 flex items-start justify-between hover:bg-gray-50 dark:hover:bg-[#181c27] cursor-pointer text-xs transition-colors"
            >
              <div className="flex items-start space-x-2">
                <span
                  className={`mt-0.5 text-[9px] px-1.5 py-0.2 rounded-xs uppercase tracking-wider font-semibold border ${
                    diag.type === 'error'
                      ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/60 dark:text-red-300 dark:border-red-800'
                      : 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/60 dark:text-amber-300 dark:border-amber-800'
                  }`}
                >
                  {diag.type}
                </span>
                <span className="text-gray-800 dark:text-gray-200">{diag.message}</span>
              </div>

              <span className="text-[11px] font-mono text-gray-400 dark:text-gray-500 shrink-0 ml-3">
                Line {diag.line}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
