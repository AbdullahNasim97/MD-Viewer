import { openedEnvironment, takeEnvironment } from '../parsers/environmentParser';
import { addNode, addSymbol, BlockHandler } from './state';

export const beamerFrame: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['frame'])) return false;
  const [, title = '', subtitle = ''] = line.match(/\\begin\{frame\}(?:\[[^\]]*\])?(?:\{([^}]+)\})?(?:\{([^}]+)\})?/) ?? [];
  let content = takeEnvironment(state, 'frame');
  // The title can also be given inside the frame
  const inside = content.match(/\\frametitle\{([^}]+)\}/)?.[1];
  if (inside) content = content.replace(/\\frametitle\{[^}]+\}\s*/, '');
  addNode(state, { type: 'frame', frameTitle: title || inside || '', frameSubtitle: subtitle, content });
  return true;
};

export const diagram: BlockHandler = (line, state) => {
  const env = openedEnvironment(line, ['tikzpicture', 'diagram']);
  if (env) addNode(state, { type: 'diagram', content: takeEnvironment(state, env) });
  return Boolean(env);
};

export const minipage: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['minipage'])) return false;
  const width = line.match(/\\begin\{minipage\}(?:\[[^\]]*\])*\{([^}]+)\}/)?.[1].trim() ?? '0.48\\textwidth';
  addNode(state, { type: 'minipage', width, content: takeEnvironment(state, 'minipage') });
  return true;
};

export const columns: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['multicols'])) return false;
  const colsCount = Number(line.match(/\\begin\{multicols\*?\}\{(\d+)\}/)?.[1] ?? 2);
  addNode(state, { type: 'multicols', colsCount, content: takeEnvironment(state, 'multicols') });
  return true;
};

export const marginNote: BlockHandler = (line, state) => {
  const text = line.match(/\\marginpar\{([^}]+)\}/)?.[1];
  if (!text) return false;
  state.marginNotes.push({ text, lineNumber: state.lineNumber });
  addNode(state, { type: 'marginpar', content: text });
  return true;
};

export const codeListing: BlockHandler = (line, state) => {
  const env = openedEnvironment(line, ['verbatim', 'lstlisting']);
  if (!env) return false;
  const options = line.match(/\\begin\{lstlisting\}\[([^\]]*)\]/)?.[1] ?? '';
  const option = (name: string) => {
    const match = options.match(new RegExp(`${name}=(?:\\{([^}]+)\\}|([^,\\]]+))`, 'i'));
    return match?.[1] ?? match?.[2] ?? '';
  };
  const caption = option('caption');
  const label = option('label');
  if (caption || label) state.counters.listing++;
  addSymbol(state, label, 'figure', state.counters.listing, caption);
  addNode(state, {
    type: 'code',
    content: takeEnvironment(state, env),
    codeLanguage: option('language'),
    listingCaption: caption,
    listingNumber: caption ? state.counters.listing : undefined,
    label,
  });
  return true;
};
