import React, { useState, useMemo, useEffect } from 'react';
import {
  BookPlus,
  X,
  ArrowLeft,
  Check,
  FileText,
  Bookmark,
  Calendar,
  User,
  Building,
  Hash,
  Link2,
} from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import {
  detectDocumentStyle,
  formatCitationInText,
  formatBibliographyEntry,
  injectReferenceIntoDocument,
  parseDocumentReferences,
} from '../../utils/referenceFormatter';
import {
  ReferenceItemType,
  ReferenceMaterialInput,
  ReferenceTemplateStyle,
} from '../../types';

export const AddReferenceMaterialModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeDocument,
    updateActiveContent,
    editorTextareaRef,
  } = useViewer();

  const isLatex = useMemo(() => {
    return (
      (activeDocument.name && activeDocument.name.endsWith('.tex')) ||
      /\\documentclass|\\begin\{document\}/.test(activeDocument.content || '')
    );
  }, [activeDocument.name, activeDocument.content]);

  const detectedStyle = useMemo(() => {
    return detectDocumentStyle(activeDocument.content || '', activeDocument.name);
  }, [activeDocument.content, activeDocument.name]);

  // Form State
  const [style, setStyle] = useState<ReferenceTemplateStyle>(detectedStyle);
  const [type, setType] = useState<ReferenceItemType>('article');
  const [key, setKey] = useState('');
  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [venue, setVenue] = useState('');
  const [volume, setVolume] = useState('');
  const [issue, setIssue] = useState('');
  const [pages, setPages] = useState('');
  const [doiUrl, setDoiUrl] = useState('');
  const [showCustomKey, setShowCustomKey] = useState(false);

  // Auto-generate suggested key when modal opens or authors/year changes
  useEffect(() => {
    if (activeModal === 'reference-detail') {
      setStyle(detectedStyle);
      const existing = parseDocumentReferences(activeDocument.content || '');
      const nextNum = existing.length + 1;

      if (!key) {
        if (isLatex) {
          setKey(`ref${nextNum}`);
        } else {
          setKey(`${nextNum}`);
        }
      }
    }
  }, [activeModal, detectedStyle, activeDocument.content, isLatex]);

  // Auto-suggest citation key from author and year if user hasn't typed a custom key
  const handleAuthorBlur = () => {
    if ((!key || /^ref\d+$/.test(key) || /^\d+$/.test(key)) && authors.trim()) {
      const firstAuthor = authors
        .split(/[,&]/)[0]
        .trim()
        .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s*/i, '')
        .split(/\s+/)
        .pop()
        ?.toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      if (firstAuthor && year.trim()) {
        setKey(`${firstAuthor}${year.trim()}`);
      }
    }
  };

  const materialInput: ReferenceMaterialInput = useMemo(() => {
    return {
      key: key.trim() || 'ref1',
      type,
      title: title.trim() || 'Untitled Reference',
      authors: authors.trim() || 'Author Name',
      year: year.trim() || new Date().getFullYear().toString(),
      venue: venue.trim() || 'Journal / Conference Name',
      volume: volume.trim() || undefined,
      issue: issue.trim() || undefined,
      pages: pages.trim() || undefined,
      doiUrl: doiUrl.trim() || undefined,
      style,
    };
  }, [key, type, title, authors, year, venue, volume, issue, pages, doiUrl, style]);

  const liveCitation = useMemo(() => {
    return formatCitationInText(materialInput.key, style, isLatex);
  }, [materialInput.key, style, isLatex]);

  const liveBibEntry = useMemo(() => {
    return formatBibliographyEntry(materialInput, isLatex);
  }, [materialInput, isLatex]);

  if (activeModal !== 'reference-detail') return null;

  const handleSaveAndInsert = () => {
    if (!title.trim() || !authors.trim()) return;

    const textarea = editorTextareaRef.current;
    const currentPos = textarea ? textarea.selectionStart : activeDocument.content.length;

    const { updatedContent, newCursorPos } = injectReferenceIntoDocument(
      activeDocument.content || '',
      liveCitation,
      currentPos,
      liveBibEntry,
      isLatex
    );

    updateActiveContent(updatedContent);
    setActiveModal(null);

    // Restore focus and cursor in editor
    setTimeout(() => {
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 50);

    // Reset form
    setKey('');
    setTitle('');
    setAuthors('');
    setVenue('');
    setVolume('');
    setIssue('');
    setPages('');
    setDoiUrl('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleUp flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <button
              onClick={() => setActiveModal('reference')}
              className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252a34] rounded-sm transition-colors mr-1"
              title="Back to existing references"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2]" />
            </button>
            <BookPlus className="w-4 h-4 stroke-[1.75] text-blue-600 dark:text-blue-400" />
            <span>Add Reference Material On the Go</span>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Body Form */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
          {/* Style & Type Selector Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Citation Style / Template:
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as ReferenceTemplateStyle)}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ieee">IEEE Conference & Transactions</option>
                <option value="acm">ACM Proceedings (acmart)</option>
                <option value="apa7">APA 7th Edition</option>
                <option value="nature">Nature / Springer Nature</option>
                <option value="elsevier">Elsevier Journal (elsarticle)</option>
                <option value="revtex">Physical Review & APS (RevTeX)</option>
                <option value="lncs">Springer LNCS</option>
                <option value="standard-latex">Standard LaTeX (\bibitem)</option>
                <option value="markdown-footnote">Markdown Footnote ([^key])</option>
                <option value="markdown-table">Markdown Table Row</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Publication Type:
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ReferenceItemType)}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="article">Journal Article</option>
                <option value="conference">Conference Proceedings</option>
                <option value="book">Book or Monograph</option>
                <option value="preprint">ArXiv / Preprint</option>
                <option value="website">Website / Software</option>
                <option value="thesis">Doctoral / Master Thesis</option>
              </select>
            </div>
          </div>

          {/* Title Row (Full Width) */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center space-x-1">
              <FileText className="w-3 h-3 text-blue-500" />
              <span>Publication Title *</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Attention Is All You Need"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Automatic Citation Key Info Banner */}
          <div className="flex items-center justify-between bg-blue-50/50 dark:bg-[#161d2b] border border-blue-200/60 dark:border-[#223048] px-3 py-1.5 text-xs">
            <div className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
              <Hash className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Auto-Assigned Citation Key:</span>
              <code className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-white dark:bg-[#121620] px-1.5 py-0.5 border border-blue-200 dark:border-blue-900">
                {key || 'auto'}
              </code>
              <span className="text-[11px] text-gray-400">
                (Inserts: <code className="font-mono text-blue-600 dark:text-blue-400 font-semibold">{liveCitation}</code>)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomKey((v) => !v)}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
            >
              {showCustomKey ? 'Hide Custom Key' : 'Customize Key'}
            </button>
          </div>

          {showCustomKey && (
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 text-xs">
                Custom Citation Key / Identifier:
              </label>
              <input
                type="text"
                placeholder="e.g. vaswani2017 or ref1"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Authors & Year Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center space-x-1">
                <User className="w-3 h-3 text-blue-500" />
                <span>Authors (Comma separated) *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. A. Vaswani, N. Shazeer, N. Parmar"
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                onBlur={handleAuthorBlur}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center space-x-1">
                <Calendar className="w-3 h-3 text-blue-500" />
                <span>Year:</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 2024"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Venue & Details Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center space-x-1">
                <Building className="w-3 h-3 text-blue-500" />
                <span>Journal / Conference / Publisher:</span>
              </label>
              <input
                type="text"
                placeholder="e.g. NeurIPS or Nature"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Volume / Issue / Pages:
              </label>
              <div className="flex space-x-1">
                <input
                  type="text"
                  placeholder="Vol"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className="w-1/3 bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-1.5 py-1.5 text-gray-800 dark:text-gray-100 text-[11px]"
                />
                <input
                  type="text"
                  placeholder="Issue"
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  className="w-1/3 bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-1.5 py-1.5 text-gray-800 dark:text-gray-100 text-[11px]"
                />
                <input
                  type="text"
                  placeholder="pp."
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  className="w-1/3 bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-1.5 py-1.5 text-gray-800 dark:text-gray-100 text-[11px]"
                />
              </div>
            </div>
          </div>

          {/* DOI / URL Row */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center space-x-1">
              <Link2 className="w-3 h-3 text-blue-500" />
              <span>DOI or Web URL (Optional):</span>
            </label>
            <input
              type="text"
              placeholder="e.g. https://doi.org/10.1038/s41586-024-00000 or arXiv:2401.00000"
              value={doiUrl}
              onChange={(e) => setDoiUrl(e.target.value)}
              className="w-full bg-white dark:bg-[#15181f] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Live Preview Box */}
          <div className="bg-gray-50 dark:bg-[#14171d] border border-gray-200 dark:border-[#282d38] p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-1.5">
                <Bookmark className="w-3 h-3 text-blue-500" />
                <span>Live Citation & Reference Preview:</span>
              </span>
              <span className="font-mono text-blue-600 dark:text-blue-400 bg-white dark:bg-[#1d222d] px-2 py-0.5 border border-gray-200 dark:border-[#2d3444]">
                In-text marker: <strong className="font-bold">{liveCitation}</strong>
              </span>
            </div>

            <div className="bg-white dark:bg-[#0f1116] border border-gray-200 dark:border-[#252b36] p-2.5 font-mono text-[11px] text-gray-800 dark:text-gray-200 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {liveBibEntry}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <button
            onClick={() => setActiveModal('reference')}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-none transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to References</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveModal(null)}
              className="px-3.5 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-none transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndInsert}
              disabled={!title.trim() || !authors.trim()}
              className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-none flex items-center space-x-1.5 shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save & Connect Citation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
