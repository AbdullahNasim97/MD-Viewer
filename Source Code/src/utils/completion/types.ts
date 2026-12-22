export interface CompletionItem {
  label: string;
  insertText: string;
  /** Moves the caret back from the end of the inserted text */
  cursorOffset?: number;
  kind: 'command' | 'environment' | 'citation' | 'reference' | 'math' | 'snippet';
  detail: string;
}
