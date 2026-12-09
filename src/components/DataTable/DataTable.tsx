import React, { useId, useMemo, useState } from 'react';
import './DataTable.css';
import { Icon } from '../Icon/Icon';
import { Checkbox } from '../Checkbox/Checkbox';

export interface Column<T> {
  /** Unique key. Also the default value used to sort. */
  key: string;
  /** Visible column heading. Required. */
  header: string;
  /** Two options, so this is a boolean. Makes the heading a button that sorts the column. */
  sortable?: boolean;
  /** Slot. Draw the cell yourself, for example with a StatusBadge. Falls back to the plain value. */
  render?: (row: T) => React.ReactNode;
  /** The value to sort by when it differs from what is shown, such as a number behind a badge. */
  sortValue?: (row: T) => string | number;
  /** Numbers read best lined up on the right. */
  align?: 'start' | 'end';
}

export type SortState = { key: string; direction: 'asc' | 'desc' } | null;

export interface DataTableProps<T> {
  /** Visible title that names the table. Required: screen reader users jump between tables by their names. */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  /** A stable id for each row. Never the position. */
  getRowId: (row: T) => string;
  /** Plain words that name a row for screen readers, such as the finding title. Used in "Select <name>". */
  getRowLabel: (row: T) => string;
  /** Controlled sort. Leave out and the table sorts the rows it was given. */
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** Turns on the selection column. */
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Two options, so this is a boolean. */
  loading?: boolean;
  /** Shown when there are no rows. Say what to do next, not just "No data". */
  emptyTitle?: string;
  emptyText?: string;
  /** Two options (comfortable or compact), so this is a variant-like toggle. */
  compact?: boolean;
}

const cmp = (a: string | number, b: string | number) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }));

export function DataTable<T>({
  caption, columns, rows, getRowId, getRowLabel, sort, onSortChange, selectedIds, onSelectionChange,
  loading = false, emptyTitle = 'Nothing to show yet', emptyText = 'Change the filters or add one.', compact = false,
}: DataTableProps<T>) {
  const capId = useId();
  const [innerSort, setInnerSort] = useState<SortState>(null);
  const activeSort = sort !== undefined ? sort : innerSort;
  const selectable = selectedIds !== undefined;
  const selected = new Set(selectedIds ?? []);

  const sorted = useMemo(() => {
    if (!activeSort || sort !== undefined) return rows; // a controlled sort means the parent already ordered the rows
    const col = columns.find((c) => c.key === activeSort.key);
    if (!col) return rows;
    const val = col.sortValue ?? ((r: T) => String((r as Record<string, unknown>)[col.key] ?? ''));
    const out = [...rows].sort((a, b) => cmp(val(a), val(b)));
    return activeSort.direction === 'desc' ? out.reverse() : out;
  }, [rows, columns, activeSort, sort]);

  const setSort = (key: string) => {
    const next: SortState = activeSort?.key === key ? (activeSort.direction === 'asc' ? { key, direction: 'desc' } : null) : { key, direction: 'asc' };
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const toggleRow = (id: string) => onSelectionChange?.(selected.has(id) ? [...selected].filter((x) => x !== id) : [...selected, id]);
  const allIds = sorted.map(getRowId);
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id));
  const someSelected = allIds.some((id) => selected.has(id));
  const colCount = columns.length + (selectable ? 1 : 0);
  const sortedCol = columns.find((c) => c.key === activeSort?.key);

  return (
    <div className="ds-datatable" data-compact={compact || undefined}>
      <div className="ds-datatable__top">
        <p className="ds-datatable__caption" id={capId}>{caption}</p>
        {selectable && <p className="ds-datatable__count">{selected.size} of {rows.length} selected</p>}
      </div>
      <div className="ds-datatable__scroll" role="region" aria-labelledby={capId} tabIndex={0}>
        <table className="ds-datatable__table" aria-busy={loading || undefined} aria-labelledby={capId}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="ds-datatable__select">
                  <Checkbox label="Select all rows" labelHidden checked={allSelected} indeterminate={!allSelected && someSelected} disabled={!allIds.length || loading} onChange={() => onSelectionChange?.(allSelected ? [] : allIds)} />
                </th>
              )}
              {columns.map((c) => {
                const dir = activeSort?.key === c.key ? activeSort.direction : null;
                return (
                  <th key={c.key} scope="col" data-align={c.align} aria-sort={c.sortable ? (dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none') : undefined}>
                    {c.sortable ? (
                      <button type="button" className="ds-datatable__sort" onClick={() => setSort(c.key)}>
                        {c.header}
                        <span className="ds-datatable__arrow" data-dir={dir ?? undefined}><Icon name="chevron-down" size="sm" /></span>
                      </button>
                    ) : c.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={colCount} className="ds-datatable__message"><strong>Loading</strong></td></tr>
            ) : sorted.length === 0 ? (
              <tr><td colSpan={colCount} className="ds-datatable__message"><strong>{emptyTitle}</strong><span>{emptyText}</span></td></tr>
            ) : sorted.map((row) => {
              const id = getRowId(row);
              return (
                <tr key={id} data-selected={selected.has(id) || undefined}>
                  {selectable && (
                    <td className="ds-datatable__select">
                      <Checkbox label={`Select ${getRowLabel(row)}`} labelHidden checked={selected.has(id)} onChange={() => toggleRow(id)} />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} data-align={c.align}>{c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '')}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="ds-visually-hidden" role="status" aria-live="polite">
        {sortedCol && activeSort ? `Sorted by ${sortedCol.header}, ${activeSort.direction === 'asc' ? 'ascending' : 'descending'}.` : ''}
      </div>
    </div>
  );
}
