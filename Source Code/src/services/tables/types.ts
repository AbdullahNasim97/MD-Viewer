export type Side = 'before' | 'after';
export type Alignment = 'left' | 'center' | 'right';

/** Edits to the table at a text position; each returns the new document, or null when it does not apply */
export interface TableEditor {
  insertRow: (side: Side) => string | null;
  insertColumn: (side: Side) => string | null;
  deleteRow: () => string | null;
  deleteColumn: () => string | null;
  deleteTable: () => string;
  align: (alignment: Alignment) => string | null;
}
