import { useEffect, useState } from 'react';

/** False until the screen has been painted once for `key`, which leaves time to show a placeholder */
export function useReadyAfterPaint(key: string) {
  const [readyKey, setReadyKey] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // The callback runs just before a paint; the timer runs after it
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => setReadyKey(key));
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [key]);

  return readyKey === key;
}
