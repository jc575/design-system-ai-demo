import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { DataTable, type Column } from './DataTable';
import { FINDINGS, type Finding } from './sampleData';
import { FINDING_COLUMNS } from './findingColumns';

const meta: Meta<typeof DataTable<Finding>> = {
  title: 'Components/DataTable',
  component: DataTable,
  parameters: { layout: 'padded' },
  argTypes: {
    caption: { description: 'Visible title that names the table. Required.', control: 'text' },
    columns: { description: 'Column definitions. Mark sortable ones. Use render for badges.', control: false },
    rows: { description: 'The data.', control: false },
    getRowId: { description: 'A stable id per row. Never the position.', control: false },
    getRowLabel: { description: 'Plain words that name a row for screen readers.', control: false },
    sort: { description: 'Controlled sort. Leave out and the table sorts itself.', control: false },
    onSortChange: { description: 'Called when the sort changes.', control: false },
    selectedIds: { description: 'Turns on the selection column.', control: false },
    onSelectionChange: { description: 'Called with the new list of selected ids.', control: false },
    loading: { description: 'Two options, so this is a boolean.', control: 'boolean' },
    emptyTitle: { description: 'Shown when there are no rows.', control: 'text' },
    emptyText: { description: 'Say what to do next.', control: 'text' },
    compact: { description: 'Two options, so this is a boolean. Tighter rows for dense work.', control: 'boolean' },
  },
  args: { caption: 'Open findings', columns: FINDING_COLUMNS, rows: FINDINGS, getRowId: (r) => r.id, getRowLabel: (r) => r.title, loading: false, compact: false },
};
export default meta;
type Story = StoryObj<typeof DataTable<Finding>>;

export const Playground: Story = {};
export const Compact: Story = { args: { compact: true } };
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { rows: [], emptyTitle: 'No open findings', emptyText: 'Nice work. Change the filters to see closed findings.' } };
const Selectable = (args: React.ComponentProps<typeof DataTable<Finding>>) => {
  const [ids, setIds] = useState<string[]>([]);
  return <DataTable<Finding> {...args} selectedIds={ids} onSelectionChange={setIds} />;
};
export const WithSelection: Story = { render: (args) => <Selectable {...args} /> };
export const SortAndSelectWithKeyboard: Story = {
  render: (args) => <Selectable {...args} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const sev = c.getByRole('button', { name: /Severity/ });
    await userEvent.click(sev);
    await expect(c.getByRole('columnheader', { name: /Severity/ })).toHaveAttribute('aria-sort', 'ascending');
    await expect(c.getAllByRole('row')[1]).toHaveTextContent('Banner reveals software version'); // lowest rank first
    await userEvent.click(sev);
    await expect(c.getByRole('columnheader', { name: /Severity/ })).toHaveAttribute('aria-sort', 'descending');
    const row = c.getByRole('checkbox', { name: 'Select Log retention below policy' });
    await userEvent.click(row);
    await expect(row).toBeChecked();
    await expect(c.getByText('1 of 7 selected')).toBeVisible();
    await userEvent.click(c.getByRole('checkbox', { name: 'Select all rows' }));
    await expect(c.getByText('7 of 7 selected')).toBeVisible();
  },
};
