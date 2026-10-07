import React, { useState } from 'react';
import { Bold, Italic, Underline, Strikethrough, Code, Highlighter } from 'lucide-react';
import { IconButton } from '../../ui/IconButton';
import { Popover } from '../../ui/Popover';

export interface InlineFormatControlsProps {
  onApplyBold: () => void;
  onApplyItalic: () => void;
  onApplyUnderline: () => void;
  onApplyStrikethrough: () => void;
  onApplyCode: () => void;
  onApplyHighlight: (color: string) => void;
}

const HIGHLIGHT_COLORS = [
  { name: 'Yellow', color: '#fef08a' },
  { name: 'Green', color: '#bbf7d0' },
  { name: 'Blue', color: '#bfdbfe' },
  { name: 'Pink', color: '#fbcfe8' },
  { name: 'Purple', color: '#e9d5ff' },
];

export const InlineFormatControls: React.FC<InlineFormatControlsProps> = ({
  onApplyBold,
  onApplyItalic,
  onApplyUnderline,
  onApplyStrikethrough,
  onApplyCode,
  onApplyHighlight,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);

  return (
    <div className="flex items-center space-x-0.5 shrink-0">
      <IconButton
        icon={<Bold className="w-3.5 h-3.5 stroke-[2.2]" />}
        size="xs"
        onClick={onApplyBold}
        tooltip="Bold (Ctrl+B)"
      />
      <IconButton
        icon={<Italic className="w-3.5 h-3.5" />}
        size="xs"
        onClick={onApplyItalic}
        tooltip="Italic (Ctrl+I)"
      />
      <IconButton
        icon={<Underline className="w-3.5 h-3.5" />}
        size="xs"
        onClick={onApplyUnderline}
        tooltip="Underline (Ctrl+U)"
      />
      <IconButton
        icon={<Strikethrough className="w-3.5 h-3.5" />}
        size="xs"
        onClick={onApplyStrikethrough}
        tooltip="Strikethrough"
      />
      <IconButton
        icon={<Code className="w-3.5 h-3.5" />}
        size="xs"
        onClick={onApplyCode}
        tooltip="Inline Code"
      />

      {/* Highlight Color Picker */}
      <div className="relative inline-flex items-center">
        <IconButton
          icon={<Highlighter className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => setShowColorPicker((prev) => !prev)}
          tooltip="Highlight Color"
        />
        <Popover
          isOpen={showColorPicker}
          onClose={() => setShowColorPicker(false)}
          align="left"
          className="flex items-center space-x-1.5 p-1.5"
        >
          {HIGHLIGHT_COLORS.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                onApplyHighlight(item.color);
                setShowColorPicker(false);
              }}
              title={item.name}
              style={{ backgroundColor: item.color }}
              className="w-5 h-5 rounded-full border border-neutral-300 dark:border-neutral-600 hover:scale-110 transition-transform cursor-pointer shadow-xs"
            />
          ))}
        </Popover>
      </div>
    </div>
  );
};
