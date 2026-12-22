import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { CONTROL_CLASS, Field } from '../ui/Field';
import { OptionGroup } from '../ui/OptionGroup';
import { FormDialog } from './FormDialog';

const KINDS = [['Note', 'Note'], ['Tip', 'Tip'], ['Important', 'Important'], ['Warning', 'Warning'], ['Caution', 'Caution']] as const;

export const InsertCalloutModal: React.FC = () => {
  const { isLatex, close, insert } = useInsertDialog();
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>('Note');
  const [text, setText] = useState('');

  const submit = () => {
    const body = text.trim();
    if (isLatex) insert(`\\begin{quote}\n\\textbf{${kind}:} ${body}\n\\end{quote}\n`);
    else insert(`> [!${kind.toUpperCase()}]\n${body.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n')}\n`);
  };

  return (
    <FormDialog title="Insert callout" icon={<MessageSquare className="w-4 h-4" />} submitLabel="Insert callout" canSubmit={Boolean(text.trim())} onSubmit={submit} onClose={close}>
      <OptionGroup label="Kind" options={KINDS} value={kind} onChange={setKind} />
      <Field label="Message">
        <textarea autoFocus rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${CONTROL_CLASS} p-2.5 resize-y`} />
      </Field>
    </FormDialog>
  );
};
