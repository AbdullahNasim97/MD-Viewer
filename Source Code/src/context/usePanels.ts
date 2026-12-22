import { useCallback, useRef, useState } from 'react';
import { ActiveModalType, RightPanelTab, ViewMode } from '../types';

/** Which views, panels and dialogs are open */
export function usePanels() {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isHomeOpen, setIsHomeOpen] = useState(false);
  // A small window needs the room for the document
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(() => window.innerWidth >= 1200);
  const [rightPanelTab, setRightPanelTab] = useState<RightPanelTab>('outline');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isReplaceOpen, setIsReplaceOpen] = useState(false);

  /** Set by Split Studio while it is mounted, so commands can trigger a recompile */
  const recompileRef = useRef<(() => void) | null>(null);

  const showInspectorTab = useCallback((tab: RightPanelTab) => {
    setRightPanelTab(tab);
    setIsRightPanelOpen(true);
  }, []);

  const openSearch = useCallback((withReplace = false) => {
    setIsSearchOpen(true);
    setIsReplaceOpen(withReplace);
  }, []);

  return {
    viewMode,
    setViewMode,
    isHomeOpen,
    setIsHomeOpen,
    isRightPanelOpen,
    setIsRightPanelOpen,
    rightPanelTab,
    setRightPanelTab,
    showInspectorTab,
    isSettingsOpen,
    setIsSettingsOpen,
    activeModal,
    setActiveModal,
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,
    isReplaceOpen,
    setIsReplaceOpen,
    openSearch,
    recompileRef,
  };
}
