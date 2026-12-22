import { CommentAnnotation } from '../types';

/** Notes as a readable Markdown document */
export function commentsToMarkdown(documentName: string, comments: CommentAnnotation[]): string {
  const sections = comments.map((c, index) =>
    [
      `### ${index + 1}. [${c.tag.toUpperCase()}] ${c.resolved ? '✅ (Resolved)' : '⏳ (Open)'}`,
      c.line && `- **Line**: ${c.line}`,
      c.selectedText && `- **Target Text**: _"${c.selectedText}"_`,
      `- **Note**: ${c.comment}`,
      `- **Date**: ${new Date(c.createdAt).toLocaleString()}`,
    ]
      .filter(Boolean)
      .join('\n')
  );
  return [`# Notes for ${documentName}`, `Exported on: ${new Date().toLocaleString()}`, ...sections].join('\n\n') + '\n';
}
