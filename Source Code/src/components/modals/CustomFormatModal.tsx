import React, { useState } from 'react';
import { X, Sliders, Check, Code, Sparkles, FileText, Layout } from 'lucide-react';
import { CustomFormatConfig } from '../../types';
import { generateCustomLatexTemplate, saveCustomTemplate } from '../../utils/templates';

interface CustomFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (doc: { name: string; content: string }) => void;
}

const AVAILABLE_PACKAGES = [
  { id: 'geometry', name: 'geometry', desc: 'Custom margins & page dimensions' },
  { id: 'graphicx', name: 'graphicx', desc: 'Figures & graphic insertion' },
  { id: 'hyperref', name: 'hyperref', desc: 'Hyperlinks & metadata' },
  { id: 'microtype', name: 'microtype', desc: 'Typographic spacing optimization' },
  { id: 'booktabs', name: 'booktabs', desc: 'Professional academic tables' },
  { id: 'algorithmic', name: 'algorithmic', desc: 'Algorithm pseudocode blocks' },
  { id: 'xcolor', name: 'xcolor', desc: 'Color definitions & text highlights' },
];

export const CustomFormatModal: React.FC<CustomFormatModalProps> = ({ isOpen, onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [baseClass, setBaseClass] = useState<CustomFormatConfig['baseClass']>('article');
  const [columns, setColumns] = useState<'1' | '2'>('2');
  const [fontSize, setFontSize] = useState<'10pt' | '11pt' | '12pt'>('11pt');
  const [selectedPackages, setSelectedPackages] = useState<string[]>([
    'geometry',
    'graphicx',
    'hyperref',
    'booktabs',
  ]);
  const [bibStyle, setBibStyle] = useState<CustomFormatConfig['bibStyle']>('IEEEtran');

  if (!isOpen) return null;

  const togglePackage = (pkgId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(pkgId) ? prev.filter((p) => p !== pkgId) : [...prev, pkgId]
    );
  };

  const handleSaveAndCreate = () => {
    const finalName = name.trim() || 'Custom Academic Format';
    const configData = {
      name: finalName,
      description: description.trim() || `Custom LaTeX ${baseClass} (${columns}-column)`,
      baseClass,
      columns,
      fontSize,
      packages: selectedPackages,
      bibStyle,
    };

    const content = generateCustomLatexTemplate(configData);
    const newConfig: CustomFormatConfig = {
      id: 'custom-' + Date.now(),
      ...configData,
      content,
      createdAt: Date.now(),
    };

    saveCustomTemplate(newConfig);
    onCreated({
      name: `${finalName}.tex`,
      content,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white dark:bg-[#161922] border border-gray-200 dark:border-[#262c3a] shadow-2xl rounded-none flex flex-col max-h-[90vh] overflow-hidden select-none">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#242936] bg-gray-50/70 dark:bg-[#14161f]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-sm bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Create Your Own Paper Format
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Design, customize, and save a reusable academic LaTeX template.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-sm hover:bg-gray-200 dark:hover:bg-[#222734] text-gray-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Format Name & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Template Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Robotics Lab Conference Style"
                className="w-full px-3 py-2 bg-white dark:bg-[#1b1f2b] border border-gray-300 dark:border-[#2b3242] rounded-none outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Description / Purpose
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. For submitting papers to lab conferences"
                className="w-full px-3 py-2 bg-white dark:bg-[#1b1f2b] border border-gray-300 dark:border-[#2b3242] rounded-none outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200 text-xs"
              />
            </div>
          </div>

          {/* Document Class & Layout Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Base Document Class
              </label>
              <select
                value={baseClass}
                onChange={(e) => setBaseClass(e.target.value as any)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1b1f2b] border border-gray-300 dark:border-[#2b3242] rounded-none outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200 text-xs cursor-pointer"
              >
                <option value="article">article (Standard Paper)</option>
                <option value="IEEEtran">IEEEtran (IEEE Standard)</option>
                <option value="acmart">acmart (ACM Standard)</option>
                <option value="llncs">llncs (Springer LNCS)</option>
                <option value="report">report (Technical Report)</option>
                <option value="book">book (Monograph / Book)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Page Layout Columns
              </label>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setColumns('1')}
                  className={`flex-1 py-1.5 px-3 border rounded-none text-center font-medium transition-colors ${
                    columns === '1'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                      : 'border-gray-200 dark:border-[#2b3242] hover:bg-gray-50 dark:hover:bg-[#1e2230]'
                  }`}
                >
                  Single-Column
                </button>
                <button
                  type="button"
                  onClick={() => setColumns('2')}
                  className={`flex-1 py-1.5 px-3 border rounded-none text-center font-medium transition-colors ${
                    columns === '2'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                      : 'border-gray-200 dark:border-[#2b3242] hover:bg-gray-50 dark:hover:bg-[#1e2230]'
                  }`}
                >
                  Two-Column
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Body Font Size
              </label>
              <select
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value as any)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1b1f2b] border border-gray-300 dark:border-[#2b3242] rounded-none outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200 text-xs cursor-pointer"
              >
                <option value="10pt">10 pt (IEEE Standard)</option>
                <option value="11pt">11 pt (Standard Article)</option>
                <option value="12pt">12 pt (Thesis / Draft)</option>
              </select>
            </div>
          </div>

          {/* Included Packages */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Include LaTeX Packages
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AVAILABLE_PACKAGES.map((pkg) => {
                const isSelected = selectedPackages.includes(pkg.id);
                return (
                  <div
                    key={pkg.id}
                    onClick={() => togglePackage(pkg.id)}
                    className={`flex items-start space-x-2.5 p-2.5 border rounded-none cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-blue-50/60 dark:bg-[#1a2030] border-blue-400 dark:border-blue-600'
                        : 'border-gray-200 dark:border-[#242a38] hover:bg-gray-50 dark:hover:bg-[#181b24]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1c212d]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </div>
                    <div>
                      <div className="font-mono font-bold text-gray-800 dark:text-gray-200 text-[11px]">
                        \usepackage&#123;{pkg.name}&#125;
                      </div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">
                        {pkg.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bibliography Style */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Citation & Bibliography Style
            </label>
            <select
              value={bibStyle}
              onChange={(e) => setBibStyle(e.target.value as any)}
              className="w-full px-3 py-2 bg-white dark:bg-[#1b1f2b] border border-gray-300 dark:border-[#2b3242] rounded-none outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200 text-xs cursor-pointer"
            >
              <option value="IEEEtran">IEEEtran (Numbered [1], IEEE Standard)</option>
              <option value="plain">plain (Standard Numeric)</option>
              <option value="alpha">alpha (Alphanumeric [Knu84])</option>
              <option value="apa">apa (Author-Date)</option>
              <option value="unsrt">unsrt (Appearance Order)</option>
            </select>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-[#242936] bg-gray-50/70 dark:bg-[#14161f]">
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            Will be saved to your template gallery in Lumina.
          </span>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#202532] transition-colors rounded-none"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndCreate}
              className="flex items-center space-x-1.5 px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors rounded-none"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save & Create Document</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
