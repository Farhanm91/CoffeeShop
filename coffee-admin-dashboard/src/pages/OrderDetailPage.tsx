import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { OrderStatus, PaymentStatus } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

const statuses: OrderStatus[] = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const paymentStatuses: PaymentStatus[] = ['Paid', 'Pending', 'Completed', 'Failed', 'Refunded'];

export function OrderDetailPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { deleteOrder, orders, payments, settings, updateOrderStatus, updatePaymentStatus } = useAdminData();
  const { showToast } = useToast();
  const order = orders.find((entry) => entry.id === orderId || entry.orderId === orderId);
  const payment = payments.find((entry) => entry.orderId === order?.id);
  const actorName = currentUser?.displayName ?? 'Admin';

  if (!order) {
    return (
      <Card>
        <p className="text-lg font-bold text-coffee-cream">Order not found</p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-coffee-gold" to="/orders">
          Back to orders
        </Link>
      </Card>
    );
  }

  const handleStatus = async (status: OrderStatus) => {
    await updateOrderStatus(order.id, status, actorName);
    showToast(`${order.orderNumber} updated to ${status}.`);
  };

  const handlePayment = async (status: PaymentStatus) => {
    if (!payment) {
      return;
    }
    await updatePaymentStatus(payment.id, status, actorName);
    showToast(`Payment marked ${status}.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Order Detail"
        title={order.orderNumber}
        actions={
          <>
            <Link to="/orders">
              <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
                Back
              </Button>
            </Link>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={async () => {
                await deleteOrder(order.id, actorName);
                showToast(`${order.orderNumber} deleted.`);
                navigate('/orders');
              }}
            >
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.75fr]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h2 className="text-xl font-black text-coffee-cream">{order.customerName}</h2>
              <p className="mt-1 text-sm text-coffee-cream/55">{formatDateTime(order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.paymentStatus} />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {order.items.map((item) => (
              <div key={`${item.itemId}-${item.size}`} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-coffee-cream">{item.name}</p>
                    <p className="mt-1 text-sm text-coffee-cream/55">
                      {item.size} x {item.quantity}
                      {item.addOns?.length ? ` + ${item.addOns.join(', ')}` : ''}
                    </p>
                  </div>
                  <p className="font-black text-coffee-gold">
                    {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 rounded-lg border border-white/10 bg-coffee-black/40 p-4 text-sm sm:grid-cols-2">
            <SummaryLine label="Subtotal" value={formatCurrency(order.subtotal, settings.currency)} />
            <SummaryLine label="Tax" value={formatCurrency(order.tax, settings.currency)} />
            <SummaryLine label="Discount" value={`-${formatCurrency(order.discount, settings.currency)}`} />
            <SummaryLine label="Total" value={formatCurrency(order.total, settings.currency)} strong />
          </div>

          <div className="mt-6">
            <p className="text-sm font-bold text-coffee-cream">Notes</p>
            <p className="mt-2 rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm text-coffee-cream/65">
              {order.notes || 'No notes for this order.'}
            </p>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-black text-coffee-cream">Status Controls</h2>
            <div className="mt-4 grid gap-2">
              {statuses.map((status) => (
                <Button
                  key={status}
                  variant={order.status === status ? 'primary' : status === 'Cancelled' ? 'danger' : 'secondary'}
                  onClick={() => handleStatus(status)}
                >
                  {status}
                </Button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-coffee-gold" aria-hidden="true" />
              <h2 className="text-lg font-black text-coffee-cream">Payment</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <SummaryLine label="Method" value={order.paymentMethod} />
              <SummaryLine label="Reference" value={payment?.reference ?? 'Not linked'} />
              <SummaryLine label="Amount" value={formatCurrency(order.total, settings.currency)} strong />
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {paymentStatuses.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={order.paymentStatus === status ? 'primary' : 'secondary'}
                  icon={
                    status === 'Paid' || status === 'Completed' ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : undefined
                  }
                  onClick={() => handlePayment(status)}
                  disabled={!payment}
                >
                  {status}
                </Button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SummaryLine({ label, strong, value }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-coffee-cream/55">{label}</dt>
      <dd className={strong ? 'font-black text-coffee-gold' : 'font-semibold text-coffee-cream'}>{value}</dd>
    </div>
  );
}
