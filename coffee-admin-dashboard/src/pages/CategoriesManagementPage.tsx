import { useState } from 'react';
import { Edit3, ImagePlus, Plus, Trash2 } from 'lucide-react';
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
import type { Category } from '../types';

function emptyCategory(nextSortOrder: number): Category {
  return {
    id: '',
    name: '',
    description: '',
    imageUrl: '/coffee-assets/cappuccino.png',
    active: true,
    sortOrder: nextSortOrder,
    itemCount: 0,
  };
}

export function CategoriesManagementPage() {
  const { categories, deleteCategory, saveCategory } = useAdminData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const actorName = currentUser?.displayName ?? 'Admin';
  const sortedCategories = [...categories].sort((first, second) => first.sortOrder - second.sortOrder);

  const openEditor = (category?: Category) => {
    const nextSortOrder = categories.reduce((max, entry) => Math.max(max, entry.sortOrder), 0) + 1;
    setEditingCategory(category ?? emptyCategory(nextSortOrder));
    setImageFile(undefined);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCategory) {
      return;
    }

    const savedCategory = {
      ...editingCategory,
      id: editingCategory.id || crypto.randomUUID(),
      sortOrder: Number(editingCategory.sortOrder),
    };
    await saveCategory(savedCategory, actorName, imageFile);
    setEditingCategory(null);
    showToast(`${savedCategory.name} saved.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Menu taxonomy"
        title="Categories Management"
        actions={
          <Button icon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => openEditor()}>
            Add Category
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sortedCategories.map((category) => (
          <Card key={category.id} className="p-0">
            <div className="flex gap-4 p-4">
              <img className="h-24 w-24 rounded-lg object-cover" src={category.imageUrl} alt={category.name} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black text-coffee-cream">{category.name}</h2>
                    <p className="mt-1 text-sm text-coffee-cream/50">Sort {category.sortOrder}</p>
                  </div>
                  <StatusBadge status={category.active ? 'active' : 'blocked'} />
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-coffee-cream/60">{category.description}</p>
                <p className="mt-2 text-sm font-semibold text-coffee-gold">{category.itemCount} menu items</p>
              </div>
            </div>
            <div className="flex gap-2 border-t border-white/10 px-4 py-3">
              <Button
                size="sm"
                variant="secondary"
                icon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
                onClick={() => openEditor(category)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setDeleteTarget(category)}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editingCategory)}
        title={editingCategory?.id ? 'Edit Category' : 'Add Category'}
        onClose={() => setEditingCategory(null)}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditingCategory(null)}>
              Cancel
            </Button>
            <Button type="submit" form="category-form">
              Save Category
            </Button>
          </div>
        }
      >
        {editingCategory ? (
          <form id="category-form" className="grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
            <FormField label="Category name">
              <input
                className="form-input"
                value={editingCategory.name}
                onChange={(event) => setEditingCategory({ ...editingCategory, name: event.target.value })}
                required
              />
            </FormField>
            <FormField label="Sort order">
              <input
                className="form-input"
                min={1}
                type="number"
                value={editingCategory.sortOrder}
                onChange={(event) => setEditingCategory({ ...editingCategory, sortOrder: Number(event.target.value) })}
              />
            </FormField>
            <FormField label="Description">
              <textarea
                className="form-input min-h-24"
                value={editingCategory.description}
                onChange={(event) => setEditingCategory({ ...editingCategory, description: event.target.value })}
              />
            </FormField>
            <FormField label="Image URL">
              <input
                className="form-input"
                value={editingCategory.imageUrl}
                onChange={(event) => setEditingCategory({ ...editingCategory, imageUrl: event.target.value })}
              />
            </FormField>
            <FormField label="Upload category image">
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
            <label className="flex items-center gap-2 text-sm font-semibold text-coffee-cream/75">
              <input
                className="h-4 w-4 accent-coffee-gold"
                type="checkbox"
                checked={editingCategory.active}
                onChange={(event) => setEditingCategory({ ...editingCategory, active: event.target.checked })}
              />
              Active category
            </label>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category"
        description={`Delete ${deleteTarget?.name ?? 'this category'}? Menu items should be moved before removing a live category.`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteCategory(deleteTarget.id, actorName);
            showToast(`${deleteTarget.name} deleted.`);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
