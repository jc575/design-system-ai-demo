import React, { useEffect, useId, useRef } from 'react';
import './Dialog.css';
import { Icon } from '../Icon/Icon';

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps {
  /** Whether the dialog is showing. The parent owns this, so the dialog never opens or closes on its own. */
  open: boolean;
  /** Called when the person presses Escape or the close button. Set open to false here. */
  onClose: () => void;
  /** Visible heading. Required. It also names the dialog for screen readers. */
  title: string;
  /** Three widths. More than two options, so this is a variant. */
  size?: DialogSize;
  /** Slot. The content. Keep it short enough to decide in one sitting. */
  children: React.ReactNode;
  /** Slot. Buttons, with the main action last. Put autoFocus on the safest button when the action destroys something. */
  footer?: React.ReactNode;
}

/** Built on the native dialog element. The browser traps focus, makes the page behind inert, closes on Escape and returns focus to the button that opened it. */
export const Dialog = ({ open, onClose, title, size = 'md', children, footer }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="ds-dialog" data-size={size} aria-labelledby={titleId} onClose={onClose}>
      <header className="ds-dialog__header">
        <h2 className="ds-dialog__title" id={titleId}>{title}</h2>
        <button type="button" className="ds-dialog__close" aria-label="Close" onClick={onClose}><Icon name="close" size="md" /></button>
      </header>
      <div className="ds-dialog__body">{children}</div>
      {footer && <footer className="ds-dialog__footer">{footer}</footer>}
    </dialog>
  );
};
