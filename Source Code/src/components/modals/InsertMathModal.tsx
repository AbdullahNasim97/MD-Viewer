import React, { useState, useEffect, useRef } from 'react';
import { Sigma, X, Check } from 'lucide-react';
import katex from 'katex';
import { useViewer } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';

export const InsertMathModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor, activeDocument } = useViewer();
  const [latex, setLatex] = useState('E = mc^2');
  const [isBlock, setIsBlock] = useState(true);
  const previewRef = useRef<HTMLDivElement>(null);

  const isLatex = isLatexDocument(activeDocument);

  useEffect(() => {
    if (previewRef.current && latex) {
      try {
        katex.render(latex, previewRef.current, {
          displayMode: isBlock,
          throwOnError: false,
        });
      } catch {}
    }
  }, [latex, isBlock, activeModal]);

  if (activeModal !== 'math') return null;

  const handleInsert = () => {
    if (!latex.trim()) return;
    let formatted = '';
    if (isLatex) {
      formatted = isBlock
        ? `\n\\begin{equation}\n${latex.trim()}\n\\end{equation}\n`
        : `$${latex.trim()}$`;
    } else {
      formatted = isBlock ? `\n\n$$${latex.trim()}$$\n\n` : `$${latex.trim()}$`;
    }
    insertTextAtCursor(formatted);
    setActiveModal(null);
  };

  const templates = [
    { label: 'Fraction', code: '\\frac{a}{b}' },
    { label: 'Square Root', code: '\\sqrt{x}' },
    { label: 'Integral', code: '\\int_{a}^{b} f(x)\\,dx' },
    { label: 'Summation', code: '\\sum_{i=1}^{n} x_i' },
    { label: 'Limit', code: '\\lim_{x \\to \\infty} f(x)' },
    { label: 'Greek α β π', code: '\\alpha + \\beta = \\pi' },
    { label: 'Matrix 2x2', code: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
    { label: 'Quadratic', code: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-lg overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <Sigma className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
            <span>Insert LaTeX Math Formula</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34]"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Quick Preset Templates */}
          <div>
            <label className="block font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
              Quick Templates:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {templates.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => setLatex(tpl.code)}
                  className="px-2.5 py-1 bg-gray-100 dark:bg-[#202530] hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 text-gray-700 dark:text-gray-300 rounded-sm border border-gray-200 dark:border-[#2e3540] transition-colors"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* LaTeX Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-700 dark:text-gray-300">
                LaTeX Formula Code
              </label>
              <div className="flex items-center space-x-2">
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="mathType"
                    checked={!isBlock}
                    onChange={() => setIsBlock(false)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Inline ($)</span>
                </label>
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="mathType"
                    checked={isBlock}
                    onChange={() => setIsBlock(true)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Display Block ($$)</span>
                </label>
              </div>
            </div>
            <textarea
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              rows={3}
              placeholder="e.g. \int_{0}^{\infty} e^{-x^2} dx = \frac{\sqrt{\pi}}{2}"
              className="w-full font-mono bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none p-2.5 text-xs sm:text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Live KaTeX Preview */}
          <div>
            <label className="block font-semibold text-gray-600 dark:text-gray-400 mb-1">
              Live KaTeX Render Preview:
            </label>
            <div className="p-4 bg-gray-50 dark:bg-[#14161a] border border-gray-200 dark:border-[#282d37] rounded-none flex items-center justify-center min-h-16 overflow-x-auto">
              <div ref={previewRef} className="text-gray-900 dark:text-gray-100 text-sm sm:text-base" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex justify-end space-x-2">
          <button
            onClick={() => setActiveModal(null)}
            className="px-3.5 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#252a34] rounded-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!latex.trim()}
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-sm flex items-center space-x-1 shadow-xs"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Insert Equation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
