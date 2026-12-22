/** Highlighter colours: `hex` for Markdown, `latex` is the matching xcolor name */
export const HIGHLIGHT_COLORS = [
  { name: 'Yellow', hex: '#fef08a', latex: 'yellow' },
  { name: 'Green', hex: '#bbf7d0', latex: 'green' },
  { name: 'Cyan', hex: '#a5f3fc', latex: 'cyan' },
  { name: 'Pink', hex: '#fbcfe8', latex: 'pink' },
  { name: 'Orange', hex: '#fed7aa', latex: 'orange' },
];

export type HighlightColor = (typeof HIGHLIGHT_COLORS)[number];
