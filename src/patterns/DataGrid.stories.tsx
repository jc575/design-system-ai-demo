import React, { useMemo } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, expect, waitFor } from '@storybook/test';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, type ColDef } from 'ag-grid-community';
import { dsGridTheme } from './agGridTheme';
import { StatusBadge, type Severity } from '../components/StatusBadge/StatusBadge';
import { FINDINGS, type Finding } from '../components/DataTable/sampleData';

ModuleRegistry.registerModules([AllCommunityModule]);

const Grid = ({ rowSelection = false, pagination = false }: { rowSelection?: boolean; pagination?: boolean }) => {
  const cols = useMemo<ColDef<Finding>[]>(
    () => [
      { field: 'title', headerName: 'Finding', flex: 2, minWidth: 220 },
      { field: 'severity', headerName: 'Severity', comparator: (_a, _b, na, nb) => (na.data?.rank ?? 0) - (nb.data?.rank ?? 0), cellRenderer: (p: { value: Severity }) => <StatusBadge severity={p.value} /> },
      { field: 'asset', headerName: 'Asset' },
      { field: 'owner', headerName: 'Owner', editable: true },
      { field: 'age', headerName: 'Days open', type: 'numericColumn' },
    ],
    [],
  );
  return (
    <div style={{ height: pagination ? '22rem' : '24rem', width: '100%' }}>
      <AgGridReact<Finding>
        theme={dsGridTheme} rowData={FINDINGS} columnDefs={cols} getRowId={(p) => p.data.id}
        rowSelection={rowSelection ? { mode: 'multiRow' } : undefined}
        pagination={pagination} paginationPageSize={5} paginationPageSizeSelector={false}
        defaultColDef={{ sortable: true, resizable: true }} domLayout="normal"
      />
    </div>
  );
};

const meta: Meta<typeof Grid> = {
  title: 'Patterns/Data grids',
  component: Grid,
  parameters: { layout: 'padded' },
  argTypes: {
    rowSelection: { description: 'Two options, so this is a boolean. Adds checkboxes for choosing several rows.', control: 'boolean' },
    pagination: { description: 'Two options, so this is a boolean. Splits rows into pages.', control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Grid>;

export const Playground: Story = {};
export const WithSelection: Story = { args: { rowSelection: true } };
export const WithPagination: Story = { args: { pagination: true } };
export const ThemedFromTokens: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.ag-root-wrapper')).not.toBeNull(), { timeout: 5000 });
    const root = canvasElement.querySelector('.ag-root-wrapper') as HTMLElement;
    const page = getComputedStyle(document.documentElement).getPropertyValue('--color-bg-raised').trim();
    await expect(page.length).toBeGreaterThan(0);
    await expect(getComputedStyle(root).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(within(canvasElement).getAllByRole('row').length).toBeGreaterThan(3);
  },
};
