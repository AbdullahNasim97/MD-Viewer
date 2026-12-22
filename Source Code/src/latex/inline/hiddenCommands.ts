/** Commands that only affect layout or metadata and produce no inline output. */
export const IGNORED_COMMANDS = new Set([
  'noindent', 'indent', 'par', 'relax', 'centering', 'raggedright', 'raggedleft', 'protect',
  'smallskip', 'medskip', 'bigskip', 'vfill', 'hfill', 'null', 'nobreak', 'allowbreak',
  'clearpage', 'newpage', 'pagebreak', 'nopagebreak', 'maketitle', 'tableofcontents',
  'selectfont', 'sloppy', 'fussy', 'frenchspacing', 'nonfrenchspacing', 'xspace',
  'IEEEpeerreviewmaketitle', 'IEEEoverridecommandlockouts', 'balance', 'appendix',
]);

/** Commands whose arguments are metadata and must never be shown. */
export const SILENT_COMMANDS: Record<string, number> = {
  label: 1,
  index: 1,
  thanks: 1,
  vspace: 1,
  addvspace: 1,
  pagestyle: 1,
  thispagestyle: 1,
  pagenumbering: 1,
  bibliographystyle: 1,
  bibliography: 1,
  addbibresource: 1,
  setlength: 2,
  addtolength: 2,
  setcounter: 2,
  addcontentsline: 3,
  hypersetup: 1,
  graphicspath: 1,
  phantom: 1,
  hphantom: 1,
  vphantom: 1,
  nocite: 1,
};
