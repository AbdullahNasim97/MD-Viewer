import React, { useState } from 'react';
import { Download, Printer, FileText, Save } from 'lucide-react';

export interface ExportDropdownProps {
  onExportPdf: () => void;
  onExportDocx: () => void;
  onExportHtml: () => void;
  onSaveAs: () => void;
}

export const ExportDropdown: React.FC<ExportDropdownProps> = ({
  onExportPdf,
  onExportDocx,
  onExportHtml,
  onSaveAs,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        title="Export Options (PDF, Word, HTML, Save As)"
        className="no-drag p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 stroke-[1.75]" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#161a22] border border-neutral-200 dark:border-neutral-800 shadow-xl py-1 z-50 text-xs rounded-md animate-fadeIn"
          onMouseLeave={() => setIsOpen(false)}
        >
          <button
            onClick={() => { onExportPdf(); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={() => { onExportDocx(); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Word (.docx)</span>
          </button>
          <button
            onClick={() => { onExportHtml(); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export HTML</span>
          </button>
          <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
          <button
            onClick={() => { onSaveAs(); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save As...</span>
          </button>
        </div>
      )}
    </div>
  );
};
