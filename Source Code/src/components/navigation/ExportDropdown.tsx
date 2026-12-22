import React from 'react';
import { Archive, Download, FileCode, FileText, Printer, Save } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { MenuButton } from '../ui/MenuButton';

const ICON = 'w-3.5 h-3.5';

export const ExportDropdown: React.FC = () => {
  const { exportToPdf, exportToDocx, exportToHtml, downloadProjectZip, saveCurrentDocument } = useViewer();

  return (
    <MenuButton
      icon={<Download className={ICON} />}
      tooltip="Export"
      items={[
        { id: 'pdf', label: 'Export PDF', icon: <Printer className={ICON} />, onSelect: exportToPdf },
        { id: 'docx', label: 'Export Word (.docx)', icon: <FileText className={ICON} />, onSelect: exportToDocx },
        { id: 'html', label: 'Export HTML', icon: <FileCode className={ICON} />, onSelect: exportToHtml },
        { id: 'zip', label: 'Export project as ZIP', icon: <Archive className={ICON} />, onSelect: downloadProjectZip },
        { id: 'save-as', label: 'Save As...', icon: <Save className={ICON} />, dividerBefore: true, onSelect: () => saveCurrentDocument(true) },
      ]}
    />
  );
};
