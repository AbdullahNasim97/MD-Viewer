/** Whether a link or image address from a document may be used; blocks scripts and data pages */
export function isSafeUrl(url: string): boolean {
  // Browsers ignore control characters and spaces inside the scheme
  const scheme = url.replace(/[\u0000-\u0020]/g, '').match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
  return !scheme || scheme.length === 1 || ['http', 'https', 'mailto', 'file', 'tel'].includes(scheme) || /^data:image\/(?:png|jpe?g|gif|webp|svg\+xml|avif|bmp);/i.test(url.trim());
}
