import { LatexASTNode } from '../types';
import { extractArg } from './environmentParser';

export interface ParsedAlgorithmResult {
  node: LatexASTNode;
  caption?: string;
  label?: string;
}

/**
 * Parses algorithm and algorithmic pseudocode environments with indentation levels.
 */
export const parseAlgorithmBlock = (
  algBody: string,
  algorithmNumber: number,
  pageNumber: number,
  lineNumber: number
): ParsedAlgorithmResult => {
  const caption = extractArg(algBody, 'caption');
  const labelMatch = algBody.match(/\\label\{([^}]+)\}/);
  const label = labelMatch ? labelMatch[1].trim() : undefined;

  const algLines: Array<{ lineNumber: number; indent: number; text: string }> = [];
  let indentLevel = 0;
  let algLineIdx = 1;
  const rawAlgLines = algBody.split('\n');

  for (const al of rawAlgLines) {
    const trimmed = al.trim();
    if (
      trimmed.startsWith('\\begin{algorithm}') ||
      trimmed.startsWith('\\end{algorithm}') ||
      trimmed.startsWith('\\begin{algorithmic}') ||
      trimmed.startsWith('\\end{algorithmic}') ||
      trimmed.startsWith('\\caption') ||
      trimmed.startsWith('\\label')
    ) {
      continue;
    }
    if (trimmed.startsWith('\\ENDIF') || trimmed.startsWith('\\ENDFOR') || trimmed.startsWith('\\ENDWHILE')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }
    const formattedLine = trimmed
      .replace(/\\REQUIRE\s*/, 'Require: ')
      .replace(/\\ENSURE\s*/, 'Ensure: ')
      .replace(/\\STATE\s*/, '')
      .replace(/\\IF\{([^}]+)\}/, 'if $1 then')
      .replace(/\\ELSE/, 'else')
      .replace(/\\ELSIF\{([^}]+)\}/, 'else if $1 then')
      .replace(/\\ENDIF/, 'end if')
      .replace(/\\FOR\{([^}]+)\}/, 'for $1 do')
      .replace(/\\ENDFOR/, 'end for')
      .replace(/\\WHILE\{([^}]+)\}/, 'while $1 do')
      .replace(/\\ENDWHILE/, 'end while')
      .replace(/\\RETURN\s*/, 'return ');

    if (formattedLine) {
      algLines.push({
        lineNumber: algLineIdx++,
        indent: indentLevel,
        text: formattedLine,
      });
    }
    if (trimmed.startsWith('\\IF') || trimmed.startsWith('\\FOR') || trimmed.startsWith('\\WHILE')) {
      indentLevel++;
    }
  }

  const node: LatexASTNode = {
    type: 'algorithm',
    algNumber: algorithmNumber,
    algTitle: caption,
    label,
    algLines,
    page: pageNumber,
    lineNumber,
  };

  return { node, caption, label };
};
