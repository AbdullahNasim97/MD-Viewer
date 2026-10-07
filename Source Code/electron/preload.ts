import { contextBridge, ipcRenderer } from 'electron';

export interface OpenedFile {
  path: string;
  name: string;
  content: string;
}

export interface ElectronAPI {
  openFileDialog: () => Promise<OpenedFile[] | null>;
  readFile: (filePath: string) => Promise<{ path: string; name: string; content: string; success: boolean; error?: string }>;
  saveFile: (data: { filePath?: string; content: string }) => Promise<{ success: boolean; path?: string; name?: string; error?: string; canceled?: boolean }>;
  saveFileAs: (data: { defaultName: string; content: string }) => Promise<{ success: boolean; path?: string; name?: string; error?: string; canceled?: boolean }>;
  exportPdf: () => Promise<{ success: boolean; path?: string; error?: string; canceled?: boolean }>;
  exportHtml: (data: { htmlContent: string; defaultName: string }) => Promise<{ success: boolean; path?: string; error?: string; canceled?: boolean }>;
  exportDocx: (data: { htmlContent: string; defaultName: string }) => Promise<{ success: boolean; path?: string; error?: string; canceled?: boolean }>;
  setTitle: (title: string) => Promise<void>;
  onFileOpenedFromSystem: (callback: (file: OpenedFile) => void) => () => void;
  openDirectoryDialog: () => Promise<any | null>;
  // Window controls & External link opener
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  isWindowMaximized: () => Promise<boolean>;
  openExternal: (url: string) => Promise<{ success: boolean; error?: string }>;
  showItemInFolder: (filePath: string) => Promise<{ success: boolean; error?: string }>;
  onMaximizedChange: (callback: (isMaximized: boolean) => void) => () => void;
}

const api: ElectronAPI = {
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  openDirectoryDialog: () => ipcRenderer.invoke('dialog:openDirectory'),
  readFile: (filePath: string) => ipcRenderer.invoke('file:read', filePath),
  saveFile: (data) => ipcRenderer.invoke('file:save', data),
  saveFileAs: (data) => ipcRenderer.invoke('file:saveAs', data),
  exportPdf: () => ipcRenderer.invoke('dialog:exportPdf'),
  exportHtml: (data) => ipcRenderer.invoke('dialog:exportHtml', data),
  exportDocx: (data) => ipcRenderer.invoke('dialog:exportDocx', data),
  setTitle: (title: string) => ipcRenderer.invoke('app:setTitle', title),
  onFileOpenedFromSystem: (callback: (file: OpenedFile) => void) => {
    const subscription = (_event: any, file: OpenedFile) => callback(file);
    ipcRenderer.on('file:opened-from-system', subscription);
    return () => {
      ipcRenderer.removeListener('file:opened-from-system', subscription);
    };
  },
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isWindowMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  showItemInFolder: (filePath: string) => ipcRenderer.invoke('shell:showItemInFolder', filePath),
  onMaximizedChange: (callback: (isMaximized: boolean) => void) => {
    const subscription = (_event: any, isMax: boolean) => callback(isMax);
    ipcRenderer.on('window:maximized-change', subscription);
    return () => {
      ipcRenderer.removeListener('window:maximized-change', subscription);
    };
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);
