import React, { useId } from 'react';
import './Select.css';
import { Icon } from '../Icon/Icon';

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Visible label. Required. */
  label: string;
  /** Short help under the field. Linked to the select for screen readers. */
  helperText?: string;
  /** Two options (valid or invalid), so this is a boolean. */
  error?: boolean;
  /** Plain language message that says what went wrong and how to fix it. Shown only when error is true. */
  errorMessage?: string;
  /** Slot. Pass <option> elements. A native select is used on purpose: it works with every screen reader, keyboard and phone. */
  children: React.ReactNode;
}

export const Select = ({ label, helperText, error = false, errorMessage, required, disabled, id, children, ...rest }: SelectProps) => {
  const autoId = useId();
  const selectId = id ?? `sel-${autoId}`;
  const helpId = helperText ? `${selectId}-help` : undefined;
  const errId = error && errorMessage ? `${selectId}-err` : undefined;
  return (
    <div className="ds-select" data-error={error || undefined} data-disabled={disabled || undefined}>
      <label className="ds-select__label" htmlFor={selectId}>
        {label}
        {required && <span className="ds-select__required"> (required)</span>}
      </label>
      <div className="ds-select__control">
        <select {...rest} id={selectId} className="ds-select__input" required={required} disabled={disabled} aria-invalid={error || undefined} aria-describedby={[helpId, errId].filter(Boolean).join(' ') || undefined}>
          {children}
        </select>
        <span className="ds-select__chevron"><Icon name="chevron-down" size="sm" /></span>
      </div>
      {helperText && <p className="ds-select__help" id={helpId}>{helperText}</p>}
      {error && errorMessage && (
        <p className="ds-select__error" id={errId} role="alert"><Icon name="circle-alert" size="sm" />{errorMessage}</p>
      )}
    </div>
  );
};
