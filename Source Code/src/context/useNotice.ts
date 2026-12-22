import { useCallback, useEffect, useState } from 'react';

const VISIBLE_MS = 6000;

/** One short message at a time, shown by NoticeToast */
export function useNotice() {
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const notify = useCallback((message: string) => setNotice(message), []);
  const dismissNotice = useCallback(() => setNotice(null), []);

  return { notice, notify, dismissNotice };
}
