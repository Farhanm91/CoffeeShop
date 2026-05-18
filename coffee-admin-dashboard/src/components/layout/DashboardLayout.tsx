import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Bell,
  Coffee,
  CreditCard,
  FileClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  Search,
  Settings,
  ShoppingBag,
  Tags,
  Users,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { useAdminData } from '../../contexts/AdminDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

const navigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Live Orders', to: '/orders', icon: ShoppingBag },
  { label: 'Menu', to: '/menu', icon: Coffee },
  { label: 'Categories', to: '/categories', icon: Tags },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Users', to: '/users', icon: Users },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Coupons', to: '/coupons', icon: Percent },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Audit Log', to: '/audit-log', icon: FileClock },
  { label: 'Settings', to: '/settings', icon: Settings },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <aside className="flex h-full flex-col border-r border-white/10 bg-coffee-black/95">
      <Link to="/" className="flex h-20 items-center gap-3 px-5" onClick={onNavigate}>
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-coffee-gold text-coffee-black shadow-gold">
          <Coffee className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-black text-coffee-cream">Coffee Admin</span>
          <span className="block text-xs font-semibold text-coffee-gold">Reserve Control</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                  isActive
                    ? 'bg-coffee-gold text-coffee-black shadow-gold'
                    : 'text-coffee-cream/70 hover:bg-white/[0.06] hover:text-coffee-gold',
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg bg-white/[0.04] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-coffee-gold">
            <Package className="h-4 w-4" aria-hidden="true" />
            Low Stock Watch
          </div>
          <p className="mt-2 text-sm text-coffee-cream/70">Beans and seasonal items are monitored in real time.</p>
        </div>
      </div>
    </aside>
  );
}

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const { notifications } = useAdminData();
  const navigate = useNavigate();
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-coffee-black text-coffee-cream">
      <div className="fixed inset-y-0 left-0 z-30 hidden w-72 lg:block">
        <Sidebar />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            title="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-72 shadow-panel">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              className="absolute right-3 top-3 rounded-md p-2 text-coffee-cream hover:bg-white/10"
              title="Close navigation"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-coffee-black/85 backdrop-blur-xl">
          <div className="flex h-20 items-center gap-3 px-4 sm:px-6 xl:px-8">
            <button
              type="button"
              className="rounded-lg border border-white/10 p-2 text-coffee-cream lg:hidden"
              title="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative hidden min-w-0 flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/45" />
              <input
                className="h-11 w-full max-w-xl rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-coffee-cream outline-none transition placeholder:text-coffee-cream/40 focus:border-coffee-gold/60"
                placeholder="Search orders, customers, payments..."
                type="search"
              />
            </div>

            <Link
              to="/notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-coffee-cream transition hover:border-coffee-gold/50 hover:text-coffee-gold"
              title="Open notifications"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-md bg-coffee-gold px-1 text-[10px] font-black text-coffee-black">
                  {unreadCount}
                </span>
              ) : null}
            </Link>

            <div className="hidden min-w-0 items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-coffee-gold text-sm font-black text-coffee-black">
                {currentUser?.displayName.slice(0, 1) ?? 'A'}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-coffee-cream">
                  {currentUser?.displayName ?? 'Admin'}
                </span>
                <span className="block truncate text-xs text-coffee-cream/50">{currentUser?.role ?? 'admin'}</span>
              </span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </header>

        <main className="min-h-[calc(100vh-5rem)] px-4 py-6 sm:px-6 xl:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
