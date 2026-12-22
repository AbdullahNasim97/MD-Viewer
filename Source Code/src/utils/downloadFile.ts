/** Browser download, used where the Electron save dialogs are not available */
export function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export const downloadTextFile = (name: string, content: string, type = 'text/plain') =>
  downloadBlob(name, new Blob([content], { type: `${type};charset=utf-8` }));
