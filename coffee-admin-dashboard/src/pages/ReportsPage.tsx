import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { useAdminData } from '../contexts/AdminDataContext';
import { mockSalesSeries } from '../data/mockData';
import { formatCurrency, formatPercent } from '../utils/format';

const chartColors = ['#D9A441', '#D17842', '#F7E7C6', '#6EE7B7', '#FCA5A5'];

export function ReportsPage() {
  const { menuItems, orders, settings, users } = useAdminData();
  const completedOrders = orders.filter((order) => order.status === 'Completed');
  const cancelledOrders = orders.filter((order) => order.status === 'Cancelled');
  const pendingOrders = orders.filter((order) => order.status === 'Pending');
  const totalRevenue = orders.reduce((sum, order) => sum + (order.status !== 'Cancelled' ? order.total : 0), 0);
  const averageOrderValue = orders.length ? totalRevenue / orders.length : 0;
  const cancellationRate = orders.length ? (cancelledOrders.length / orders.length) * 100 : 0;
  const soldItems = menuItems
    .map((menuItem) => ({
      name: menuItem.name,
      sold: orders.reduce((sum, order) => {
        const count = order.items
          .filter((item) => item.itemId === menuItem.id)
          .reduce((itemSum, item) => itemSum + item.quantity, 0);
        return sum + count;
      }, 0),
    }))
    .sort((first, second) => second.sold - first.sold)
    .slice(0, 5);
  const statusBreakdown = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'].map((status) => ({
    name: status,
    value: orders.filter((order) => order.status === status).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Sales analytics" title="Reports" />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <ReportMetric label="Total revenue" value={formatCurrency(totalRevenue, settings.currency)} />
        <ReportMetric label="Total orders" value={orders.length.toString()} />
        <ReportMetric label="Total customers" value={users.filter((user) => user.role === 'customer').length.toString()} />
        <ReportMetric label="Pending orders" value={pendingOrders.length.toString()} />
        <ReportMetric label="Completed orders" value={completedOrders.length.toString()} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.8fr]">
        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Weekly Sales</h2>
          <p className="mt-1 text-sm text-coffee-cream/55">Revenue by day</p>
          <div className="mt-5 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockSalesSeries}>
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
                <Bar dataKey="revenue" fill="#D9A441" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Order Status Mix</h2>
          <p className="mt-1 text-sm text-coffee-cream/55">Current queue composition</p>
          <div className="mt-5 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  contentStyle={{
                    background: '#141921',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#F7E7C6',
                  }}
                />
                <Pie data={statusBreakdown} dataKey="value" nameKey="name" innerRadius={60} outerRadius={105}>
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Most Sold Items</h2>
          <div className="mt-4 space-y-3">
            {soldItems.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2">
                <span className="text-sm font-semibold text-coffee-cream/80">{item.name}</span>
                <span className="text-sm font-black text-coffee-gold">{item.sold}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Peak Order Time</h2>
          <p className="mt-5 text-4xl font-black text-coffee-gold">10 AM</p>
          <p className="mt-2 text-sm text-coffee-cream/60">Based on current weekly sample data.</p>
        </Card>
        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Revenue Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <SummaryLine label="Average order" value={formatCurrency(averageOrderValue, settings.currency)} />
            <SummaryLine label="Cancelled orders" value={cancelledOrders.length.toString()} />
            <SummaryLine label="Cancellation rate" value={formatPercent(cancellationRate)} />
            <SummaryLine label="Monthly sales" value={formatCurrency(totalRevenue * 12, settings.currency)} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function ReportMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm font-semibold text-coffee-cream/55">{label}</p>
      <p className="mt-2 text-2xl font-black text-coffee-gold">{value}</p>
    </Card>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-coffee-cream/60">{label}</span>
      <span className="font-bold text-coffee-cream">{value}</span>
    </div>
  );
}
