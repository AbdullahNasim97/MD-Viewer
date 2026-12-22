import React from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { LatexPackage, packageLine } from '../../latex/packages';
import { openExternalLink } from '../../utils/openExternalLink';
import { Button } from '../ui/Button';

interface PackageRowProps {
  pkg: LatexPackage;
  isLoaded: boolean;
  onAdd: () => void;
  onRemove: () => void;
}

export const PackageRow: React.FC<PackageRowProps> = ({ pkg, isLoaded, onAdd, onRemove }) => (
  <li className="flex items-start gap-3 py-2.5">
    <details className="flex-1 min-w-0">
      <summary className="cursor-pointer">
        <code className="font-bold text-neutral-900 dark:text-neutral-100">{pkg.name}</code>
        <span className="ml-2">{pkg.description}</span>
      </summary>
      <div className="mt-1.5 pl-4 space-y-1.5 text-muted">
        <p>{pkg.details}</p>
        <code className="block select-text">{packageLine(pkg)}</code>
        <button
          type="button"
          onClick={() => openExternalLink(`https://ctan.org/pkg/${pkg.ctanName ?? pkg.name}`)}
          className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 hover:underline"
        >
          Documentation on CTAN <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </details>
    {isLoaded ? (
      <Button size="xs" variant="outline" icon={<X className="w-3 h-3" />} onClick={onRemove} aria-label={`Remove ${pkg.name}`}>Remove</Button>
    ) : (
      <Button size="xs" icon={<Plus className="w-3 h-3" />} onClick={onAdd} aria-label={`Add ${pkg.name}`}>Add</Button>
    )}
  </li>
);
