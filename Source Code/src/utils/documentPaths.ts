const SCHEME_RE = /^[a-z][a-z\d+.-]*:/i;
const ABSOLUTE_PATH_RE = /^([a-zA-Z]:[\\/]|\/)/;
const DOCUMENT_EXT_RE = /\.(md|markdown|mdown|mkd|txt|tex|latex|bib|sty|cls)$/i;

export const isExternalUrl = (href: string) => /^(https?:|mailto:)/i.test(href);

export const isDocumentPath = (path: string) => DOCUMENT_EXT_RE.test(path);

/**
 * Resolves a link or image reference written in a document (e.g. `./img/a.png`,
 * `../notes.md`) against that document's location on disk. Returns null for
 * URLs with a scheme and for in-page anchors.
 */
export function resolveDocumentPath(documentPath: string, href: string): string | null {
  // A Windows drive letter (C:\) looks like a scheme but is a path
  const hasScheme = SCHEME_RE.test(href) && !ABSOLUTE_PATH_RE.test(href);
  if (!href || href.startsWith('#') || href.startsWith('//') || hasScheme) {
    return null;
  }
  const pathPart = href.split(/[?#]/)[0];
  let target = pathPart;
  try {
    target = decodeURIComponent(pathPart);
  } catch {
    // Keep the raw text if it is not valid percent-encoding
  }
  if (ABSOLUTE_PATH_RE.test(target)) return target;

  const separator = documentPath.includes('\\') ? '\\' : '/';
  const segments = documentPath.split(/[\\/]/).slice(0, -1);
  for (const segment of target.split(/[\\/]/)) {
    if (!segment || segment === '.') continue;
    if (segment === '..') segments.pop();
    else segments.push(segment);
  }
  return segments.join(separator);
}

export function toFileUrl(absolutePath: string): string {
  const normalized = absolutePath.replace(/\\/g, '/').replace(/^\/+/, '');
  return 'file:///' + encodeURI(normalized).replace(/#/g, '%23').replace(/\?/g, '%3F');
}
