/**
 * tableDetector.ts
 * Inspects whether the cursor or selection is inside a Markdown table or LaTeX tabular environment,
 * and provides table editing operations: insert row, insert column, delete row, delete column,
 * delete table, and set column alignment.
 */

export interface TableInspectionResult {
  insideTable: boolean;
  type: 'markdown' | 'latex' | null;
  rowIndex: number;      // 0-based index of row in table
  colIndex: number;      // 0-based index of col in row
  totalRows: number;
  totalCols: number;
  tableStartPos: number; // character start index in docContent
  tableEndPos: number;   // character end index in docContent
  currentLineText: string;
}

/**
 * Checks if a line resembles a Markdown table row (e.g. `| foo | bar |`)
 */
function isMarkdownTableRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  // Has at least two pipes or starts/ends with pipe
  return (trimmed.startsWith('|') && trimmed.endsWith('|')) || (trimmed.match(/\|/g) || []).length >= 2;
}

/**
 * Checks if a line is a Markdown table separator line (e.g. `| :--- | :---: | ---: |`)
 */
function isMarkdownSeparatorRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  // Strip pipes, spaces, colons, dashes; if anything else is left, it's not pure separator
  const inner = trimmed.replace(/[|\s\-:]/g, '');
  return inner.length === 0;
}

/**
 * Parses a markdown row into trimmed cell contents
 */
function parseMarkdownCells(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((c) => c.trim());
}

/**
 * Reconstructs a markdown row from cell strings
 */
function buildMarkdownRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

/**
 * Inspects cursor context for Markdown and LaTeX tables
 */
export function inspectTableContext(content: string, cursorPos: number): TableInspectionResult {
  const defaultRes: TableInspectionResult = {
    insideTable: false,
    type: null,
    rowIndex: -1,
    colIndex: -1,
    totalRows: 0,
    totalCols: 0,
    tableStartPos: -1,
    tableEndPos: -1,
    currentLineText: '',
  };

  if (!content) return defaultRes;

  // 1. Check for LaTeX tabular environment
  const textBefore = content.substring(0, cursorPos);
  const lastBeginTab = textBefore.lastIndexOf('\\begin{tabular');
  const lastEndTab = textBefore.lastIndexOf('\\end{tabular}');

  if (lastBeginTab !== -1 && lastBeginTab > lastEndTab) {
    const endTabIdx = content.indexOf('\\end{tabular}', cursorPos);
    if (endTabIdx !== -1) {
      const fullEnd = endTabIdx + '\\end{tabular}'.length;
      const tabularBlock = content.substring(lastBeginTab, fullEnd);
      const lines = tabularBlock.split('\n');

      // Estimate row & col
      const relCursor = cursorPos - lastBeginTab;
      const relBefore = tabularBlock.substring(0, relCursor);
      const rows = relBefore.split(/\\\\/);
      const currentRow = Math.max(0, rows.length - 1);
      const currentCells = (rows[rows.length - 1] || '').split('&');
      const currentCol = Math.max(0, currentCells.length - 1);

      // Estimate total cols from \begin{tabular}{...}
      const specMatch = tabularBlock.match(/\\begin\{tabular\}\{([^}]+)\}/);
      let totalCols = 3;
      if (specMatch && specMatch[1]) {
        totalCols = (specMatch[1].match(/[lcr]/g) || []).length || 3;
      }

      return {
        insideTable: true,
        type: 'latex',
        rowIndex: currentRow,
        colIndex: currentCol,
        totalRows: lines.length,
        totalCols,
        tableStartPos: lastBeginTab,
        tableEndPos: fullEnd,
        currentLineText: lines[Math.min(currentRow, lines.length - 1)] || '',
      };
    }
  }

  // 2. Check for Markdown table
  const lines = content.split('\n');
  let charCount = 0;
  let currentLineIndex = -1;
  let lineStartPos = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineLen = lines[i].length + 1; // +1 for \n
    if (charCount + lineLen > cursorPos || (i === lines.length - 1 && cursorPos >= charCount)) {
      currentLineIndex = i;
      lineStartPos = charCount;
      break;
    }
    charCount += lineLen;
  }

  if (currentLineIndex === -1) return defaultRes;

  const currentLine = lines[currentLineIndex];
  if (!isMarkdownTableRow(currentLine)) {
    return defaultRes;
  }

  // Find table start by scanning up
  let startLine = currentLineIndex;
  while (startLine > 0 && isMarkdownTableRow(lines[startLine - 1])) {
    startLine--;
  }

  // Find table end by scanning down
  let endLine = currentLineIndex;
  while (endLine < lines.length - 1 && isMarkdownTableRow(lines[endLine + 1])) {
    endLine++;
  }

  // A valid markdown table must have at least 2 rows (header + separator or data)
  if (endLine - startLine < 1) {
    return defaultRes;
  }

  const tableLines = lines.slice(startLine, endLine + 1);
  const rowIndex = currentLineIndex - startLine;

  // Calculate colIndex based on cursor position relative to pipes
  const textBeforeCursorInLine = currentLine.substring(0, Math.max(0, cursorPos - lineStartPos));
  const pipesBefore = (textBeforeCursorInLine.match(/\|/g) || []).length;
  // If line starts with |, colIndex is pipesBefore - 1 (0-indexed)
  const colIndex = currentLine.trim().startsWith('|') ? Math.max(0, pipesBefore - 1) : pipesBefore;

  // Total cols from first row
  const firstRowCells = parseMarkdownCells(tableLines[0]);
  const totalCols = Math.max(1, firstRowCells.length);

  // Compute character start and end pos of table
  let tableStartPos = 0;
  for (let i = 0; i < startLine; i++) {
    tableStartPos += lines[i].length + 1;
  }
  let tableEndPos = tableStartPos;
  for (let i = startLine; i <= endLine; i++) {
    tableEndPos += lines[i].length + (i === lines.length - 1 ? 0 : 1);
  }

  return {
    insideTable: true,
    type: 'markdown',
    rowIndex,
    colIndex: Math.min(colIndex, totalCols - 1),
    totalRows: tableLines.length,
    totalCols,
    tableStartPos,
    tableEndPos,
    currentLineText: currentLine,
  };
}

// =========================================================
// Markdown Table Manipulations
// =========================================================

export function insertMarkdownRow(
  content: string,
  cursorPos: number,
  direction: 'above' | 'below'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'markdown') return { newContent: content, newCursor: cursorPos };

  const lines = content.split('\n');
  const linesBefore = content.substring(0, table.tableStartPos).split('\n');
  const startLineIdx = linesBefore.length - 1;
  const currentLineIdx = startLineIdx + table.rowIndex;

  const emptyCells = Array(table.totalCols).fill('    ');
  const newRow = buildMarkdownRow(emptyCells);

  let insertLineIdx = currentLineIdx;
  if (direction === 'above') {
    // If on header, cannot insert above header; insert as first body row below separator
    if (table.rowIndex === 0) {
      insertLineIdx = Math.min(lines.length, currentLineIdx + 2);
    }
  } else {
    // If on header (row 0), insert below separator (row 1)
    if (table.rowIndex === 0 && table.totalRows >= 2 && isMarkdownSeparatorRow(lines[currentLineIdx + 1])) {
      insertLineIdx = currentLineIdx + 2;
    } else {
      insertLineIdx = currentLineIdx + 1;
    }
  }

  lines.splice(insertLineIdx, 0, newRow);
  const newContent = lines.join('\n');

  // Calculate new cursor position inside first cell of new row
  let newCursor = 0;
  for (let i = 0; i < insertLineIdx; i++) {
    newCursor += lines[i].length + 1;
  }
  newCursor += 2; // after `| `

  return { newContent, newCursor };
}

export function insertMarkdownColumn(
  content: string,
  cursorPos: number,
  direction: 'left' | 'right'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'markdown') return { newContent: content, newCursor: cursorPos };

  const lines = content.split('\n');
  const linesBefore = content.substring(0, table.tableStartPos).split('\n');
  const startLineIdx = linesBefore.length - 1;
  const endLineIdx = startLineIdx + table.totalRows - 1;

  const targetCol = direction === 'left' ? table.colIndex : table.colIndex + 1;

  for (let i = startLineIdx; i <= endLineIdx; i++) {
    const line = lines[i];
    const isSep = isMarkdownSeparatorRow(line);
    const cells = parseMarkdownCells(line);

    // Pad if needed
    while (cells.length < table.totalCols) {
      cells.push(isSep ? '---' : '');
    }

    const insertedVal = isSep ? '---' : i === startLineIdx ? `Header ${targetCol + 1}` : '    ';
    cells.splice(targetCol, 0, insertedVal);
    lines[i] = buildMarkdownRow(cells);
  }

  const newContent = lines.join('\n');
  return { newContent, newCursor: cursorPos };
}

export function deleteMarkdownRow(
  content: string,
  cursorPos: number
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'markdown') return { newContent: content, newCursor: cursorPos };

  // If table only has 2 rows (header + sep), deleting row deletes whole table
  if (table.totalRows <= 2) {
    return deleteTableBlock(content, table.tableStartPos, table.tableEndPos);
  }

  const lines = content.split('\n');
  const linesBefore = content.substring(0, table.tableStartPos).split('\n');
  const startLineIdx = linesBefore.length - 1;
  const currentLineIdx = startLineIdx + table.rowIndex;

  // Don't delete separator row directly
  if (isMarkdownSeparatorRow(lines[currentLineIdx])) {
    return { newContent: content, newCursor: cursorPos };
  }

  lines.splice(currentLineIdx, 1);
  const newContent = lines.join('\n');
  const newCursor = Math.min(cursorPos, newContent.length);

  return { newContent, newCursor };
}

export function deleteMarkdownColumn(
  content: string,
  cursorPos: number
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'markdown') return { newContent: content, newCursor: cursorPos };

  // If only 1 column, deleting it deletes table
  if (table.totalCols <= 1) {
    return deleteTableBlock(content, table.tableStartPos, table.tableEndPos);
  }

  const lines = content.split('\n');
  const linesBefore = content.substring(0, table.tableStartPos).split('\n');
  const startLineIdx = linesBefore.length - 1;
  const endLineIdx = startLineIdx + table.totalRows - 1;

  for (let i = startLineIdx; i <= endLineIdx; i++) {
    const cells = parseMarkdownCells(lines[i]);
    if (table.colIndex < cells.length) {
      cells.splice(table.colIndex, 1);
      lines[i] = buildMarkdownRow(cells);
    }
  }

  const newContent = lines.join('\n');
  return { newContent, newCursor: cursorPos };
}

export function setMarkdownCellAlignment(
  content: string,
  cursorPos: number,
  alignment: 'left' | 'center' | 'right'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'markdown') return { newContent: content, newCursor: cursorPos };

  const lines = content.split('\n');
  const linesBefore = content.substring(0, table.tableStartPos).split('\n');
  const startLineIdx = linesBefore.length - 1;

  // Separator is normally at startLineIdx + 1
  const sepIdx = startLineIdx + 1;
  if (sepIdx >= lines.length || !isMarkdownSeparatorRow(lines[sepIdx])) {
    return { newContent: content, newCursor: cursorPos };
  }

  const cells = parseMarkdownCells(lines[sepIdx]);
  const token = alignment === 'center' ? ':---:' : alignment === 'right' ? '---:' : ':---';

  if (table.colIndex < cells.length) {
    cells[table.colIndex] = token;
  } else {
    while (cells.length < table.colIndex) {
      cells.push('---');
    }
    cells.push(token);
  }

  lines[sepIdx] = buildMarkdownRow(cells);
  const newContent = lines.join('\n');

  return { newContent, newCursor: cursorPos };
}

// =========================================================
// LaTeX Tabular Manipulations
// =========================================================

export function insertLatexRow(
  content: string,
  cursorPos: number,
  direction: 'above' | 'below'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'latex') return { newContent: content, newCursor: cursorPos };

  const cols = Math.max(1, table.totalCols);
  const emptyRow = `    ${Array(cols).fill('Val').join(' & ')} \\\\ \\hline\n`;

  // Find line break of current line
  const nextNewline = content.indexOf('\n', cursorPos);
  const prevNewline = content.lastIndexOf('\n', cursorPos);

  let insertPos = cursorPos;
  if (direction === 'below') {
    insertPos = nextNewline !== -1 ? nextNewline + 1 : content.length;
  } else {
    insertPos = prevNewline !== -1 ? prevNewline + 1 : table.tableStartPos;
  }

  const newContent = content.substring(0, insertPos) + emptyRow + content.substring(insertPos);
  return { newContent, newCursor: insertPos + 4 };
}

export function insertLatexColumn(
  content: string,
  cursorPos: number,
  direction: 'left' | 'right'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'latex') return { newContent: content, newCursor: cursorPos };

  const tabBlock = content.substring(table.tableStartPos, table.tableEndPos);
  // Add spec to \begin{tabular}{...}
  const updatedBlock = tabBlock.replace(/\\begin\{tabular\}\{([^}]+)\}/, (match, specs) => {
    const list = specs.split('');
    const target = direction === 'left' ? table.colIndex : table.colIndex + 1;
    list.splice(Math.min(target, list.length), 0, ' c');
    return `\\begin{tabular}{${list.join('').trim()}}`;
  });

  const newContent = content.substring(0, table.tableStartPos) + updatedBlock + content.substring(table.tableEndPos);
  return { newContent, newCursor: cursorPos };
}

export function setLatexCellAlignment(
  content: string,
  cursorPos: number,
  alignment: 'left' | 'center' | 'right'
): { newContent: string; newCursor: number } {
  const table = inspectTableContext(content, cursorPos);
  if (!table.insideTable || table.type !== 'latex') return { newContent: content, newCursor: cursorPos };

  const code = alignment === 'left' ? 'l' : alignment === 'right' ? 'r' : 'c';
  const tabBlock = content.substring(table.tableStartPos, table.tableEndPos);

  const updatedBlock = tabBlock.replace(/\\begin\{tabular\}\{([^}]+)\}/, (match, specs) => {
    const cleanSpecs = specs.replace(/\s+/g, '').split('');
    if (table.colIndex < cleanSpecs.length) {
      cleanSpecs[table.colIndex] = code;
    }
    return `\\begin{tabular}{${cleanSpecs.join(' ')}}`;
  });

  const newContent = content.substring(0, table.tableStartPos) + updatedBlock + content.substring(table.tableEndPos);
  return { newContent, newCursor: cursorPos };
}

export function deleteTableBlock(
  content: string,
  startPos: number,
  endPos: number
): { newContent: string; newCursor: number } {
  if (startPos < 0 || endPos <= startPos) return { newContent: content, newCursor: 0 };

  // Remove surrounding newline if exists
  let s = startPos;
  let e = endPos;
  if (s > 0 && content[s - 1] === '\n') s--;
  if (e < content.length && content[e] === '\n') e++;

  const newContent = content.substring(0, s) + content.substring(e);
  return { newContent, newCursor: Math.max(0, s) };
}
