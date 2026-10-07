import { useState } from 'react';
import { useViewer } from '../context/ViewerContext';
import { ProjectNode } from '../types';

export function useProjectExplorer() {
  const {
    workspaceProject,
    openWorkspaceFolder,
    openDocument,
    tabs,
    setActiveTabId,
    createNewDocument,
  } = useViewer();

  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleFileClick = (node: ProjectNode) => {
    if (node.isDirectory) {
      toggleFolder(node.path);
      return;
    }
    const existing = tabs.find((t) => t.path === node.path);
    if (existing) {
      setActiveTabId(existing.id);
    } else {
      openDocument({
        name: node.name,
        path: node.path,
        content: '',
      });
    }
  };

  return {
    workspaceProject,
    openWorkspaceFolder,
    expandedFolders,
    toggleFolder,
    handleFileClick,
    createNewDocument,
  };
}
