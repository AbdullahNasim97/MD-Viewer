import React from 'react';
import { AppLogo } from '../common/AppLogo';
import { TitlebarControls } from '../common/TitlebarControls';
import { TabBar } from './TabBar';
import { CommandPaletteTrigger } from './CommandPaletteTrigger';
import { HeaderActions } from './HeaderActions';

export const Navbar: React.FC = () => {
  return (
    <header className="no-print h-9.5 bg-white/95 dark:bg-[#111317]/95 border-b border-neutral-200/80 dark:border-[#202530] flex items-center justify-between px-2.5 shrink-0 select-none z-30 titlebar-drag-region backdrop-blur-md transition-colors">
      {/* Left: Brand Identity & Document Tabs */}
      <div className="flex items-center space-x-2 min-w-0 flex-1 overflow-hidden mr-2">
        <AppLogo size={18} className="no-drag shrink-0" />
        <TabBar />
      </div>

      {/* Center: Command Palette Trigger (Ctrl+P) */}
      <div className="flex items-center justify-center shrink-0 mx-2">
        <CommandPaletteTrigger />
      </div>

      {/* Right: Actions & Window Controls */}
      <div className="flex items-center space-x-1 shrink-0 no-drag">
        <HeaderActions />
        <TitlebarControls />
      </div>
    </header>
  );
};
