import React, { useState, useMemo } from 'react';
import {
  Mail,
  Search,
  CheckCircle2,
  Clock,
  Inbox,
  Trash2,
  Eye,
  Save,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  updateContactMessageStatus,
  deleteContactMessage,
} from '../../services/firestoreService';
import { Modal } from '../../components/common/Modal';
import type { ContactMessage, ContactMessageStatus } from '../../types';

const STATUS_LABELS: Record<ContactMessageStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  resolved: 'Resolved',
};

const STATUS_TEXT_COLORS: Record<ContactMessageStatus, string> = {
  new: 'text-blue-700 dark:text-blue-400',
  in_review: 'text-amber-700 dark:text-amber-400',
  resolved: 'text-emerald-700 dark:text-emerald-400',
};

export function ContactMessagesPage({ messages }: { messages: ContactMessage[] }) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContactMessageStatus>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [editStatus, setEditStatus] = useState<ContactMessageStatus>('in_review');
  const [replyNote, setReplyNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, search, statusFilter]);

  const counts = useMemo(
    () => ({
      all: messages.length,
      new: messages.filter((m) => m.status === 'new').length,
      in_review: messages.filter((m) => m.status === 'in_review').length,
      resolved: messages.filter((m) => m.status === 'resolved').length,
    }),
    [messages]
  );

  const openInspector = (msg: ContactMessage) => {
    setSelected(msg);
    setEditStatus(msg.status === 'new' ? 'in_review' : msg.status);
    setReplyNote(msg.adminReplyNote || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !selected) return;
    setSaving(true);
    try {
      await updateContactMessageStatus(profile, selected, editStatus, replyNote);
      showToast('Inquiry Updated', 'Status and internal notes saved.', 'success');
      setSelected(null);
    } catch (err: unknown) {
      showToast(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to save changes.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!profile || !confirmDelete) return;
    setDeleting(true);
    try {
      await deleteContactMessage(profile, confirmDelete);
      showToast('Inquiry Deleted', 'The contact message was removed.', 'success');
      if (selected?.id === confirmDelete.id) setSelected(null);
      setConfirmDelete(null);
    } catch (err: unknown) {
      showToast(
        'Delete Failed',
        err instanceof Error ? err.message : 'Unable to delete inquiry.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Contact Messages
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review inquiries submitted through the public KUST University Contact Us page.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'New', value: counts.new, icon: Inbox },
            { label: 'In Review', value: counts.in_review, icon: Clock },
            { label: 'Resolved', value: counts.resolved, icon: CheckCircle2 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2"
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender name, email, subject, or message…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ContactMessageStatus)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
        >
          <option value="all">All Statuses ({counts.all})</option>
          <option value="new">New ({counts.new})</option>
          <option value="in_review">In Review ({counts.in_review})</option>
          <option value="resolved">Resolved ({counts.resolved})</option>
        </select>
      </div>

      {/* Messages Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Mail className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No contact messages match your filter
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Public messages submitted on /contact appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4">Sender</th>
                  <th className="py-3 px-4">Subject & Preview</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Received</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filtered.map((msg) => (
                  <tr
                    key={msg.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{msg.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{msg.email}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-md">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {msg.message}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span className={`text-xs font-semibold ${STATUS_TEXT_COLORS[msg.status]}`}>
                        {STATUS_LABELS[msg.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {msg.createdAt ? msg.createdAt.toLocaleString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openInspector(msg)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(msg)}
                          className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                          aria-label={`Delete message from ${msg.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect / Update Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.subject : 'Inquiry Details'}
        maxWidth="max-w-xl"
      >
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {selected.name} ({selected.email})
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {selected.createdAt ? selected.createdAt.toLocaleString() : '—'}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed pt-1">
                {selected.message}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Inquiry Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ContactMessageStatus)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="new">New</option>
                <option value="in_review">In Review</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Administrative Handling / Response Notes
              </label>
              <textarea
                rows={4}
                value={replyNote}
                onChange={(e) => setReplyNote(e.target.value)}
                placeholder="Document follow-up actions, outreach summary, or resolution details…"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              />
            </div>

            {selected.handledByName && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last handled by <span className="font-medium">{selected.handledByName}</span>
                {selected.updatedAt ? ` on ${selected.updatedAt.toLocaleString()}` : ''}.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete Contact Message"
        maxWidth="max-w-md"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Permanently remove the inquiry <span className="font-semibold">"{confirmDelete.subject}"</span> from {confirmDelete.name}? This action is logged in Activity Logs.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDelete()}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete Message'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
