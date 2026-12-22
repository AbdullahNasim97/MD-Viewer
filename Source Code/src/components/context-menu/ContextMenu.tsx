import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { createMenuContext, getMenuItems, MenuItem } from '../../services/contextMenu';
import { getCaretCoordinates } from '../../utils/caretCoordinates';
import { MenuList } from './MenuList';

interface OpenMenu {
  x: number;
  y: number;
  items: MenuItem[];
}

/** Right-click menu of the workspace, also opened with Shift+F10 or the Menu key */
export const ContextMenu: React.FC = () => {
  const viewer = useViewer();
  const viewerRef = useRef(viewer);
  viewerRef.current = viewer;
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setMenu(null), []);

  useEffect(() => {
    const open = (x: number, y: number) => setMenu({ x, y, items: getMenuItems(createMenuContext(viewerRef.current)) });

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as Element;
      const isInWorkspace = target.closest('[data-workspace]') !== null;
      const isOtherField = target.matches('input, textarea') && target !== viewerRef.current.editorTextareaRef.current;
      if (!isInWorkspace || isOtherField) return;
      e.preventDefault();
      open(e.clientX, e.clientY);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      const editor = viewerRef.current.editorTextareaRef.current;
      const isMenuKey = e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10');
      if (!isMenuKey || !editor || document.activeElement !== editor) return;
      e.preventDefault();
      const caret = getCaretCoordinates(editor, editor.selectionStart);
      open(caret.left, caret.top + caret.lineHeight);
    };
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const closeOutside = (e: Event) => !menuRef.current?.contains(e.target as Node) && close();
    window.addEventListener('mousedown', closeOutside);
    window.addEventListener('scroll', closeOutside, true);
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('mousedown', closeOutside);
      window.removeEventListener('scroll', closeOutside, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
    };
  }, [menu, close]);

  if (!menu) return null;
  return (
    <div ref={menuRef}>
      <MenuList items={menu.items} x={menu.x} y={menu.y} onClose={close} />
    </div>
  );
};
