import { useEffect } from 'react';

/** Reports the heading currently at the top of a rendered document */
export function useScrollSpy(containerRef: React.RefObject<HTMLElement>, content: unknown, onActive: (headingId: string) => void) {
  useEffect(() => {
    const headings = containerRef.current?.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]');
    if (!headings?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) onActive(visible.target.id);
      },
      { rootMargin: '0px 0px -70% 0px', threshold: 0.1 }
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [containerRef, content, onActive]);
}
