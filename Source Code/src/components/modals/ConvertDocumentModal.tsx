import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  Info,
  CheckCircle2,
  Copy,
  Check,
  FileCode,
  Sparkles,
  X,
  FileText,
} from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { convertDocument, ConversionResult } from '../../services/conversion';
import { isLatexDocument } from '../../utils/formatDetector';

export const ConvertDocumentModal: React.FC = () => {
  const { activeDocument, updateActiveContent, openDocument, setActiveModal, setTabs } = useViewer();

  const [activeTab, setActiveTab] = useState<'code' | 'warnings' | 'stats'>('code');
  const [copied, setCopied] = useState(false);

  const isLatex = isLatexDocument(activeDocument);
  const docContent = activeDocument?.content || '';
  const docName = activeDocument?.name || 'document.md';

  // Compute conversion result and fidelity audit
  const conversionResult: ConversionResult = useMemo(() => {
    return convertDocument(docContent, docName);
  }, [docContent, docName]);

  const targetExtension = conversionResult.targetFormat === 'latex' ? '.tex' : '.md';
  const targetName = docName.replace(/\.[^/.]+$/, '') + targetExtension;

  const handleCopy = () => {
    navigator.clipboard.writeText(conversionResult.targetContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert in active tab
  const handleConvertInPlace = () => {
    if (!activeDocument) return;
    updateActiveContent(conversionResult.targetContent);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeDocument.id
          ? { ...t, name: targetName, content: conversionResult.targetContent, isDirty: true }
          : t
      )
    );
    setActiveModal(null);
  };

  // Open as separate new document tab
  const handleOpenAsNew = () => {
    openDocument({
      name: `${docName.replace(/\.[^/.]+$/, '')}_converted${targetExtension}`,
      content: conversionResult.targetContent,
    });
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2b3140] rounded-lg shadow-2xl w-full max-w-3xl flex flex-col max-h-[85vh] overflow-hidden text-gray-800 dark:text-gray-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 dark:border-[#262c3a] flex items-center justify-between bg-gray-50/60 dark:bg-[#13161c]">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                <span>Convert Document Syntax</span>
              </h2>
              <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-mono">
                <span className="uppercase font-bold text-blue-600 dark:text-blue-400">
                  {conversionResult.sourceFormat}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                <span className="uppercase font-bold text-emerald-600 dark:text-emerald-400">
                  {conversionResult.targetFormat}
                </span>
                <span className="text-gray-400">({targetName})</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-[#232834] text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-5 border-b border-gray-200 dark:border-[#262c3a] bg-gray-50/30 dark:bg-[#15181f] text-xs">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setActiveTab('code')}
              className={`py-2.5 font-medium border-b-2 transition-colors ${
                activeTab === 'code'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Converted Code Preview
            </button>
            <button
              onClick={() => setActiveTab('warnings')}
              className={`py-2.5 font-medium border-b-2 flex items-center space-x-1.5 transition-colors ${
                activeTab === 'warnings'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <span>Fidelity & Degradation</span>
              {conversionResult.warnings.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                  {conversionResult.warnings.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`py-2.5 font-medium border-b-2 transition-colors ${
                activeTab === 'stats'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Parity Statistics
            </button>
          </div>

          {activeTab === 'code' && (
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-gray-100 dark:bg-[#232834] hover:bg-gray-200 dark:hover:bg-[#2e3544] text-gray-700 dark:text-gray-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500" />
                  <span className="text-[11px] text-emerald-500">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span className="text-[11px]">Copy Code</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="p-5 flex-1 overflow-y-auto">
          {activeTab === 'code' && (
            <div className="relative">
              <pre className="p-4 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-[#252b38] rounded font-mono text-xs text-gray-800 dark:text-gray-200 overflow-x-auto max-h-[380px] leading-relaxed select-text">
                {conversionResult.targetContent}
              </pre>
            </div>
          )}

          {activeTab === 'warnings' && (
            <div className="space-y-3">
              {conversionResult.warnings.length === 0 ? (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-medium text-sm text-gray-900 dark:text-gray-100">
                    High Fidelity Conversion
                  </p>
                  <p className="text-xs mt-1">
                    No structural feature loss detected. All elements mapped 1:1 between formats.
                  </p>
                </div>
              ) : (
                conversionResult.warnings.map((w) => (
                  <div
                    key={w.id}
                    className={`p-3.5 rounded border text-xs leading-relaxed ${
                      w.severity === 'warning'
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200'
                        : 'bg-blue-50/60 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2 font-semibold mb-1">
                      {w.severity === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : (
                        <Info className="w-4 h-4 text-blue-500 shrink-0" />
                      )}
                      <span>{w.feature}</span>
                      {w.line && <span className="font-mono text-[10px] text-gray-400">Line {w.line}</span>}
                    </div>
                    <p className="pl-6 text-[11px] text-gray-700 dark:text-gray-300">{w.message}</p>
                    {w.originalSnippet && (
                      <pre className="mt-1.5 ml-6 p-1.5 bg-black/5 dark:bg-black/30 rounded font-mono text-[10px] overflow-x-auto text-gray-800 dark:text-gray-200">
                        {w.originalSnippet}
                      </pre>
                    )}
                    {w.suggestedAction && (
                      <p className="pl-6 text-[10px] text-gray-500 dark:text-gray-400 mt-1 italic">
                        Tip: {w.suggestedAction}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {conversionResult.stats.headings}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Headings</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {conversionResult.stats.tables}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Tables</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {conversionResult.stats.mathBlocks}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Math Blocks</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                  {conversionResult.stats.citations}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Citations</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-sky-600 dark:text-sky-400">
                  {conversionResult.stats.figures}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Figures / Images</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-rose-600 dark:text-rose-400">
                  {conversionResult.stats.codeBlocks}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Code Blocks</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-teal-600 dark:text-teal-400">
                  {conversionResult.stats.footnotes}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Footnotes</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-[#13161c] border border-gray-200 dark:border-[#262c3a] rounded text-center">
                <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {conversionResult.stats.lists}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Lists</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-gray-200 dark:border-[#262c3a] bg-gray-50/60 dark:bg-[#13161c] flex items-center justify-between text-xs">
          <button
            onClick={() => setActiveModal(null)}
            className="px-3 py-1.5 rounded border border-gray-300 dark:border-[#2d3342] hover:bg-gray-100 dark:hover:bg-[#232834] text-gray-700 dark:text-gray-300 transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleOpenAsNew}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-gray-200/70 dark:bg-[#282f3d] hover:bg-gray-300 dark:hover:bg-[#323b4c] text-gray-800 dark:text-gray-200 font-medium transition-colors"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Open as New Tab</span>
            </button>
            <button
              onClick={handleConvertInPlace}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Convert in Active Tab</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
