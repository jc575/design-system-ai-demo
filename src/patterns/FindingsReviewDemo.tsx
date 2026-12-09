import React, { useMemo, useState } from 'react';
import { DataTable } from '../components/DataTable/DataTable';
import { FINDING_COLUMNS } from '../components/DataTable/findingColumns';
import { FINDINGS, OWNERS, type Finding } from '../components/DataTable/sampleData';
import { Pagination } from '../components/Pagination/Pagination';
import { Select } from '../components/Select/Select';
import { Combobox } from '../components/Combobox/Combobox';
import { Dialog } from '../components/Dialog/Dialog';
import { Button } from '../components/Button/Button';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { FormErrorSummary } from '../components/FormErrorSummary/FormErrorSummary';

const PAGE_SIZE = 5;
const RANK: Record<string, number> = { info: 1, low: 2, medium: 3, high: 4, critical: 5 };
const ownerOptions = OWNERS.map((o) => ({ value: o, label: o }));

/** The workflow from docs/ai/scope.md, built only from system components: find, narrow, choose, decide, confirm. */
export const FindingsReviewDemo = () => {
  const [rows, setRows] = useState<Finding[]>(FINDINGS);
  const [minSeverity, setMinSeverity] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [owner, setOwner] = useState<string | null>(null);
  const [notify, setNotify] = useState(true);
  const [submits, setSubmits] = useState(0);
  const [errors, setErrors] = useState<{ fieldId: string; message: string }[]>([]);
  const [message, setMessage] = useState('');

  const filtered = useMemo(() => rows.filter((r) => !minSeverity || RANK[r.severity] >= RANK[minSeverity]), [rows, minSeverity]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const closeDialog = () => { setOpen(false); setErrors([]); setOwner(null); };
  const assign = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmits((n) => n + 1);
    if (!owner) { setErrors([{ fieldId: 'assign-owner', message: 'Choose who should investigate these findings' }]); return; }
    setRows((rs) => rs.map((r) => (selected.includes(r.id) ? { ...r, owner } : r)));
    setMessage(`Assigned ${selected.length} ${selected.length === 1 ? 'finding' : 'findings'} to ${owner}.${notify ? ' They will get an email.' : ''}`);
    setSelected([]); closeDialog();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-md)' }}>
        <Select label="Minimum severity" value={minSeverity} onChange={(e) => { setMinSeverity(e.target.value); setPage(1); }}>
          <option value="">All severities</option>
          <option value="medium">Medium and above</option>
          <option value="high">High and above</option>
          <option value="critical">Critical only</option>
        </Select>
        <Button label="Assign selected" disabled={selected.length === 0} onClick={() => setOpen(true)} />
      </div>
      <p role="status" style={{ margin: 0, minHeight: '1.5rem', font: 'var(--type-label-md)', color: 'var(--color-text-primary)' }}>{message}</p>
      <DataTable<Finding>
        caption="Open findings" columns={FINDING_COLUMNS} rows={visible} getRowId={(r) => r.id} getRowLabel={(r) => r.title}
        selectedIds={selected} onSelectionChange={setSelected}
        emptyTitle="No findings at this level" emptyText="Lower the minimum severity to see more."
      />
      <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} summary={`Showing ${filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0} to ${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length} findings`} />
      <Dialog
        open={open} onClose={closeDialog} title={`Assign ${selected.length} ${selected.length === 1 ? 'finding' : 'findings'}`}
        footer={<><Button label="Cancel" emphasis="secondary" onClick={closeDialog} /><Button label="Assign" type="submit" form="assign-form" /></>}
      >
        <form id="assign-form" noValidate onSubmit={assign} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <FormErrorSummary errors={errors} submitCount={submits} />
          <Combobox id="assign-owner" label="Assign to" required options={ownerOptions} value={owner} onChange={setOwner} error={errors.length > 0} errorMessage="Choose who should investigate these findings" helperText="Type a name or press the down arrow." />
          <Checkbox label="Email them the details" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        </form>
      </Dialog>
    </div>
  );
};
