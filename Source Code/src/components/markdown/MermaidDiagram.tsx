import React, { useEffect, useState } from 'react';
import { renderDiagram } from '../../utils/renderDiagram';
import { DiagramSkeleton } from '../common/Skeletons';

/** What was drawn, and for which chart and theme */
interface Result {
  request: string;
  svg?: string;
  error?: string;
}

export const MermaidDiagram: React.FC<{ chart: string; isDark: boolean }> = ({ chart, isDark }) => {
  const request = `${isDark}:${chart}`;
  const [result, setResult] = useState<Result>({ request: '' });
  const { svg, error } = result;
  const isDrawing = Boolean(chart.trim()) && result.request !== request;

  useEffect(() => {
    if (!chart.trim()) return;
    let cancelled = false;
    renderDiagram(chart, isDark).then(
      (rendered) => {
        if (!cancelled) setResult({ request, svg: rendered });
      },
      (err) => {
        if (!cancelled) setResult({ request, error: err?.message || 'Failed to parse Mermaid diagram syntax.' });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [chart, isDark, request]);

  if (error) {
    return (
      <div className="p-3 my-2 text-xs bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50">
        <div className="font-semibold mb-1">Mermaid Diagram Error:</div>
        <div className="font-mono text-[11px] mb-2">{error}</div>
        <pre className="p-2 bg-neutral-100 dark:bg-raised border border-neutral-200 dark:border-line text-neutral-800 dark:text-neutral-200 overflow-x-auto text-[10px]">
          {chart}
        </pre>
      </div>
    );
  }

  if (!svg) return isDrawing ? <div data-preview-loading><DiagramSkeleton /></div> : null;

  return (
    <div
      data-preview-loading={isDrawing || undefined}
      className="mermaid-diagram my-4 p-4 min-h-[3rem] font-sans overflow-x-auto flex justify-center"
      // The previous diagram stays visible until the new render finishes, so editing doesn't flicker
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
