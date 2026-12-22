import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CommentAnnotation, CommentTag, DocumentTab, RightPanelTab } from '../types';
import { SAMPLE_COMMENTS } from '../utils/sampleData';
import { pulseElement } from '../utils/pulseElement';

const STORAGE_COMMENTS_KEY = 'luminamd_comments_v1';

export interface CommentTarget {
  line?: number;
  selectedText?: string;
  existingCommentId?: string;
}

const createId = () => `comment-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

/** Notes belong to a file on disk, or to the tab until the document is first saved */
const commentKey = ({ id, name, path }: DocumentTab) => path || (id === 'welcome-tab' ? name : id);

export const isComment = (value: any): value is CommentAnnotation =>
  Boolean(value) && typeof value.id === 'string' && typeof value.comment === 'string' && typeof value.tag === 'string';

function loadComments(): CommentAnnotation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_COMMENTS_KEY) || 'null');
    if (Array.isArray(saved)) return saved.filter(isComment);
  } catch {
    // Unreadable notes: start with the samples
  }
  return SAMPLE_COMMENTS;
}

function findCommentElement({ line, selectedText }: CommentAnnotation): Element | undefined {
  if (line) return document.getElementById(`line-${line}`) ?? document.querySelector(`[data-line="${line}"]`) ?? undefined;
  if (!selectedText) return undefined;
  const blocks = document.querySelectorAll('.markdown-body :is(p, li, td, h1, h2, h3, h4), .latex-preview p');
  return Array.from(blocks).find((el) => el.textContent?.includes(selectedText));
}

export function useComments(activeDocument: DocumentTab, showInspectorTab: (tab: RightPanelTab) => void) {
  const [comments, setComments] = useState(loadComments);
  const [activeCommentTarget, setActiveCommentTarget] = useState<CommentTarget | null>(null);
  const { id: tabId, name, path } = activeDocument;
  const fileKey = commentKey(activeDocument);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
    } catch (err) {
      console.error('Failed to save notes:', err);
    }
  }, [comments]);

  // Saving under a new path copies the notes along with the document
  const previousRef = useRef({ tabId, fileKey });
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { tabId, fileKey };
    if (previous.tabId !== tabId || previous.fileKey === fileKey) return;
    setComments((prev) => [
      ...prev.filter((c) => c.fileKey === previous.fileKey).map((c) => ({ ...c, id: createId(), fileKey })),
      ...prev,
    ]);
  }, [tabId, fileKey]);

  const activeFileComments = useMemo(
    () => comments.filter((c) => c.fileKey === fileKey || (!path && c.fileKey === name)),
    [comments, fileKey, path, name]
  );

  const addComment = useCallback(
    (data: { line?: number; selectedText?: string; comment: string; tag: CommentTag }) => {
      setComments((prev) => [{ ...data, id: createId(), fileKey, createdAt: Date.now(), resolved: false }, ...prev]);
      showInspectorTab('comments');
    },
    [fileKey, showInspectorTab]
  );

  const patch = useCallback((id: string, change: (c: CommentAnnotation) => Partial<CommentAnnotation>) => {
    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...change(c) } : c)));
  }, []);
  const updateComment = useCallback(
    (id: string, comment: string, tag: CommentTag) => patch(id, () => ({ comment, tag, updatedAt: Date.now() })),
    [patch]
  );
  const toggleResolveComment = useCallback((id: string) => patch(id, (c) => ({ resolved: !c.resolved })), [patch]);
  const deleteComment = useCallback((id: string) => setComments((prev) => prev.filter((c) => c.id !== id)), []);

  /** Imported notes are attached to the document that is open */
  const importComments = useCallback(
    (imported: CommentAnnotation[]) =>
      setComments((prev) => {
        const known = new Set(prev.map((c) => (c.fileKey === fileKey ? c.id : '')));
        const added = imported.filter((c) => !known.has(c.id)).map((c) => ({ ...c, id: createId(), fileKey }));
        return [...added, ...prev];
      }),
    [fileKey]
  );

  const jumpToComment = useCallback((comment: CommentAnnotation) => pulseElement(findCommentElement(comment), 'center'), []);

  return {
    comments, activeFileComments, addComment, updateComment, toggleResolveComment, deleteComment,
    importComments, jumpToComment, activeCommentTarget, setActiveCommentTarget,
  };
}
