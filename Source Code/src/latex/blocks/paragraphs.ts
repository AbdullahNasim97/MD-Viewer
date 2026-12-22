import { IGNORED_COMMANDS, SILENT_COMMANDS } from '../inline/symbols';
import { addNode, BlockHandler, ParserState, TextAlign } from './state';

const ALIGN_ENVIRONMENTS: Record<string, TextAlign> = { center: 'center', flushleft: 'left', flushright: 'right' };

const SILENT_COMMAND_RE = new RegExp(
  `\\\\(?:${[...Object.keys(SILENT_COMMANDS), ...IGNORED_COMMANDS].join('|')})(?![a-zA-Z])\\*?(?:\\[[^\\]]*\\])*(?:\\{[^{}]*\\})*`,
  'g'
);

/**
 * Removes the markers of environments no block handler recognised, tracking the
 * alignment ones. Returns the remaining text and the alignment in effect for it.
 */
function stripEnvironmentMarkers(line: string, stack: TextAlign[]) {
  const opened = line.replace(/\\begin\{([a-zA-Z*]+)\}(?:\[[^\]]*\])?/g, (_marker, env: string) => {
    if (env in ALIGN_ENVIRONMENTS) stack.push(ALIGN_ENVIRONMENTS[env]);
    return ' ';
  });
  const align = stack[stack.length - 1];
  const text = opened.replace(/\\end\{([a-zA-Z*]+)\}/g, (_marker, env: string) => {
    if (env in ALIGN_ENVIRONMENTS) stack.pop();
    return ' ';
  });
  return { text: text.trim(), align };
}

/** False for lines with only layout or metadata commands, like \vspace{4pt} or \pagestyle{empty} */
const hasVisibleContent = (text: string) =>
  text.replace(SILENT_COMMAND_RE, '').replace(/\\\\(\[[^\]]*\])?/g, '').replace(/[\s{}]/g, '') !== '';

/** Adds a line of running text, joining it to the paragraph above unless a blank line separates them */
export function addText(state: ParserState, line: string) {
  const { text, align } = stripEnvironmentMarkers(line, state.alignStack);
  if (!hasVisibleContent(text)) return;

  const previous = state.nodes[state.nodes.length - 1];
  if (previous?.type === 'text' && previous.align === align && !state.paragraphBreak) {
    previous.content += ` ${text}`;
    return;
  }
  addNode(state, { type: 'text', content: text, align, isFirstAfterHeading: state.afterHeading });
  state.afterHeading = false;
  state.paragraphBreak = false;
}

/** \maketitle also places an abstract that was given as a command (sn-jnl, apa7) */
export const makeTitle: BlockHandler = (line, state) => {
  if (!/^\\maketitle(?![a-zA-Z])/.test(line)) return false;
  const { abstract } = state.frontMatter;
  if (abstract && !state.nodes.some((node) => node.type === 'abstract')) addNode(state, { type: 'abstract', content: abstract });
  return true;
};
