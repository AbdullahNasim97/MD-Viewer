import React from 'react';
import { FileText, FolderOpen, BookOpen } from 'lucide-react';
import { FolderFileItem } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

interface FolderBrowserProps {
  folderResult: {
    folderName: string;
    folderPath: string;
    files: FolderFileItem[];
  } | null;
  folderSearch: string;
  setFolderSearch: (q: string) => void;
  filteredFolderFiles: FolderFileItem[];
  onOpenFileClick: () => void;
  onOpenDirectoryClick: () => void;
  onSelectFile: (file: FolderFileItem) => void;
}

export const FolderBrowser: React.FC<FolderBrowserProps> = ({
  folderResult,
  filteredFolderFiles,
  onOpenFileClick,
  onOpenDirectoryClick,
  onSelectFile,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-150">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Open Files & Project Workspaces
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Open individual LaTeX or Markdown files, or open an entire research project workspace directory.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={onOpenFileClick}
          className="p-6 bg-white dark:bg-[#161922] border border-gray-200 dark:border-[#262c3a] rounded-none hover:border-blue-500 hover:shadow-md cursor-pointer transition-all flex flex-col items-center text-center group"
        >
          <div className="w-12 h-12 rounded-none bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3 group-hover:scale-105 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Open Individual File</h3>
          <p className="text-xs text-gray-400 mt-1">Supports .tex, .latex, .bib, .md, .markdown, .txt</p>
        </div>

        <div
          onClick={onOpenDirectoryClick}
          className="p-6 bg-white dark:bg-[#161922] border border-gray-200 dark:border-[#262c3a] rounded-none hover:border-blue-500 hover:shadow-md cursor-pointer transition-all flex flex-col items-center text-center group"
        >
          <div className="w-12 h-12 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-3 group-hover:scale-105 transition-transform">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Open Project Folder</h3>
          <p className="text-xs text-gray-400 mt-1">Browse research directory with sub-folders and figures</p>
        </div>
      </div>

      {/* Folder Result Browser */}
      {folderResult && (
        <div className="bg-white dark:bg-[#161922] border border-gray-200 dark:border-[#262c3a] rounded-none p-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-[#242938] mb-3">
            <div>
              <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">{folderResult.folderName}</h4>
              <span className="text-[10px] text-gray-400 font-mono">{folderResult.folderPath}</span>
            </div>
            <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
              {folderResult.files.length} document(s)
            </span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-[#202530] max-h-72 overflow-y-auto">
            {filteredFolderFiles.map((f, i) => (
              <div
                key={i}
                onClick={() => onSelectFile(f)}
                className="py-2 px-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1d212d] cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center space-x-2">
                  {/\.(tex|latex)$/i.test(f.name) ? (
                    <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-cyan-500" />
                  )}
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{f.name}</span>
                </div>
                <span className="text-[10px] text-gray-400 font-mono">{formatRelativeTime(f.mtime)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
