import React from 'react';

export interface Glyph {
  char: string;
  name?: string;
}

interface GlyphGridProps {
  title: string;
  glyphs: Glyph[];
  onSelect: (char: string) => void;
}

/** A titled group of characters to click */
export const GlyphGrid: React.FC<GlyphGridProps> = ({ title, glyphs, onSelect }) => (
  <section>
    <h3 className="mb-1.5 font-semibold text-muted">{title}</h3>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1">
      {glyphs.map(({ char, name }) => (
        <button
          key={char}
          type="button"
          title={name}
          aria-label={name ?? char}
          onClick={() => onSelect(char)}
          className="h-9 rounded text-lg leading-none text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-hover focus-visible:ring-2 focus-visible:ring-blue-500/60 outline-none"
        >
          {char}
        </button>
      ))}
    </div>
  </section>
);
