import { findAllCommandArgs, findCommandArg, replaceCommand } from '../inline/braces';
import { blank, splitKeywords, splitTopLevel } from './frontMatterText';

export interface FrontMatter {
  title: string;
  authors: string[];
  affiliations: string[];
  date: string;
  keywords: string[];
  /** Abstract given with the abstract command (sn-jnl, apa7) rather than the environment */
  abstract: string;
}

/** Front-matter commands across article, IEEEtran, acmart, llncs, elsarticle, revtex and sn-jnl. */
const AFFILIATION_COMMANDS = ['affiliation', 'affil', 'address', 'institute'];
const REMOVED_COMMANDS = [
  'title', 'author', 'date', 'email', 'ead', 'cortext', 'fntext', 'tnotetext', 'keywords',
  'subtitle', 'titlerunning', 'authorrunning', 'shorttitle', 'shortauthors', ...AFFILIATION_COMMANDS,
  'pacs', 'ccsdesc', 'received', 'revised', 'accepted', 'published', 'acmConference', 'acmYear', 'acmDOI',
];
const KEYWORD_ENVIRONMENTS = ['IEEEkeywords', 'keyword', 'keywords'];

/**
 * Extracts title, authors, affiliations, date and keywords wherever a class
 * puts them (preamble, after \begin{document}, inside frontmatter), then blanks
 * those commands so the body parser never shows them as text.
 */
export function extractFrontMatter(source: string): { text: string; frontMatter: FrontMatter } {
  const authors = findAllCommandArgs(source, 'author')
    .flatMap((arg) => splitTopLevel(arg, '\\and'))
    .map((a) => a.replace(/\\thanks\{[^{}]*\}/g, '').trim())
    .filter(Boolean);

  const affiliations = AFFILIATION_COMMANDS.flatMap((cmd) => findAllCommandArgs(source, cmd)).flatMap((arg) =>
    splitTopLevel(arg, '\\and')
  );

  const keywords: string[] = [];
  let text = source;
  for (const env of KEYWORD_ENVIRONMENTS) {
    text = text.replace(new RegExp(`\\\\begin\\{${env}\\}([\\s\\S]*?)\\\\end\\{${env}\\}`, 'g'), (full, body: string) => {
      keywords.push(...splitKeywords(body));
      return blank(full);
    });
  }
  const keywordCommand = findCommandArg(source, 'keywords');
  if (keywordCommand) keywords.push(...splitKeywords(keywordCommand));

  // acmart and others allow the abstract environment in the preamble, which the
  // body parser skips; lift it out so \maketitle can place it
  let preambleAbstract = '';
  const documentStart = text.indexOf('\\begin{document}');
  text = text.replace(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/g, (full, body: string, offset: number) => {
    if (documentStart === -1 || offset > documentStart) return full;
    preambleAbstract = body.trim();
    return blank(full);
  });

  const frontMatter: FrontMatter = {
    title: findCommandArg(source, 'title'),
    authors,
    affiliations,
    date: findCommandArg(source, 'date'),
    keywords,
    abstract: findCommandArg(source, 'abstract') || preambleAbstract,
  };

  for (const cmd of REMOVED_COMMANDS) {
    text = replaceCommand(text, cmd, (_arg, _opt, full) => blank(full));
  }
  text = replaceCommand(text, 'abstract', (_arg, _opt, full) => blank(full));
  text = text.replace(/\\(begin|end)\{frontmatter\}/g, '');

  return { text, frontMatter };
}
