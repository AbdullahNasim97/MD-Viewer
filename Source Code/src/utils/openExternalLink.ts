/** Opens a web or mail address outside the app */
export function openExternalLink(url: string) {
  if (window.electronAPI) void window.electronAPI.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}
