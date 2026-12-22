import React, { useState } from 'react';
import { Table } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { newLatexTable, newMarkdownTable, NewTable } from '../../services/tables/newTable';
import { Field } from '../ui/Field';
import { CheckOption, OptionGroup } from '../ui/OptionGroup';
import { TextInput } from '../ui/TextInput';
import { FormDialog } from './FormDialog';
import { TableSizeGrid } from './TableSizeGrid';

const ALIGNMENTS = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']] as const;
const clamp = (value: string, max: number) => Math.min(max, Math.max(1, Math.floor(Number(value)) || 1));

export const InsertTableModal: React.FC = () => {
  const { isLatex, close, insert } = useInsertDialog();
  const [table, setTable] = useState<NewTable>({ rows: 3, columns: 3, alignment: 'left', hasHeader: true });
  const change = (part: Partial<NewTable>) => setTable((prev) => ({ ...prev, ...part }));

  return (
    <FormDialog
      title="Insert table"
      size="sm"
      icon={<Table className="w-4 h-4" />}
      submitLabel="Insert table"
      onSubmit={() => insert(`\n${isLatex ? newLatexTable(table) : newMarkdownTable(table)}\n`)}
      onClose={close}
    >
      <div className="flex gap-5">
        <TableSizeGrid rows={table.rows} columns={table.columns} onChange={(rows, columns) => change({ rows, columns })} />
        <div className="flex-1 space-y-3">
          <Field label="Columns">
            <TextInput type="number" min={1} max={20} value={table.columns} onChange={(e) => change({ columns: clamp(e.target.value, 20) })} />
          </Field>
          <Field label="Rows">
            <TextInput type="number" min={1} max={100} value={table.rows} onChange={(e) => change({ rows: clamp(e.target.value, 100) })} />
          </Field>
        </div>
      </div>
      <OptionGroup label="Text alignment" options={ALIGNMENTS} value={table.alignment} onChange={(alignment) => change({ alignment })} />
      <CheckOption label="Header row" checked={table.hasHeader} onChange={(hasHeader) => change({ hasHeader })} />
    </FormDialog>
  );
};
