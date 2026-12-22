import React, { useState } from 'react';
import { Sigma } from 'lucide-react';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { renderKaTeX } from '../../latex/latexStyler';
import { Button } from '../ui/Button';
import { CONTROL_CLASS, Field } from '../ui/Field';
import { OptionGroup } from '../ui/OptionGroup';
import { FormDialog } from './FormDialog';

const EXAMPLES = [
  ['Fraction', '\\frac{a}{b}'],
  ['Square root', '\\sqrt{x}'],
  ['Integral', '\\int_{a}^{b} f(x)\\,dx'],
  ['Sum', '\\sum_{i=1}^{n} x_i'],
  ['Limit', '\\lim_{x \\to \\infty} f(x)'],
  ['Matrix', '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}'],
  ['Quadratic formula', 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}'],
] as const;
const PLACES = [['block', 'On its own line'], ['inline', 'In the text']] as const;

export const InsertMathModal: React.FC = () => {
  const { isLatex, close, insert } = useInsertDialog();
  const [formula, setFormula] = useState('E = mc^2');
  const [place, setPlace] = useState<'block' | 'inline'>('block');
  const source = formula.trim();

  const submit = () => {
    if (place === 'inline') insert(`$${source}$`);
    else insert(isLatex ? `\n\\begin{equation}\n${source}\n\\end{equation}\n` : `\n$$\n${source}\n$$\n`);
  };

  return (
    <FormDialog title="Insert equation" icon={<Sigma className="w-4 h-4" />} submitLabel="Insert equation" canSubmit={Boolean(source)} onSubmit={submit} onClose={close}>
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLES.map(([label, code]) => (
          <Button key={label} type="button" size="xs" onClick={() => setFormula(code)}>{label}</Button>
        ))}
      </div>
      <Field label="Formula in LaTeX">
        <textarea autoFocus rows={3} value={formula} onChange={(e) => setFormula(e.target.value)} className={`${CONTROL_CLASS} p-2.5 font-mono text-sm resize-y`} />
      </Field>
      <OptionGroup label="Placement" options={PLACES} value={place} onChange={setPlace} />
      <div>
        <div className="mb-1 font-semibold">Preview</div>
        <div className="min-h-16 p-4 flex items-center justify-center overflow-x-auto rounded border border-neutral-200 dark:border-line text-base text-neutral-900 dark:text-neutral-100">
          {renderKaTeX(source, place === 'block')}
        </div>
      </div>
    </FormDialog>
  );
};
