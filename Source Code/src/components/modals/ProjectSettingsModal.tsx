import React from 'react';
import { Settings2, X, Cpu, FileText, Zap, RefreshCw, CheckCircle2, Languages } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { CompilerEngine } from '../../types';

export const ProjectSettingsModal: React.FC = () => {
  const { activeModal, setActiveModal, settings, updateSettings, activeDocument } = useViewer();

  if (activeModal !== 'projectSettings') return null;

  const currentEngine: CompilerEngine = settings.compilerEngine || 'pdflatex';
  const isDraftMode = !!settings.isDraftMode;
  const isAutoCompile = settings.isAutoCompile !== false; // Default true
  const spellCheck = !!settings.spellCheck;

  const engines: { id: CompilerEngine; name: string; desc: string; badge: string }[] = [
    {
      id: 'pdflatex',
      name: 'pdfLaTeX',
      desc: 'Standard high-speed academic compilation. Best for IEEE, ACM, Springer, arXiv.',
      badge: 'Default',
    },
    {
      id: 'xelatex',
      name: 'XeLaTeX',
      desc: 'Native Unicode & modern system font support. Recommended for polyglossia & fontspec.',
      badge: 'Unicode',
    },
    {
      id: 'lualatex',
      name: 'LuaLaTeX',
      desc: 'Advanced modern TeX engine with direct Lua scripting and high dynamic memory.',
      badge: 'Advanced',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-lg overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <Settings2 className="w-4 h-4 stroke-[1.75] text-blue-600 dark:text-blue-400" />
            <span>Project Settings</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 text-xs">
          {/* Compiler Engine Selection */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>LaTeX Compiler Engine</span>
            </label>
            <div className="space-y-2">
              {engines.map((eng) => (
                <div
                  key={eng.id}
                  onClick={() => updateSettings({ compilerEngine: eng.id })}
                  className={`p-3 border rounded-none cursor-pointer transition-all flex items-start justify-between ${
                    currentEngine === eng.id
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 dark:border-blue-600 shadow-xs'
                      : 'border-gray-200 dark:border-[#2b3140] hover:bg-gray-50 dark:hover:bg-[#202530]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-gray-900 dark:text-gray-100">{eng.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-xs bg-gray-100 dark:bg-[#282e3c] text-gray-600 dark:text-gray-300 font-mono">
                        {eng.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">{eng.desc}</p>
                  </div>

                  {currentEngine === eng.id && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Entry Document */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              <span>Main Document Entry Point</span>
            </label>
            <input
              type="text"
              readOnly
              value={activeDocument?.name || 'main.tex'}
              className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2e3540] bg-gray-50 dark:bg-[#151820] text-gray-700 dark:text-gray-300 font-mono text-xs rounded-none cursor-not-allowed"
            />
            <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 block">
              The root document passed to the compilation engine.
            </span>
          </div>

          {/* Compilation Toggles */}
          <div className="pt-2 border-t border-gray-200 dark:border-[#282d37] space-y-3">
            {/* Auto-Compile */}
            <label className="flex items-center justify-between cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-[#1e222d] transition-colors">
              <div className="flex items-center space-x-2.5">
                <RefreshCw className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <div className="font-semibold text-gray-800 dark:text-gray-200">Auto-Compile on Edit</div>
                  <div className="text-[10px] text-gray-400 dark:text-gray-500">
                    Live compile preview after editing stops (bypassed when manual-only).
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAutoCompile}
                onChange={(e) => updateSettings({ isAutoCompile: e.target.checked })}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
            </label>

            {/* Draft Mode */}
            <label className="flex items-center justify-between cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-[#1e222d] transition-colors">
              <div className="flex items-center space-x-2.5">
                <Zap className="w-4 h-4 text-amber-500" />
                <div>
                  <div className="font-semibold text-gray-800 dark:text-gray-200">Draft / Fast Compile Mode</div>
                  <div className="text-[10px] text-gray-400 dark:text-gray-500">
                    Renders images as lightweight boxes and skips heavy multi-pass steps for maximum speed.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isDraftMode}
                onChange={(e) => updateSettings({ isDraftMode: e.target.checked })}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
            </label>

            {/* Spell Check */}
            <label className="flex items-center justify-between cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-[#1e222d] transition-colors">
              <div className="flex items-center space-x-2.5">
                <Languages className="w-4 h-4 text-purple-500" />
                <div>
                  <div className="font-semibold text-gray-800 dark:text-gray-200">Spell Checker</div>
                  <div className="text-[10px] text-gray-400 dark:text-gray-500">
                    Underlines misspelled words in the editor source.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={spellCheck}
                onChange={(e) => updateSettings({ spellCheck: e.target.checked })}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <span className="text-[11px] font-mono text-gray-400">Overleaf IDE Engine Settings</span>
          <button
            onClick={() => setActiveModal(null)}
            className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-none transition-colors"
          >
            Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};
