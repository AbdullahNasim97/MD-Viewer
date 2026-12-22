import React from 'react';
import { HIGHLIGHT_COLORS, HighlightColor } from '../../../utils/highlightColors';

export const ColorSwatches: React.FC<{ onSelect: (color: HighlightColor) => void }> = ({ onSelect }) => (
  <>
    {HIGHLIGHT_COLORS.map((color) => (
      <button
        key={color.name}
        onClick={() => onSelect(color)}
        title={color.name}
        aria-label={`${color.name} highlight`}
        style={{ backgroundColor: color.hex }}
        className="w-5 h-5 shrink-0 rounded-full border border-neutral-400 hover:scale-110 transition-transform"
      />
    ))}
  </>
);
