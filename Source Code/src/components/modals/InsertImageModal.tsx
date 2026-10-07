import React, { useState, useRef } from 'react';
import { Image as ImageIcon, X, Upload, Check } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';

export const InsertImageModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor, activeDocument } = useViewer();
  const [imageUrl, setImageUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (activeModal !== 'image') return null;

  const isLatex = isLatexDocument(activeDocument);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!altText) {
      setAltText(file.name.replace(/\.[^/.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleInsert = () => {
    if (!imageUrl.trim()) return;

    const alt = altText.trim() || 'image';

    if (isLatex) {
      const safeLabel = alt.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const cap = caption.trim() || alt;
      const latexFig = `\n\\begin{figure}[htbp]\n\\centering\n\\includegraphics[width=\\columnwidth]{${imageUrl.trim()}}\n\\caption{${cap}}\n\\label{fig:${safeLabel}}\n\\end{figure}\n`;
      insertTextAtCursor(latexFig);
      setActiveModal(null);
      setImageUrl('');
      setAltText('');
      setCaption('');
      return;
    }

    const titleAttr = caption.trim() ? ` "${caption.trim()}"` : '';
    const md = `\n![${alt}](${imageUrl.trim()}${titleAttr})\n`;

    insertTextAtCursor(md);
    setActiveModal(null);
    setImageUrl('');
    setAltText('');
    setCaption('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-md overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <ImageIcon className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
            <span>Insert Image</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* File Upload / Drag Drop */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 dark:border-[#333b47] hover:border-blue-500 dark:hover:border-blue-500 rounded-none p-4 text-center cursor-pointer bg-gray-50/50 dark:bg-[#15171d] transition-colors"
          >
            <Upload className="w-6 h-6 mx-auto mb-1.5 text-gray-400" />
            <p className="font-semibold text-gray-700 dark:text-gray-300">
              Click to choose an image from your computer
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">PNG, JPG, GIF, SVG, WebP</p>
          </div>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-gray-200 dark:border-[#282d37]" />
            <span className="shrink-0 px-2 text-gray-400 text-[11px] font-medium">OR URL</span>
            <div className="flex-grow border-t border-gray-200 dark:border-[#282d37]" />
          </div>

          {/* Image URL Input */}
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
              Image Web URL
            </label>
            <input
              type="text"
              placeholder="https://example.com/photo.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none px-3 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Alt & Caption */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                Alt Text (Description)
              </label>
              <input
                type="text"
                placeholder="Product diagram"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none px-3 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                Caption / Title (Optional)
              </label>
              <input
                type="text"
                placeholder="Figure 1.1"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full bg-white dark:bg-[#14161a] border border-gray-200 dark:border-[#2e3540] rounded-none px-3 py-1.5 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Image Preview */}
          {imageUrl && (
            <div className="p-2 bg-gray-50 dark:bg-[#14161a] rounded-none border border-gray-200 dark:border-[#282d37] max-h-36 overflow-hidden flex items-center justify-center">
              <img src={imageUrl} alt="Preview" className="max-h-32 object-contain rounded-none" />
            </div>
          )}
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
            onClick={handleInsert}
            disabled={!imageUrl.trim()}
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-sm flex items-center space-x-1 shadow-xs transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Insert Image</span>
          </button>
        </div>
      </div>
    </div>
  );
};
