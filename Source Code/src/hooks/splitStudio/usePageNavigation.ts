import { useCallback, useEffect, useState } from 'react';

/** Moves between the manual page breaks of a LaTeX document */
export function usePageNavigation(previewRef: React.RefObject<HTMLElement | null>, documentId: string, content: string) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = (content.match(/\\(newpage|clearpage|pagebreak)\b/g)?.length ?? 0) + 1;

  useEffect(() => setCurrentPage(1), [documentId]);

  const goToPage = useCallback(
    (page: number) => {
      const target = Math.min(Math.max(page, 1), totalPages);
      setCurrentPage(target);
      const divider = previewRef.current?.querySelectorAll('.pagebreak-divider')[target - 2];
      if (divider) divider.scrollIntoView({ behavior: 'smooth' });
      else previewRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [previewRef, totalPages]
  );

  return { currentPage: Math.min(currentPage, totalPages), totalPages, goToPage };
}
