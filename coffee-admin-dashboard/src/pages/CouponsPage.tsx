import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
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
import type { Coupon, DiscountType } from '../types';
import { formatDateTime } from '../utils/format';

function emptyCoupon(): Coupon {
  return {
    id: '',
    code: '',
    title: '',
    discountType: 'percentage',
    discountValue: 10,
    startsAt: new Date().toISOString().slice(0, 10),
    endsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString().slice(0, 10),
    active: true,
    usageCount: 0,
    bannerTitle: '',
  };
}

export function CouponsPage() {
  const { coupons, deleteCoupon, saveCoupon } = useAdminData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const actorName = currentUser?.displayName ?? 'Admin';

  const columns: Column<Coupon>[] = [
    {
      key: 'code',
      header: 'Coupon',
      render: (coupon) => (
        <div>
          <p className="font-black text-coffee-cream">{coupon.code}</p>
          <p className="text-xs text-coffee-cream/50">{coupon.title}</p>
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Discount',
      render: (coupon) =>
        coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`,
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (coupon) => (
        <span className="text-xs text-coffee-cream/55">
          {formatDateTime(coupon.startsAt)} - {formatDateTime(coupon.endsAt)}
        </span>
      ),
    },
    {
      key: 'usage',
      header: 'Usage',
      render: (coupon) => coupon.usageCount,
    },
    {
      key: 'status',
      header: 'Status',
      render: (coupon) => <StatusBadge status={coupon.active ? 'active' : 'blocked'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (coupon) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setEditingCoupon(coupon)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setDeleteTarget(coupon)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCoupon) {
      return;
    }

    const savedCoupon = {
      ...editingCoupon,
      id: editingCoupon.id || crypto.randomUUID(),
      code: editingCoupon.code.toUpperCase(),
      discountValue: Number(editingCoupon.discountValue),
      usageCount: Number(editingCoupon.usageCount),
      startsAt: new Date(editingCoupon.startsAt).toISOString(),
      endsAt: new Date(editingCoupon.endsAt).toISOString(),
    };
    await saveCoupon(savedCoupon, actorName);
    setEditingCoupon(null);
    showToast(`${savedCoupon.code} saved.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Promotions and banners"
        title="Coupons"
        actions={
          <Button icon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => setEditingCoupon(emptyCoupon())}>
            Add Coupon
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {coupons.slice(0, 2).map((coupon) => (
          <Card key={coupon.id} className="border-coffee-gold/20 bg-coffee-gold/10">
            <p className="text-sm font-bold text-coffee-gold">Featured offer</p>
            <h2 className="mt-2 text-2xl font-black text-coffee-cream">{coupon.bannerTitle || coupon.title}</h2>
            <p className="mt-2 text-sm text-coffee-cream/65">
              Code <span className="font-black text-coffee-gold">{coupon.code}</span> has {coupon.usageCount} uses.
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <DataTable columns={columns} rows={coupons} />
      </Card>

      <Modal
        open={Boolean(editingCoupon)}
        title={editingCoupon?.id ? 'Edit Coupon' : 'Add Coupon'}
        onClose={() => setEditingCoupon(null)}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditingCoupon(null)}>
              Cancel
            </Button>
            <Button type="submit" form="coupon-form">
              Save Coupon
            </Button>
          </div>
        }
      >
        {editingCoupon ? (
          <form id="coupon-form" className="grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
            <FormField label="Coupon code">
              <input
                className="form-input uppercase"
                value={editingCoupon.code}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, code: event.target.value })}
                required
              />
            </FormField>
            <FormField label="Title">
              <input
                className="form-input"
                value={editingCoupon.title}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, title: event.target.value })}
                required
              />
            </FormField>
            <FormField label="Discount type">
              <select
                className="form-input"
                value={editingCoupon.discountType}
                onChange={(event) =>
                  setEditingCoupon({ ...editingCoupon, discountType: event.target.value as DiscountType })
                }
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </FormField>
            <FormField label="Discount value">
              <input
                className="form-input"
                min={0}
                step="0.01"
                type="number"
                value={editingCoupon.discountValue}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, discountValue: Number(event.target.value) })}
              />
            </FormField>
            <FormField label="Start date">
              <input
                className="form-input"
                type="date"
                value={editingCoupon.startsAt.slice(0, 10)}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, startsAt: event.target.value })}
              />
            </FormField>
            <FormField label="End date">
              <input
                className="form-input"
                type="date"
                value={editingCoupon.endsAt.slice(0, 10)}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, endsAt: event.target.value })}
              />
            </FormField>
            <FormField label="Banner title">
              <input
                className="form-input"
                value={editingCoupon.bannerTitle ?? ''}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, bannerTitle: event.target.value })}
              />
            </FormField>
            <FormField label="Usage count">
              <input
                className="form-input"
                min={0}
                type="number"
                value={editingCoupon.usageCount}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, usageCount: Number(event.target.value) })}
              />
            </FormField>
            <label className="flex items-center gap-2 text-sm font-semibold text-coffee-cream/75">
              <input
                className="h-4 w-4 accent-coffee-gold"
                type="checkbox"
                checked={editingCoupon.active}
                onChange={(event) => setEditingCoupon({ ...editingCoupon, active: event.target.checked })}
              />
              Coupon enabled
            </label>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete coupon"
        description={`Delete ${deleteTarget?.code ?? 'this coupon'}? The coupon will stop being available immediately.`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteCoupon(deleteTarget.id, actorName);
            showToast(`${deleteTarget.code} deleted.`);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
