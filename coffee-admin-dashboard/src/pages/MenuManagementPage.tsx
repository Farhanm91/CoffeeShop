import { useMemo, useState } from 'react';
import { Edit3, ImagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { MenuItem } from '../types';
import { csvToList, formatCurrency, listToCsv } from '../utils/format';

function emptyMenuItem(categoryId = '', categoryName = ''): MenuItem {
  return {
    id: '',
    name: '',
    description: '',
    price: 0,
    categoryId,
    categoryName,
    imageUrl: '/coffee-assets/cappuccino.png',
    sizes: [
      { name: 'S', price: 0 },
      { name: 'M', price: 0 },
      { name: 'L', price: 0 },
    ],
    addOns: [],
    featured: false,
    available: true,
    stock: 0,
    createdAt: new Date().toISOString(),
  };
}

export function MenuManagementPage() {
  const { categories, deleteMenuItem, menuItems, saveMenuItem, settings } = useAdminData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [addOnsText, setAddOnsText] = useState('');
  const [imageFile, setImageFile] = useState<File | undefined>();
  const actorName = currentUser?.displayName ?? 'Admin';

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return menuItems.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.categoryName.toLowerCase().includes(normalizedQuery),
    );
  }, [menuItems, query]);

  const openEditor = (item?: MenuItem) => {
    const fallbackCategory = categories[0];
    const nextItem = item ?? emptyMenuItem(fallbackCategory?.id ?? '', fallbackCategory?.name ?? '');
    setEditingItem(nextItem);
    setAddOnsText(listToCsv(nextItem.addOns));
    setImageFile(undefined);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingItem) {
      return;
    }
    const category = categories.find((entry) => entry.id === editingItem.categoryId);
    const savedItem = {
      ...editingItem,
      id: editingItem.id || crypto.randomUUID(),
      categoryName: category?.name ?? editingItem.categoryName,
      addOns: csvToList(addOnsText),
      sizes: editingItem.sizes.map((size) => ({
        ...size,
        price: Number(size.price),
      })),
      price: Number(editingItem.price),
      stock: Number(editingItem.stock),
    };
    await saveMenuItem(savedItem, actorName, imageFile);
    setEditingItem(null);
    showToast(`${savedItem.name} saved.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product catalog"
        title="Menu Management"
        actions={
          <Button icon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => openEditor()}>
            Add Coffee Item
          </Button>
        }
      />

      <Card>
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
          <input
            className="form-input pl-10"
            placeholder="Search menu or category"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <Card key={item.id} className="overflow-hidden p-0">
            <div className="aspect-[16/9] overflow-hidden bg-coffee-black">
              <img className="h-full w-full object-cover" src={item.imageUrl} alt={item.name} />
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-coffee-cream">{item.name}</h2>
                  <p className="mt-1 text-sm text-coffee-cream/55">{item.categoryName}</p>
                </div>
                <StatusBadge status={item.available ? 'available' : 'unavailable'} />
              </div>
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-coffee-cream/65">{item.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-coffee-gold/15 px-2.5 py-1 text-sm font-bold text-coffee-gold">
                  {formatCurrency(item.price, settings.currency)}
                </span>
                <span className="rounded-md bg-white/[0.05] px-2.5 py-1 text-sm font-bold text-coffee-cream/70">
                  Stock {item.stock}
                </span>
                {item.featured ? (
                  <span className="rounded-md bg-white/[0.05] px-2.5 py-1 text-sm font-bold text-coffee-cream/70">
                    Featured
                  </span>
                ) : null}
              </div>
              <div className="mt-5 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => openEditor(item)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setDeleteTarget(item)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editingItem)}
        title={editingItem?.id ? 'Edit Menu Item' : 'Add Menu Item'}
        onClose={() => setEditingItem(null)}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button type="submit" form="menu-form">
              Save Item
            </Button>
          </div>
        }
      >
        {editingItem ? (
          <form id="menu-form" className="grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
            <FormField label="Item name">
              <input
                className="form-input"
                value={editingItem.name}
                onChange={(event) => setEditingItem({ ...editingItem, name: event.target.value })}
                required
              />
            </FormField>
            <FormField label="Category">
              <select
                className="form-input"
                value={editingItem.categoryId}
                onChange={(event) => setEditingItem({ ...editingItem, categoryId: event.target.value })}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Base price">
              <input
                className="form-input"
                min={0}
                step="0.01"
                type="number"
                value={editingItem.price}
                onChange={(event) => setEditingItem({ ...editingItem, price: Number(event.target.value) })}
                required
              />
            </FormField>
            <FormField label="Stock">
              <input
                className="form-input"
                min={0}
                type="number"
                value={editingItem.stock}
                onChange={(event) => setEditingItem({ ...editingItem, stock: Number(event.target.value) })}
              />
            </FormField>
            <FormField label="Description">
              <textarea
                className="form-input min-h-24"
                value={editingItem.description}
                onChange={(event) => setEditingItem({ ...editingItem, description: event.target.value })}
              />
            </FormField>
            <FormField label="Add-ons" helper="Comma separated add-ons">
              <textarea
                className="form-input min-h-24"
                value={addOnsText}
                onChange={(event) => setAddOnsText(event.target.value)}
              />
            </FormField>
            <FormField label="Image URL">
              <input
                className="form-input"
                value={editingItem.imageUrl}
                onChange={(event) => setEditingItem({ ...editingItem, imageUrl: event.target.value })}
              />
            </FormField>
            <FormField label="Upload image">
              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <ImagePlus className="h-5 w-5 text-coffee-gold" aria-hidden="true" />
                <input
                  className="min-w-0 text-sm text-coffee-cream/70 file:mr-3 file:rounded-md file:border-0 file:bg-coffee-gold file:px-3 file:py-1.5 file:font-bold file:text-coffee-black"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setImageFile(event.target.files?.[0])}
                />
              </div>
            </FormField>
            <div className="grid gap-3 md:col-span-2 md:grid-cols-3">
              {editingItem.sizes.map((size, index) => (
                <div key={size.name} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <p className="text-sm font-bold text-coffee-cream">{size.name} size</p>
                  <input
                    className="form-input mt-2"
                    min={0}
                    step="0.01"
                    type="number"
                    value={size.price}
                    onChange={(event) => {
                      const nextSizes = [...editingItem.sizes];
                      nextSizes[index] = { ...size, price: Number(event.target.value) };
                      setEditingItem({ ...editingItem, sizes: nextSizes });
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 md:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-coffee-cream/75">
                <input
                  className="h-4 w-4 accent-coffee-gold"
                  type="checkbox"
                  checked={editingItem.available}
                  onChange={(event) => setEditingItem({ ...editingItem, available: event.target.checked })}
                />
                Available
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-coffee-cream/75">
                <input
                  className="h-4 w-4 accent-coffee-gold"
                  type="checkbox"
                  checked={editingItem.featured}
                  onChange={(event) => setEditingItem({ ...editingItem, featured: event.target.checked })}
                />
                Featured
              </label>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete menu item"
        description={`Delete ${deleteTarget?.name ?? 'this item'}? Orders already placed will keep their saved item names.`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteMenuItem(deleteTarget.id, actorName);
            showToast(`${deleteTarget.name} deleted.`);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
