import React, { useId, useMemo, useRef, useState } from 'react';
import './Combobox.css';
import { Icon } from '../Icon/Icon';

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  /** Visible label. Required. */
  label: string;
  /** Slot. The choices. Filtered as the person types. */
  options: ComboboxOption[];
  /** The chosen option's value, or null for none. Optional: leave out and the component keeps its own. */
  value?: string | null;
  /** Called with the chosen value, or null when the person clears the field. */
  onChange?: (value: string | null) => void;
  /** Short help under the field. Linked to the input for screen readers. */
  helperText?: string;
  /** Two options (valid or invalid), so this is a boolean. */
  error?: boolean;
  /** Plain language message that says what went wrong and how to fix it. Shown only when error is true. */
  errorMessage?: string;
  /** Text shown when nothing matches. Say what to do next. */
  emptyText?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
}

/** Editable combobox with list autocomplete, following the WAI-ARIA Authoring Practices pattern. Focus stays in the input. The highlighted option is announced through aria-activedescendant. */
export const Combobox = ({ label, options, value, onChange, helperText, error = false, errorMessage, emptyText = 'No matches. Check the spelling or try fewer letters.', placeholder, required, disabled, id }: ComboboxProps) => {
  const autoId = useId();
  const inputId = id ?? `cbx-${autoId}`;
  const listId = `${inputId}-list`;
  const [inner, setInner] = useState<string | null>(null);
  const selected = value !== undefined ? value : inner;
  const selectedLabel = options.find((o) => o.value === selected)?.label ?? '';
  const [text, setText] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = text.trim().toLowerCase();
    return filtering && q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, text, filtering]);
  const showList = open && results.length > 0;
  const helpId = helperText ? `${inputId}-help` : undefined;
  const errId = error && errorMessage ? `${inputId}-err` : undefined;
  const optId = (i: number) => `${listId}-${i}`;

  const choose = (opt: ComboboxOption) => {
    setText(opt.label); setInner(opt.value); onChange?.(opt.value);
    setOpen(false); setFiltering(false); setActive(-1);
  };
  const close = () => { setOpen(false); setActive(-1); };
  const revert = () => { setText(selectedLabel); setFiltering(false); close(); };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) { setOpen(true); const i = results.findIndex((o) => o.value === selected); setActive(i >= 0 ? i : 0); }
      else setActive((a) => (results.length ? (a + 1) % results.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); setActive(results.length - 1); }
      else setActive((a) => (results.length ? (a <= 0 ? results.length - 1 : a - 1) : -1));
    } else if (e.key === 'Enter' && showList && active >= 0) {
      e.preventDefault(); choose(results[active]);
    } else if (e.key === 'Escape') {
      if (open) { e.preventDefault(); close(); }
      else if (text) { e.preventDefault(); setText(''); setInner(null); onChange?.(null); }
    }
  };

  return (
    <div className="ds-combobox" data-error={error || undefined} data-disabled={disabled || undefined}>
      <label className="ds-combobox__label" htmlFor={inputId}>
        {label}
        {required && <span className="ds-combobox__required"> (required)</span>}
      </label>
      <div className="ds-combobox__control">
        <span className="ds-combobox__icon"><Icon name="search" size="sm" /></span>
        <input
          ref={inputRef} id={inputId} className="ds-combobox__input" type="text" role="combobox" autoComplete="off"
          aria-expanded={showList} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? optId(active) : undefined}
          aria-invalid={error || undefined} aria-describedby={[helpId, errId].filter(Boolean).join(' ') || undefined}
          placeholder={placeholder} required={required} disabled={disabled} value={text}
          onChange={(e) => {
            setText(e.target.value); setFiltering(true); setOpen(true); setActive(0);
            if (e.target.value === '' && selected !== null) { setInner(null); onChange?.(null); }
          }}
          onKeyDown={onKeyDown}
          onBlur={revert}
        />
        {open && results.length === 0 && <div className="ds-combobox__empty">{emptyText}</div>}
        <ul id={listId} role="listbox" aria-label={label} className="ds-combobox__list" hidden={!showList}>
          {results.map((o, i) => (
            <li
              key={o.value} id={optId(i)} role="option" className="ds-combobox__option"
              aria-selected={i === active} data-chosen={o.value === selected || undefined}
              onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)} onMouseMove={() => setActive(i)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      </div>
      {helperText && <p className="ds-combobox__help" id={helpId}>{helperText}</p>}
      {error && errorMessage && (
        <p className="ds-combobox__error" id={errId} role="alert"><Icon name="circle-alert" size="sm" />{errorMessage}</p>
      )}
      <div className="ds-visually-hidden" role="status" aria-live="polite">
        {open ? (results.length ? `${results.length} ${results.length === 1 ? 'result' : 'results'}. Use up and down arrows, then Enter.` : emptyText) : ''}
      </div>
    </div>
  );
};
