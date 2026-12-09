import React, { useEffect, useId, useState } from 'react';
import './Tooltip.css';

export interface TooltipProps {
  /** The words to show. One short phrase. Never put anything the person needs to act on in here, because touch screens cannot hover. Required. */
  content: string;
  /** Slot. One focusable element, such as a button or link. The tooltip describes it. */
  children: React.ReactElement;
}

/** A tooltip names or explains a control, like an icon button. It shows on hover and on keyboard focus, stays while the pointer is over it, and closes with Escape. */
export const Tooltip = ({ content, children }: TooltipProps) => {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const show = (hover || focus) && !dismissed;
  useEffect(() => { if (!hover && !focus) setDismissed(false); }, [hover, focus]);
  const child = React.cloneElement(children, { 'aria-describedby': id });
  return (
    <span
      className="ds-tooltip" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      onKeyDown={(e) => { if (e.key === 'Escape') setDismissed(true); }}
    >
      {child}
      <span role="tooltip" id={id} className="ds-tooltip__bubble" hidden={!show}>{content}</span>
    </span>
  );
};
