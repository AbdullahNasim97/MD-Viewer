import type { ReactNode } from 'react';
import type { ParsedLatexDocument } from '../../types';
import type { InlineReader } from '../InlineReader';

export interface InlineContext {
  doc: ParsedLatexDocument;
  onNavigate?: (id: string) => void;
}

export interface CommandCall extends InlineContext {
  name: string;
  starred: boolean;
  /** Reads the command's arguments as source */
  reader: InlineReader;
  /** Reads the next argument and renders it */
  text: () => ReactNode;
}

export type CommandTable = Record<string, (call: CommandCall) => ReactNode>;
