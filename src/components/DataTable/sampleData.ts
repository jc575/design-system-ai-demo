import type { Severity } from '../StatusBadge/StatusBadge';

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  rank: number;
  asset: string;
  owner: string;
  age: number;
}

/** Invented sample data. It uses no employer data. */
export const FINDINGS: Finding[] = [
  { id: 'F-1042', title: 'Outdated TLS version on gateway', severity: 'high', rank: 4, asset: 'edge-gw-03', owner: 'Maya Chen', age: 12 },
  { id: 'F-1043', title: 'Admin console reachable from guest network', severity: 'critical', rank: 5, asset: 'admin-ui-01', owner: 'Unassigned', age: 3 },
  { id: 'F-1044', title: 'Unused service account with broad access', severity: 'medium', rank: 3, asset: 'iam-prod', owner: 'Omar Haddad', age: 41 },
  { id: 'F-1045', title: 'Log retention below policy', severity: 'low', rank: 2, asset: 'siem-02', owner: 'Priya Nair', age: 27 },
  { id: 'F-1046', title: 'Banner reveals software version', severity: 'info', rank: 1, asset: 'web-proxy-07', owner: 'Unassigned', age: 60 },
  { id: 'F-1047', title: 'Weak cipher allowed for legacy clients', severity: 'high', rank: 4, asset: 'vpn-edge-02', owner: 'Maya Chen', age: 9 },
  { id: 'F-1048', title: 'Missing multi-factor on service desk', severity: 'critical', rank: 5, asset: 'helpdesk-01', owner: 'Jonas Weber', age: 5 },
];

export const OWNERS = ['Maya Chen', 'Omar Haddad', 'Priya Nair', 'Jonas Weber', 'Amara Okafor', 'Li Wei', 'Sofia Rossi', 'Daniel Park'];
