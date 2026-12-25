import { useState } from 'react';
import { useViewer } from '../context/ViewerContext';
import { ProjectNode } from '../types';
import { isDocumentPath } from '../utils/documentPaths';

export function useProjectExplorer() {
  const { workspaceProject, isReadingFolder, openWorkspaceFolder, openFilePath, createNewDocument, notify } = useViewer();
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const toggleFolder = (path: string) => setExpandedFolders((prev) => ({ ...prev, [path]: !prev[path] }));

  const handleFileClick = (node: ProjectNode) => {
    if (node.isDirectory) toggleFolder(node.path);
    else if (isDocumentPath(node.path)) openFilePath(node.path);
    else notify(`"${node.name}" is not a text document, so it can't be edited here.`);
  };

  return { workspaceProject, isReadingFolder, openWorkspaceFolder, expandedFolders, toggleFolder, handleFileClick, createNewDocument };
}
