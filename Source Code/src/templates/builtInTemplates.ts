import blankMd from './content/blank-md.md?raw';
import blankTex from './content/blank-tex.tex?raw';
import latexIeee from './content/latex-ieee.tex?raw';
import latexAcm from './content/latex-acm.tex?raw';
import latexLncs from './content/latex-lncs.tex?raw';
import latexArxiv from './content/latex-arxiv.tex?raw';
import latexThesis from './content/latex-thesis.tex?raw';
import latexElsevier from './content/latex-elsevier.tex?raw';
import latexNeurips from './content/latex-neurips.tex?raw';
import latexNature from './content/latex-nature.tex?raw';
import latexApa from './content/latex-apa.tex?raw';
import latexRevtex from './content/latex-revtex.tex?raw';
import latexCv from './content/latex-cv.tex?raw';
import mdTables from './content/md-tables.md?raw';
import mdDiagrams from './content/md-diagrams.md?raw';
import mdChat from './content/md-chat.md?raw';
import mdCv from './content/md-cv.md?raw';
import techSpec from './content/tech-spec.md?raw';
import meetingNotes from './content/meeting-notes.md?raw';
import type { Template } from './types';

export const BUILT_IN_TEMPLATES: Template[] = [
  {
    id: 'blank-md', title: 'Blank Markdown document', category: 'Markdown', fileExtension: 'md',
    description: 'Empty.', content: blankMd,
  },
  {
    id: 'blank-tex', title: 'Blank LaTeX article', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Title, author and one section.', content: blankTex,
  },
  {
    id: 'latex-ieee', title: 'IEEE conference paper', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'IEEEtran, two columns.', content: latexIeee,
  },
  {
    id: 'latex-acm', title: 'ACM conference paper', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'acmart, sigconf format.', content: latexAcm,
  },
  {
    id: 'latex-lncs', title: 'Springer LNCS paper', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'llncs, single column.', content: latexLncs,
  },
  {
    id: 'latex-arxiv', title: 'Preprint', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Single-column article with AMS packages.', content: latexArxiv,
  },
  {
    id: 'latex-thesis', title: 'Thesis or technical report', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Report class with chapters and a table of contents.', content: latexThesis,
  },
  {
    id: 'latex-elsevier', title: 'Elsevier journal article', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'elsarticle with author affiliations and keywords.', content: latexElsevier,
  },
  {
    id: 'latex-neurips', title: 'NeurIPS paper', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'neurips_2024 preprint option.', content: latexNeurips,
  },
  {
    id: 'latex-nature', title: 'Springer Nature journal article', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'sn-jnl with methods and data availability.', content: latexNature,
  },
  {
    id: 'latex-apa', title: 'APA 7th edition paper', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'apa7 manuscript with title page and author note.', content: latexApa,
  },
  {
    id: 'latex-revtex', title: 'Physical Review letter', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'REVTeX 4-2.', content: latexRevtex,
  },
  {
    id: 'latex-cv', title: 'Curriculum vitae (LaTeX)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Education, appointments, publications and teaching.', content: latexCv,
  },
  {
    id: 'md-tables', title: 'Results report', category: 'Markdown', fileExtension: 'md',
    description: 'Numbered tables with a written analysis.', content: mdTables,
  },
  {
    id: 'md-diagrams', title: 'Diagram examples', category: 'Markdown', fileExtension: 'md',
    description: 'Mermaid flowchart, sequence diagram and Gantt chart.', content: mdDiagrams,
  },
  {
    id: 'md-chat', title: 'Consultation record', category: 'Markdown', fileExtension: 'md',
    description: 'Questions, answers and what was verified.', content: mdChat,
  },
  {
    id: 'md-cv', title: 'Curriculum vitae (Markdown)', category: 'Markdown', fileExtension: 'md',
    description: 'Education, appointments and publications.', content: mdCv,
  },
  {
    id: 'tech-spec', title: 'Technical specification', category: 'Markdown', fileExtension: 'md',
    description: 'Summary, architecture and data schema.', content: techSpec,
  },
  {
    id: 'meeting-notes', title: 'Meeting notes', category: 'Markdown', fileExtension: 'md',
    description: 'Agenda, decisions and actions.', content: meetingNotes,
  },
];
