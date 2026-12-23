import React, { useEffect, useState } from 'react';

type MermaidApi = typeof import('mermaid').default;

let mermaidModule: Promise<MermaidApi> | null = null;
let initializedTheme: string | null = null;
let renderQueue: Promise<unknown> = Promise.resolve();
let renderCounter = 0;

// Loaded on first use so documents without diagrams don't pay for Mermaid at startup
const loadMermaid = () => {
  mermaidModule ??= import('mermaid').then((m) => m.default);
  return mermaidModule;
};

/**
 * Mermaid keeps global state (config, temporary render nodes), so concurrent
 * renders interfere with each other. Every render goes through one queue.
 */
function renderDiagram(chart: string, isDark: boolean): Promise<string> {
  const job = renderQueue.then(async () => {
    const mermaid = await loadMermaid();
    const theme = isDark ? 'dark' : 'default';
    if (initializedTheme !== theme) {
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme, suppressErrorRendering: true });
      initializedTheme = theme;
    }
    const id = `lumina-mermaid-${++renderCounter}`;
    try {
      const { svg } = await mermaid.render(id, chart);
      return svg;
    } finally {
      // Mermaid can leave its temporary container behind when parsing fails
      document.getElementById(`d${id}`)?.remove();
    }
  });
  renderQueue = job.catch(() => undefined);
  return job;
}

export const MermaidDiagram: React.FC<{ chart: string; isDark: boolean }> = ({ chart, isDark }) => {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chart.trim()) return;
    let cancelled = false;
    renderDiagram(chart, isDark).then(
      (rendered) => {
        if (cancelled) return;
        setSvg(rendered);
        setError(null);
      },
      (err) => {
        if (!cancelled) setError(err?.message || 'Failed to parse Mermaid diagram syntax.');
      }
    );
    return () => {
      cancelled = true;
    };
  }, [chart, isDark]);

  if (error) {
    return (
      <div className="p-3 my-2 text-xs bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50">
        <div className="font-semibold mb-1">Mermaid Diagram Error:</div>
        <div className="font-mono text-[11px] mb-2">{error}</div>
        <pre className="p-2 bg-neutral-100 dark:bg-[#181b22] border border-neutral-200 dark:border-[#262c3a] text-neutral-800 dark:text-neutral-200 overflow-x-auto text-[10px]">
          {chart}
        </pre>
      </div>
    );
  }

  return (
    <div
      className="mermaid-diagram my-4 p-4 min-h-[3rem] bg-neutral-50/50 dark:bg-[#15181e] border border-neutral-200 dark:border-[#2e3540] overflow-x-auto flex justify-center"
      // The previous diagram stays visible until the new render finishes, so editing doesn't flicker
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
