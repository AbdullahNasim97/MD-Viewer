import React from 'react';
import { FileText, FileCode, Sparkles } from 'lucide-react';
import { TemplateItem } from '../../utils/templates';

export interface TemplateCardProps {
  template: TemplateItem;
  onSelect: (template: TemplateItem) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect }) => {
  const isLatex = template.category === 'academic' || template.name.toLowerCase().includes('latex');

  return (
    <div
      onClick={() => onSelect(template)}
      className="p-4 rounded-lg border border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#151821] hover:border-blue-500/50 hover:shadow-md transition-all text-left flex flex-col justify-between cursor-pointer group select-none"
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="w-7 h-7 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 group-hover:scale-105 transition-transform">
            {isLatex ? (
              <FileCode className="w-3.5 h-3.5 text-purple-500" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-blue-500" />
            )}
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
            {template.category}
          </span>
        </div>
        <h4 className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {template.name}
        </h4>
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2">
          {template.description || 'Pre-configured document template ready to customize.'}
        </p>
      </div>

      <div className="mt-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-[10px] text-blue-600 dark:text-blue-400 flex items-center space-x-1 font-medium">
        <Sparkles className="w-3 h-3" />
        <span>Use Template</span>
      </div>
    </div>
  );
};
