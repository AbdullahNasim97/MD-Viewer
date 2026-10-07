import { useState, useMemo } from 'react';
import { useViewer } from '../context/ViewerContext';

export function useOutlineNavigator() {
  const { outline, activeHeadingId, scrollToHeading } = useViewer();
  const [filterText, setFilterText] = useState('');

  const filteredOutline = useMemo(() => {
    if (!filterText.trim()) return outline || [];
    const q = filterText.toLowerCase().trim();
    return (outline || []).filter((item) =>
      item.text.toLowerCase().includes(q)
    );
  }, [outline, filterText]);

  const handleHeadingClick = (id: string) => {
    scrollToHeading(id);
  };

  return {
    filterText,
    setFilterText,
    filteredOutline,
    activeHeadingId,
    handleHeadingClick,
    totalHeadings: (outline || []).length,
  };
}
