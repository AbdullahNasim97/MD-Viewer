import { createContext } from 'react';
import { CommentAnnotation } from '../../types';

export interface MarkdownRenderContextValue {
  isDark: boolean;
  documentPath?: string;
  commentsByLine: Map<number, CommentAnnotation[]>;
  onAddLineComment: (line: number, text?: string) => void;
  onJumpToComment: (comment: CommentAnnotation) => void;
  onOpenLinkedDocument: (path: string) => void;
}

export const MarkdownRenderContext = createContext<MarkdownRenderContextValue>({
  isDark: false,
  commentsByLine: new Map(),
  onAddLineComment: () => undefined,
  onJumpToComment: () => undefined,
  onOpenLinkedDocument: () => undefined,
});
