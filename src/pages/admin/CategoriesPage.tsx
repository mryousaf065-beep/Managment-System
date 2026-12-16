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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Complaint Categories
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Control active grievance categories loaded automatically into student submission forms.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66] shrink-0"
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
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Tag className="w-4 h-4 text-[#0F294A] dark:text-blue-400 shrink-0" />
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                      {cat.name}
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      cat.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {cat.description || 'No description provided.'}
                </p>
                {deptName && (
                  <p className="text-[11px] text-slate-500">Default Routing: {deptName}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {count} complaints
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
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
            <label className="text-xs font-medium">Category Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Examination Issues"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Default Department (Optional)</label>
            <select
              value={defaultDepartmentId}
              onChange={(e) => setDefaultDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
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
            <label className="text-xs font-medium">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-slate-300"
            />
            Active (visible to students)
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold"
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
