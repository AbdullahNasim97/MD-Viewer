import { LatexPackageItem } from './packageCatalog';

/**
 * Parses currently loaded package names from the document preamble.
 * Respects comments (lines starting with %) and parses:
 * - \usepackage{pkg}
 * - \usepackage[options]{pkg}
 * - \usepackage{pkg1, pkg2, pkg3}
 */
export function parsePreamblePackages(content: string): Set<string> {
  const loaded = new Set<string>();
  if (!content) return loaded;

  // Isolate preamble: everything prior to \begin{document}
  const docBeginIndex = content.indexOf('\\begin{document}');
  const preamble = docBeginIndex !== -1 ? content.slice(0, docBeginIndex) : content;

  const lines = preamble.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    // Ignore lines that start with comment %
    if (line.startsWith('%')) continue;

    // Match \usepackage[options]{packages} or \usepackage{packages}
    const match = line.match(/\\usepackage(?:\s*\[[^\]]*\])?\s*\{([^}]+)\}/);
    if (match) {
      const packageListStr = match[1];
      const pkgs = packageListStr.split(',').map((p) => p.trim().toLowerCase());
      for (const p of pkgs) {
        if (p) {
          loaded.add(p);
        }
      }
    }
  }

  return loaded;
}

/**
 * Inserts a \usepackage line into the document preamble.
 * Strategy:
 * 1. If package already in document, no-op (return content untouched).
 * 2. If content is empty or lacks standard LaTeX structure, initialize standard preamble or insert directly.
 * 3. In standard documents, insert immediately after the last existing \usepackage line in the preamble.
 * 4. If no \usepackage exists yet, insert immediately before \begin{document}.
 * 5. If neither exists, insert after \documentclass or at the top of the file.
 */
export function addPackageToDocument(content: string, pkg: LatexPackageItem): string {
  const loaded = parsePreamblePackages(content);
  if (loaded.has(pkg.name.toLowerCase())) {
    return content;
  }

  const pkgLine = pkg.defaultOptions
    ? `\\usepackage[${pkg.defaultOptions}]{${pkg.name}}`
    : `\\usepackage{${pkg.name}}`;

  // Case 1: Empty document
  if (!content.trim()) {
    return `\\documentclass{article}\n${pkgLine}\n\n\\begin{document}\n\n\\end{document}\n`;
  }

  const docBeginRegex = /\\begin\{document\}/;
  const docBeginMatch = content.match(docBeginRegex);

  if (docBeginMatch && docBeginMatch.index !== undefined) {
    const preamble = content.slice(0, docBeginMatch.index);
    const bodyAndEnd = content.slice(docBeginMatch.index);

    // Find the last \usepackage occurrence in the preamble
    const lines = preamble.split('\n');
    let lastUsepackageLineIdx = -1;

    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed.startsWith('%') && /\\usepackage(?:\s*\[[^\]]*\])?\s*\{/.test(trimmed)) {
        lastUsepackageLineIdx = i;
      }
    }

    if (lastUsepackageLineIdx !== -1) {
      // Insert right after the last \usepackage line
      lines.splice(lastUsepackageLineIdx + 1, 0, pkgLine);
      return lines.join('\n') + bodyAndEnd;
    } else {
      // No existing \usepackage, check if there's \documentclass in preamble
      let insertIdx = lines.length;
      for (let i = 0; i < lines.length; i++) {
        if (/\\documentclass(?:\s*\[[^\]]*\])?\s*\{/.test(lines[i])) {
          insertIdx = i + 1;
        }
      }
      if (insertIdx < lines.length) {
        lines.splice(insertIdx, 0, pkgLine);
        return lines.join('\n') + bodyAndEnd;
      } else {
        const trimmedPreamble = preamble.trimEnd();
        return `${trimmedPreamble}\n${pkgLine}\n\n${bodyAndEnd}`;
      }
    }
  }

  // Document without \begin{document}
  const lines = content.split('\n');
  let lastUsepackageLineIdx = -1;
  let docClassIdx = -1;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed.startsWith('%') && /\\usepackage(?:\s*\[[^\]]*\])?\s*\{/.test(trimmed)) {
      lastUsepackageLineIdx = i;
    }
    if (/\\documentclass(?:\s*\[[^\]]*\])?\s*\{/.test(trimmed)) {
      docClassIdx = i;
    }
  }

  if (lastUsepackageLineIdx !== -1) {
    lines.splice(lastUsepackageLineIdx + 1, 0, pkgLine);
    return lines.join('\n');
  } else if (docClassIdx !== -1) {
    lines.splice(docClassIdx + 1, 0, pkgLine);
    return lines.join('\n');
  } else {
    return `${pkgLine}\n${content}`;
  }
}

/**
 * Surgically removes a package declaration from the document preamble.
 * Handles both standalone lines (\usepackage{pkg}) and comma-separated lists (\usepackage{pkg1, pkg2}).
 */
export function removePackageFromDocument(content: string, packageName: string): string {
  if (!content) return content;
  const targetName = packageName.trim().toLowerCase();

  const docBeginIndex = content.indexOf('\\begin{document}');
  const preamble = docBeginIndex !== -1 ? content.slice(0, docBeginIndex) : content;
  const remainder = docBeginIndex !== -1 ? content.slice(docBeginIndex) : '';

  const lines = preamble.split('\n');
  const updatedLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('%')) {
      updatedLines.push(rawLine);
      continue;
    }

    const match = rawLine.match(/(\\usepackage(?:\s*\[[^\]]*\])?\s*\{)([^}]+)(\})/);
    if (match) {
      const prefix = match[1];
      const pkgListStr = match[2];
      const suffix = match[3];

      const pkgs = pkgListStr.split(',').map((p) => p.trim());
      const filtered = pkgs.filter((p) => p.toLowerCase() !== targetName);

      if (filtered.length === 0) {
        // Entire line was just this package; omit this line
        continue;
      } else if (filtered.length < pkgs.length) {
        // Multi-package line: keep remaining packages
        const newLine = `${prefix}${filtered.join(', ')}${suffix}`;
        updatedLines.push(newLine);
        continue;
      }
    }

    updatedLines.push(rawLine);
  }

  return updatedLines.join('\n') + remainder;
}
