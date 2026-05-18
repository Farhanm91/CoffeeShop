import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Coffee,
  DollarSign,
  Plus,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { mockSalesSeries } from '../data/mockData';
import type { Order } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

const recentOrderColumns: Column<Order>[] = [
  {
    key: 'order',
    header: 'Order',
    render: (order) => (
      <div>
        <p className="font-bold text-coffee-cream">{order.orderNumber}</p>
        <p className="text-xs text-coffee-cream/50">{order.customerName}</p>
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
    key: 'total',
    header: 'Total',
    render: (order) => <span className="font-bold">{formatCurrency(order.total)}</span>,
  },
];

export function DashboardHome() {
  const { currentUser } = useAuth();
  const { loading, menuItems, notifications, orders, settings, users } = useAdminData();
  const todayOrders = orders.filter((order) => {
    const created = new Date(order.createdAt);
    const today = new Date();
    return created.toDateString() === today.toDateString();
  });
  const dailyRevenue = todayOrders.reduce((sum, order) => sum + (order.status !== 'Cancelled' ? order.total : 0), 0);
  const pendingOrders = orders.filter((order) => order.status === 'Pending').length;
  const completedOrders = orders.filter((order) => order.status === 'Completed').length;
  const activeUsers = users.filter((user) => user.status === 'active').length;
  const lowStock = menuItems.filter((item) => item.stock <= 10);
  const unreadNotifications = notifications.filter((notification) => !notification.read);
  const recentOrders = [...orders]
    .sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime())
    .slice(0, 5);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Welcome, ${currentUser?.displayName ?? 'Admin'}`}
        title={`${settings.shopName} dashboard`}
        actions={
          <>
            <Link to="/menu">
              <Button icon={<Plus className="h-4 w-4" aria-hidden="true" />}>Menu Item</Button>
            </Link>
            <Link to="/orders">
              <Button variant="secondary" icon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}>
                Live Orders
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard icon={DollarSign} label="Daily Revenue" value={formatCurrency(dailyRevenue, settings.currency)} />
        <MetricCard icon={ShoppingBag} label="Total Orders" value={orders.length.toString()} />
        <MetricCard icon={AlertTriangle} label="Pending Orders" value={pendingOrders.toString()} tone="warning" />
        <MetricCard icon={Coffee} label="Completed Orders" value={completedOrders.toString()} />
        <MetricCard icon={Users} label="Active Users" value={activeUsers.toString()} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <Card>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-coffee-cream">Sales Momentum</h2>
              <p className="text-sm text-coffee-cream/55">Daily revenue and order volume</p>
            </div>
            <Link className="inline-flex items-center gap-2 text-sm font-semibold text-coffee-gold" to="/reports">
              Reports
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockSalesSeries} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGold" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#D9A441" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#D9A441" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="label" stroke="rgba(247,231,198,0.55)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(247,231,198,0.45)" tickLine={false} axisLine={false} width={44} />
                <Tooltip
                  contentStyle={{
                    background: '#141921',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#F7E7C6',
                  }}
                />
                <Area
                  dataKey="revenue"
                  stroke="#D9A441"
                  strokeWidth={3}
                  fill="url(#salesGold)"
                  type="monotone"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-coffee-cream">Today&apos;s Summary</h2>
              <p className="text-sm text-coffee-cream/55">{formatDateTime(new Date())}</p>
            </div>
            <Bell className="h-5 w-5 text-coffee-gold" aria-hidden="true" />
          </div>
          <div className="mt-5 space-y-3">
            {unreadNotifications.slice(0, 3).map((notification) => (
              <div key={notification.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <p className="font-semibold text-coffee-cream">{notification.title}</p>
                <p className="mt-1 text-sm text-coffee-cream/60">{notification.message}</p>
              </div>
            ))}
            {lowStock.map((item) => (
              <div key={item.id} className="rounded-lg border border-amber-400/20 bg-amber-400/10 p-3">
                <p className="font-semibold text-amber-100">Low stock: {item.name}</p>
                <p className="mt-1 text-sm text-amber-100/70">{item.stock} units left</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-coffee-cream">Recent Orders</h2>
            <p className="text-sm text-coffee-cream/55">Newest customer and counter activity</p>
          </div>
          <Link to="/orders">
            <Button size="sm" variant="secondary" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
              Manage Orders
            </Button>
          </Link>
        </div>
        <DataTable columns={recentOrderColumns} rows={recentOrders} />
      </Card>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  tone = 'default',
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  tone?: 'default' | 'warning';
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-coffee-gold/15 text-coffee-gold">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {tone === 'warning' ? <span className="h-2 w-2 rounded-md bg-amber-300" /> : null}
      </div>
      <p className="mt-5 text-2xl font-black text-coffee-cream">{value}</p>
      <p className="mt-1 text-sm font-semibold text-coffee-cream/55">{label}</p>
    </Card>
  );
}
