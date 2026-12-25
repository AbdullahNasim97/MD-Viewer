import { contextBridge, ipcRenderer, webFrame, webUtils } from 'electron';
import type { OpenDirectoryResult } from '../src/types';

export interface OpenedFile {
  path: string;
  name: string;
  content: string;
}

export type ReadFileResult =
  | (OpenedFile & { success: true; error?: undefined })
  | { success: false; error: string };

export interface SaveResult {
  success: boolean;
  path?: string;
  name?: string;
  error?: string;
  canceled?: boolean;
}

export interface ElectronAPI {
  openFileDialog: () => Promise<OpenedFile[] | null>;
  /** silent: fail instead of asking the user when the path has not been granted */
  readFile: (filePath: string, options?: { silent?: boolean }) => Promise<ReadFileResult>;
  /** Reads a dropped or picked File from its real path; null when it has none */
  readDroppedFile: (file: File) => Promise<ReadFileResult | null>;
  /** Real path of a picked file; empty when it has none */
  getPathForFile: (file: File) => string;
  confirmUnsaved: (name: string) => Promise<'save' | 'discard' | 'cancel'>;
  /** Uses the system spell checker; the languages come from Windows */
  checkSpelling: (word: string) => { isMisspelled: boolean; suggestions: string[] };
  toggleFullScreen: () => Promise<void>;
  saveFile: (data: { filePath: string; content: string }) => Promise<SaveResult>;
  saveFileAs: (data: { defaultName: string; content: string }) => Promise<SaveResult>;
  exportPdf: (defaultName?: string) => Promise<SaveResult>;
  exportHtml: (data: { htmlContent: string; defaultName: string }) => Promise<SaveResult>;
  exportDocx: (data: { htmlContent: string; defaultName: string }) => Promise<SaveResult>;
  setTitle: (title: string) => Promise<void>;
  onFileOpenedFromSystem: (callback: (file: OpenedFile) => void) => () => void;
  openDirectoryDialog: () => Promise<OpenDirectoryResult | null>;
  /** The user chose a folder and it is being read */
  onFolderReading: (callback: () => void) => () => void;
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
  onFolderReading: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('workspace:reading', subscription);
    return () => void ipcRenderer.removeListener('workspace:reading', subscription);
  },
  readFile: (filePath, options) => ipcRenderer.invoke('file:read', filePath, options),
  readDroppedFile: async (file) => {
    const filePath = webUtils.getPathForFile(file);
    return filePath ? ipcRenderer.invoke('file:readDropped', filePath) : null;
  },
  getPathForFile: (file) => webUtils.getPathForFile(file),
  confirmUnsaved: (name) => ipcRenderer.invoke('dialog:confirmUnsaved', name),
  checkSpelling: (word) => {
    const isMisspelled = webFrame.isWordMisspelled(word);
    return { isMisspelled, suggestions: isMisspelled ? webFrame.getWordSuggestions(word).slice(0, 5) : [] };
  },
  toggleFullScreen: () => ipcRenderer.invoke('window:toggleFullScreen'),
  saveFile: (data) => ipcRenderer.invoke('file:save', data),
  saveFileAs: (data) => ipcRenderer.invoke('file:saveAs', data),
  exportPdf: (defaultName) => ipcRenderer.invoke('dialog:exportPdf', defaultName),
  exportHtml: (data) => ipcRenderer.invoke('dialog:exportHtml', data),
  exportDocx: (data) => ipcRenderer.invoke('dialog:exportDocx', data),
  setTitle: (title: string) => ipcRenderer.invoke('app:setTitle', title),
  onFileOpenedFromSystem: (callback: (file: OpenedFile) => void) => {
    const subscription = (_event: any, file: OpenedFile) => callback(file);
    ipcRenderer.on('file:opened-from-system', subscription);
    ipcRenderer.send('app:listening');
    return () => void ipcRenderer.removeListener('file:opened-from-system', subscription);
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
    return () => void ipcRenderer.removeListener('window:maximized-change', subscription);
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);
