import React, { useMemo, useState } from 'react';
import { Package } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { useViewer } from '../../context/ViewerContext';
import { addPackage, LATEX_PACKAGES, listPackages, PACKAGE_CATEGORIES, removePackage } from '../../latex/packages';
import { FilterPills } from '../ui/FilterPills';
import { ModalDialog } from '../ui/ModalDialog';
import { TextInput } from '../ui/TextInput';
import { PackageRow } from './PackageRow';

const FILTERS = ['All', ...PACKAGE_CATEGORIES] as const;

export const PackageManagerModal: React.FC = () => {
  const { updateActiveContent } = useViewer();
  const { activeDocument: { content }, close } = useInsertDialog();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const loaded = useMemo(() => listPackages(content), [content]);

  const wanted = query.trim().toLowerCase();
  const shown = LATEX_PACKAGES.filter(
    (pkg) => (filter === 'All' || pkg.category === filter) && `${pkg.name} ${pkg.description} ${pkg.details}`.toLowerCase().includes(wanted)
  );

  return (
    <ModalDialog isOpen size="lg" title="LaTeX packages" subtitle="Adds or removes \usepackage lines at the top of the document" icon={<Package className="w-4 h-4" />} onClose={close}>
      <div className="space-y-3">
        <TextInput autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search packages, such as tables or margins" aria-label="Search packages" />
        <FilterPills label="Category" options={FILTERS} value={filter} onChange={setFilter} />
        <ul className="divide-y divide-neutral-200 dark:divide-line">
          {shown.map((pkg) => (
            <PackageRow
              key={pkg.name}
              pkg={pkg}
              isLoaded={loaded.has(pkg.name.toLowerCase())}
              onAdd={() => updateActiveContent(addPackage(content, pkg))}
              onRemove={() => updateActiveContent(removePackage(content, pkg.name))}
            />
          ))}
        </ul>
        {shown.length === 0 && <p className="py-8 text-center text-muted">No package matches.</p>}
      </div>
    </ModalDialog>
  );
};
