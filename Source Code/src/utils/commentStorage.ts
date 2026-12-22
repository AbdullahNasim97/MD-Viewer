import type { CommentAnnotation } from '../types';

const STORAGE_COMMENTS_KEY = 'luminamd_comments_v1';

export const isComment = (value: any): value is CommentAnnotation =>
  Boolean(value) && typeof value.id === 'string' && typeof value.comment === 'string' && typeof value.tag === 'string';

export function loadComments(): CommentAnnotation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_COMMENTS_KEY) || 'null');
    if (Array.isArray(saved)) return saved.filter(isComment);
  } catch {
    // Unreadable notes: start without any
  }
  return [];
}

export function saveComments(comments: CommentAnnotation[]) {
  try {
    localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
  } catch (err) {
    console.error('Failed to save notes:', err);
  }
}
