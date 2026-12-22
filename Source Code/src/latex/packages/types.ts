export const PACKAGE_CATEGORIES = [
  'Math',
  'Graphics',
  'Tables',
  'Bibliography',
  'Page Layout',
  'Fonts & Typography',
  'Code Listings',
  'Hyperlinks & Metadata',
  'Language & Internationalization',
  'Utility',
] as const;

export interface LatexPackage {
  name: string;
  category: (typeof PACKAGE_CATEGORIES)[number];
  description: string;
  details: string;
  defaultOptions?: string;
  /** Name of its CTAN page, when that differs from the package name */
  ctanName?: string;
}
