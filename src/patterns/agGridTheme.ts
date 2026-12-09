import { themeQuartz } from 'ag-grid-community';

/**
 * The one place that connects AG Grid to this system's tokens. Every value is a semantic token, so light and dark mode,
 * and any future token change, flow into the grid with no edits here.
 * Rule: never put a hex value in this file. The token lint does not read it, so a person must.
 */
export const dsGridTheme = themeQuartz.withParams({
  backgroundColor: 'var(--color-bg-raised)',
  foregroundColor: 'var(--color-text-primary)',
  headerBackgroundColor: 'var(--color-bg-inset)',
  headerTextColor: 'var(--color-text-primary)',
  borderColor: 'var(--color-border-subtle)',
  accentColor: 'var(--color-bg-action)',
  rowHoverColor: 'var(--color-bg-inset)',
  selectedRowBackgroundColor: 'var(--color-bg-action-subtle-hover)',
  inputFocusBorder: { style: 'solid', width: 2, color: 'var(--color-border-focus)' },
  fontFamily: 'inherit',
});
