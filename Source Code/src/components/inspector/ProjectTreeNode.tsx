import React from 'react';
import { Folder, FolderOpen, FileText, FileCode, ChevronRight, ChevronDown } from 'lucide-react';
import { ProjectNode } from '../../types';

export interface ProjectTreeNodeProps {
  node: ProjectNode;
  expandedFolders: Record<string, boolean>;
  onFileClick: (node: ProjectNode) => void;
  level?: number;
}

export const ProjectTreeNode: React.FC<ProjectTreeNodeProps> = ({
  node,
  expandedFolders,
  onFileClick,
  level = 0,
}) => {
  const isExpanded = !!expandedFolders[node.path];
  const isTex = node.name.endsWith('.tex') || node.name.endsWith('.latex');

  return (
    <div className="select-none text-xs">
      <button
        onClick={() => onFileClick(node)}
        style={{ paddingLeft: `${Math.max(8, level * 14 + 8)}px` }}
        className="w-full py-1 pr-2 rounded flex items-center space-x-1.5 hover:bg-neutral-100 dark:hover:bg-[#1a1e27] text-neutral-700 dark:text-neutral-300 transition-colors text-left cursor-pointer"
      >
        {node.isDirectory ? (
          <>
            <span className="text-neutral-400">
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </span>
            {isExpanded ? (
              <FolderOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            ) : (
              <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-3" />
            {isTex ? (
              <FileCode className="w-3.5 h-3.5 text-purple-500 shrink-0" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            )}
          </>
        )}
        <span className="truncate flex-1 text-[11px]">{node.name}</span>
      </button>

      {node.isDirectory && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <ProjectTreeNode
              key={child.path}
              node={child}
              expandedFolders={expandedFolders}
              onFileClick={onFileClick}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
