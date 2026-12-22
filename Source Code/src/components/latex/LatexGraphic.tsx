import React, { useEffect, useMemo, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveDocumentPath, toFileUrl } from '../../utils/documentPaths';

// \includegraphics may omit the extension; try what pdflatex would find (except PDF)
const IMPLICIT_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'];

interface LatexGraphicProps {
  file?: string;
  documentPath?: string;
  draftMode?: boolean;
}

/** Loads an \includegraphics file relative to the document, or shows a placeholder */
export const LatexGraphic: React.FC<LatexGraphicProps> = ({ file, documentPath, draftMode }) => {
  const candidates = useMemo(() => {
    if (!file || !documentPath || draftMode) return [];
    const names = /\.[a-z0-9]+$/i.test(file) ? [file] : IMPLICIT_EXTENSIONS.map((ext) => file + ext);
    return names
      .map((name) => resolveDocumentPath(documentPath, name))
      .filter((path): path is string => path !== null && !/\.(pdf|eps|ps)$/i.test(path))
      .map(toFileUrl);
  }, [file, documentPath, draftMode]);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [candidates]);

  if (attempt < candidates.length) {
    return <img src={candidates[attempt]} alt={file} onError={() => setAttempt((n) => n + 1)} className="max-w-full max-h-[480px] mx-auto object-contain" />;
  }
  return (
    <div className="w-full h-32 flex flex-col items-center justify-center gap-1 border border-dashed border-neutral-300 dark:border-neutral-700 text-2xs text-muted">
      <ImageOff className="w-5 h-5" />
      <span className="font-mono break-all">{file || 'No image file'}</span>
      {draftMode && <span>Images are hidden in draft mode</span>}
    </div>
  );
};
