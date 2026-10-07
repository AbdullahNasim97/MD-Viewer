import React, { useState } from 'react';
import { Table, X, Check } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';

export const InsertTableModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor, activeDocument } = useViewer();
  const [hoverRows, setHoverRows] = useState(3);
  const [hoverCols, setHoverCols] = useState(3);
  const [customRows, setCustomRows] = useState(3);
  const [customCols, setCustomCols] = useState(3);
  const [hasHeader, setHasHeader] = useState(true);
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right'>('left');

  if (activeModal !== 'table') return null;

  const isLatex = isLatexDocument(activeDocument);

  const handleInsert = (rowsToUse?: number, colsToUse?: number) => {
    const rows = rowsToUse || customRows || 3;
    const cols = colsToUse || customCols || 3;

    if (isLatex) {
      const colSpec = Array.from({ length: cols }, () =>
        alignment === 'center' ? 'c' : alignment === 'right' ? 'r' : 'l'
      ).join('|');

      let latexTable = '\n\\begin{table}[htbp]\n\\centering\n\\caption{Table Caption}\n\\label{tab:sample_table}\n';
      latexTable += `\\begin{tabular}{|${colSpec}|}\n\\hline\n`;

      if (hasHeader) {
        latexTable += Array.from({ length: cols }, (_, i) => `Header ${i + 1}`).join(' & ') + ' \\\\\n\\hline\n';
      }

      for (let r = 0; r < rows; r++) {
        latexTable += Array.from({ length: cols }, (_, c) => `Cell ${r + 1},${c + 1}`).join(' & ') + ' \\\\\n';
      }

      latexTable += '\\hline\n\\end{tabular}\n\\end{table}\n';
      insertTextAtCursor(latexTable);
      setActiveModal(null);
      return;
    }

    let tableMd = '\n';

    // Header row
    if (hasHeader) {
      tableMd += '| ' + Array.from({ length: cols }, (_, i) => `Header ${i + 1}`).join(' | ') + ' |\n';
      // Alignment row
      const alignSyntax = alignment === 'center' ? ':---:' : alignment === 'right' ? '---:' : ':---';
      tableMd += '| ' + Array.from({ length: cols }, () => alignSyntax).join(' | ') + ' |\n';
    }

    // Data rows
    for (let r = 0; r < rows; r++) {
      tableMd += '| ' + Array.from({ length: cols }, (_, c) => `Cell ${r + 1},${c + 1}`).join(' | ') + ' |\n';
    }
    tableMd += '\n';

    insertTextAtCursor(tableMd);
    setActiveModal(null);
  };

  const MAX_GRID = 8;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-md overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <Table className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
            <span>Insert Table</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Visual Grid Picker */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
              Visual Grid Picker: <span className="text-gray-900 dark:text-gray-100 font-bold">{hoverCols} × {hoverRows}</span>
            </label>
            <div
              className="inline-grid gap-1.5 p-3 bg-gray-50 dark:bg-[#15171d] border border-gray-200 dark:border-[#282d37] rounded-none"
              style={{ gridTemplateColumns: `repeat(${MAX_GRID}, minmax(0, 1fr))` }}
              onMouseLeave={() => {
                setHoverRows(customRows);
                setHoverCols(customCols);
              }}
            >
              {Array.from({ length: MAX_GRID }).map((_, r) =>
                Array.from({ length: MAX_GRID }).map((_, c) => {
                  const isHovered = r < hoverRows && c < hoverCols;
                  return (
                    <div
                      key={`${r}-${c}`}
                      onMouseEnter={() => {
                        setHoverRows(r + 1);
                        setHoverCols(c + 1);
                        setCustomRows(r + 1);
                        setCustomCols(c + 1);
                      }}
                      onClick={() => handleInsert(r + 1, c + 1)}
                      className={`w-6 h-6 rounded-xs cursor-pointer border transition-colors ${
                        isHovered
                          ? 'bg-blue-500 border-blue-600 shadow-xs'
                          : 'bg-white dark:bg-[#202530] border-gray-300 dark:border-[#303746]'
                      }`}
                    />
                  );
                })
              )}
            </div>
          </div>

          {/* Table Properties */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-gray-600 dark:text-gray-400 mb-1">Columns</label>
              <input
                type="number"
                min="1"
                max="20"
                value={customCols}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setCustomCols(val);
                  setHoverCols(Math.min(MAX_GRID, val));
                }}
                className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-200"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-600 dark:text-gray-400 mb-1">Rows</label>
              <input
                type="number"
                min="1"
                max="50"
                value={customRows}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setCustomRows(val);
                  setHoverRows(Math.min(MAX_GRID, val));
                }}
                className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none px-2.5 py-1.5 text-gray-800 dark:text-gray-200"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100 dark:border-[#282d37]">
            <label className="flex items-center space-x-2 cursor-pointer text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={hasHeader}
                onChange={(e) => setHasHeader(e.target.checked)}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Include Header Row</span>
            </label>

            <div className="flex items-center space-x-1">
              <span className="text-gray-500">Align:</span>
              {(['left', 'center', 'right'] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setAlignment(a)}
                  className={`px-2 py-0.5 rounded-sm capitalize font-medium ${
                    alignment === a
                      ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold'
                      : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-[#252a34]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex justify-end space-x-2">
          <button
            onClick={() => setActiveModal(null)}
            className="px-3.5 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => handleInsert()}
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-sm flex items-center space-x-1 shadow-xs transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Insert Table</span>
          </button>
        </div>
      </div>
    </div>
  );
};
