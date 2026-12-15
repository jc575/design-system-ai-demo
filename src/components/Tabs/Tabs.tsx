import React, { useId, useRef, useState } from 'react';
import './Tabs.css';

export type TabsSize = 'md' | 'sm';

export interface TabItem {
  /** Stable id for the tab. */
  id: string;
  /** Visible text. Keep it to one or two words. */
  label: string;
  /** Slot. What shows when this tab is selected. */
  panel: React.ReactNode;
}

export interface TabsProps {
  /** Names the group of tabs for screen readers, such as "Finding details". Required. */
  label: string;
  /** The tabs, in order. */
  tabs: TabItem[];
  /** The selected tab id. Leave it out to let the component keep track. */
  value?: string;
  /** The tab that starts selected when the component keeps track. */
  defaultValue?: string;
  /** Called with the new tab id when the person picks a tab. */
  onChange?: (id: string) => void;
  /** Two sizes, so this is a variant (it maps to a Figma variant of the same name). sm is for dense panels such as a drawer; md is the default. */
  size?: TabsSize;
}

/** Tabs switch between views of the same thing. Arrow keys move between tabs, Home and End jump to the first and last, and Tab moves into the panel. */
export const Tabs = ({ label, tabs, value, defaultValue, onChange, size = 'md' }: TabsProps) => {
  const base = useId();
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.id);
  const selected = value ?? inner;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pick = (id: string) => { setInner(id); onChange?.(id); refs.current[id]?.focus(); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === selected);
    const go = (n: number) => { e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length].id); };
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(tabs.length - 1);
  };
  return (
    <div className={`ds-tabs ds-tabs--${size}`}>
      <div className="ds-tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t) => (
          <button
            key={t.id} ref={(el) => { refs.current[t.id] = el; }} type="button" role="tab" className="ds-tabs__tab"
            id={`${base}-tab-${t.id}`} aria-controls={`${base}-panel-${t.id}`} aria-selected={t.id === selected}
            tabIndex={t.id === selected ? 0 : -1} onClick={() => pick(t.id)}
          >{t.label}</button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} className="ds-tabs__panel" role="tabpanel" id={`${base}-panel-${t.id}`} aria-labelledby={`${base}-tab-${t.id}`} hidden={t.id !== selected} tabIndex={0}>
          {t.panel}
        </div>
      ))}
    </div>
  );
};
