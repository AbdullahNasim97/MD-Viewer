import React from 'react';
import { FolderPlus, FilePlus } from 'lucide-react';
import { useProjectExplorer } from '../../hooks/useProjectExplorer';
import { TreeSkeleton } from '../common/Skeletons';
import { ProjectTreeNode } from './ProjectTreeNode';
import { Button } from '../ui/Button';

export const ProjectExplorer: React.FC = () => {
  const { workspaceProject, isReadingFolder, openWorkspaceFolder, expandedFolders, handleFileClick, createNewDocument } =
    useProjectExplorer();

  if (isReadingFolder) return <TreeSkeleton />;

  if (!workspaceProject || !workspaceProject.tree || workspaceProject.tree.length === 0) {
    return (
      <div className="p-3 text-xs">
        <p className="text-muted mb-3">Open a folder to browse its documents here.</p>
        <Button variant="primary" size="sm" onClick={openWorkspaceFolder} >
          Open folder
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden text-xs">
      <div className="px-3 py-1.5 border-b border-neutral-200/80 dark:border-line flex items-center justify-between bg-neutral-50/50 dark:bg-surface shrink-0">
        <span className="font-semibold text-2xs text-ink truncate">
          {workspaceProject.folderName || 'Workspace'}
        </span>
        <div className="flex items-center space-x-1">
          <button
            onClick={createNewDocument}
            className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            title="New document"
          >
            <FilePlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={openWorkspaceFolder}
            className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            title="Switch Folder"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-1 space-y-0.5">
        {workspaceProject.tree.map((node) => (
          <ProjectTreeNode
            key={node.path}
            node={node}
            expandedFolders={expandedFolders}
            onFileClick={handleFileClick}
          />
        ))}
      </div>
    </div>
  );
};
