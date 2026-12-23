import React from 'react';

const LETTER =
  'M32 28H66V34C58 34.6 56 36.5 56 43V88C56 91 57.5 92 61 92H70C82 92 88 86 92 74L98 75L95 100H32V94C40 93.4 42 91.5 42 85V43C42 36.5 40 34.6 32 34Z';

/** The mark (a serif L beside lines of text, as in public/logo.svg) and the name */
export const AppLogo: React.FC = () => (
  <span className="flex items-center gap-2 select-none">
    <svg aria-hidden="true" viewBox="0 0 128 128" className="w-[18px] h-[18px] shrink-0">
      <rect x="6" y="6" width="116" height="116" rx="22" fill="#23476d" />
      <path d={LETTER} fill="#fdfbf6" />
      <path d="M68 36H98M68 49H98M68 62H86" stroke="#94b2d3" strokeWidth="6" />
    </svg>
    <span className="font-serif text-[15px] font-bold leading-none text-ink">Lumina</span>
  </span>
);
