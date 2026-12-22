import React from 'react';
import { Button } from '../ui/Button';
import { ModalDialog, ModalDialogProps } from '../ui/ModalDialog';

interface FormDialogProps extends Omit<ModalDialogProps, 'isOpen' | 'footer'> {
  submitLabel: string;
  canSubmit?: boolean;
  onSubmit: () => void;
}

/** A dialog that is confirmed with Enter or its main button */
export const FormDialog: React.FC<FormDialogProps> = ({ submitLabel, canSubmit = true, onSubmit, children, ...dialog }) => (
  <ModalDialog
    {...dialog}
    isOpen
    footer={
      <>
        <Button variant="ghost" onClick={dialog.onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="dialog-form" disabled={!canSubmit}>{submitLabel}</Button>
      </>
    }
  >
    <form
      id="dialog-form"
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      {children}
    </form>
  </ModalDialog>
);
