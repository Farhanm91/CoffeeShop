import clsx from 'clsx';
import type { OrderStatus, PaymentStatus } from '../../types';

type Status = OrderStatus | PaymentStatus | 'active' | 'blocked' | 'available' | 'unavailable';

const classes: Record<Status, string> = {
  Pending: 'border-amber-400/40 bg-amber-400/10 text-amber-100',
  Accepted: 'border-sky-400/40 bg-sky-400/10 text-sky-100',
  Preparing: 'border-orange-400/40 bg-orange-400/10 text-orange-100',
  Ready: 'border-coffee-gold/50 bg-coffee-gold/15 text-coffee-cream',
  Completed: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100',
  Cancelled: 'border-red-400/40 bg-red-400/10 text-red-100',
  Paid: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100',
  Failed: 'border-red-400/40 bg-red-400/10 text-red-100',
  Refunded: 'border-violet-400/40 bg-violet-400/10 text-violet-100',
  active: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100',
  blocked: 'border-red-400/40 bg-red-400/10 text-red-100',
  available: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100',
  unavailable: 'border-zinc-400/40 bg-zinc-400/10 text-zinc-100',
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold',
        classes[status],
      )}
    >
      {status}
    </span>
  );
}
