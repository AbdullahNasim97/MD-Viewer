/**
 * test-utils.mjs
 * Shared test utilities, fixtures, and assertions for Lumina test suites.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

export const PROJECT_ROOT = path.resolve(__dirname, '../..');
export const SRC_DIR = path.resolve(PROJECT_ROOT, 'src');
export const SCRIPTS_DIR = path.resolve(PROJECT_ROOT, 'scripts');

export const verifier = require(path.resolve(SCRIPTS_DIR, 'verify-modularization.cjs'));

/**
 * Counts lines after normalizing CRLF and CR to LF.
 */
export function countLines(content) {
  if (!content) return 0;
  return content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').length;
}

/**
 * Recursively scans a directory and returns an array of absolute file paths.
 */
export function scanDirectory(dirPath, ignoredExts = new Set(['.ico', '.png', '.jpg', '.jpeg', '.woff', '.woff2'])) {
  const fileList = [];
  if (!fs.existsSync(dirPath)) return fileList;

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (!ignoredExts.has(ext)) {
          fileList.push(fullPath);
        }
      }
    }
  }

  walk(dirPath);
  return fileList;
}

/**
 * Creates a mock document tab fixture
 */
export function createMockTab(id, title, content, isDirty = false, mode = 'markdown') {
  return {
    id,
    title,
    content,
    isDirty,
    mode,
    filePath: `/workspace/${title}`,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    lastModified: new Date('2026-01-01T12:00:00Z')
  };
}

/**
 * Creates a mock document outline (TOC) fixture
 */
export function extractMockHeadings(markdownContent) {
  const headings = [];
  const lines = markdownContent.split('\n');
  lines.forEach((line, index) => {
    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      const slug = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      headings.push({
        id: `heading-${index}`,
        level,
        text,
        slug,
        line: index + 1
      });
    }
  });
  return headings;
}

/**
 * Simulates Command Palette filtering algorithm
 */
export function filterPaletteItems(items, query) {
  if (!query || query.trim() === '') return items;
  const q = query.toLowerCase().trim();
  return items.filter(item => {
    const labelMatch = item.label.toLowerCase().includes(q);
    const categoryMatch = item.category ? item.category.toLowerCase().includes(q) : false;
    const shortcutMatch = item.shortcut ? item.shortcut.toLowerCase().includes(q) : false;
    return labelMatch || categoryMatch || shortcutMatch;
  });
}
