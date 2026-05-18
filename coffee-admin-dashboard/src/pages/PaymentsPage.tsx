import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { Payment } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

export function PaymentsPage() {
  const { currentUser } = useAuth();
  const { payments, settings, updatePaymentStatus } = useAdminData();
  const { showToast } = useToast();
  const actorName = currentUser?.displayName ?? 'Admin';
  const paid = payments.filter((payment) => payment.status === 'Paid' || payment.status === 'Completed').length;
  const pending = payments.filter((payment) => payment.status === 'Pending').length;
  const failed = payments.filter((payment) => payment.status === 'Failed').length;

  const columns: Column<Payment>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (payment) => (
        <div>
          <p className="font-bold text-coffee-cream">{payment.orderNumber}</p>
          <p className="text-xs text-coffee-cream/50">{payment.customerName}</p>
        </div>
      ),
    },
    {
      key: 'reference',
      header: 'Reference',
      render: (payment) => <span className="font-mono text-xs">{payment.reference}</span>,
    },
    {
      key: 'method',
      header: 'Method',
      render: (payment) => payment.method,
    },
    {
      key: 'status',
      header: 'Status',
      render: (payment) => <StatusBadge status={payment.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment) => <span className="font-bold">{formatCurrency(payment.amount, settings.currency)}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      render: (payment) => formatDateTime(payment.paidAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (payment) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            onClick={async () => {
              await updatePaymentStatus(payment.id, 'Completed', actorName);
              showToast(`${payment.orderNumber} payment completed.`);
            }}
          >
            Verify
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<XCircle className="h-4 w-4" aria-hidden="true" />}
            onClick={async () => {
              await updatePaymentStatus(payment.id, 'Failed', actorName);
              showToast(`${payment.orderNumber} marked failed.`, 'info');
            }}
          >
            Fail
          </Button>
          <Link to={`/orders/${payment.orderId}`}>
            <Button
              size="sm"
              variant="ghost"
              title="Open linked order"
              icon={<ExternalLink className="h-4 w-4" aria-hidden="true" />}
            />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Payment records" title="Payments" />
      <div className="grid gap-4 md:grid-cols-3">
        <PaymentMetric label="Paid / completed" value={paid} />
        <PaymentMetric label="Pending payments" value={pending} />
        <PaymentMetric label="Failed payments" value={failed} tone="danger" />
      </div>
      <Card>
        <DataTable columns={columns} rows={payments} />
      </Card>
    </div>
  );
}

function PaymentMetric({ label, tone, value }: { label: string; value: number; tone?: 'danger' }) {
  return (
    <Card>
      <p className="text-sm font-semibold text-coffee-cream/55">{label}</p>
      <p className={tone === 'danger' ? 'mt-2 text-3xl font-black text-red-200' : 'mt-2 text-3xl font-black text-coffee-gold'}>
        {value}
      </p>
    </Card>
  );
}
