import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { useAdminData } from '../contexts/AdminDataContext';
import type { AuditAction, AuditLog } from '../types';
import { formatDateTime } from '../utils/format';

const actionFilters: Array<AuditAction | 'all'> = [
  'all',
  'order_status_changed',
  'menu_item_saved',
  'user_status_changed',
  'settings_changed',
  'payment_verified',
];

export function AuditLogPage() {
  const { auditLogs } = useAdminData();
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction | 'all'>('all');

  const filteredLogs = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return auditLogs.filter((log) => {
      const matchesAction = actionFilter === 'all' || log.action === actionFilter;
      const matchesQuery =
        log.actorName.toLowerCase().includes(normalizedQuery) ||
        log.summary.toLowerCase().includes(normalizedQuery) ||
        log.entityId.toLowerCase().includes(normalizedQuery);
      return matchesAction && matchesQuery;
    });
  }, [actionFilter, auditLogs, query]);

  const columns: Column<AuditLog>[] = [
    {
      key: 'actor',
      header: 'Actor',
      render: (log) => (
        <div>
          <p className="font-bold text-coffee-cream">{log.actorName}</p>
          <p className="text-xs capitalize text-coffee-cream/50">{log.actorRole.replace('_', ' ')}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => <span className="font-mono text-xs">{log.action}</span>,
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (log) => (
        <span className="text-xs text-coffee-cream/65">
          {log.entityType} / {log.entityId}
        </span>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      render: (log) => log.summary,
    },
    {
      key: 'date',
      header: 'Date',
      render: (log) => formatDateTime(log.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Security and traceability" title="Audit Log" />
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
            <input
              className="form-input pl-10"
              placeholder="Search actor, entity, summary"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="form-input max-w-xs"
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value as AuditAction | 'all')}
          >
            {actionFilters.map((action) => (
              <option key={action} value={action}>
                {action.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </Card>
      <Card>
        <DataTable columns={columns} rows={filteredLogs} />
      </Card>
    </div>
  );
}
