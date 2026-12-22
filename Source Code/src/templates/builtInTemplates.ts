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
    id: 'blank-md', title: 'Blank Markdown Document', category: 'Markdown', fileExtension: 'md',
    description: 'An empty Markdown document.', content: blankMd,
  },
  {
    id: 'blank-tex', title: 'Blank LaTeX Document', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'A minimal LaTeX article.', content: blankTex,
  },
  {
    id: 'latex-ieee', title: 'IEEE Conference & Transactions', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Standard IEEEtran two-column format with roman numeral sections, author affiliation block, and IEEE bibstyle.', content: latexIeee,
  },
  {
    id: 'latex-acm', title: 'ACM Conference Proceedings (acmart)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'ACM SIG proceedings format with CCS concepts, ACM keywords, and two-column publication layout.', content: latexAcm,
  },
  {
    id: 'latex-lncs', title: 'Springer LNCS (Lecture Notes in CS)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Standard single-column European format widely used in AI, robotics, and theoretical computer science conferences.', content: latexLncs,
  },
  {
    id: 'latex-arxiv', title: 'ArXiv Academic Preprint', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Clean single-column preprint template with AMS packages, hyperref, and modern margins, ready for arXiv submission.', content: latexArxiv,
  },
  {
    id: 'latex-thesis', title: 'Master / PhD Thesis & Technical Report', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Structured report format with dedicated frontmatter, abstract, multi-chapter hierarchy, and references.', content: latexThesis,
  },
  {
    id: 'latex-elsevier', title: 'Elsevier Science & Technology Journal (elsarticle)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Standard elsarticle format used across Elsevier peer-reviewed journals with author affiliations, keywords, and graphical abstract.', content: latexElsevier,
  },
  {
    id: 'latex-neurips', title: 'NeurIPS / ICML Machine Learning Conference', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Premier AI and machine learning paper format with loss equations, algorithmic bounds, and broader impact analysis.', content: latexNeurips,
  },
  {
    id: 'latex-nature', title: 'Nature & Springer Nature Journal (sn-jnl)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Premier multidisciplinary journal format with structured abstract, numbered citations, methods section, and data availability statement.', content: latexNature,
  },
  {
    id: 'latex-apa', title: 'APA 7th Edition Paper (Psychology & Social Sciences)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Official American Psychological Association 7th ed. layout with running head, author note, structured empirical sections, and APA references.', content: latexApa,
  },
  {
    id: 'latex-revtex', title: 'Physical Review & APS Journal (RevTeX 4-2)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Official American Physical Society format for Physical Review Letters, Physical Review A-E, and quantum/condensed matter physics.', content: latexRevtex,
  },
  {
    id: 'latex-cv', title: 'Academic LaTeX Curriculum Vitae (CV)', category: 'Academic LaTeX', fileExtension: 'tex',
    description: 'Publication-focused academic CV for researchers, professors, and PhD candidates with education, grants, honors, and bibtex papers.', content: latexCv,
  },
  {
    id: 'md-tables', title: 'Tables & Data Analysis', category: 'Markdown', fileExtension: 'md',
    description: 'Formatted financial KPIs, comparison matrices, aligned headers, and summary callouts.', content: mdTables,
  },
  {
    id: 'md-diagrams', title: 'Diagrams & Charts Showcase', category: 'Markdown', fileExtension: 'md',
    description: 'Flowcharts, Sequence Diagrams, Gantt Project Roadmaps, and Git Branching Graphs.', content: mdDiagrams,
  },
  {
    id: 'md-chat', title: 'Chat & Conversation Log', category: 'Markdown', fileExtension: 'md',
    description: 'Formatted conversational chat with user prompts, AI responses, timestamps, and syntax cards.', content: mdChat,
  },
  {
    id: 'md-cv', title: 'Professional CV & Resume Writer', category: 'Markdown', fileExtension: 'md',
    description: 'Executive resume with contact header, skills matrix, career timeline, education, and credentials.', content: mdCv,
  },
  {
    id: 'tech-spec', title: 'Technical Specification', category: 'Markdown', fileExtension: 'md',
    description: 'System architecture, API design, contracts, data schemas, and sequence diagrams.', content: techSpec,
  },
  {
    id: 'meeting-notes', title: 'Meeting Notes & Agenda', category: 'Markdown', fileExtension: 'md',
    description: 'Discussion topics, attendees, key decisions, action items, and checklists.', content: meetingNotes,
  },
];
