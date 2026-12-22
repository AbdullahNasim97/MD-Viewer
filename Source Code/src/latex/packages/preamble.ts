import type { LatexPackage } from './types';

const USEPACKAGE_RE = /^(\s*\\usepackage\s*(?:\[[^\]]*\])?\s*\{)([^}]+)(\}.*)$/;
const splitNames = (list: string) => list.split(',').map((name) => name.trim()).filter(Boolean);

/** Lines before \begin{document}, and the rest of the document */
function splitPreamble(content: string) {
  const start = content.indexOf('\\begin{document}');
  const end = start === -1 ? content.length : start;
  return { lines: content.slice(0, end).split('\n'), rest: content.slice(end) };
}

export const packageLine = ({ name, defaultOptions }: LatexPackage) =>
  `\\usepackage${defaultOptions ? `[${defaultOptions}]` : ''}{${name}}`;

/** Names of the packages the preamble loads, in lower case */
export function listPackages(content: string): Set<string> {
  const names = splitPreamble(content).lines.flatMap((line) => splitNames(line.match(USEPACKAGE_RE)?.[2] ?? ''));
  return new Set(names.map((name) => name.toLowerCase()));
}

/** Adds a package after the last one loaded, or after \documentclass */
export function addPackage(content: string, pkg: LatexPackage): string {
  if (listPackages(content).has(pkg.name.toLowerCase())) return content;
  if (!content.trim()) return `\\documentclass{article}\n${packageLine(pkg)}\n\n\\begin{document}\n\n\\end{document}\n`;

  const { lines, rest } = splitPreamble(content);
  const lastPackage = lines.findLastIndex((line) => USEPACKAGE_RE.test(line));
  const after = lastPackage === -1 ? lines.findIndex((line) => /^\s*\\documentclass\b/.test(line)) : lastPackage;
  lines.splice(after + 1, 0, packageLine(pkg));
  return lines.join('\n') + rest;
}

/** Removes a package, keeping others that share its \usepackage line */
export function removePackage(content: string, name: string): string {
  const { lines, rest } = splitPreamble(content);
  const kept = lines.flatMap((line) => {
    const match = line.match(USEPACKAGE_RE);
    if (!match) return [line];
    const names = splitNames(match[2]);
    const others = names.filter((other) => other.toLowerCase() !== name.toLowerCase());
    if (others.length === names.length) return [line];
    return others.length > 0 ? [`${match[1]}${others.join(', ')}${match[3]}`] : [];
  });
  return kept.join('\n') + rest;
}
