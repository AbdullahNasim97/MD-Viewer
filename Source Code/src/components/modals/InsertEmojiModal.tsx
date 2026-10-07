import React, { useState, useMemo } from 'react';
import { X, Search, Smile } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

interface EmojiCategory {
  name: string;
  emojis: string[];
}

const EMOJI_DATA: EmojiCategory[] = [
  {
    name: 'Smileys & Emotion',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊',
      '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜', '🤪', '😝',
      '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒',
      '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢',
      '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐',
    ],
  },
  {
    name: 'Gestures & People',
    emojis: [
      '👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟',
      '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊',
      '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪',
      '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴',
      '👀', '👁', '👅', '👄', '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔',
    ],
  },
  {
    name: 'Animals & Nature',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
      '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺',
      '🐗', '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲',
      '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈',
      '🌲', '🌳', '🌴', '🌱', '🌿', '☘️', '🍀', '🎍', '🪴', '🎋', '🍃', '🍂',
    ],
  },
  {
    name: 'Food & Drink',
    emojis: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒',
      '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🥑', '🥦', '🌽', '🥕', '🧄', '🧅',
      '🍞', '🥐', '🥖', '🥨', '🥯', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓',
      '🥩', '🍗', '🍖', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🧆', '🌮', '🌯',
      '☕️', '🍵', '🧃', '🥤', '🧋', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹',
    ],
  },
  {
    name: 'Activities & Objects',
    emojis: [
      '⚽️', '🏀', '🏈', '⚾️', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓',
      '🏸', '🏒', '🥊', '🎯', '⛳️', '🏹', '🎣', '🛹', '🛼', '🏆', '🥇', '🥈',
      '💻', '🖥', '🖨', '⌨️', '🖱', '📱', '☎️', '📟', '📠', '🔋', '🔌', '💡',
      '🔦', '🕯', '🪔', '💴', '💵', '💶', '💷', '🪙', '💰', '💳', '💎', '⚖️',
      '📦', '📫', '📬', '📮', '📝', '📁', '📂', '📅', '📆', '📊', '📈', '📉',
    ],
  },
  {
    name: 'Symbols & Indicators',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕',
      '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉', '☸️',
      '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈️', '♉️', '♊️', '♋️', '♌️',
      '✅', '☑️', '✔️', '❌', '❎', '➕', '➖', '➗', '🟰', '❓', '❔', '❗️',
      '⚠️', '⛔️', '🚫', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫️', '⚪️', '🟤',
    ],
  },
];

export const InsertEmojiModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor } = useViewer();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredData = useMemo(() => {
    let list = EMOJI_DATA;
    if (selectedCategory !== 'All') {
      list = list.filter((c) => c.name === selectedCategory);
    }
    if (!search.trim()) return list;

    const q = search.toLowerCase();
    return list
      .map((c) => ({
        ...c,
        emojis: c.emojis.filter((emoji) => emoji.includes(q) || c.name.toLowerCase().includes(q)),
      }))
      .filter((c) => c.emojis.length > 0);
  }, [search, selectedCategory]);

  if (activeModal !== 'emoji') return null;

  const handleSelectEmoji = (emoji: string) => {
    insertTextAtCursor(emoji);
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none p-4">
      <div className="bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2b3140] rounded-none shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-[#262c3a]">
          <div className="flex items-center space-x-2 text-gray-800 dark:text-gray-100 font-semibold text-sm">
            <Smile className="w-4 h-4 stroke-[1.75] text-blue-600 dark:text-blue-400" />
            <span>Insert Emoji</span>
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
              placeholder="Search emojis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 outline-none"
              autoFocus
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1 px-4 py-2 border-b border-gray-100 dark:border-[#202530] overflow-x-auto scrollbar-none text-[11px]">
          {['All', ...EMOJI_DATA.map((c) => c.name)].map((cat) => (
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

        {/* Emoji Grid */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4 max-h-[360px]">
          {filteredData.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400 dark:text-gray-500">
              No emojis found matching "{search}"
            </div>
          ) : (
            filteredData.map((category) => (
              <div key={category.name}>
                <h4 className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                  {category.name}
                </h4>
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5">
                  {category.emojis.map((emoji, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectEmoji(emoji)}
                      className="w-9 h-9 flex items-center justify-center text-xl rounded-sm hover:bg-blue-50 dark:hover:bg-[#262c3a] hover:scale-125 transition-transform cursor-pointer"
                      title={emoji}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-gray-200 dark:border-[#262c3a] bg-gray-50/50 dark:bg-[#14161d] flex justify-end">
          <button
            onClick={() => setActiveModal(null)}
            className="px-3 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#252b38] rounded-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
