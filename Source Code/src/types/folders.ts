export interface FolderFileItem {
  name: string;
  path: string;
  size: number;
  mtime: number;
}

export interface ProjectNode {
  name: string;
  path: string;
  relativePath: string;
  isDirectory: boolean;
  size?: number;
  mtime?: number;
  children?: ProjectNode[];
}

export interface OpenDirectoryResult {
  folderPath: string;
  folderName: string;
  files: FolderFileItem[];
  tree?: ProjectNode[];
  error?: string;
}
