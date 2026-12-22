export const REFERENCE_STYLES = [
  ['ieee', 'IEEE'],
  ['acm', 'ACM'],
  ['apa7', 'APA 7th edition'],
  ['nature', 'Nature'],
  ['elsevier', 'Elsevier'],
  ['plain', 'Plain LaTeX'],
  ['footnote', 'Markdown footnote'],
  ['table', 'Markdown table row'],
] as const;

export type ReferenceStyle = (typeof REFERENCE_STYLES)[number][0];

export const isMarkdownStyle = (style: ReferenceStyle) => style === 'footnote' || style === 'table';

/** A reference found in the document */
export interface DocumentReference {
  key: string;
  text: string;
  title?: string;
  authors?: string;
  year?: string;
}

/** What the user fills in for a new reference; every field may be empty */
export interface ReferenceDetails {
  key: string;
  title: string;
  authors: string;
  year: string;
  venue: string;
  volume: string;
  issue: string;
  pages: string;
  link: string;
}
