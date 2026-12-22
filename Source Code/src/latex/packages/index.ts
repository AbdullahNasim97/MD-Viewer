import { CONTENT_PACKAGES } from './contentPackages';
import { LAYOUT_PACKAGES } from './layoutPackages';
import { REFERENCES_PACKAGES } from './referencesPackages';

export { PACKAGE_CATEGORIES } from './types';
export type { LatexPackage } from './types';
export { addPackage, listPackages, removePackage, packageLine } from './preamble';

export const LATEX_PACKAGES = [...CONTENT_PACKAGES, ...LAYOUT_PACKAGES, ...REFERENCES_PACKAGES];
