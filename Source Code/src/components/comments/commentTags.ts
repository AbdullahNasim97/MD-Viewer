import { CommentTag } from '../../types';

export const COMMENT_TAGS: { id: CommentTag; label: string; dot: string; badge: string }[] = [
  { id: 'note', label: 'Note', dot: 'bg-blue-500', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
  { id: 'todo', label: 'To-Do', dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  { id: 'important', label: 'Important', dot: 'bg-red-500', badge: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300' },
  { id: 'question', label: 'Question', dot: 'bg-sky-500', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300' },
  { id: 'idea', label: 'Idea', dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { id: 'correction', label: 'Correction', dot: 'bg-cyan-500', badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300' },
];

export const tagInfo = (tag: CommentTag) => COMMENT_TAGS.find((t) => t.id === tag) ?? COMMENT_TAGS[0];
