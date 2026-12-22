import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ActiveModalType } from '../../types';
import { AddCommentModal } from '../comments/AddCommentModal';
import { PackageManagerModal } from '../packages/PackageManagerModal';
import { AddReferenceModal } from '../references/AddReferenceModal';
import { InsertReferenceModal } from '../references/InsertReferenceModal';
import { SearchBar } from '../search/SearchBar';
import { CommandPaletteModal } from './CommandPaletteModal';
import { ConvertDocumentModal } from './ConvertDocumentModal';
import { GoToLineModal } from './GoToLineModal';
import { InsertCalloutModal } from './InsertCalloutModal';
import { InsertEmojiModal } from './InsertEmojiModal';
import { InsertImageModal } from './InsertImageModal';
import { InsertLinkModal } from './InsertLinkModal';
import { InsertMathModal } from './InsertMathModal';
import { InsertSymbolModal } from './InsertSymbolModal';
import { InsertTableModal } from './InsertTableModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { SettingsModal } from './SettingsModal';
import { VersionHistoryModal } from './VersionHistoryModal';

const MODALS: Record<NonNullable<ActiveModalType>, React.FC> = {
  table: InsertTableModal,
  image: InsertImageModal,
  math: InsertMathModal,
  callout: InsertCalloutModal,
  link: InsertLinkModal,
  emoji: InsertEmojiModal,
  symbol: InsertSymbolModal,
  reference: InsertReferenceModal,
  'reference-detail': AddReferenceModal,
  packages: PackageManagerModal,
  versionHistory: VersionHistoryModal,
  shortcuts: KeyboardShortcutsModal,
  convert: ConvertDocumentModal,
  commandPalette: CommandPaletteModal,
  goToLine: GoToLineModal,
};

/** Mounts whichever dialog is open */
export const ModalHost: React.FC = () => {
  const { activeModal, isSearchOpen, isHomeOpen, isSettingsOpen, activeCommentTarget } = useViewer();
  const ActiveModal = activeModal && MODALS[activeModal];

  return (
    <>
      {isSearchOpen && !isHomeOpen && <SearchBar />}
      {isSettingsOpen && <SettingsModal />}
      {activeCommentTarget && <AddCommentModal />}
      {ActiveModal && <ActiveModal />}
    </>
  );
};
