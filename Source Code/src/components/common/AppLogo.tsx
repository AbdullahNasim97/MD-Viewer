import React from 'react';

interface AppLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 24,
  showText = true,
}) => {
  return (
    <div className={`flex items-center space-x-2 select-none ${className}`}>
      {/* Radiant Lumina SVG Monogram */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
      >
        <defs>
          <linearGradient id="luminaAppBgGrad" x1="12" y1="12" x2="116" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F4C81" />
            <stop offset="48%" stopColor="#0078D4" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="luminaSpecularGrad" x1="20" y1="16" x2="108" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="luminaSheetGrad" x1="36" y1="28" x2="92" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* App Tile Base with Clean Modern Desktop Corners */}
        <rect x="12" y="12" width="104" height="104" rx="4" fill="url(#luminaAppBgGrad)" />
        <rect x="13" y="13" width="102" height="102" rx="3" fill="none" stroke="url(#luminaSpecularGrad)" strokeWidth="2" />

        {/* Folded Origami Document Facet */}
        <path d="M40 32H74L92 50V96H40V32Z" fill="url(#luminaSheetGrad)" />
        <path d="M74 32V50H92L74 32Z" fill="#FFFFFF" fillOpacity="0.55" />

        {/* Stylized L-Stylus Path (Pure Crisp Vectors) */}
        <path d="M44 38V88H86" fill="none" stroke="#FFFFFF" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Markdown Chevron / Scribe Accent */}
        <path d="M54 62L66 74L78 62" fill="none" stroke="#BAE6FD" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

        {/* Pen Nib Diamond Point Accent */}
        <circle cx="66" cy="88" r="4.5" fill="#38BDF8" />

        {/* Radiant Lumina Apex Star */}
        <path d="M92 20L94.5 26.5L101 29L94.5 31.5L92 38L89.5 31.5L83 29L89.5 26.5L92 20Z" fill="#FDE047" />
      </svg>

      {/* Radiant Brand Wordmark */}
      {showText && (
        <div className="flex items-center space-x-1 tracking-tight">
          <span className="font-bold text-sm text-neutral-900 dark:text-white tracking-tight">
            Lumina
          </span>
        </div>
      )}
    </div>
  );
};
