import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { commandRegistry, formatChordForDisplay } from '../../services/keybindings';
import { MenuButton } from '../ui/MenuButton';
import { MENUS } from './menus';

const VIEW_OF: Record<string, string> = {
  'workbench.action.focusFirstEditorGroup': 'split',
  'workbench.action.focusSecondEditorGroup': 'source',
  'workbench.action.focusThirdEditorGroup': 'continuous',
};

export const MenuBar: React.FC = () => {
  const viewer = useViewer();
  const bindings = commandRegistry.getKeybindings();

  const isActive = (command: string) =>
    VIEW_OF[command] === viewer.viewMode ||
    (command === 'view.toggleWordWrap' && viewer.settings.wordWrap) ||
    (command === 'workbench.action.toggleSidebarVisibility' && viewer.isRightPanelOpen);

  return (
    <nav aria-label="Menu bar" className="flex items-center">
      {MENUS.map((menu) => (
        <MenuButton
          key={menu.label}
          label={menu.label}
          items={menu.entries.map(({ command, label, dividerBefore }) => {
            const binding = bindings.find((b) => b.commandId === command);
            return {
              id: command,
              label,
              dividerBefore,
              shortcut: binding && formatChordForDisplay(binding.keyChord),
              isActive: isActive(command),
              onSelect: () => void commandRegistry.dispatch(command, viewer),
            };
          })}
        />
      ))}
    </nav>
  );
};
