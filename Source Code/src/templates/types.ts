export interface Template {
  id: string;
  title: string;
  category: 'Markdown' | 'Academic LaTeX' | 'Custom';
  fileExtension: 'tex' | 'md';
  description: string;
  content: string;
}
