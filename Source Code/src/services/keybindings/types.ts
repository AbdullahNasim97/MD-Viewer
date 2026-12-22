import type { ViewerContextType } from '../../context/ViewerContext';

export interface WhenContext {
  editorTextFocus: boolean;
  modalVisible: boolean;
  isLatex: boolean;
  isMarkdown: boolean;
  inSplitMode: boolean;
}

export interface Keybinding {
  id: string;
  commandId: string;
  keyChord: string;
  when?: string;
  title: string;
  category: string;
  mac?: string;
}

/** Commands act on the app through the same object components get from useViewer() */
export type CommandExecutionContext = ViewerContextType;

export interface CommandDefinition {
  id: string;
  title: string;
  category: string;
  run: (ctx: CommandExecutionContext) => unknown;
}
