/**
 * Environment block extraction utilities supporting nested depth matching.
 */

export const extractArg = (text: string, cmd: string): string => {
  const match = text.match(new RegExp(`\\\\${cmd}\\s*\\{([^}]+)\\}`, 'i'));
  return match ? match[1].trim() : '';
};

export const extractBlock = (fullText: string, env: string): string => {
  const match = fullText.match(new RegExp(`\\\\begin\\{${env}\\}([\\s\\S]*?)\\\\end\\{${env}\\}`, 'i'));
  return match ? match[1].trim() : '';
};

/**
 * Extracts balanced environment blocks across lines using a nesting depth counter.
 * Correctly handles nested environments with identical names (e.g. itemize within itemize,
 * minipage within minipage) without premature closing.
 */
export const extractBalancedBlock = (
  lines: string[],
  startLineIdx: number,
  envName: string
): { body: string; endLineIdx: number; fullBlock: string } => {
  let depth = 0;
  const blockLines: string[] = [];
  let endLineIdx = startLineIdx;
  const beginRegex = new RegExp(`\\\\begin\\{${envName}\\*?\\}`, 'g');
  const endRegex = new RegExp(`\\\\end\\{${envName}\\*?\\}`, 'g');

  for (let j = startLineIdx; j < lines.length; j++) {
    const l = lines[j];
    blockLines.push(l);

    const begins = l.match(beginRegex) || [];
    const ends = l.match(endRegex) || [];
    depth += begins.length - ends.length;

    if (depth <= 0 && j >= startLineIdx) {
      endLineIdx = j;
      break;
    }
  }

  const fullBlock = blockLines.join('\n');
  // Strip outer \begin{envName}... and \end{envName}
  const openMatch = fullBlock.match(
    new RegExp(`^([\\s\\S]*?\\\\begin\\{${envName}\\*?\\}(?:\\[[^\\]]*\\])?(?:\\{[^}]*\\})*)`)
  );
  const closeMatch = fullBlock.match(new RegExp(`(\\\\end\\{${envName}\\*?\\}[^\\n]*)$`));

  let body = fullBlock;
  if (openMatch) body = body.substring(openMatch[0].length);
  if (closeMatch) body = body.substring(0, body.length - closeMatch[0].length);

  return { body: body.trim(), endLineIdx, fullBlock };
};
