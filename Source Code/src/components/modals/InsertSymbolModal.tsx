import React, { useState } from 'react';
import { Omega } from 'lucide-react';
import { SYMBOLS } from '../../data/symbols';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { ModalDialog } from '../ui/ModalDialog';
import { TextInput } from '../ui/TextInput';
import { GlyphGrid } from './GlyphGrid';

export const InsertSymbolModal: React.FC = () => {
  const { close, insert } = useInsertDialog();
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();

  const groups = SYMBOLS.map(({ category, symbols }) => ({
    category,
    glyphs: symbols
      .filter(([char, name]) => `${char} ${name}`.toLowerCase().includes(wanted))
      .map(([char, name]) => ({ char, name })),
  })).filter((group) => group.glyphs.length > 0);

  return (
    <ModalDialog isOpen title="Insert symbol" icon={<Omega className="w-4 h-4" />} onClose={close}>
      <div className="space-y-4">
        <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, such as arrow or alpha" aria-label="Search symbols" autoFocus />
        {groups.map((group) => <GlyphGrid key={group.category} title={group.category} glyphs={group.glyphs} onSelect={insert} />)}
        {groups.length === 0 && <p className="py-8 text-center text-muted">No symbol matches “{query}”.</p>}
      </div>
    </ModalDialog>
  );
};
