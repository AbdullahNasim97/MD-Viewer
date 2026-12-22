import React, { useMemo, useState } from 'react';
import { BookPlus } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import {
  addReference, detectStyle, findReferences, formatCitation, formatReference, isMarkdownStyle, REFERENCE_STYLES, ReferenceDetails, ReferenceStyle, suggestKey,
} from '../../services/references';
import { FormDialog } from '../modals/FormDialog';
import { CONTROL_CLASS, Field } from '../ui/Field';
import { TextInput } from '../ui/TextInput';

type FieldName = keyof ReferenceDetails;
const FIELDS: [name: FieldName, label: string, className: string, placeholder?: string][] = [
  ['title', 'Title', 'col-span-6', 'Attention Is All You Need'],
  ['authors', 'Authors', 'col-span-4', 'A. Vaswani, N. Shazeer'],
  ['year', 'Year', 'col-span-2'],
  ['venue', 'Journal, conference or publisher', 'col-span-6'],
  ['volume', 'Volume', 'col-span-2'],
  ['issue', 'Issue', 'col-span-2'],
  ['pages', 'Pages', 'col-span-2'],
  ['link', 'DOI or web address', 'col-span-4'],
];
const EMPTY: ReferenceDetails = { key: '', title: '', authors: '', year: String(new Date().getFullYear()), venue: '', volume: '', issue: '', pages: '', link: '' };

export const AddReferenceModal: React.FC = () => {
  const { activeDocument: { content, name }, editorTextareaRef, updateActiveContent, setActiveModal } = useViewer();
  const detected = useMemo(() => detectStyle(content, name), [content, name]);
  const usedKeys = useMemo(() => findReferences(content, name).map((ref) => ref.key), [content, name]);
  const [style, setStyle] = useState<ReferenceStyle>(detected);
  const [fields, setFields] = useState(EMPTY);

  const key = fields.key.trim() || suggestKey(fields.authors, fields.year.trim(), style, usedKeys);
  const isTaken = usedKeys.includes(key);
  const citation = formatCitation(key, style);
  const entry = formatReference({ ...fields, key }, style);
  const close = () => setActiveModal(null);
  const set = (field: FieldName) => (e: React.ChangeEvent<HTMLInputElement>) => setFields((prev) => ({ ...prev, [field]: e.target.value }));

  const submit = () => {
    const editor = editorTextareaRef.current;
    const result = addReference(content, editor?.selectionStart ?? null, citation, entry, style);
    updateActiveContent(result.content);
    close();
    if (result.caret === null) return;
    const { caret } = result;
    setTimeout(() => {
      editor?.focus();
      editor?.setSelectionRange(caret, caret);
    }, 0);
  };

  return (
    <FormDialog
      title="New reference"
      subtitle="Cites it at the cursor and adds it to the reference list"
      icon={<BookPlus className="w-4 h-4" />}
      submitLabel="Add reference"
      canSubmit={Boolean(fields.title.trim() && fields.authors.trim()) && !isTaken}
      onSubmit={submit}
      onClose={close}
    >
      <div className="grid grid-cols-6 gap-3">
        {FIELDS.map(([field, label, className, placeholder]) => (
          <Field key={field} label={label} className={className}>
            <TextInput autoFocus={field === 'title'} value={fields[field]} onChange={set(field)} placeholder={placeholder} />
          </Field>
        ))}
        <Field label="Citation key" className="col-span-2">
          <TextInput value={fields.key} onChange={set('key')} placeholder={key} error={isTaken} />
        </Field>
        <Field label="Style" className="col-span-6">
          <select value={style} onChange={(e) => setStyle(e.target.value as ReferenceStyle)} className={`${CONTROL_CLASS} h-8 px-2`}>
            {REFERENCE_STYLES.filter(([id]) => isMarkdownStyle(id) === isMarkdownStyle(detected)).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </Field>
      </div>
      {isTaken && <p role="alert" className="text-rose-600 dark:text-rose-400">The key “{key}” is already used in this document.</p>}
      <pre aria-label="Preview" className="p-3 whitespace-pre-wrap break-words rounded bg-neutral-50 dark:bg-canvas text-2xs select-text">{`${citation}\n\n${entry}`}</pre>
    </FormDialog>
  );
};
