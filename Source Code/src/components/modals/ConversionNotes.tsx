import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import type { ConversionWarning } from '../../services/conversion';

/** What the conversion could not keep exactly */
export const ConversionNotes: React.FC<{ warnings: ConversionWarning[] }> = ({ warnings }) => (
  <ul className="space-y-1.5 max-h-40 overflow-y-auto">
    {warnings.map((w) => {
      const Icon = w.severity === 'warning' ? AlertTriangle : Info;
      return (
        <li key={w.id} className="flex gap-2">
          <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${w.severity === 'warning' ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400'}`} />
          <span>
            <strong className="font-semibold text-neutral-900 dark:text-neutral-100">{w.feature}</strong>
            {w.line && <span className="text-muted"> (line {w.line})</span>}: {w.message}
          </span>
        </li>
      );
    })}
  </ul>
);
