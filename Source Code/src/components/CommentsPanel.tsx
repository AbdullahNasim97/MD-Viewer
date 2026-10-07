import React, { useState, useMemo, useRef } from 'react';
import {
  MessageSquare,
  X,
  CheckCircle2,
  Circle,
  Trash2,
  Edit2,
  ExternalLink,
  Filter,
  Plus,
  Download,
  Upload,
  Search,
  Tag,
  Clock,
} from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { CommentAnnotation, CommentTag } from '../types';

export const CommentsPanel: React.FC = () => {
  const {
    isCommentsOpen,
    setIsCommentsOpen,
    activeFileComments,
    deleteComment,
    toggleResolveComment,
    jumpToComment,
    setActiveCommentTarget,
    activeDocument,
    importComments,
  } = useViewer();

  const [filterTag, setFilterTag] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unresolved' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const importFileRef = useRef<HTMLInputElement>(null);

  const getTagColor = (tag: CommentTag) => {
    switch (tag) {
      case 'important':
        return 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border-red-200 dark:border-red-900/50';
      case 'todo':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-900/50';
      case 'question':
        return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-900/50';
      case 'idea':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50';
      case 'correction':
        return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900/50';
      case 'note':
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border-blue-200 dark:border-blue-900/50';
    }
  };

  const filteredComments = useMemo(() => {
    return activeFileComments.filter((item) => {
      // Tag filter
      if (filterTag !== 'all' && item.tag !== filterTag) return false;
      // Status filter
      if (filterStatus === 'unresolved' && item.resolved) return false;
      if (filterStatus === 'resolved' && !item.resolved) return false;
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText = item.comment.toLowerCase().includes(q);
        const matchesSelection = item.selectedText?.toLowerCase().includes(q);
        if (!matchesText && !matchesSelection) return false;
      }
      return true;
    });
  }, [activeFileComments, filterTag, filterStatus, searchQuery]);

  // Export annotations as JSON or Markdown
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activeFileComments, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `${activeDocument.name}-annotations.json`);
    dlAnchor.click();
  };

  const handleExportMarkdownSummary = () => {
    let md = `# Annotations & Notes for ${activeDocument.name}\n\n`;
    md += `Exported on: ${new Date().toLocaleString()}\n\n`;
    activeFileComments.forEach((c, idx) => {
      md += `### ${idx + 1}. [${c.tag.toUpperCase()}] ${c.resolved ? '✅ (Resolved)' : '⏳ (Open)'}\n`;
      if (c.line) md += `- **Line**: ${c.line}\n`;
      if (c.selectedText) md += `- **Target Text**: _"${c.selectedText}"_\n`;
      md += `- **Note**: ${c.comment}\n`;
      md += `- **Date**: ${new Date(c.createdAt).toLocaleString()}\n\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDocument.name}-notes-summary.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          importComments(parsed);
        }
      } catch (err) {
        alert('Invalid JSON annotations file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!isCommentsOpen) return null;

  return (
    <aside className="no-print w-80 shrink-0 border-l border-gray-200 dark:border-[#282d37] bg-gray-50/60 dark:bg-[#16181d] flex flex-col h-[calc(100vh-3.5rem)] select-none transition-colors">
      <input
        type="file"
        ref={importFileRef}
        onChange={handleImportJson}
        accept=".json"
        className="hidden"
      />

      {/* Header */}
      <div className="p-3 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
        <div className="flex items-center space-x-2 text-xs font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
          <MessageSquare className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
          <span>Notes & Comments ({activeFileComments.length})</span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveCommentTarget({})}
            className="p-1 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-sm transition-colors"
            title="Add General Document Note"
          >
            <Plus className="w-4 h-4 stroke-[1.75]" />
          </button>
          <button
            onClick={() => setIsCommentsOpen(false)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-200 dark:hover:bg-[#252a34] transition-colors"
            title="Close Comments Panel"
          >
            <X className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
        </div>
      </div>

      {/* Filter by tags & status */}
      <div className="p-2 border-b border-gray-200 dark:border-[#282d37] space-y-1.5 bg-gray-50/50 dark:bg-[#14161b]">
        {/* Search */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 stroke-[1.75] absolute left-2 text-gray-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#1e232c] text-gray-800 dark:text-gray-200 text-xs pl-7 pr-3 py-1 rounded-none border border-gray-200 dark:border-[#2c3340] focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
        </div>

        {/* Tag Filters */}
        <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none pb-0.5">
          {['all', 'note', 'todo', 'important', 'question', 'idea'].map((tag) => (
            <button
              key={tag}
              onClick={() => setFilterTag(tag)}
              className={`px-2 py-0.5 rounded-sm text-[10px] font-medium capitalize shrink-0 transition-colors ${
                filterTag === tag
                  ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-xs'
                  : 'bg-gray-200 dark:bg-[#232832] text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-[#2b313e]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 px-1 pt-1">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFilterStatus('all')}
              className={`hover:text-gray-900 dark:hover:text-gray-100 ${filterStatus === 'all' ? 'font-bold text-gray-900 dark:text-white' : ''}`}
            >
              All ({activeFileComments.length})
            </button>
            <span>•</span>
            <button
              onClick={() => setFilterStatus('unresolved')}
              className={`hover:text-gray-900 dark:hover:text-gray-100 ${filterStatus === 'unresolved' ? 'font-bold text-gray-900 dark:text-white' : ''}`}
            >
              Open ({activeFileComments.filter((c) => !c.resolved).length})
            </button>
            <span>•</span>
            <button
              onClick={() => setFilterStatus('resolved')}
              className={`hover:text-gray-900 dark:hover:text-gray-100 ${filterStatus === 'resolved' ? 'font-bold text-gray-900 dark:text-white' : ''}`}
            >
              Done ({activeFileComments.filter((c) => c.resolved).length})
            </button>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2.5">
        {filteredComments.length === 0 ? (
          <div className="text-center py-12 px-4 text-xs text-gray-400 dark:text-gray-500">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30 stroke-[1.75] text-gray-400" />
            <p className="font-medium text-gray-600 dark:text-gray-300 mb-1">No comments found</p>
            <p>Hover over any line to click <span className="font-semibold text-gray-800 dark:text-gray-200">+</span> or select text in preview mode to attach a comment.</p>
          </div>
        ) : (
          filteredComments.map((item) => {
            return (
              <div
                key={item.id}
                className={`p-3 rounded-none border text-xs transition-all relative group bg-white dark:bg-[#1b1f27] ${
                  item.resolved
                    ? 'border-gray-200 dark:border-[#2a2f3a] opacity-75'
                    : 'border-gray-200 dark:border-[#2e3540] hover:border-blue-300 dark:hover:border-blue-900/80 shadow-xs'
                }`}
              >
                {/* Top Row: Tag, Line Reference & Resolve Checkbox */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                    <span
                      className={`px-1.5 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider border ${getTagColor(
                        item.tag
                      )}`}
                    >
                      {item.tag}
                    </span>

                    {item.line && (
                      <button
                        onClick={() => jumpToComment(item)}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-0.5"
                        title="Click to jump to line"
                      >
                        <span>Line {item.line}</span>
                        <ExternalLink className="w-2.5 h-2.5 ml-0.5 inline" />
                      </button>
                    )}
                  </div>

                  {/* Resolve Toggle Button */}
                  <button
                    onClick={() => toggleResolveComment(item.id)}
                    className={`p-1 rounded-sm transition-colors ${
                      item.resolved
                        ? 'text-emerald-500 hover:text-emerald-600'
                        : 'text-gray-400 hover:text-emerald-500'
                    }`}
                    title={item.resolved ? 'Mark as Open' : 'Mark as Resolved'}
                  >
                    {item.resolved ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Selected Text snippet (if any) */}
                {item.selectedText && (
                  <div
                    onClick={() => jumpToComment(item)}
                    className="mb-2 p-1.5 bg-gray-50 dark:bg-[#14161a] border-l-2 border-blue-500 rounded-none text-[11px] text-gray-600 dark:text-gray-300 italic cursor-pointer hover:bg-gray-100 dark:hover:bg-[#1a1d24]"
                    title="Click to jump to highlighted text"
                  >
                    "{item.selectedText.length > 70 ? item.selectedText.substring(0, 70) + '...' : item.selectedText}"
                  </div>
                )}

                {/* Comment Body */}
                <p className={`text-gray-800 dark:text-gray-200 leading-relaxed select-text ${item.resolved ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                  {item.comment}
                </p>

                {/* Footer: Timestamp & Actions */}
                <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-[#262c37] flex items-center justify-between text-[10px] text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() =>
                        setActiveCommentTarget({
                          line: item.line,
                          selectedText: item.selectedText,
                          existingCommentId: item.id,
                        })
                      }
                      className="p-1 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#252a34] rounded-sm transition-colors"
                      title="Edit note"
                    >
                      <Edit2 className="w-3 h-3 stroke-[1.75]" />
                    </button>
                    <button
                      onClick={() => deleteComment(item.id)}
                      className="p-1 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-[#252a34] rounded-sm transition-colors"
                      title="Delete note"
                    >
                      <Trash2 className="w-3 h-3 stroke-[1.75]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer: Import & Export */}
      <div className="p-2.5 border-t border-gray-200 dark:border-[#282d37] bg-white/50 dark:bg-[#14161a] flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1">
          <button
            onClick={handleExportJson}
            className="flex items-center space-x-1 px-2 py-1 text-[11px] font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#232833] rounded-sm transition-colors"
            title="Export annotations as JSON"
          >
            <Download className="w-3 h-3" />
            <span>JSON</span>
          </button>
          <button
            onClick={handleExportMarkdownSummary}
            className="flex items-center space-x-1 px-2 py-1 text-[11px] font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#232833] rounded-sm transition-colors"
            title="Export annotations as Markdown Summary"
          >
            <Download className="w-3 h-3" />
            <span>Summary MD</span>
          </button>
        </div>

        <button
          onClick={() => importFileRef.current?.click()}
          className="flex items-center space-x-1 px-2 py-1 text-[11px] font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#232833] rounded-sm transition-colors"
          title="Import annotations from JSON file"
        >
          <Upload className="w-3 h-3" />
          <span>Import</span>
        </button>
      </div>
    </aside>
  );
};
