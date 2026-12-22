import React from 'react';
import { Smile } from 'lucide-react';
import { EMOJI } from '../../data/emoji';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { ModalDialog } from '../ui/ModalDialog';
import { GlyphGrid } from './GlyphGrid';

export const InsertEmojiModal: React.FC = () => {
  const { close, insert } = useInsertDialog();
  return (
    <ModalDialog isOpen title="Insert emoji" subtitle="Press Win + . in the editor to search emoji by name" icon={<Smile className="w-4 h-4" />} onClose={close}>
      <div className="space-y-4">
        {Object.entries(EMOJI).map(([category, characters]) => (
          <GlyphGrid key={category} title={category} glyphs={characters.split(' ').map((char) => ({ char }))} onSelect={insert} />
        ))}
      </div>
    </ModalDialog>
  );
};
