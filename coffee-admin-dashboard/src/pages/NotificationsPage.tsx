import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatDateTime } from '../utils/format';

const typeLabels = {
  order: 'Order',
  payment: 'Payment',
  customer: 'Customer',
  stock: 'Stock',
  promotion: 'Promotion',
};

export function NotificationsPage() {
  const { currentUser } = useAuth();
  const { deleteNotification, markNotificationRead, notifications } = useAdminData();
  const { showToast } = useToast();
  const actorName = currentUser?.displayName ?? 'Admin';

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Notification center" title="Notifications" />

      <div className="grid gap-4">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={notification.read ? 'bg-coffee-charcoal/70' : 'border-coffee-gold/30 bg-coffee-gold/10'}
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-coffee-gold/15 text-coffee-gold">
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-black text-coffee-cream">{notification.title}</h2>
                    <span className="rounded-md border border-white/10 px-2 py-0.5 text-xs font-bold text-coffee-cream/60">
                      {typeLabels[notification.type]}
                    </span>
                    {!notification.read ? (
                      <span className="rounded-md bg-coffee-gold px-2 py-0.5 text-xs font-black text-coffee-black">
                        New
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-coffee-cream/65">{notification.message}</p>
                  <p className="mt-2 text-xs text-coffee-cream/45">{formatDateTime(notification.createdAt)}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
                  onClick={async () => {
                    await markNotificationRead(notification.id, !notification.read);
                    showToast(notification.read ? 'Marked unread.' : 'Marked read.');
                  }}
                >
                  {notification.read ? 'Unread' : 'Read'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  onClick={async () => {
                    await deleteNotification(notification.id, actorName);
                    showToast('Notification deleted.');
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
