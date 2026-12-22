import type { ReactNode } from 'react';
import type { ViewerContextType } from '../../context/ViewerContext';
import type { TableEditor } from '../tables/types';

export interface MenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  dividerBefore?: boolean;
  action?: () => unknown;
  submenu?: MenuItem[];
}

/** What the menu was opened on */
export interface MenuContext {
  viewer: ViewerContextType;
  editor: HTMLTextAreaElement | null;
  isLatex: boolean;
  selectedText: string;
  /** 1-based source line of the caret */
  line?: number;
  table: TableEditor | null;
  /** The word under the caret, when it is misspelled */
  spelling: { word: string; start: number; end: number; suggestions: string[] } | null;
}
