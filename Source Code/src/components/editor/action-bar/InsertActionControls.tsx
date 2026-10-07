import React from 'react';
import { List, ListOrdered, CheckSquare, Table, Sigma, Link, Image as ImageIcon, Smile } from 'lucide-react';
import { IconButton } from '../../ui/IconButton';

export interface InsertActionControlsProps {
  isLatex: boolean;
  onInsertList: (type: 'bullet' | 'ordered' | 'task') => void;
  onOpenModal: (modal: 'table' | 'math' | 'link' | 'image' | 'emoji') => void;
}

export const InsertActionControls: React.FC<InsertActionControlsProps> = ({
  isLatex,
  onInsertList,
  onOpenModal,
}) => {
  return (
    <div className="flex items-center space-x-0.5 shrink-0">
      <IconButton
        icon={<List className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onInsertList('bullet')}
        tooltip="Bullet List"
      />
      <IconButton
        icon={<ListOrdered className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onInsertList('ordered')}
        tooltip="Numbered List"
      />
      {!isLatex && (
        <IconButton
          icon={<CheckSquare className="w-3.5 h-3.5" />}
          size="xs"
          onClick={() => onInsertList('task')}
          tooltip="Task List"
        />
      )}
      <IconButton
        icon={<Table className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onOpenModal('table')}
        tooltip="Insert Table"
      />
      <IconButton
        icon={<Sigma className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onOpenModal('math')}
        tooltip="Insert Math Formula"
      />
      <IconButton
        icon={<Link className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onOpenModal('link')}
        tooltip="Insert Hyperlink"
      />
      <IconButton
        icon={<ImageIcon className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onOpenModal('image')}
        tooltip="Insert Image"
      />
      <IconButton
        icon={<Smile className="w-3.5 h-3.5" />}
        size="xs"
        onClick={() => onOpenModal('emoji')}
        tooltip="Insert Emoji"
      />
    </div>
  );
};
