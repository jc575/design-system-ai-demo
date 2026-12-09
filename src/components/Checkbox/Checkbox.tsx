import React, { useEffect, useId, useRef } from 'react';
import './Checkbox.css';
import { Icon } from '../Icon/Icon';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Visible text. Required. A checkbox without a name cannot be used with a screen reader. */
  label: string;
  /** Short help under the label. Linked to the input for screen readers. */
  helperText?: string;
  /** Two options, so this is a boolean. Use for a "select all" box when only some children are checked. */
  indeterminate?: boolean;
  /** Two options (valid or invalid), so this is a boolean. */
  error?: boolean;
  /** Plain language message that says what went wrong and how to fix it. Shown only when error is true. */
  errorMessage?: string;
  /** Two options, so this is a boolean. Hides the text visually and keeps it for screen readers. Use only inside a table row, where the row gives the context. */
  labelHidden?: boolean;
}

export const Checkbox = ({ label, helperText, indeterminate = false, error = false, errorMessage, labelHidden = false, disabled, id, ...rest }: CheckboxProps) => {
  const autoId = useId();
  const inputId = id ?? `cb-${autoId}`;
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  const helpId = helperText ? `${inputId}-help` : undefined;
  const errId = error && errorMessage ? `${inputId}-err` : undefined;
  return (
    <div className="ds-checkbox" data-error={error || undefined} data-disabled={disabled || undefined} data-indeterminate={indeterminate || undefined}>
      <span className="ds-checkbox__control">
        <input {...rest} ref={ref} id={inputId} type="checkbox" className="ds-checkbox__input" disabled={disabled} aria-invalid={error || undefined} aria-describedby={[helpId, errId].filter(Boolean).join(' ') || undefined} />
        <span className="ds-checkbox__mark" aria-hidden="true">
          <span className="ds-checkbox__check"><Icon name="check" size="sm" /></span>
          <span className="ds-checkbox__dash" />
        </span>
      </span>
      <span className="ds-checkbox__text">
        <label className={labelHidden ? 'ds-visually-hidden' : 'ds-checkbox__label'} htmlFor={inputId}>{label}</label>
        {helperText && <span className="ds-checkbox__help" id={helpId}>{helperText}</span>}
        {error && errorMessage && (
          <span className="ds-checkbox__error" id={errId} role="alert"><Icon name="circle-alert" size="sm" />{errorMessage}</span>
        )}
      </span>
    </div>
  );
};
