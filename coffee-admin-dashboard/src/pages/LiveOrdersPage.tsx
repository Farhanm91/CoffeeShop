import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { FormField } from '../components/ui/FormField';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { CreateOrderInput, Order, OrderStatus, PaymentStatus } from '../types';
import { formatCurrency, formatDateTime, minutesSince } from '../utils/format';

const orderStatuses: Array<OrderStatus | 'All'> = [
  'All',
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
  Pending: 'Accepted',
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Completed',
};

const emptyOrderInput: CreateOrderInput = {
  customerName: '',
  itemId: '',
  quantity: 1,
  paymentMethod: 'Card',
  paymentStatus: 'Paid',
  notes: '',
};

export function LiveOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [newOrder, setNewOrder] = useState<CreateOrderInput>(emptyOrderInput);
  const { createOrder, deleteOrder, menuItems, orders, settings, updateOrderStatus } = useAdminData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const actorName = currentUser?.displayName ?? 'Admin';

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const matchesQuery =
        order.orderNumber.toLowerCase().includes(normalizedQuery) ||
        order.customerName.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [orders, query, statusFilter]);

  const handleMove = async (order: Order, status: OrderStatus) => {
    await updateOrderStatus(order.id, status, actorName);
    showToast(`${order.orderNumber} moved to ${status}.`);
  };

  const handleCreateOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await createOrder(newOrder, actorName);
    setNewOrder(emptyOrderInput);
    setNewOrderOpen(false);
    showToast('Counter order placed.');
  };

  const columns: Column<Order>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (order) => (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-sm font-black text-coffee-gold">
            {order.items.length}
          </span>
          <div>
            <p className="flex items-center gap-2 font-bold text-coffee-cream">
              {order.orderNumber}
              {order.isUrgent || minutesSince(order.createdAt) < 10 ? (
                <span className="rounded-md bg-coffee-gold px-2 py-0.5 text-[10px] font-black text-coffee-black">
                  New
                </span>
              ) : null}
            </p>
            <p className="text-xs text-coffee-cream/50">{order.customerName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (order) => <StatusBadge status={order.paymentStatus} />,
    },
    {
      key: 'time',
      header: 'Created',
      render: (order) => <span>{formatDateTime(order.createdAt)}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      render: (order) => <span className="font-bold">{formatCurrency(order.total, settings.currency)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (order) => (
        <div className="flex justify-end gap-2" onClick={(event) => event.stopPropagation()}>
          {nextStatusMap[order.status] ? (
            <Button size="sm" onClick={() => handleMove(order, nextStatusMap[order.status] ?? 'Accepted')}>
              {nextStatusMap[order.status]}
            </Button>
          ) : null}
          {order.status !== 'Cancelled' && order.status !== 'Completed' ? (
            <Button size="sm" variant="secondary" onClick={() => handleMove(order, 'Cancelled')}>
              Cancel
            </Button>
          ) : null}
          <Link to={`/orders/${order.id}`}>
            <Button
              size="sm"
              variant="ghost"
              title="View order"
              icon={<Eye className="h-4 w-4" aria-hidden="true" />}
            />
          </Link>
          <Button
            size="sm"
            variant="ghost"
            title="Delete order"
            icon={<Trash2 className="h-4 w-4 text-red-200" aria-hidden="true" />}
            onClick={() => setDeleteTarget(order)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Real-time Firestore-ready queue"
        title="Live Orders"
        actions={
          <Button icon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => setNewOrderOpen(true)}>
            Place Order
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
            <input
              className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-coffee-cream outline-none transition focus:border-coffee-gold/60"
              placeholder="Search order number or customer"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {orderStatuses.map((status) => (
              <button
                key={status}
                type="button"
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  statusFilter === status
                    ? 'border-coffee-gold bg-coffee-gold text-coffee-black'
                    : 'border-white/10 bg-white/[0.03] text-coffee-cream/70 hover:text-coffee-gold'
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <DataTable
          columns={columns}
          rows={filteredOrders}
          onRowClick={(order) => navigate(`/orders/${order.id}`)}
          emptyTitle="No orders match"
          emptyDescription="Live orders will appear here as Firestore sends updates."
        />
      </Card>

      <Modal
        open={newOrderOpen}
        title="Place Counter Order"
        onClose={() => setNewOrderOpen(false)}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setNewOrderOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-order-form" icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
              Place Order
            </Button>
          </div>
        }
      >
        <form id="new-order-form" className="grid gap-4 md:grid-cols-2" onSubmit={handleCreateOrder}>
          <FormField label="Customer name">
            <input
              className="form-input"
              value={newOrder.customerName}
              onChange={(event) => setNewOrder((current) => ({ ...current, customerName: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="Menu item">
            <select
              className="form-input"
              value={newOrder.itemId}
              onChange={(event) => setNewOrder((current) => ({ ...current, itemId: event.target.value }))}
              required
            >
              <option value="">Select item</option>
              {menuItems
                .filter((item) => item.available)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {formatCurrency(item.price, settings.currency)}
                  </option>
                ))}
            </select>
          </FormField>
          <FormField label="Quantity">
            <input
              className="form-input"
              min={1}
              type="number"
              value={newOrder.quantity}
              onChange={(event) =>
                setNewOrder((current) => ({ ...current, quantity: Number(event.target.value) || 1 }))
              }
              required
            />
          </FormField>
          <FormField label="Payment method">
            <select
              className="form-input"
              value={newOrder.paymentMethod}
              onChange={(event) => setNewOrder((current) => ({ ...current, paymentMethod: event.target.value }))}
            >
              <option>Card</option>
              <option>Cash</option>
              <option>Wallet</option>
              <option>Stripe</option>
            </select>
          </FormField>
          <FormField label="Payment status">
            <select
              className="form-input"
              value={newOrder.paymentStatus}
              onChange={(event) =>
                setNewOrder((current) => ({ ...current, paymentStatus: event.target.value as PaymentStatus }))
              }
            >
              <option>Paid</option>
              <option>Pending</option>
              <option>Failed</option>
            </select>
          </FormField>
          <FormField label="Notes">
            <textarea
              className="form-input min-h-24 md:col-span-2"
              value={newOrder.notes}
              onChange={(event) => setNewOrder((current) => ({ ...current, notes: event.target.value }))}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete order"
        description={`Delete ${deleteTarget?.orderNumber ?? 'this order'}? This action removes it from the orders collection.`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteOrder(deleteTarget.id, actorName);
            showToast(`${deleteTarget.orderNumber} deleted.`);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
