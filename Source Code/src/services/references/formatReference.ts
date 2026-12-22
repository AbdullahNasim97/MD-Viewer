import { isMarkdownStyle, ReferenceDetails, ReferenceStyle } from './types';

/** Joins the parts that are filled in */
const join = (separator: string, ...parts: (string | false)[]) => parts.filter(Boolean).join(separator);
const wrap = (before: string, text: string, after = '') => text && `${before}${text}${after}`;
/** Escapes what would break LaTeX; maths and commands the user typed stay as they are */
const escapeForLatex = (text: string) => text.trim().replace(/(?<!\\)[&%#_]/g, '\\$&');
const escapeCell = (text: string) => text.trim().replace(/(?<!\\)\|/g, '\\|');

const doiAddress = (link: string) => (/^10\.\d{4,}/.test(link) ? `https://doi.org/${link}` : link);
const sentence = (text: string) => (/[.?!]$/.test(text) || !text ? text : `${text}.`);

function latexEntry(r: ReferenceDetails, style: ReferenceStyle): string {
  const venue = wrap('\\textit{', r.venue, '}');
  const link = wrap('\\url{', doiAddress(r.link), '}');
  switch (style) {
    case 'ieee':
      return join(' ', sentence(join(', ', r.authors, `\`\`${r.title},''`, venue, wrap('vol. ', r.volume), wrap('no. ', r.issue), wrap('pp. ', r.pages), r.year).replace(",'', ", ",'' ")), link);
    case 'acm':
      return join(' ', sentence(r.authors), sentence(r.year), sentence(r.title), sentence(join(', ', join(' ', venue, r.volume), r.issue, r.pages)), link);
    case 'apa7':
      return join(' ', sentence(join(' ', r.authors, wrap('(', r.year, ')'))), sentence(r.title), sentence(join(', ', venue, r.volume + wrap('(', r.issue, ')'), r.pages)), link);
    case 'nature':
      return join(' ', sentence(r.authors), sentence(r.title), sentence(join(' ', join(', ', join(' ', venue, wrap('\\textbf{', r.volume, '}')), r.pages), wrap('(', r.year, ')'))), link);
    case 'elsevier':
      return join(' ', sentence(join(', ', r.authors, r.year)), sentence(r.title), sentence(join(', ', join(' ', r.venue, r.volume), r.pages)), link);
    default:
      return join(' ', sentence(join(', ', r.authors, `\\textit{${r.title}}`, r.venue, wrap('vol. ', r.volume), wrap('pp. ', r.pages), r.year)), link);
  }
}

/** The entry for the reference list */
export function formatReference(details: ReferenceDetails, style: ReferenceStyle): string {
  const escape = isMarkdownStyle(style) ? (style === 'table' ? escapeCell : (text: string) => text.trim()) : escapeForLatex;
  const r = Object.fromEntries(Object.entries(details).map(([name, value]) => [name, escape(value)])) as unknown as ReferenceDetails;
  r.key = details.key.trim();
  if (!isMarkdownStyle(style)) return `\\bibitem{${r.key}} ${latexEntry(r, style)}`;

  const link = wrap('<', doiAddress(details.link.trim()), '>');
  if (style === 'table') return `| [${r.key}] | ${r.authors} | *${r.title}* | ${r.year} | ${join(' ', r.venue, link)} |`;
  const where = sentence(join(', ', r.venue, wrap('vol. ', r.volume), wrap('no. ', r.issue), wrap('pp. ', r.pages)));
  return `[^${r.key}]: ${join(' ', sentence(join(' ', r.authors, wrap('(', r.year, ')'))), sentence(`*${r.title}*`), where, link)}`;
}
