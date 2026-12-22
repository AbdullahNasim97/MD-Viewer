import type { CompletionItem } from './types';

export const MARKDOWN_SNIPPETS: CompletionItem[] = [
  { label: '# Heading 1', insertText: '# ', kind: 'snippet', detail: 'Level 1 Heading' },
  { label: '## Heading 2', insertText: '## ', kind: 'snippet', detail: 'Level 2 Heading' },
  { label: '### Heading 3', insertText: '### ', kind: 'snippet', detail: 'Level 3 Heading' },
  { label: '[Link Text](url)', insertText: '[Link Text](url)', cursorOffset: -5, kind: 'snippet', detail: 'Hyperlink' },
  { label: '![Alt Text](image.png)', insertText: '![Alt Text](image.png)', cursorOffset: -11, kind: 'snippet', detail: 'Image Graphic' },
  { label: '```python Code Block', insertText: '```python\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'Python Code Block' },
  { label: '```latex Math/Latex Block', insertText: '```latex\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'LaTeX Code Block' },
  { label: '```typescript Code Block', insertText: '```typescript\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'TypeScript Code Block' },
  { label: '$$ Display Math $$', insertText: '$$\n  \n$$', cursorOffset: -3, kind: 'math', detail: 'Display Equation' },
  { label: '$ Inline Math $', insertText: '$  $', cursorOffset: -2, kind: 'math', detail: 'Inline Math' },
  { label: '> Blockquote', insertText: '> ', kind: 'snippet', detail: 'Blockquote Callout' },
  { label: '- [ ] Task Checklist', insertText: '- [ ] ', kind: 'snippet', detail: 'Interactive Checklist' },
  { label: '| Table Grid |', insertText: '| Column 1 | Column 2 |\n| :--- | :--- |\n| Val 1 | Val 2 |', kind: 'snippet', detail: 'GFM Table' },
];
