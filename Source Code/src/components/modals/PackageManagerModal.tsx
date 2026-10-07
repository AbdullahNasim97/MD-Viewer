import React, { useState, useMemo, useEffect } from 'react';
import {
  Package,
  Search,
  X,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Info,
} from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import {
  LATEX_PACKAGE_CATALOG,
  PACKAGE_CATEGORIES,
  PackageCategory,
  LatexPackageItem,
} from '../../latex/packageCatalog';
import {
  parsePreamblePackages,
  addPackageToDocument,
  removePackageFromDocument,
} from '../../latex/packageManagerUtils';

export const PackageManagerModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeDocument,
    updateActiveContent,
  } = useViewer();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PackageCategory | 'All'>('All');
  const [expandedPackages, setExpandedPackages] = useState<Set<string>>(new Set());
  const [lastActionFeedback, setLastActionFeedback] = useState<{
    pkgName: string;
    action: 'added' | 'removed';
  } | null>(null);

  // Parse currently loaded packages in preamble whenever active document content changes
  const loadedPackages = useMemo(() => {
    return parsePreamblePackages(activeDocument?.content || '');
  }, [activeDocument?.content]);

  // Reset search and feedback when modal opens
  useEffect(() => {
    if (activeModal === 'packages') {
      setSearchQuery('');
      setSelectedCategory('All');
      setLastActionFeedback(null);
    }
  }, [activeModal]);

  // Clear feedback after 2.5 seconds
  useEffect(() => {
    if (lastActionFeedback) {
      const timer = setTimeout(() => setLastActionFeedback(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [lastActionFeedback]);

  // Filter catalog based on search query and category filter
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LATEX_PACKAGE_CATALOG.filter((pkg) => {
      const matchesCategory =
        selectedCategory === 'All' || pkg.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!q) return true;
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q) ||
        pkg.details.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  // Group filtered packages by category
  const groupedPackages = useMemo(() => {
    const groups: { category: PackageCategory; packages: LatexPackageItem[] }[] = [];
    const categoryList =
      selectedCategory === 'All'
        ? PACKAGE_CATEGORIES
        : [selectedCategory];

    for (const cat of categoryList) {
      const pkgs = filteredCatalog.filter((p) => p.category === cat);
      if (pkgs.length > 0) {
        groups.push({ category: cat, packages: pkgs });
      }
    }
    return groups;
  }, [filteredCatalog, selectedCategory]);

  if (activeModal !== 'packages') return null;

  const handleToggleExpand = (name: string) => {
    setExpandedPackages((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  const handleAddPackage = (pkg: LatexPackageItem) => {
    const content = activeDocument?.content || '';
    const newContent = addPackageToDocument(content, pkg);
    if (newContent !== content) {
      updateActiveContent(newContent);
      setLastActionFeedback({ pkgName: pkg.name, action: 'added' });
    }
  };

  const handleRemovePackage = (pkg: LatexPackageItem) => {
    const content = activeDocument?.content || '';
    const newContent = removePackageFromDocument(content, pkg.name);
    if (newContent !== content) {
      updateActiveContent(newContent);
      setLastActionFeedback({ pkgName: pkg.name, action: 'removed' });
    }
  };

  const handleOpenExternal = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if ((window as any).electronAPI?.openExternal) {
      (window as any).electronAPI.openExternal(url);
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp">
        {/* ================= MODAL HEADER ================= */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Package className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm text-gray-900 dark:text-gray-100">
                  LaTeX Package Manager
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-mono">
                  {loadedPackages.size} loaded in preamble
                </span>
              </div>
              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                Browse, search, and toggle \usepackage declarations in your document preamble.
              </span>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252b38] transition-colors"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ================= SEARCH & CATEGORY FILTER BAR ================= */}
        <div className="p-3 bg-gray-50/70 dark:bg-[#151820] border-b border-gray-200 dark:border-[#262c38] space-y-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search packages by name, description, or keyword (e.g. amsmath, margin, diagram)..."
              autoFocus
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-white dark:bg-[#1a1e27] border border-gray-300 dark:border-[#2f3646] rounded-none outline-none focus:border-purple-500 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-2.5 py-0.5 whitespace-nowrap font-medium transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-gray-200/80 dark:bg-[#202532] text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-[#2a3142]'
              }`}
            >
              All ({LATEX_PACKAGE_CATALOG.length})
            </button>
            {PACKAGE_CATEGORIES.map((cat) => {
              const count = LATEX_PACKAGE_CATALOG.filter((p) => p.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-0.5 whitespace-nowrap font-medium transition-colors ${
                    isSelected
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-gray-200/80 dark:bg-[#202532] text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-[#2a3142]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= ACTION TOAST / STATUS BANNER ================= */}
        {lastActionFeedback && (
          <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center space-x-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                Package <strong className="font-mono">{lastActionFeedback.pkgName}</strong> was successfully{' '}
                {lastActionFeedback.action === 'added' ? 'added to preamble' : 'removed from preamble'}.
              </span>
            </div>
            <button
              onClick={() => setLastActionFeedback(null)}
              className="text-emerald-600 hover:text-emerald-800 dark:text-emerald-400"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* ================= PACKAGE LIST CONTAINER ================= */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {groupedPackages.length === 0 ? (
            <div className="py-12 text-center text-gray-400 dark:text-gray-500 space-y-2">
              <Package className="w-8 h-8 stroke-[1.25] mx-auto opacity-40" />
              <p className="text-xs">No packages found matching &quot;{searchQuery}&quot;.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            groupedPackages.map((group) => (
              <div key={group.category} className="space-y-2">
                {/* Category Header */}
                <div className="flex items-center justify-between pb-1 border-b border-gray-200 dark:border-[#293040]">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 flex items-center space-x-1.5">
                    <span>{group.category}</span>
                    <span className="text-[10px] text-gray-400 font-mono font-normal">
                      ({group.packages.length})
                    </span>
                  </span>
                </div>

                {/* Packages in Category */}
                <div className="divide-y divide-gray-100 dark:divide-[#242a36] border border-gray-200 dark:border-[#282f3d] bg-white dark:bg-[#161a22]">
                  {group.packages.map((pkg) => {
                    const isLoaded = loadedPackages.has(pkg.name.toLowerCase());
                    const isExpanded = expandedPackages.has(pkg.name);

                    return (
                      <div
                        key={pkg.name}
                        className={`transition-colors ${
                          isLoaded
                            ? 'bg-purple-50/20 dark:bg-purple-950/15'
                            : 'hover:bg-gray-50/80 dark:hover:bg-[#1a1f2a]'
                        }`}
                      >
                        {/* Package Row Summary */}
                        <div className="p-3 flex items-start justify-between gap-3">
                          <div
                            className="flex-1 cursor-pointer select-none"
                            onClick={() => handleToggleExpand(pkg.name)}
                          >
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
                                {pkg.name}
                              </span>

                              {pkg.defaultOptions && (
                                <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-[#202532] px-1.5 py-0.2 rounded border border-gray-200 dark:border-[#2b3344]">
                                  [{pkg.defaultOptions}]
                                </span>
                              )}

                              {isLoaded && (
                                <span className="flex items-center space-x-1 px-1.5 py-0.2 text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                                  <span>Active</span>
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-gray-600 dark:text-gray-300 leading-snug">
                              {pkg.description}
                            </p>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center space-x-2 shrink-0 pt-0.5">
                            <button
                              onClick={() => handleToggleExpand(pkg.name)}
                              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#222734] transition-colors"
                              title={isExpanded ? 'Hide details' : 'Show details & CTAN docs'}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {isLoaded ? (
                              <button
                                onClick={() => handleRemovePackage(pkg)}
                                className="flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 transition-colors"
                                title={`Remove \\usepackage{${pkg.name}} from preamble`}
                              >
                                <Trash2 className="w-3 h-3 stroke-[2]" />
                                <span>Remove</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleAddPackage(pkg)}
                                className="flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white transition-colors shadow-2xs"
                                title={`Insert \\usepackage{${pkg.name}} into preamble`}
                              >
                                <Plus className="w-3 h-3 stroke-[2.5]" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Expandable Accordion: Long Details & CTAN Link */}
                        {isExpanded && (
                          <div className="px-3.5 pb-3 pt-1 border-t border-gray-100 dark:border-[#222834] bg-gray-50/50 dark:bg-[#12151c] text-xs space-y-2 animate-in fade-in">
                            <div className="text-gray-600 dark:text-gray-400 leading-relaxed">
                              {pkg.details}
                            </div>

                            <div className="flex items-center justify-between text-[11px] pt-1">
                              <span className="font-mono text-gray-400">
                                {pkg.defaultOptions
                                  ? `\\usepackage[${pkg.defaultOptions}]{${pkg.name}}`
                                  : `\\usepackage{${pkg.name}}`}
                              </span>

                              <a
                                href={pkg.ctanUrl}
                                onClick={(e) => handleOpenExternal(pkg.ctanUrl, e)}
                                className="inline-flex items-center space-x-1 text-purple-600 dark:text-purple-400 hover:underline font-medium"
                              >
                                <span>CTAN Documentation</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="p-3 bg-gray-50 dark:bg-[#141720] border-t border-gray-200 dark:border-[#282d37] flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1.5 text-gray-500 dark:text-gray-400 text-[11px]">
            <Info className="w-3.5 h-3.5 text-gray-400" />
            <span>
              Packages are automatically positioned in the preamble directly above{' '}
              <code className="font-mono">\begin&#123;document&#125;</code>.
            </span>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="px-4 py-1 bg-gray-200 dark:bg-[#252b38] hover:bg-gray-300 dark:hover:bg-[#2e3646] text-gray-800 dark:text-gray-200 font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
