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
export function renderDiagram(chart: string, isDark: boolean): Promise<string> {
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
