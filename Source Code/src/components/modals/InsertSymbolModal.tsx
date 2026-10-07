import React, { useState, useMemo } from 'react';
import { X, Search, AtSign } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

interface SymbolItem {
  char: string;
  name: string;
  code: string;
}

interface SymbolCategory {
  category: string;
  items: SymbolItem[];
}

const SYMBOL_CATEGORIES: SymbolCategory[] = [
  {
    category: 'Math & Logic',
    items: [
      { char: '±', name: 'Plus-minus', code: 'U+00B1' },
      { char: '×', name: 'Multiplication', code: 'U+00D7' },
      { char: '÷', name: 'Division', code: 'U+00F7' },
      { char: '≠', name: 'Not equal', code: 'U+2260' },
      { char: '≈', name: 'Approximately equal', code: 'U+2248' },
      { char: '≤', name: 'Less than or equal', code: 'U+2264' },
      { char: '≥', name: 'Greater than or equal', code: 'U+2265' },
      { char: '∞', name: 'Infinity', code: 'U+221E' },
      { char: '∑', name: 'Summation', code: 'U+2211' },
      { char: '∏', name: 'Product', code: 'U+220F' },
      { char: '√', name: 'Square root', code: 'U+221A' },
      { char: '∂', name: 'Partial derivative', code: 'U+2202' },
      { char: '∫', name: 'Integral', code: 'U+222B' },
      { char: '∝', name: 'Proportional to', code: 'U+221D' },
      { char: '∈', name: 'Element of', code: 'U+2208' },
      { char: '∉', name: 'Not element of', code: 'U+2209' },
      { char: '∩', name: 'Intersection', code: 'U+2229' },
      { char: '∪', name: 'Union', code: 'U+222A' },
      { char: '⊂', name: 'Subset of', code: 'U+2282' },
      { char: '⊆', name: 'Subset of or equal to', code: 'U+2286' },
      { char: '∀', name: 'For all', code: 'U+2200' },
      { char: '∃', name: 'There exists', code: 'U+2203' },
      { char: '∅', name: 'Empty set', code: 'U+2205' },
      { char: '°', name: 'Degree', code: 'U+00B0' },
    ],
  },
  {
    category: 'Greek Alphabet',
    items: [
      { char: 'α', name: 'Alpha', code: 'U+03B1' },
      { char: 'β', name: 'Beta', code: 'U+03B2' },
      { char: 'γ', name: 'Gamma', code: 'U+03B3' },
      { char: 'δ', name: 'Delta', code: 'U+03B4' },
      { char: 'ε', name: 'Epsilon', code: 'U+03B5' },
      { char: 'ζ', name: 'Zeta', code: 'U+03B6' },
      { char: 'η', name: 'Eta', code: 'U+03B7' },
      { char: 'θ', name: 'Theta', code: 'U+03B8' },
      { char: 'ι', name: 'Iota', code: 'U+03B9' },
      { char: 'κ', name: 'Kappa', code: 'U+03BA' },
      { char: 'λ', name: 'Lambda', code: 'U+03BB' },
      { char: 'μ', name: 'Mu', code: 'U+03BC' },
      { char: 'ν', name: 'Nu', code: 'U+03BD' },
      { char: 'ξ', name: 'Xi', code: 'U+03BE' },
      { char: 'π', name: 'Pi', code: 'U+03C0' },
      { char: 'ρ', name: 'Rho', code: 'U+03C1' },
      { char: 'σ', name: 'Sigma', code: 'U+03C3' },
      { char: 'τ', name: 'Tau', code: 'U+03C4' },
      { char: 'υ', name: 'Upsilon', code: 'U+03C5' },
      { char: 'φ', name: 'Phi', code: 'U+03C6' },
      { char: 'χ', name: 'Chi', code: 'U+03C7' },
      { char: 'ψ', name: 'Psi', code: 'U+03C8' },
      { char: 'ω', name: 'Omega', code: 'U+03C9' },
      { char: 'Δ', name: 'Delta (Capital)', code: 'U+0394' },
      { char: 'Ω', name: 'Omega (Capital)', code: 'U+03A9' },
    ],
  },
  {
    category: 'Arrows & Direction',
    items: [
      { char: '←', name: 'Left arrow', code: 'U+2190' },
      { char: '→', name: 'Right arrow', code: 'U+2192' },
      { char: '↑', name: 'Up arrow', code: 'U+2191' },
      { char: '↓', name: 'Down arrow', code: 'U+2193' },
      { char: '↔', name: 'Left-right arrow', code: 'U+2194' },
      { char: '↕', name: 'Up-down arrow', code: 'U+2195' },
      { char: '⇐', name: 'Left double arrow', code: 'U+21D0' },
      { char: '⇒', name: 'Right double arrow', code: 'U+21D2' },
      { char: '⇔', name: 'Left-right double arrow', code: 'U+21D4' },
      { char: '➔', name: 'Heavy right arrow', code: 'U+2794' },
      { char: '⇄', name: 'Rightwards arrow over leftwards', code: 'U+21C4' },
      { char: '↺', name: 'Anticlockwise open circle arrow', code: 'U+21BA' },
      { char: '↻', name: 'Clockwise open circle arrow', code: 'U+21BB' },
    ],
  },
  {
    category: 'Typography & Legal',
    items: [
      { char: '©', name: 'Copyright', code: 'U+00A9' },
      { char: '®', name: 'Registered trademark', code: 'U+00AE' },
      { char: '™', name: 'Trademark', code: 'U+2122' },
      { char: '§', name: 'Section', code: 'U+00A7' },
      { char: '¶', name: 'Pilcrow / Paragraph', code: 'U+00B6' },
      { char: '•', name: 'Bullet', code: 'U+2022' },
      { char: '‣', name: 'Triangular bullet', code: 'U+2023' },
      { char: '–', name: 'En dash', code: 'U+2013' },
      { char: '—', name: 'Em dash', code: 'U+2014' },
      { char: '…', name: 'Horizontal ellipsis', code: 'U+2026' },
      { char: '‘', name: 'Left single quote', code: 'U+2018' },
      { char: '’', name: 'Right single quote', code: 'U+2019' },
      { char: '“', name: 'Left double quote', code: 'U+201C' },
      { char: '”', name: 'Right double quote', code: 'U+201D' },
      { char: '«', name: 'Left double angle quote', code: 'U+00AB' },
      { char: '»', name: 'Right double angle quote', code: 'U+00BB' },
      { char: '†', name: 'Dagger', code: 'U+2020' },
      { char: '‡', name: 'Double dagger', code: 'U+2021' },
    ],
  },
  {
    category: 'Currency',
    items: [
      { char: '$', name: 'Dollar', code: 'U+0024' },
      { char: '€', name: 'Euro', code: 'U+20AC' },
      { char: '£', name: 'Pound sterling', code: 'U+00A3' },
      { char: '¥', name: 'Yen', code: 'U+00A5' },
      { char: '₹', name: 'Indian rupee', code: 'U+20B9' },
      { char: '¢', name: 'Cent', code: 'U+00A2' },
      { char: '₩', name: 'Won', code: 'U+20A9' },
      { char: '₿', name: 'Bitcoin', code: 'U+20BF' },
      { char: '₱', name: 'Peso', code: 'U+20B1' },
      { char: '₺', name: 'Turkish lira', code: 'U+20BA' },
    ],
  },
  {
    category: 'Geometric Shapes',
    items: [
      { char: '■', name: 'Black square', code: 'U+25A0' },
      { char: '□', name: 'White square', code: 'U+25A1' },
      { char: '▲', name: 'Black up-pointing triangle', code: 'U+25B2' },
      { char: '△', name: 'White up-pointing triangle', code: 'U+25B3' },
      { char: '▼', name: 'Black down-pointing triangle', code: 'U+25BC' },
      { char: '▽', name: 'White down-pointing triangle', code: 'U+25BD' },
      { char: '◆', name: 'Black diamond', code: 'U+25C6' },
      { char: '◇', name: 'White diamond', code: 'U+25C7' },
      { char: '●', name: 'Black circle', code: 'U+25CF' },
      { char: '○', name: 'White circle', code: 'U+25CB' },
      { char: '★', name: 'Black star', code: 'U+2605' },
      { char: '☆', name: 'White star', code: 'U+2606' },
    ],
  },
];

export const InsertSymbolModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor } = useViewer();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [hoveredSymbol, setHoveredSymbol] = useState<SymbolItem | null>(null);

  const filteredData = useMemo(() => {
    let list = SYMBOL_CATEGORIES;
    if (selectedCategory !== 'All') {
      list = list.filter((c) => c.category === selectedCategory);
    }
    if (!search.trim()) return list;

    const q = search.toLowerCase();
    return list
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.char.includes(q) ||
            item.code.toLowerCase().includes(q)
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [search, selectedCategory]);

  if (activeModal !== 'symbol') return null;

  const handleSelectSymbol = (char: string) => {
    insertTextAtCursor(char);
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none p-4">
      <div className="bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2b3140] rounded-none shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-[#262c3a]">
          <div className="flex items-center space-x-2 text-gray-800 dark:text-gray-100 font-semibold text-sm">
            <AtSign className="w-4 h-4 stroke-[1.75] text-blue-600 dark:text-blue-400" />
            <span>Insert Symbol & Alt Characters</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 rounded-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252a35] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-gray-200 dark:border-[#262c3a]">
          <div className="flex items-center bg-gray-50 dark:bg-[#12141a] border border-gray-200 dark:border-[#282e3c] rounded-none px-3 py-1.5">
            <Search className="w-4 h-4 stroke-[1.75] text-gray-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search symbols (e.g. pi, sum, alpha, arrow, euro)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 outline-none"
              autoFocus
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1 px-4 py-2 border-b border-gray-100 dark:border-[#202530] overflow-x-auto scrollbar-none text-[11px]">
          {['All', ...SYMBOL_CATEGORIES.map((c) => c.category)].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-sm whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-medium shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#242935]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Symbol Grid */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4 max-h-[340px]">
          {filteredData.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400 dark:text-gray-500">
              No symbols found matching "{search}"
            </div>
          ) : (
            filteredData.map((group) => (
              <div key={group.category}>
                <h4 className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                  {group.category}
                </h4>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
                  {group.items.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectSymbol(item.char)}
                      onMouseEnter={() => setHoveredSymbol(item)}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className="h-11 flex flex-col items-center justify-center rounded-sm border border-gray-200 dark:border-[#262c3a] bg-gray-50/50 dark:bg-[#15171e] hover:bg-blue-50 dark:hover:bg-[#252c3c] hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer"
                      title={`${item.name} (${item.code})`}
                    >
                      <span className="text-base font-serif leading-none">{item.char}</span>
                      <span className="text-[9px] text-gray-400 dark:text-gray-500 truncate w-full px-1 text-center font-mono mt-0.5">
                        {item.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Preview Card */}
        <div className="px-5 py-3 border-t border-gray-200 dark:border-[#262c3a] bg-gray-50/50 dark:bg-[#14161d] flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
            {hoveredSymbol ? (
              <>
                <span className="text-xl font-serif text-blue-600 dark:text-blue-400">{hoveredSymbol.char}</span>
                <span className="font-semibold">{hoveredSymbol.name}</span>
                <span className="text-[10px] font-mono text-gray-400">({hoveredSymbol.code})</span>
              </>
            ) : (
              <span className="text-gray-400 text-[11px]">Hover over a symbol to inspect details</span>
            )}
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="px-3 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#252b38] rounded-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
