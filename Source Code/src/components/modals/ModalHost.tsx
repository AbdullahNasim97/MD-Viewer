import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { InsertTableModal } from './InsertTableModal';
import { InsertImageModal } from './InsertImageModal';
import { InsertMathModal } from './InsertMathModal';
import { InsertCalloutModal } from './InsertCalloutModal';
import { InsertLinkModal } from './InsertLinkModal';
import { InsertEmojiModal } from './InsertEmojiModal';
import { InsertSymbolModal } from './InsertSymbolModal';
import { InsertReferenceModal } from './InsertReferenceModal';
import { AddReferenceMaterialModal } from './AddReferenceMaterialModal';
import { PackageManagerModal } from './PackageManagerModal';
import { ProjectSettingsModal } from './ProjectSettingsModal';
import { VersionHistoryModal } from './VersionHistoryModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { ConvertDocumentModal } from './ConvertDocumentModal';
import { CommandPaletteModal } from './CommandPaletteModal';
import { SettingsModal } from '../SettingsModal';
import { SearchBar } from '../SearchBar';
import { AddCommentModal } from '../AddCommentModal';

/**
 * Unified ModalHost
 * Orchestrates and conditionally mounts all application modal dialogs and overlays
 * based on activeModal, isSearchOpen, isSettingsOpen, and activeCommentTarget.
 */
export const ModalHost: React.FC = () => {
  const { activeModal, isSearchOpen, isSettingsOpen, activeCommentTarget } = useViewer();

  return (
    <>
      {/* Global In-Document Search & Replace Bar */}
      {isSearchOpen && <SearchBar />}

      {/* Global Viewer Preferences & Settings Modal */}
      {isSettingsOpen && <SettingsModal />}

      {/* Inline Document Comment / Annotation Modal */}
      {activeCommentTarget !== null && <AddCommentModal />}

      {/* Contextual Active Dialogs */}
      {activeModal === 'table' && <InsertTableModal />}
      {activeModal === 'image' && <InsertImageModal />}
      {activeModal === 'math' && <InsertMathModal />}
      {activeModal === 'callout' && <InsertCalloutModal />}
      {activeModal === 'link' && <InsertLinkModal />}
      {activeModal === 'emoji' && <InsertEmojiModal />}
      {activeModal === 'symbol' && <InsertSymbolModal />}
      {activeModal === 'reference' && <InsertReferenceModal />}
      {activeModal === 'reference-detail' && <AddReferenceMaterialModal />}
      {activeModal === 'packages' && <PackageManagerModal />}
      {activeModal === 'projectSettings' && <ProjectSettingsModal />}
      {activeModal === 'versionHistory' && <VersionHistoryModal />}
      {activeModal === 'shortcuts' && <KeyboardShortcutsModal />}
      {activeModal === 'convert' && <ConvertDocumentModal />}
      {activeModal === 'commandPalette' && <CommandPaletteModal />}
    </>
  );
};
