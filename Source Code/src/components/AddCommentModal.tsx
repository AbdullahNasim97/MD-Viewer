import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Tag } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { CommentTag } from '../types';

export const AddCommentModal: React.FC = () => {
  const {
    activeCommentTarget,
    setActiveCommentTarget,
    addComment,
    updateComment,
    comments,
  } = useViewer();

  const [commentText, setCommentText] = useState('');
  const [tag, setTag] = useState<CommentTag>('note');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // If editing an existing comment, prefill its details
  useEffect(() => {
    if (activeCommentTarget?.existingCommentId) {
      const existing = comments.find(
        (c) => c.id === activeCommentTarget.existingCommentId
      );
      if (existing) {
        setCommentText(existing.comment);
        setTag(existing.tag);
      }
    } else {
      setCommentText('');
      setTag('note');
    }
  }, [activeCommentTarget, comments]);

  useEffect(() => {
    if (activeCommentTarget) {
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }, [activeCommentTarget]);

  if (!activeCommentTarget) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!commentText.trim()) return;

    if (activeCommentTarget.existingCommentId) {
      updateComment(activeCommentTarget.existingCommentId, commentText, tag);
    } else {
      addComment({
        line: activeCommentTarget.line,
        selectedText: activeCommentTarget.selectedText,
        comment: commentText,
        tag,
      });
    }

    setActiveCommentTarget(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      setActiveCommentTarget(null);
    }
  };

  const tagOptions: { id: CommentTag; label: string; color: string }[] = [
    { id: 'note', label: 'Note', color: 'bg-blue-500' },
    { id: 'todo', label: 'To-Do', color: 'bg-amber-500' },
    { id: 'important', label: 'Important', color: 'bg-red-500' },
    { id: 'question', label: 'Question', color: 'bg-sky-500' },
    { id: 'idea', label: 'Idea', color: 'bg-emerald-500' },
    { id: 'correction', label: 'Correction', color: 'bg-cyan-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-lg overflow-hidden select-none animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <MessageSquare className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
            <span>
              {activeCommentTarget.existingCommentId ? 'Edit Note / Comment' : 'Add Note / Comment'}
            </span>
          </div>
          <button
            onClick={() => setActiveCommentTarget(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Content Context Info */}
        <div className="p-4 space-y-3">
          {activeCommentTarget.line && (
            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-1 font-mono">
              <span className="bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-sm font-semibold">
                Line {activeCommentTarget.line}
              </span>
              <span>will be tagged with this note.</span>
            </div>
          )}

          {activeCommentTarget.selectedText && (
            <div className="p-2.5 bg-gray-50 dark:bg-[#14161a] border-l-3 border-blue-500 rounded-none text-xs text-gray-600 dark:text-gray-300 italic max-h-24 overflow-y-auto">
              "{activeCommentTarget.selectedText}"
            </div>
          )}

          {/* Tag Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5 flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5" />
              <span>Category Tag</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {tagOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTag(opt.id)}
                  className={`px-2.5 py-1 rounded-sm text-xs font-medium transition-all flex items-center space-x-1.5 border ${
                    tag === opt.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 shadow-xs'
                      : 'bg-gray-50 dark:bg-[#202530] text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#282f3d]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${opt.color}`} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
              Your Comment or Note
            </label>
            <textarea
              ref={textareaRef}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={4}
              placeholder="Write your observation, question, or task details..."
              className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none p-3 text-xs sm:text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
            />
            <span className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 block">
              Press <kbd className="font-mono bg-gray-100 dark:bg-[#282d37] px-1 rounded-sm">Ctrl+Enter</kbd> to save
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-end space-x-2">
          <button
            type="button"
            onClick={() => setActiveCommentTarget(null)}
            className="px-3.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-sm transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!commentText.trim()}
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-sm transition-colors shadow-xs"
          >
            {activeCommentTarget.existingCommentId ? 'Update Note' : 'Save Note'}
          </button>
        </div>
      </div>
    </div>
  );
};
