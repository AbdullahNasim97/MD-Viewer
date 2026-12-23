import React, { useState, useEffect } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';

export const TitlebarControls: React.FC = () => {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (window.electronAPI?.isWindowMaximized) {
      window.electronAPI.isWindowMaximized().then(setIsMaximized);
    }
    if (window.electronAPI?.onMaximizedChange) {
      const cleanup = window.electronAPI.onMaximizedChange((maximized) => {
        setIsMaximized(maximized);
      });
      return cleanup;
    }

    const handleFullscreenChange = () => {
      setIsMaximized(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleMinimize = () => {
    if (window.electronAPI?.minimizeWindow) {
      window.electronAPI.minimizeWindow();
    }
  };

  const handleMaximize = () => {
    if (window.electronAPI?.maximizeWindow) {
      window.electronAPI.maximizeWindow();
      setIsMaximized((prev) => !prev);
    } else {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        setIsMaximized(true);
      } else {
        document.exitFullscreen().catch(() => {});
        setIsMaximized(false);
      }
    }
  };

  const handleClose = () => {
    if (window.electronAPI?.closeWindow) {
      window.electronAPI.closeWindow();
    } else {
      window.close();
    }
  };

  return (
    <div
      className="no-drag flex items-center h-full select-none ml-2"
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
    >
      <button
        onClick={handleMinimize}
        title="Minimize"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="no-drag h-10 w-11 flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200/80 dark:hover:bg-[#252a35] hover:text-neutral-900 dark:hover:text-white active:scale-95 transition-all"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>

      <button
        onClick={handleMaximize}
        title={isMaximized ? 'Restore Down' : 'Maximize'}
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="no-drag h-10 w-11 flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200/80 dark:hover:bg-[#252a35] hover:text-neutral-900 dark:hover:text-white active:scale-95 transition-all"
      >
        {isMaximized ? <Copy className="w-3 h-3 rotate-180" /> : <Square className="w-3 h-3" />}
      </button>

      <button
        onClick={handleClose}
        title="Close"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="no-drag h-10 w-11 flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-[#e81123] hover:text-white active:bg-[#bf0f1d] active:text-white transition-all"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
