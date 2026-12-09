import React, { useId } from 'react';
import './FormField.css';
import { Icon } from '../Icon/Icon';

export interface FormFieldProps {
  /** Visible question or name for the group, such as "Notify me about". Required. */
  legend: string;
  /** Short help under the legend. Linked to the group for screen readers. */
  helperText?: string;
  /** Two options, so this is a boolean. Adds the words (required) to the legend. */
  required?: boolean;
  /** Two options (valid or invalid), so this is a boolean. */
  error?: boolean;
  /** Plain language message that says what went wrong and how to fix it. Shown only when error is true. */
  errorMessage?: string;
  /** Slot. The controls, such as a group of Checkboxes or radio buttons. Use TextField or Select for a single input, because they already carry their own label. */
  children: React.ReactNode;
}

/** Groups several controls under one visible question, with help and an error. It is a native fieldset, so screen readers read the question before each control. */
export const FormField = ({ legend, helperText, required = false, error = false, errorMessage, children }: FormFieldProps) => {
  const id = useId();
  const helpId = helperText ? `${id}-help` : undefined;
  const errId = error && errorMessage ? `${id}-err` : undefined;
  return (
    <fieldset className="ds-formfield" data-error={error || undefined} aria-describedby={[helpId, errId].filter(Boolean).join(' ') || undefined} aria-invalid={error || undefined}>
      <legend className="ds-formfield__legend">
        {legend}
        {required && <span className="ds-formfield__required"> (required)</span>}
      </legend>
      {helperText && <p className="ds-formfield__help" id={helpId}>{helperText}</p>}
      <div className="ds-formfield__controls">{children}</div>
      {error && errorMessage && <p className="ds-formfield__error" id={errId} role="alert"><Icon name="circle-alert" size="sm" />{errorMessage}</p>}
    </fieldset>
  );
};
