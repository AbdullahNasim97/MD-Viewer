import { Bold, CheckSquare, Code, Heading1, Heading2, Heading3, Image, Italic, Link, List, ListOrdered, MessageSquareWarning, Quote, Sigma, Smile, Strikethrough, Table, Underline } from 'lucide-react';
import { ActiveModalType } from '../../../types';
import { BlockStyle, ListStyle } from '../../../services/editing/blockOperations';
import { InlineFormat } from '../../../services/editing/toggleWrap';

const ICON = 'w-3.5 h-3.5';

export interface FormatButton<T> {
  value: T;
  label: string;
  icon: React.ReactNode;
  markdownOnly?: boolean;
}

export const INLINE_BUTTONS: FormatButton<InlineFormat>[] = [
  { value: 'bold', label: 'Bold (Ctrl+B)', icon: <Bold className={ICON} /> },
  { value: 'italic', label: 'Italic (Ctrl+I)', icon: <Italic className={ICON} /> },
  { value: 'underline', label: 'Underline (Ctrl+U)', icon: <Underline className={ICON} /> },
  { value: 'strikethrough', label: 'Strikethrough', icon: <Strikethrough className={ICON} /> },
  { value: 'code', label: 'Inline code', icon: <Code className={ICON} /> },
];

export const BLOCK_BUTTONS: FormatButton<BlockStyle>[] = [
  { value: 1, label: 'Heading 1', icon: <Heading1 className={ICON} /> },
  { value: 2, label: 'Heading 2', icon: <Heading2 className={ICON} /> },
  { value: 3, label: 'Heading 3', icon: <Heading3 className={ICON} /> },
  { value: 'quote', label: 'Quote', icon: <Quote className={ICON} /> },
];

export const LIST_BUTTONS: FormatButton<ListStyle>[] = [
  { value: 'bullet', label: 'Bullet list', icon: <List className={ICON} /> },
  { value: 'ordered', label: 'Numbered list', icon: <ListOrdered className={ICON} /> },
  { value: 'task', label: 'Task list', icon: <CheckSquare className={ICON} />, markdownOnly: true },
];

export const INSERT_BUTTONS: FormatButton<ActiveModalType>[] = [
  { value: 'table', label: 'Insert table', icon: <Table className={ICON} /> },
  { value: 'math', label: 'Insert formula', icon: <Sigma className={ICON} /> },
  { value: 'link', label: 'Insert link', icon: <Link className={ICON} /> },
  { value: 'image', label: 'Insert image', icon: <Image className={ICON} /> },
  { value: 'callout', label: 'Insert callout', icon: <MessageSquareWarning className={ICON} />, markdownOnly: true },
  { value: 'emoji', label: 'Insert emoji', icon: <Smile className={ICON} /> },
];
