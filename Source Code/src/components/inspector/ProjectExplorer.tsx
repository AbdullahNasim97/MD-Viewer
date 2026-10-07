import React from 'react';
import { FolderTree, FolderPlus, FilePlus } from 'lucide-react';
import { useProjectExplorer } from '../../hooks/useProjectExplorer';
import { ProjectTreeNode } from './ProjectTreeNode';
import { Button } from '../ui/Button';

export const ProjectExplorer: React.FC = () => {
  const { workspaceProject, openWorkspaceFolder, expandedFolders, handleFileClick, createNewDocument } =
    useProjectExplorer();

  if (!workspaceProject || !workspaceProject.tree || workspaceProject.tree.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-neutral-500">
        <FolderTree className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mb-3 stroke-[1.5]" />
        <p className="font-semibold text-neutral-700 dark:text-neutral-300 mb-1">No Folder Open</p>
        <p className="text-[11px] text-neutral-400 mb-4">Open a workspace project directory to browse research documents.</p>
        <Button variant="primary" size="sm" onClick={openWorkspaceFolder} icon={<FolderPlus className="w-3.5 h-3.5" />}>
          Open Folder
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden text-xs">
      <div className="px-3 py-1.5 border-b border-neutral-200/80 dark:border-[#222732] flex items-center justify-between bg-neutral-50/50 dark:bg-[#151821]/50 shrink-0">
        <span className="font-semibold text-[11px] text-neutral-600 dark:text-neutral-400 uppercase tracking-wider truncate">
          {workspaceProject.folderName || 'Workspace'}
        </span>
        <div className="flex items-center space-x-1">
          <button
            onClick={createNewDocument}
            className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            title="New File in Project"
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
