import React from 'react';
import { FileCode2, Heading1, Heading2, Heading3, Quote } from 'lucide-react';
import { IconButton } from '../../ui/IconButton';

export interface ModeAndHeadingControlsProps {
  isLatex: boolean;
  onConvertClick: () => void;
  onApplyHeading: (level: number | 'p' | 'quote') => void;
}

export const ModeAndHeadingControls: React.FC<ModeAndHeadingControlsProps> = ({
  isLatex,
  onConvertClick,
  onApplyHeading,
}) => {
  return (
    <div className="flex items-center space-x-1 shrink-0">
      {/* Language Mode / Convert Pill (Ctrl+K M) */}
      <button
        onClick={onConvertClick}
        className="flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700/60 cursor-pointer shrink-0"
        title="Change Language Mode / Convert Document (Ctrl+K M)"
      >
        <FileCode2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
        <span className="uppercase tracking-wider">{isLatex ? 'LaTeX' : 'Markdown'}</span>
      </button>

      <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5 shrink-0" />

      {/* Headings */}
      <div className="flex items-center space-x-0.5 shrink-0">
        <IconButton
          icon={<Heading1 className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => onApplyHeading(1)}
          tooltip="Heading 1"
        />
        <IconButton
          icon={<Heading2 className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => onApplyHeading(2)}
          tooltip="Heading 2"
        />
        <IconButton
          icon={<Heading3 className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => onApplyHeading(3)}
          tooltip="Heading 3"
        />
        <IconButton
          icon={<Quote className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => onApplyHeading('quote')}
          tooltip="Quote Block"
        />
      </div>
    </div>
  );
};
