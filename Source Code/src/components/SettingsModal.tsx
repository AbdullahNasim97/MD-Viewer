import React from 'react';
import { Settings, X, Type, Layout, Sliders } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';

export const SettingsModal: React.FC = () => {
  const { isSettingsOpen, setIsSettingsOpen, settings, updateSettings, theme, setTheme } = useViewer();

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-md overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <Settings className="w-4 h-4 stroke-[1.75] text-gray-700 dark:text-gray-300" />
            <span>Viewer Preferences</span>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-4 space-y-4 text-xs">
          {/* Theme */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Color Theme
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'dark', label: 'Dark' },
                { id: 'light', label: 'Light' },
                { id: 'sepia', label: 'Sepia' },
                { id: 'system', label: 'System' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as any)}
                  className={`py-1.5 px-2 rounded-sm font-medium capitalize border transition-all ${
                    theme === t.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-700 shadow-xs'
                      : 'bg-gray-50 dark:bg-[#202530] text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#282f3d]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center space-x-1">
              <Type className="w-3.5 h-3.5" />
              <span>Font Size</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'sm', label: 'Small' },
                { id: 'md', label: 'Medium' },
                { id: 'lg', label: 'Large' },
                { id: 'xl', label: 'X-Large' },
              ].map((sz) => (
                <button
                  key={sz.id}
                  onClick={() => updateSettings({ fontSize: sz.id as any })}
                  className={`py-1.5 px-2 rounded-sm font-medium border transition-all ${
                    settings.fontSize === sz.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-700 shadow-xs'
                      : 'bg-gray-50 dark:bg-[#202530] text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#282f3d]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Font Family
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sans', label: 'Sans Serif' },
                { id: 'serif', label: 'Serif Book' },
                { id: 'mono', label: 'Monospace' },
              ].map((ff) => (
                <button
                  key={ff.id}
                  onClick={() => updateSettings({ fontFamily: ff.id as any })}
                  className={`py-1.5 px-2 rounded-sm font-medium border transition-all ${
                    settings.fontFamily === ff.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-700 shadow-xs'
                      : 'bg-gray-50 dark:bg-[#202530] text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#282f3d]'
                  }`}
                >
                  {ff.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content Width */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center space-x-1">
              <Layout className="w-3.5 h-3.5" />
              <span>Reading Width</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'narrow', label: 'Compact' },
                { id: 'standard', label: 'Standard' },
                { id: 'wide', label: 'Wide' },
                { id: 'full', label: 'Full Width' },
              ].map((cw) => (
                <button
                  key={cw.id}
                  onClick={() => updateSettings({ contentWidth: cw.id as any })}
                  className={`py-1.5 px-2 rounded-sm font-medium border transition-all ${
                    settings.contentWidth === cw.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-700 shadow-xs'
                      : 'bg-gray-50 dark:bg-[#202530] text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#282f3d]'
                  }`}
                >
                  {cw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="pt-2 border-t border-gray-200 dark:border-[#282d37] space-y-2.5">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">Show Editor Line Numbers</span>
              <input
                type="checkbox"
                checked={settings.lineNumbers}
                onChange={(e) => updateSettings({ lineNumbers: e.target.checked })}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">Show Document Stats Footer</span>
              <input
                type="checkbox"
                checked={settings.showWordCount}
                onChange={(e) => updateSettings({ showWordCount: e.target.checked })}
                className="rounded-sm border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-[#16181d] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <span className="text-[11px] font-mono text-gray-400">Lumina v1.0.0</span>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-sm transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
