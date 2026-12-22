import React from 'react';
import { Settings } from 'lucide-react';
import packageInfo from '../../../package.json';
import { useViewer } from '../../context/ViewerContext';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { CheckOption, OptionGroup } from '../ui/OptionGroup';

const THEMES = [['dark', 'Dark'], ['light', 'Light'], ['sepia', 'Sepia'], ['system', 'System']] as const;
const SIZES = [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large'], ['xl', 'X-Large']] as const;
const FONTS = [['sans', 'Sans serif'], ['serif', 'Serif'], ['mono', 'Monospace']] as const;
const WIDTHS = [['narrow', 'Narrow'], ['standard', 'Standard'], ['full', 'Full page']] as const;

export const SettingsModal: React.FC = () => {
  const { setIsSettingsOpen, settings, updateSettings, theme, setTheme } = useViewer();
  const close = () => setIsSettingsOpen(false);
  // "Wide" and "Full" were separate choices before the page got a fixed width
  const contentWidth = settings.contentWidth === 'wide' ? 'full' : settings.contentWidth;

  return (
    <ModalDialog
      isOpen
      size="sm"
      title="Settings"
      icon={<Settings className="w-4 h-4" />}
      onClose={close}
      footer={
        <>
          <span className="mr-auto text-2xs text-muted">Lumina {packageInfo.version}</span>
          <Button variant="primary" onClick={close}>Done</Button>
        </>
      }
    >
      <div className="space-y-4">
        <OptionGroup label="Theme" options={THEMES} value={theme} onChange={setTheme} />
        <OptionGroup label="Markdown text size" options={SIZES} value={settings.fontSize} onChange={(fontSize) => updateSettings({ fontSize })} />
        <OptionGroup label="Markdown font" options={FONTS} value={settings.fontFamily} onChange={(fontFamily) => updateSettings({ fontFamily })} />
        <OptionGroup label="Markdown text width" options={WIDTHS} value={contentWidth} onChange={(width) => updateSettings({ contentWidth: width })} />
        <div className="pt-4 border-t border-neutral-200 dark:border-line space-y-3">
          <CheckOption label="Save files automatically" hint="Applies to documents that already have a file" checked={settings.autoSave} onChange={(autoSave) => updateSettings({ autoSave })} />
          <CheckOption label="Wrap long lines in the editor" checked={settings.wordWrap} onChange={(wordWrap) => updateSettings({ wordWrap })} />
          <CheckOption label="Show line numbers" checked={settings.lineNumbers} onChange={(lineNumbers) => updateSettings({ lineNumbers })} />
          <CheckOption label="Check spelling while typing" checked={Boolean(settings.spellCheck)} onChange={(spellCheck) => updateSettings({ spellCheck })} />
          <CheckOption label="Show word counts" checked={settings.showWordCount} onChange={(showWordCount) => updateSettings({ showWordCount })} />
        </div>
      </div>
    </ModalDialog>
  );
};
