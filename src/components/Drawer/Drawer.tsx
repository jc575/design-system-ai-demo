import React, { useEffect, useId, useRef } from 'react';
import './Drawer.css';
import { Icon } from '../Icon/Icon';

export type DrawerSize = 'sm' | 'md' | 'lg';

export interface DrawerProps {
  /** Whether the drawer is showing. The parent owns this, so the drawer never opens or closes on its own. */
  open: boolean;
  /** Called when the person presses Escape or the close button. Set open to false here. */
  onClose: () => void;
  /** Visible heading. Required. It also names the drawer for screen readers. */
  title: string;
  /** Three widths. More than two options, so this is a variant. On a phone every size fills the screen. */
  size?: DrawerSize;
  /** Slot. The detail content, such as one finding. It scrolls while the heading and buttons stay in view. */
  children: React.ReactNode;
  /** Slot. Buttons, with the main action last. */
  footer?: React.ReactNode;
}

/** A panel that slides in from the right edge to show the detail of one item. Built on the native dialog element, like Dialog, so the browser traps focus, makes the page behind inert, closes on Escape and returns focus to the control that opened it. */
export const Drawer = ({ open, onClose, title, size = 'md', children, footer }: DrawerProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="ds-drawer" data-size={size} aria-labelledby={titleId} onClose={onClose}>
      <header className="ds-drawer__header">
        <h2 className="ds-drawer__title" id={titleId}>{title}</h2>
        <button type="button" className="ds-drawer__close" aria-label="Close" onClick={onClose}><Icon name="close" size="md" /></button>
      </header>
      <div className="ds-drawer__body">{children}</div>
      {footer && <footer className="ds-drawer__footer">{footer}</footer>}
    </dialog>
  );
};
