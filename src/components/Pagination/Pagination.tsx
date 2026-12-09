import React from 'react';
import './Pagination.css';
import { Button } from '../Button/Button';

export interface PaginationProps {
  /** The current page, starting at 1. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** Called with the new page number. */
  onPageChange: (page: number) => void;
  /** Slot. Optional summary shown beside the buttons, such as "Showing 1 to 10 of 84". */
  summary?: string;
  /** Names the navigation for screen readers. Change it when a page has more than one. */
  label?: string;
}

export const Pagination = ({ page, pageCount, onPageChange, summary, label = 'Pagination' }: PaginationProps) => (
  <nav className="ds-pagination" aria-label={label}>
    {summary && <p className="ds-pagination__summary">{summary}</p>}
    <div className="ds-pagination__controls">
      <Button label="Previous" emphasis="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)} />
      <p className="ds-pagination__page" aria-current="page">Page {page} of {pageCount}</p>
      <Button label="Next" emphasis="secondary" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} />
    </div>
    <div className="ds-visually-hidden" role="status" aria-live="polite">Page {page} of {pageCount}</div>
  </nav>
);
