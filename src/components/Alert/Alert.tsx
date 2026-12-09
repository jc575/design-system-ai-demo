import React from 'react';
import './Alert.css';
import '../Button/Button.css'; // defines .ds-visually-hidden, shared by every component
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/paths';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  /** Four tones, so this is a variant. Each has its own icon shape and its own word, so colour is never the only signal. Use danger only for something that stopped the person or lost their work. */
  tone?: AlertTone;
  /** Short heading in plain words. Required. Say what happened, not who did it. */
  title: string;
  /** Slot. The detail. Say what to do next. Leave it out when the title is enough. */
  children?: React.ReactNode;
  /** Slot. One link or button for the next step, such as "Try again". */
  action?: React.ReactNode;
  /** Two options (can be closed or not), so this is a boolean. Use it only for messages a person can safely ignore. */
  dismissible?: boolean;
  /** Called when the close button is pressed. Remove the alert here. Needed when dismissible is true. */
  onDismiss?: () => void;
}

const ICONS: Record<AlertTone, IconName> = { info: 'info', success: 'circle-check', warning: 'triangle-alert', danger: 'octagon-alert' };
const WORDS: Record<AlertTone, string> = { info: 'Information', success: 'Success', warning: 'Warning', danger: 'Error' };

/** A message that stays on the page, next to the thing it is about. For a message that appears and fades, use Toast. */
export const Alert = ({ tone = 'info', title, children, action, dismissible = false, onDismiss }: AlertProps) => (
  <div className="ds-alert" data-tone={tone} role={tone === 'danger' ? 'alert' : 'status'}>
    <span className="ds-alert__icon"><Icon name={ICONS[tone]} size="md" /></span>
    <div className="ds-alert__content">
      <p className="ds-alert__title"><span className="ds-visually-hidden">{WORDS[tone]}: </span>{title}</p>
      {children && <div className="ds-alert__body">{children}</div>}
      {action && <div className="ds-alert__action">{action}</div>}
    </div>
    {dismissible && (
      <button type="button" className="ds-alert__close" aria-label="Dismiss" onClick={onDismiss}><Icon name="close" size="md" /></button>
    )}
  </div>
);
