import React from 'react';
import './Skeleton.css';
import '../Button/Button.css'; // defines .ds-visually-hidden, shared by every component

export interface SkeletonProps {
  /** Says what is loading, such as "Loading findings". Screen readers read it. Required. */
  label: string;
  /** How many text lines to show. Ignored when block is true. */
  lines?: number;
  /** Two options, so this is a boolean. Shows one tall rectangle, for a card or chart, instead of text lines. */
  block?: boolean;
}

/** A grey placeholder shaped like the content that is coming. Use it when loading takes longer than about a second. The shimmer stops for people who ask for less motion. */
export const Skeleton = ({ label, lines = 3, block = false }: SkeletonProps) => (
  <div className="ds-skeleton" role="status" aria-live="polite">
    <span className="ds-visually-hidden">{label}</span>
    <div className="ds-skeleton__shapes" aria-hidden="true">
      {block ? <span className="ds-skeleton__bar ds-skeleton__bar--block" /> : Array.from({ length: lines }, (_, i) => (
        <span key={i} className="ds-skeleton__bar" data-last={i === lines - 1 && lines > 1 || undefined} />
      ))}
    </div>
  </div>
);
