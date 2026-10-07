import { useState, useEffect, useMemo, useCallback } from 'react';
import { CommentAnnotation, CommentTag, DocumentTab } from '../types';
import { SAMPLE_COMMENTS } from '../utils/sampleData';

const STORAGE_COMMENTS_KEY = 'luminamd_comments_v1';

export function useComments(
  activeDocument: DocumentTab,
  setIsCommentsOpen: (open: boolean | ((prev: boolean) => boolean)) => void
) {
  const [comments, setComments] = useState<CommentAnnotation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_COMMENTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SAMPLE_COMMENTS;
  });

  const [activeCommentTarget, setActiveCommentTarget] = useState<{
    line?: number;
    selectedText?: string;
    existingCommentId?: string;
  } | null>(null);

  // Persist comments to storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
    } catch (e) {
      console.error('Failed to save comments to storage:', e);
    }
  }, [comments]);

  // Filter comments for currently active document
  const activeFileComments = useMemo(() => {
    if (!Array.isArray(comments)) return [];
    const key = activeDocument.path || activeDocument.name;
    return comments.filter(
      (c) => c && (c.fileKey === key || (!activeDocument.path && c.fileKey === activeDocument.name))
    );
  }, [comments, activeDocument]);

  const addComment = useCallback(
    (data: { line?: number; selectedText?: string; comment: string; tag: CommentTag }) => {
      const fileKey = activeDocument.path || activeDocument.name;
      const newComment: CommentAnnotation = {
        id: 'comment-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        fileKey,
        line: data.line,
        selectedText: data.selectedText,
        comment: data.comment,
        tag: data.tag,
        createdAt: Date.now(),
        resolved: false,
      };
      setComments((prev) => [newComment, ...prev]);
      setIsCommentsOpen(true);
    },
    [activeDocument, setIsCommentsOpen]
  );

  const updateComment = useCallback((id: string, commentText: string, tag: CommentTag) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, comment: commentText, tag, updatedAt: Date.now() } : c))
    );
  }, []);

  const toggleResolveComment = useCallback((id: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c))
    );
  }, []);

  const deleteComment = useCallback((id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const importComments = useCallback((imported: CommentAnnotation[]) => {
    setComments((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const filtered = imported.filter((c) => !existingIds.has(c.id));
      return [...filtered, ...prev];
    });
  }, []);

  const jumpToComment = useCallback((comment: CommentAnnotation) => {
    if (comment.line) {
      const el = document.getElementById(`line-${comment.line}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.remove('target-highlight');
        void el.offsetWidth;
        el.classList.add('target-highlight');
      }
    } else if (comment.selectedText) {
      const textNodes = document.querySelectorAll('.markdown-body p, .markdown-body li, .markdown-body td');
      for (const node of Array.from(textNodes)) {
        if (node.textContent && node.textContent.includes(comment.selectedText)) {
          node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          node.classList.remove('target-highlight');
          void (node as HTMLElement).offsetWidth;
          node.classList.add('target-highlight');
          break;
        }
      }
    }
  }, []);

  return {
    comments,
    activeFileComments,
    addComment,
    updateComment,
    toggleResolveComment,
    deleteComment,
    importComments,
    jumpToComment,
    activeCommentTarget,
    setActiveCommentTarget,
  };
}
