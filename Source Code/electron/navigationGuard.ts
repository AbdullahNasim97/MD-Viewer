import { shell, WebContents } from 'electron';

const EXTERNAL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export function isSafeExternalUrl(url: string): boolean {
  try {
    return EXTERNAL_PROTOCOLS.has(new URL(url).protocol);
  } catch {
    return false;
  }
}

export async function openExternalSafely(url: string) {
  if (!isSafeExternalUrl(url)) {
    return { success: false, error: 'Protocol blocked for security reasons.' };
  }
  await shell.openExternal(url);
  return { success: true };
}

/**
 * Documents can contain raw HTML, so nothing in the page may navigate the app
 * window, open another window, or hand a non-web URL to the operating system.
 */
export function guardNavigation(contents: WebContents) {
  contents.setWindowOpenHandler(({ url }) => {
    void openExternalSafely(url).catch(() => undefined);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (event, url) => {
    if (url === contents.getURL()) return; // reload
    event.preventDefault();
    void openExternalSafely(url).catch(() => undefined);
  });
  contents.on('will-frame-navigate', (event) => {
    if (!event.isMainFrame) event.preventDefault();
  });
}
