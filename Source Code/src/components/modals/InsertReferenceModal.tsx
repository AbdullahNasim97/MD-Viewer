import React, { useState, useMemo, useEffect } from 'react';
import { Bookmark, X, Plus, Search, Check, BookOpen, Quote, Sparkles } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import {
  parseDocumentReferences,
  detectDocumentStyle,
  formatCitationInText,
} from '../../utils/referenceFormatter';
import { DocumentReference } from '../../types';

export const InsertReferenceModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeDocument,
    insertTextAtCursor,
  } = useViewer();

  const [selectedRef, setSelectedRef] = useState<DocumentReference | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const isLatex = useMemo(() => {
    return (
      (activeDocument.name && activeDocument.name.endsWith('.tex')) ||
      /\\documentclass|\\begin\{document\}/.test(activeDocument.content || '')
    );
  }, [activeDocument.name, activeDocument.content]);

  const docStyle = useMemo(() => {
    return detectDocumentStyle(activeDocument.content || '', activeDocument.name);
  }, [activeDocument.content, activeDocument.name]);

  const existingReferences = useMemo<DocumentReference[]>(() => {
    return parseDocumentReferences(activeDocument.content || '');
  }, [activeDocument.content]);

  // Set default selection to first reference when modal opens
  useEffect(() => {
    if (activeModal === 'reference') {
      if (existingReferences.length > 0) {
        setSelectedRef(existingReferences[0]);
      } else {
        setSelectedRef(null);
      }
      setSearchQuery('');
    }
  }, [activeModal, existingReferences]);

  const filteredReferences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return existingReferences;
    return existingReferences.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.authors && r.authors.toLowerCase().includes(q)) ||
        (r.year && r.year.includes(q)) ||
        (r.rawText && r.rawText.toLowerCase().includes(q))
    );
  }, [existingReferences, searchQuery]);

  if (activeModal !== 'reference') return null;

  const handleInsertCitation = (refToInsert?: DocumentReference | null) => {
    const target = refToInsert || selectedRef;
    if (!target) return;
    const citation = formatCitationInText(target.id, docStyle, isLatex);
    insertTextAtCursor(citation);
    setActiveModal(null);
  };

  const handleOpenDetailModal = () => {
    setActiveModal('reference-detail');
  };

  const citationPreview = selectedRef
    ? formatCitationInText(selectedRef.id, docStyle, isLatex)
    : '';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleUp flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2.5 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <div className="w-7 h-7 rounded-none bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Bookmark className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <span className="block font-bold">Insert Citation</span>
              <span className="text-[11px] font-normal text-gray-400">
                Choose which reference to cite — citation numbering and format will be inserted automatically.
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleOpenDetailModal}
              className="flex items-center space-x-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-none transition-colors shadow-xs"
              title="Add a new reference entry to your bibliography"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add New Reference</span>
            </button>

            <button
              onClick={() => setActiveModal(null)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
            >
              <X className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-gray-200 dark:border-[#282d37] bg-gray-50 dark:bg-[#15181f]">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search references by author, title, year, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full bg-white dark:bg-[#1a1e27] border border-gray-200 dark:border-[#2f3644] rounded-none pl-9 pr-8 py-2 text-gray-800 dark:text-gray-100 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Reference Selection List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-2 text-xs">
          {existingReferences.length === 0 ? (
            <div className="p-10 text-center border border-dashed border-gray-200 dark:border-[#292f3d] bg-gray-50/50 dark:bg-[#16181e]">
              <BookOpen className="w-10 h-10 text-blue-500/70 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">
                No References in Document Yet
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-4 leading-relaxed">
                Your bibliography doesn't have any references yet. Add a reference on the fly and Lumina will automatically generate the citation number, format the bibliography entry, and insert the in-text citation marker.
              </p>
              <button
                onClick={handleOpenDetailModal}
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-none shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Reference on the Go</span>
              </button>
            </div>
          ) : filteredReferences.length === 0 ? (
            <div className="p-8 text-center text-gray-400 border border-gray-200 dark:border-[#282d3b]">
              No references found matching "{searchQuery}".
              <div className="mt-2">
                <button
                  onClick={handleOpenDetailModal}
                  className="text-xs text-blue-600 dark:text-blue-400 underline font-medium"
                >
                  + Add "{searchQuery}" as a new reference
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                Select Reference to Cite ({filteredReferences.length}):
              </div>

              {filteredReferences.map((ref, idx) => {
                const isSelected = selectedRef?.id === ref.id;
                const autoCitation = formatCitationInText(ref.id, docStyle, isLatex);

                return (
                  <div
                    key={ref.id || idx}
                    onClick={() => setSelectedRef(ref)}
                    onDoubleClick={() => handleInsertCitation(ref)}
                    className={`p-3 cursor-pointer border rounded-none transition-all flex items-start justify-between group ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-[#182030] shadow-xs'
                        : 'border-gray-200 dark:border-[#282e3b] bg-white dark:bg-[#171a22] hover:border-gray-300 dark:hover:border-[#384152]'
                    }`}
                  >
                    <div className="space-y-1 pr-3 flex-1">
                      <div className="flex items-center space-x-2">
                        {/* Reference Number / Identifier Badge */}
                        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 rounded-none border border-blue-200 dark:border-blue-800">
                          {ref.number !== undefined ? `[${ref.number}]` : ref.id}
                        </span>

                        {ref.authors && (
                          <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">
                            {ref.authors}
                          </span>
                        )}

                        {ref.year && (
                          <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                            ({ref.year})
                          </span>
                        )}
                      </div>

                      {/* Paper Title */}
                      {ref.title && (
                        <div className="text-xs font-medium text-gray-800 dark:text-gray-200 italic line-clamp-1">
                          "{ref.title}"
                        </div>
                      )}

                      {/* Raw text preview */}
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {ref.rawText}
                      </div>

                      {/* Auto-Citation Badge */}
                      <div className="pt-1 flex items-center space-x-2 text-[11px]">
                        <span className="text-gray-400">Auto citation:</span>
                        <code className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-gray-100 dark:bg-[#1f2430] px-1.5 py-0.2 rounded-none">
                          {autoCitation}
                        </code>
                      </div>
                    </div>

                    {/* Quick Cite Button on each card */}
                    <div className="flex flex-col items-end space-y-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInsertCitation(ref);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-none transition-colors shadow-xs flex items-center space-x-1"
                        title="Click to insert this citation directly into your document"
                      >
                        <Quote className="w-3 h-3" />
                        <span>Cite This</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with Automatic Citation Preview */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center space-x-2 truncate pr-3">
            {selectedRef ? (
              <span className="flex items-center space-x-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="truncate">
                  Selected: <strong className="text-gray-900 dark:text-white">[{selectedRef.number || selectedRef.id}] {selectedRef.authors || selectedRef.title}</strong>
                </span>
                <span className="text-gray-400 shrink-0">→ Inserts:</span>
                <code className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-1.5 py-0.5 border border-blue-200 dark:border-blue-900 shrink-0">
                  {citationPreview}
                </code>
              </span>
            ) : (
              <span className="text-gray-400">Select a reference above or add a new one.</span>
            )}
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setActiveModal(null)}
              className="px-3.5 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-none transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => handleInsertCitation()}
              disabled={!selectedRef}
              className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-none flex items-center space-x-1 shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Citation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
