import React from 'react';
import { Coffee, Monitor, Moon, Sun } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { ThemeMode } from '../../types';
import { MenuButton } from '../ui/MenuButton';

const THEMES: { id: ThemeMode; label: string; Icon: typeof Moon }[] = [
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'sepia', label: 'Sepia', Icon: Coffee },
  { id: 'system', label: 'Match system', Icon: Monitor },
];

export const ThemeDropdown: React.FC = () => {
  const { theme, setTheme } = useViewer();
  const Current = THEMES.find((t) => t.id === theme)?.Icon ?? Moon;

  return (
    <MenuButton
      icon={<Current className="w-3.5 h-3.5" />}
      tooltip="Theme"
      items={THEMES.map(({ id, label, Icon }) => ({
        id,
        label,
        icon: <Icon className="w-3.5 h-3.5" />,
        isActive: theme === id,
        onSelect: () => setTheme(id),
      }))}
    />
  );
};
