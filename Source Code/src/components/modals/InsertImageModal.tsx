import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { slugify } from '../../utils/slug';
import { describeImage } from '../../utils/imageSource';
import { Field } from '../ui/Field';
import { TextInput } from '../ui/TextInput';
import { FormDialog } from './FormDialog';

const isShowable = (address: string) => /^(https?|data|file):/i.test(address);

export const InsertImageModal: React.FC = () => {
  const { activeDocument, isLatex, close, insert } = useInsertDialog();
  const [address, setAddress] = useState('');
  const [preview, setPreview] = useState('');
  const [alt, setAlt] = useState('');
  const [caption, setCaption] = useState('');
  const source = address.trim();

  const pickFile = async (file?: File) => {
    if (!file) return;
    const image = await describeImage(file, activeDocument.path);
    setAddress(image.address);
    setPreview(image.preview);
    if (!alt) setAlt(file.name.replace(/\.[^.]+$/, ''));
  };

  const submit = () => {
    const label = alt.trim() || 'image';
    const title = caption.trim();
    if (isLatex) {
      insert(`\n\\begin{figure}[htbp]\n  \\centering\n  \\includegraphics[width=\\linewidth]{${source}}\n  \\caption{${title || label}}\n  \\label{fig:${slugify(label)}}\n\\end{figure}\n`);
    } else {
      const target = /[\s()]/.test(source) ? `<${source}>` : source;
      insert(`![${label}](${target}${title ? ` "${title.replace(/"/g, '\\"')}"` : ''})`);
    }
  };

  return (
    <FormDialog title="Insert image" size="sm" icon={<ImageIcon className="w-4 h-4" />} submitLabel="Insert image" canSubmit={Boolean(source)} onSubmit={submit} onClose={close}>
      <Field label="Choose a file" hint={activeDocument.path ? undefined : 'Save the document first to link images relative to it.'}>
        <input type="file" accept="image/*" onChange={(e) => pickFile(e.target.files?.[0])} className="block w-full text-muted file:mr-3 file:px-3 file:py-1.5 file:rounded file:border-0 file:bg-neutral-100 dark:file:bg-hover file:text-neutral-800 dark:file:text-neutral-200 file:cursor-pointer" />
      </Field>
      <Field label="Or enter a path or web address">
        <TextInput
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            setPreview(isShowable(e.target.value) ? e.target.value : '');
          }}
          placeholder="images/diagram.png"
        />
      </Field>
      <Field label="Description" hint="Read aloud by screen readers, and shown when the image is missing">
        <TextInput value={alt} onChange={(e) => setAlt(e.target.value)} />
      </Field>
      <Field label={isLatex ? 'Caption' : 'Title shown on hover'}>
        <TextInput value={caption} onChange={(e) => setCaption(e.target.value)} />
      </Field>
      {preview && <img src={preview} alt="" className="max-h-32 mx-auto object-contain" />}
    </FormDialog>
  );
};
