import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { saveCategory, deleteCategory } from '../../services/firestoreService';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import type { Category, Complaint, Department } from '../../types';

export function CategoriesPage({
  categories,
  departments,
  complaints,
}: {
  categories: Category[];
  departments: Department[];
  complaints: Complaint[];
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultDepartmentId, setDefaultDepartmentId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  if (!profile) return null;

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setDefaultDepartmentId('');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setDefaultDepartmentId(c.defaultDepartmentId);
    setIsActive(c.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Validation Error', 'Category name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveCategory(profile, {
        id: editing?.id,
        name,
        description,
        defaultDepartmentId,
        isActive,
      });
      showToast(
        editing ? 'Category Updated' : 'Category Created',
        `${name} has been saved.`,
        'success'
      );
      setModalOpen(false);
    } catch (err: unknown) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Unable to save category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteCategory(profile, deleteTarget);
      showToast('Category Deleted', `${deleteTarget.name} was removed.`, 'info');
      setDeleteTarget(null);
    } catch (err: unknown) {
      showToast('Delete Failed', err instanceof Error ? err.message : 'Unable to delete.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
            Complaint Categories
          </h1>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
            Control active grievance categories loaded automatically into student submission forms.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = complaints.filter((c) => c.categoryId === cat.id).length;
          const deptName = departments.find((d) => d.id === cat.defaultDepartmentId)?.name;
          return (
            <div
              key={cat.id}
              className="royal-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Tag className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B] shrink-0" />
                    <h2 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7] truncate">
                      {cat.name}
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-semibold shrink-0 ${
                      cat.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#55665D] dark:text-[#A9B7A8]'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] line-clamp-2">
                  {cat.description || 'No description provided.'}
                </p>
                {deptName && (
                  <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8]">
                    Default Routing: {deptName}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#123D32]/10 dark:border-[#D6B66B]/12 text-xs">
                <span className="font-medium text-[#4C5E55] dark:text-[#C5D1C5] tabular-nums">
                  {count} complaints
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 hover:bg-white dark:hover:bg-[#1E2E27]"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Complaint Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Category Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Examination Issues"
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Default Department (Optional)</label>
            <select
              value={defaultDepartmentId}
              onChange={(e) => setDefaultDepartmentId(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            >
              <option value="">None</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-[#123D32]/30 accent-[#123D32] dark:accent-[#D6B66B]"
            />
            Active (visible to students)
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold"
            >
              {saving ? 'Saving…' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category?"
        description={`Delete "${deleteTarget?.name}"? Existing complaints retain their historical category label.`}
        confirmLabel="Delete Category"
        tone="danger"
        loading={saving}
      />
    </div>
  );
}
