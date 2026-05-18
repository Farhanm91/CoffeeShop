import { useMemo, useState } from 'react';
import { LockKeyhole, Search, ShieldCheck, UnlockKeyhole } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { UserProfile, UserRole } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

const roleFilters: Array<UserRole | 'all'> = ['all', 'customer', 'staff', 'admin', 'super_admin'];

export function UsersPage() {
  const { settings, toggleUserBlocked, users } = useAdminData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const actorName = currentUser?.displayName ?? 'Admin';

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      const matchesQuery =
        user.displayName.toLowerCase().includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery);
      return matchesRole && matchesQuery;
    });
  }, [query, roleFilter, users]);

  const columns: Column<UserProfile>[] = [
    {
      key: 'name',
      header: 'User',
      render: (user) => (
        <div>
          <p className="font-bold text-coffee-cream">{user.displayName}</p>
          <p className="text-xs text-coffee-cream/50">{user.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => <span className="capitalize">{user.role.replace('_', ' ')}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => <StatusBadge status={user.status} />,
    },
    {
      key: 'orders',
      header: 'Orders',
      render: (user) => user.totalOrders,
    },
    {
      key: 'spent',
      header: 'Spent',
      render: (user) => formatCurrency(user.totalSpent, settings.currency),
    },
    {
      key: 'dates',
      header: 'Activity',
      render: (user) => (
        <div className="text-xs text-coffee-cream/55">
          <p>Joined {formatDateTime(user.registeredAt)}</p>
          <p>Login {formatDateTime(user.lastLoginAt)}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (user) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant={user.status === 'blocked' ? 'secondary' : 'danger'}
            icon={
              user.status === 'blocked' ? (
                <UnlockKeyhole className="h-4 w-4" aria-hidden="true" />
              ) : (
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              )
            }
            onClick={async () => {
              await toggleUserBlocked(user.id, user.status !== 'blocked', actorName);
              showToast(`${user.displayName} ${user.status === 'blocked' ? 'unblocked' : 'blocked'}.`);
            }}
          >
            {user.status === 'blocked' ? 'Unblock' : 'Block'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            onClick={() => showToast(`Password reset flow prepared for ${user.email}.`, 'info')}
          >
            Reset
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Customer and staff access" title="Users" />
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
            <input
              className="form-input pl-10"
              placeholder="Search users"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {roleFilters.map((role) => (
              <button
                key={role}
                type="button"
                className={`rounded-lg border px-3 py-2 text-xs font-bold capitalize transition ${
                  roleFilter === role
                    ? 'border-coffee-gold bg-coffee-gold text-coffee-black'
                    : 'border-white/10 bg-white/[0.03] text-coffee-cream/70 hover:text-coffee-gold'
                }`}
                onClick={() => setRoleFilter(role)}
              >
                {role.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <Card>
        <DataTable columns={columns} rows={filteredUsers} />
      </Card>
    </div>
  );
}
