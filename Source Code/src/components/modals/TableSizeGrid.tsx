import React from 'react';

const SIZE = 8;

interface TableSizeGridProps {
  rows: number;
  columns: number;
  onChange: (rows: number, columns: number) => void;
}

/** Click a square to set the size of the table */
export const TableSizeGrid: React.FC<TableSizeGridProps> = ({ rows, columns, onChange }) => (
  <div className="inline-grid grid-cols-8 gap-1" aria-hidden="true">
    {Array.from({ length: SIZE * SIZE }, (_, i) => {
      const row = Math.floor(i / SIZE) + 1;
      const column = (i % SIZE) + 1;
      const isInside = row <= rows && column <= columns;
      return (
        <div
          key={i}
          onClick={() => onChange(row, column)}
          className={`w-5 h-5 rounded-xs border cursor-pointer ${
            isInside
              ? 'bg-blue-500 border-blue-600'
              : 'bg-neutral-50 dark:bg-raised border-neutral-300 dark:border-line hover:border-blue-500'
          }`}
        />
      );
    })}
  </div>
);
