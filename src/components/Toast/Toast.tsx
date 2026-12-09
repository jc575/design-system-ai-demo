import React, { useEffect, useState } from 'react';
import './Toast.css';
import '../Button/Button.css'; // defines .ds-visually-hidden, shared by every component
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/paths';

export type ToastTone = 'info' | 'success' | 'warning';

export interface ToastProps {
  /** Whether the toast is showing. The parent owns this. */
  open: boolean;
  /** Called when the person closes it, when the time runs out, or when they press Escape while focus is in it. Set open to false here. */
  onClose: () => void;
  /** Three tones, so this is a variant. Each has its own icon shape and its own word. Errors that stop the person are not toasts. Use an Alert for those, because a toast disappears. */
  tone?: ToastTone;
  /** Slot. One short sentence that says what happened, such as "Finding F-1043 resolved". */
  children: React.ReactNode;
  /** Slot. One button, such as Undo. */
  action?: React.ReactNode;
  /** How long it stays, in milliseconds. 0 keeps it until the person closes it. The timer stops while the pointer is over it or focus is inside it, and starts again when they leave. */
  duration?: number;
}

const ICONS: Record<ToastTone, IconName> = { info: 'info', success: 'circle-check', warning: 'triangle-alert' };
const WORDS: Record<ToastTone, string> = { info: 'Information', success: 'Success', warning: 'Warning' };

/** A short message about something that just happened. It sits in a polite live region that is always on the page, so screen readers announce each new message without taking focus. */
export const Toast = ({ open, onClose, tone = 'info', children, action, duration = 8000 }: ToastProps) => {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!open || paused || duration <= 0) return;
    const t = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(t);
  }, [open, paused, duration, onClose]);
  return (
    <div className="ds-toast-region" role="status" aria-live="polite" aria-atomic="true">
      {open && (
        <div
          className="ds-toast" data-tone={tone}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
        >
          <span className="ds-toast__icon"><Icon name={ICONS[tone]} size="md" /></span>
          <p className="ds-toast__message"><span className="ds-visually-hidden">{WORDS[tone]}: </span>{children}</p>
          {action && <div className="ds-toast__action">{action}</div>}
          <button type="button" className="ds-toast__close" aria-label="Close" onClick={onClose}><Icon name="close" size="md" /></button>
        </div>
      )}
    </div>
  );
};
