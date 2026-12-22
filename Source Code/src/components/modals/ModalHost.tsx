import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ActiveModalType } from '../../types';
import { AddCommentModal } from '../comments/AddCommentModal';
import { SearchBar } from '../search/SearchBar';
import { AddReferenceMaterialModal } from './AddReferenceMaterialModal';
import { CommandPaletteModal } from './CommandPaletteModal';
import { ConvertDocumentModal } from './ConvertDocumentModal';
import { GoToLineModal } from './GoToLineModal';
import { InsertCalloutModal } from './InsertCalloutModal';
import { InsertEmojiModal } from './InsertEmojiModal';
import { InsertImageModal } from './InsertImageModal';
import { InsertLinkModal } from './InsertLinkModal';
import { InsertMathModal } from './InsertMathModal';
import { InsertReferenceModal } from './InsertReferenceModal';
import { InsertSymbolModal } from './InsertSymbolModal';
import { InsertTableModal } from './InsertTableModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { PackageManagerModal } from './PackageManagerModal';
import { ProjectSettingsModal } from './ProjectSettingsModal';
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
  'reference-detail': AddReferenceMaterialModal,
  packages: PackageManagerModal,
  projectSettings: ProjectSettingsModal,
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
