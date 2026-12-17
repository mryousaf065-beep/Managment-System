import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { saveDepartment, deleteDepartment } from '../../services/firestoreService';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import type { Complaint, Department } from '../../types';

export function DepartmentsPage({
  departments,
  complaints,
}: {
  departments: Department[];
  complaints: Complaint[];
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [headEmail, setHeadEmail] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  if (!profile) return null;

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCode('');
    setDescription('');
    setHeadEmail('');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (d: Department) => {
    setEditing(d);
    setName(d.name);
    setCode(d.code);
    setDescription(d.description);
    setHeadEmail(d.headEmail);
    setIsActive(d.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || code.trim().length < 2) {
      showToast('Validation Error', 'Department name and short code are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveDepartment(profile, {
        id: editing?.id,
        name,
        code,
        description,
        headEmail,
        isActive,
      });
      showToast(
        editing ? 'Department Updated' : 'Department Created',
        `${name} has been saved.`,
        'success'
      );
      setModalOpen(false);
    } catch (err: unknown) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Unable to save department.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteDepartment(profile, deleteTarget);
      showToast('Department Deleted', `${deleteTarget.name} was removed.`, 'info');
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
            Department Management
          </h1>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
            Add, edit, or deactivate academic and administrative offices for complaint routing.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => {
          const count = complaints.filter((c) => c.departmentId === d.id).length;
          return (
            <div
              key={d.id}
              className="royal-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#9A792F] dark:text-[#D6B66B]">
                    {d.code}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      d.isActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#55665D] dark:text-[#A9B7A8]'
                    }`}
                  >
                    {d.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B] shrink-0" />
                  <h2 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7] truncate">
                    {d.name}
                  </h2>
                </div>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] line-clamp-2">
                  {d.description || 'No description provided.'}
                </p>
                {d.headEmail && (
                  <p className="text-[11px] font-mono text-[#55665D] dark:text-[#A9B7A8] truncate">
                    {d.headEmail}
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
                    onClick={() => openEdit(d)}
                    className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 hover:bg-white dark:hover:bg-[#1E2E27]"
                    aria-label={`Edit ${d.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(d)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label={`Delete ${d.name}`}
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
        title={editing ? 'Edit Department' : 'New KUST Department'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold">Department Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Computer Science"
                className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CS"
                className="w-full rounded-xl border px-3 py-2 text-sm font-mono royal-input"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Head / Office Email</label>
            <input
              type="email"
              value={headEmail}
              onChange={(e) => setHeadEmail(e.target.value)}
              placeholder="hod.cs@kust.edu.pk"
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            />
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
            Active (available in student complaint forms)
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
              {saving ? 'Saving…' : 'Save Department'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Department?"
        description={`Remove "${deleteTarget?.name}"? Existing complaints retain their historical department label, or you can deactivate the department instead.`}
        confirmLabel="Delete Department"
        tone="danger"
        loading={saving}
      />
    </div>
  );
}
