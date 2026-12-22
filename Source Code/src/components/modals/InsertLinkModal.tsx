import React, { useState } from 'react';
import { Link } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { escapeUrl } from '../../services/conversion/toLatex/latexText';
import { Field } from '../ui/Field';
import { TextInput } from '../ui/TextInput';
import { FormDialog } from './FormDialog';

export const InsertLinkModal: React.FC = () => {
  const { isLatex, close, insert } = useInsertDialog();
  const [text, setText] = useState('');
  const [address, setAddress] = useState('');
  // "example.com" on its own would point to a file
  const url = address.trim().replace(/^(?=(?:www\.|[\w-]+(?:\.[\w-]+)*\.(?:com|org|net|edu|gov|io|dev)(?:[/?#]|$)))/i, 'https://');

  const submit = () => {
    const label = text.trim();
    if (isLatex) insert(label ? `\\href{${escapeUrl(url)}}{${label}}` : `\\url{${escapeUrl(url)}}`);
    // Spaces and brackets end a Markdown address unless it is in angle brackets
    else insert(`[${label || url}](${/[\s()]/.test(url) ? `<${url}>` : url})`);
  };

  return (
    <FormDialog title="Insert link" size="sm" icon={<Link className="w-4 h-4" />} submitLabel="Insert link" canSubmit={Boolean(url)} onSubmit={submit} onClose={close}>
      <Field label="Address">
        <TextInput value={address} onChange={(e) => setAddress(e.target.value)} placeholder="https://example.com" autoFocus />
      </Field>
      <Field label="Text to show">
        <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder="Leave empty to show the address" />
      </Field>
    </FormDialog>
  );
};
