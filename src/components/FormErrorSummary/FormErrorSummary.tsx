import React, { useEffect, useId, useRef } from 'react';
import './FormErrorSummary.css';
import { Icon } from '../Icon/Icon';

export interface FormError {
  /** The id of the field with the problem. The link moves focus to it. */
  fieldId: string;
  /** What went wrong and how to fix it, in plain words. Match the message shown at the field. */
  message: string;
}

export interface FormErrorSummaryProps {
  /** Slot. The list of problems. Render nothing when empty. */
  errors: FormError[];
  /** Heading. Say it plainly. */
  title?: string;
  /** Change this number each time the form is submitted, so focus moves to the summary even when the list looks the same. */
  submitCount?: number;
}

/** Shown at the top of a form after a failed submit. Focus moves here so a keyboard or screen reader user hears every problem at once, and each link goes straight to its field. */
export const FormErrorSummary = ({ errors, title = 'There is a problem', submitCount = 0 }: FormErrorSummaryProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (errors.length) ref.current?.focus();
  }, [errors.length, submitCount]);
  if (!errors.length) return null;
  return (
    <div ref={ref} className="ds-errorsummary" role="alert" tabIndex={-1} aria-labelledby={titleId}>
      <h2 className="ds-errorsummary__title" id={titleId}><Icon name="octagon-alert" size="md" />{title}</h2>
      <ul className="ds-errorsummary__list">
        {errors.map((e) => (
          <li key={e.fieldId}>
            <a href={`#${e.fieldId}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(e.fieldId)?.focus(); }}>{e.message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
};
