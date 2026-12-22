import { renderToStaticMarkup } from 'react-dom/server';
import { LatexArticle, LatexSlides } from '../../src/components/latex/LatexArticle';
import type { ParsedLatexDocument } from '../../src/latex/types';

/** HTML of the LaTeX preview, without the parts that need a browser */
export const renderLatex = (doc: ParsedLatexDocument) =>
  renderToStaticMarkup(
    doc.isBeamer ? <LatexSlides doc={doc} /> : <LatexArticle doc={doc} draftMode={false} onJumpToLine={() => undefined} isTwoColumn={false} totalPages={1} />
  );
