/** GitHub-style slug: keeps letters and numbers in any script, one hyphen per space */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Plain text of a LaTeX section title, e.g. `\textbf{Intro}` -> `Intro`. */
export function latexTitleText(rawTitle: string): string {
  const raw = rawTitle.trim();
  return raw.replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '').trim() || raw;
}

/** Heading ID for a LaTeX section, from its source line; shared by the preview, its contents list and the outline */
export const latexHeadingId = (line: number) => `heading-line-${line}`;

export function createSlugger() {
  const seen = new Map<string, number>();
  return (text: string): string => {
    const base = slugify(text) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}
