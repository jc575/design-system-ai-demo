import React from 'react';
import type { Column } from './DataTable';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import type { Finding } from './sampleData';

export const FINDING_COLUMNS: Column<Finding>[] = [
  { key: 'title', header: 'Finding', sortable: true },
  { key: 'severity', header: 'Severity', sortable: true, sortValue: (r) => r.rank, render: (r) => <StatusBadge severity={r.severity} /> },
  { key: 'asset', header: 'Asset', sortable: true },
  { key: 'owner', header: 'Owner', sortable: true },
  { key: 'age', header: 'Days open', sortable: true, align: 'end', sortValue: (r) => r.age },
];
