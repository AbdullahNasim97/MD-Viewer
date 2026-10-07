import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import {
  ContextMenuItem,
  ContextMenuPosition,
  ContextMenuProviderContext,
  inspectTableContext,
  spellCheckService,
  getContextMenuItems,
} from '../services/contextMenu';
import { commandRegistry } from '../services/keybindings/commandRegistry';

/**
 * Calculates pixel coordinates of caret in textarea for keyboard invocation
 */
function getCaretScreenCoordinates(textarea: HTMLTextAreaElement, position: number): { top: number; left: number } {
  try {
    const rect = textarea.getBoundingClientRect();
    const computed = window.getComputedStyle(textarea);
    const div = document.createElement('div');
    const properties = [
      'direction', 'boxSizing', 'overflowX', 'overflowY',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'borderStyle', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
      'fontSizeAdjust', 'lineHeight', 'fontFamily', 'textAlign', 'textTransform',
      'textIndent', 'textDecoration', 'letterSpacing', 'wordSpacing', 'tabSize',
    ];

    properties.forEach((prop) => {
      (div.style as any)[prop] = (computed as any)[prop];
    });

    div.style.position = 'absolute';
    div.style.visibility = 'hidden';
    div.style.whiteSpace = textarea.wrap === 'off' ? 'pre' : 'pre-wrap';
    div.style.wordBreak = 'break-word';
    div.style.overflowWrap = 'break-word';
    div.style.width = `${textarea.clientWidth}px`;

    div.textContent = textarea.value.substring(0, position);
    const span = document.createElement('span');
    span.textContent = textarea.value.substring(position) || '.';
    div.appendChild(span);
    document.body.appendChild(div);

    const top = rect.top + span.offsetTop - textarea.scrollTop;
    const left = rect.left + span.offsetLeft - textarea.scrollLeft;
    document.body.removeChild(div);

    return { top: Math.max(20, top), left: Math.max(20, left) };
  } catch {
    const rect = textarea.getBoundingClientRect();
    return { top: rect.top + 40, left: rect.left + 40 };
  }
}

export const ContextMenu: React.FC = () => {
  const {
    activeDocument,
    updateActiveContent,
    insertTextAtCursor,
    saveCurrentDocument,
    canUndo,
    canRedo,
    undo,
    redo,
    setIsSearchOpen,
    viewMode,
    setViewMode,
    zoomLevel,
    setZoomLevel,
    setActiveModal,
    editorTextareaRef,
    setActiveCommentTarget,
  } = useViewer();

  const [position, setPosition] = useState<ContextMenuPosition | null>(null);
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  const menuRef = useRef<HTMLDivElement>(null);
  const submenuTimeoutRef = useRef<number | null>(null);

  const closeMenu = useCallback(() => {
    setPosition(null);
    setActiveSubmenuId(null);
    setFocusedIndex(-1);
  }, []);

  // Compute Context Menu Descriptors based on state
  const isLatex = isLatexDocument(activeDocument);
  const textarea = editorTextareaRef?.current || null;

  let hasSelection = false;
  let selectedText = '';
  let cursorPosition = 0;

  if (textarea) {
    cursorPosition = textarea.selectionStart;
    hasSelection = textarea.selectionStart !== textarea.selectionEnd;
    selectedText = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
  } else {
    const winSel = window.getSelection()?.toString() || '';
    hasSelection = winSel.trim().length > 0;
    selectedText = winSel;
  }

  const tableInfo = inspectTableContext(activeDocument?.content || '', cursorPosition);
  const spellingInfo = spellCheckService.inspectWordAtCursor(activeDocument?.content || '', cursorPosition);

  const providerContext: ContextMenuProviderContext = {
    activeDocument,
    editorTextarea: textarea,
    hasSelection,
    selectedText,
    cursorPosition,
    isLatex,
    tableInfo,
    spellingInfo,
    closeMenu,
    insertTextAtCursor,
    updateActiveContent,
    setActiveModal,
    dispatchCommand: (cmdId: string) =>
      commandRegistry.dispatch(cmdId, {
        editorTextarea: textarea,
        activeDocument: activeDocument as any,
        updateActiveContent,
        insertTextAtCursor,
        saveCurrentDocument,
        openWorkspaceFolder: async () => {},
        openDocument: () => {},
        createNewDocument: () => {},
        closeTab: () => {},
        closeOtherTabs: () => {},
        undo,
        redo,
        setActiveModal,
        setIsSearchOpen,
        setViewMode,
        setIsRightPanelOpen: () => {},
        setRightPanelTab: () => {},
        setZoomLevel,
        exportToPdf: async () => {},
      }),
    canUndo,
    canRedo,
    undo,
    redo,
    saveCurrentDocument,
    setIsSearchOpen,
    viewMode,
    setViewMode,
    zoomLevel,
    setZoomLevel,
    setActiveCommentTarget,
  };

  const menuItems = getContextMenuItems(providerContext);

  // Clamp positioning to keep menu inside viewport
  const clampPosition = useCallback((rawX: number, rawY: number) => {
    const menuWidth = 240;
    const estimatedHeight = 380;
    let x = rawX;
    let y = rawY;

    if (x + menuWidth > window.innerWidth - 12) {
      x = Math.max(12, window.innerWidth - menuWidth - 12);
    }
    if (y + estimatedHeight > window.innerHeight - 12) {
      y = Math.max(12, window.innerHeight - estimatedHeight - 12);
    }

    return { x: Math.max(12, x), y: Math.max(12, y) };
  }, []);

  // Global ContextMenu & Keyboard Listeners (Shift+F10 / Menu key)
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const pos = clampPosition(e.clientX, e.clientY);
      setPosition(pos);
      setActiveSubmenuId(null);
      setFocusedIndex(-1);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Shift+F10 or ContextMenu / Menu key
      if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu' || e.key === 'Menu') {
        e.preventDefault();
        if (textarea && document.activeElement === textarea) {
          const coords = getCaretScreenCoordinates(textarea, textarea.selectionStart);
          const pos = clampPosition(coords.left, coords.top);
          setPosition(pos);
        } else {
          setPosition({ x: window.innerWidth / 3, y: window.innerHeight / 3 });
        }
        setActiveSubmenuId(null);
        setFocusedIndex(0);
        return;
      }

      if (!position) return;

      // 2. Escape closes menu
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }

      // 3. Arrow navigation
      const actionableItems = menuItems.filter((item) => !item.isRow);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % actionableItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev <= 0 ? actionableItems.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        if (focusedIndex >= 0 && actionableItems[focusedIndex]?.submenu) {
          e.preventDefault();
          setActiveSubmenuId(actionableItems[focusedIndex].id);
        }
      } else if (e.key === 'ArrowLeft') {
        if (activeSubmenuId) {
          e.preventDefault();
          setActiveSubmenuId(null);
        }
      } else if (e.key === 'Enter') {
        if (focusedIndex >= 0 && actionableItems[focusedIndex]) {
          const item = actionableItems[focusedIndex];
          if (item.submenu) {
            setActiveSubmenuId(item.id);
          } else if (item.action) {
            e.preventDefault();
            item.action();
            closeMenu();
          }
        }
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };

    const handleScrollOrBlur = () => {
      closeMenu();
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScrollOrBlur, true);
    window.addEventListener('blur', handleScrollOrBlur);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScrollOrBlur, true);
      window.removeEventListener('blur', handleScrollOrBlur);
    };
  }, [position, focusedIndex, activeSubmenuId, menuItems, textarea, clampPosition, closeMenu]);

  if (!position) return null;

  return (
    <div
      ref={menuRef}
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className="fixed z-50 w-64 bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2b3140] shadow-2xl py-1 text-xs text-gray-700 dark:text-gray-200 select-none animate-fadeIn rounded-md overflow-visible"
    >
      {/* File Context Header */}
      {activeDocument && (
        <div className="px-3 py-1.5 border-b border-gray-200 dark:border-[#262c3a] mb-1 bg-gray-50/50 dark:bg-[#15171e]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-900 dark:text-white truncate max-w-[170px]" title={activeDocument.name}>
              {activeDocument.name}
            </span>
            <span className="text-[9px] uppercase font-bold tracking-wider text-blue-500">
              {isLatex ? 'LaTeX' : 'Markdown'}
            </span>
          </div>
        </div>
      )}

      {/* Render Menu Items */}
      {menuItems.map((item, idx) => {
        // A. Horizontal Icon Toolbar Row (e.g. Quick Formatting)
        if (item.isRow && item.items) {
          return (
            <div key={item.id} className="px-1.5 py-1 flex items-center justify-between gap-0.5 border-b border-gray-200 dark:border-[#262c3a] mb-1 bg-gray-50/80 dark:bg-[#13161c]">
              {item.items.map((subItem) => (
                <button
                  key={subItem.id}
                  onClick={subItem.action}
                  title={subItem.shortcut ? `${subItem.label} (${subItem.shortcut})` : subItem.label}
                  className="p-1.5 rounded hover:bg-blue-100 dark:hover:bg-[#282f3d] hover:text-blue-600 dark:hover:text-blue-400 text-gray-700 dark:text-gray-200 transition-colors"
                >
                  {subItem.icon}
                </button>
              ))}
            </div>
          );
        }

        // B. Standard Item with Submenu or Direct Action
        const isHoveredSubmenu = activeSubmenuId === item.id;
        const isFocused = focusedIndex === idx;

        return (
          <React.Fragment key={item.id}>
            {item.dividerBefore && <div className="h-px bg-gray-200 dark:bg-[#262c3a] my-1" />}
            <div
              className="relative"
              onMouseEnter={() => {
                if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
                if (item.submenu) setActiveSubmenuId(item.id);
                else setActiveSubmenuId(null);
              }}
              onMouseLeave={() => {
                if (item.submenu) {
                  submenuTimeoutRef.current = window.setTimeout(() => {
                    setActiveSubmenuId(null);
                  }, 250);
                }
              }}
            >
              <button
                onClick={() => {
                  if (item.action) item.action();
                }}
                disabled={item.enabled === false}
                className={`w-full flex items-center justify-between px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-[#232834] hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-40 disabled:hover:bg-transparent ${
                  isFocused ? 'bg-blue-50 dark:bg-[#232834] text-blue-600 dark:text-blue-400 font-medium' : ''
                }`}
              >
                <div className="flex items-center space-x-2">
                  {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </div>
                <div className="flex items-center space-x-1">
                  {item.shortcut && (
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                      {item.shortcut}
                    </span>
                  )}
                  {item.submenu && <ChevronRight className="w-3 h-3 text-gray-400" />}
                </div>
              </button>

              {/* Flyout Submenu */}
              {item.submenu && isHoveredSubmenu && (
                <div
                  onMouseEnter={() => {
                    if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
                  }}
                  className={`absolute z-50 w-56 bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2b3140] shadow-2xl py-1 rounded-md top-0 ${
                    position.x + 240 + 224 > window.innerWidth - 12 ? 'right-full mr-1' : 'left-full ml-1'
                  }`}
                >
                  {item.submenu.map((sub) => (
                    <React.Fragment key={sub.id}>
                      {sub.dividerBefore && <div className="h-px bg-gray-200 dark:bg-[#262c3a] my-1" />}
                      <button
                        onClick={() => {
                          if (sub.action) sub.action();
                        }}
                        disabled={sub.enabled === false}
                        className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-[#232834] hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-40"
                      >
                        <div className="flex items-center space-x-2">
                          {sub.icon && <span className="flex-shrink-0">{sub.icon}</span>}
                          <span className="truncate">{sub.label}</span>
                        </div>
                        {sub.shortcut && (
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                            {sub.shortcut}
                          </span>
                        )}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
