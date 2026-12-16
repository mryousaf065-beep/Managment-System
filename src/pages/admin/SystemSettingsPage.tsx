import React, { useState, useEffect } from 'react';
import { Save, Megaphone, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  saveSystemSettings,
  sendAnnouncementToStudents,
} from '../../services/firestoreService';
import type { SystemSettings, UserProfile } from '../../types';

export function SystemSettingsPage({
  settings,
  users,
  onSettingsUpdated,
}: {
  settings: SystemSettings | null;
  users: UserProfile[];
  onSettingsUpdated: () => Promise<void>;
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [universityName, setUniversityName] = useState(settings?.universityName || 'KUST University');
  const [supportEmail, setSupportEmail] = useState(settings?.supportEmail || 'complaints@kust.edu.pk');
  const [trackingPrefix, setTrackingPrefix] = useState(settings?.trackingPrefix || 'KUST');
  const [maxAttachmentSizeMB, setMaxAttachmentSizeMB] = useState(
    Math.min(10, settings?.maxAttachmentSizeMB || 10)
  );
  const [allowStudentEditPending, setAllowStudentEditPending] = useState(
    settings?.allowStudentEditPending ?? true
  );
  const [autoNotifyAdmins, setAutoNotifyAdmins] = useState(settings?.autoNotifyAdmins ?? true);
  const [maintenanceMode, setMaintenanceMode] = useState(settings?.maintenanceMode ?? false);
  const [saving, setSaving] = useState(false);

  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceMessage, setAnnounceMessage] = useState('');
  const [sendingAnnouncement, setSendingAnnouncement] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setUniversityName(settings.universityName);
    setSupportEmail(settings.supportEmail);
    setTrackingPrefix(settings.trackingPrefix);
    setMaxAttachmentSizeMB(settings.maxAttachmentSizeMB);
    setAllowStudentEditPending(settings.allowStudentEditPending);
    setAutoNotifyAdmins(settings.autoNotifyAdmins);
    setMaintenanceMode(settings.maintenanceMode);
  }, [settings]);

  if (!profile) return null;

  const activeStudents = users.filter((u) => u.role === 'student' && u.accountStatus === 'active');

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSystemSettings(profile, {
        universityName,
        supportEmail,
        trackingPrefix,
        maxAttachmentSizeMB: Number(maxAttachmentSizeMB),
        allowStudentEditPending,
        autoNotifyAdmins,
        maintenanceMode,
      });
      await onSettingsUpdated();
      showToast('Settings Saved', 'Portal configuration has been updated.', 'success');
    } catch (err: unknown) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBroadcastAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeStudents.length === 0) {
      showToast('No Recipients', 'There are no active student accounts to notify.', 'error');
      return;
    }
    setSendingAnnouncement(true);
    try {
      await sendAnnouncementToStudents(
        profile,
        activeStudents.map((s) => s.uid),
        announceTitle,
        announceMessage
      );
      setAnnounceTitle('');
      setAnnounceMessage('');
      showToast(
        'Announcement Broadcasted',
        `Sent to ${activeStudents.length} active student(s).`,
        'success'
      );
    } catch (err: unknown) {
      showToast('Broadcast Failed', err instanceof Error ? err.message : 'Unable to send.', 'error');
    } finally {
      setSendingAnnouncement(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          System Settings & Announcements
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure portal policies, attachment constraints, and send university-wide student announcements.
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          General Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">University Name</label>
            <input
              type="text"
              required
              value={universityName}
              onChange={(e) => setUniversityName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Official Support Email</label>
            <input
              type="email"
              required
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Tracking ID Prefix</label>
            <input
              type="text"
              required
              maxLength={10}
              value={trackingPrefix}
              onChange={(e) => setTrackingPrefix(e.target.value.toUpperCase())}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Max Attachment Size (MB)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={maxAttachmentSizeMB}
              onChange={(e) => setMaxAttachmentSizeMB(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={allowStudentEditPending}
              onChange={(e) => setAllowStudentEditPending(e.target.checked)}
              className="rounded border-slate-300"
            />
            Allow students to edit complaints while status is still Pending
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={autoNotifyAdmins}
              onChange={(e) => setAutoNotifyAdmins(e.target.checked)}
              className="rounded border-slate-300"
            />
            Notify administrators in real time upon new complaint submissions
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="rounded border-slate-300"
            />
            Enable portal maintenance notice banner
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66]"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving…' : 'Save System Settings'}
          </button>
        </div>
      </form>

      {/* Send Announcements */}
      <form
        onSubmit={handleBroadcastAnnouncement}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#0F294A] dark:text-blue-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Broadcast Student Announcement ({activeStudents.length} active recipients)
          </h2>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Announcement Title</label>
          <input
            type="text"
            required
            maxLength={160}
            value={announceTitle}
            onChange={(e) => setAnnounceTitle(e.target.value)}
            placeholder="e.g. Semester Exam Grievance Desk Extended Hours"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Message</label>
          <textarea
            rows={3}
            required
            maxLength={1000}
            value={announceMessage}
            onChange={(e) => setAnnounceMessage(e.target.value)}
            placeholder="Write an official notice to deliver directly to student notification bells…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sendingAnnouncement}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Send className="w-4 h-4" />
            {sendingAnnouncement ? 'Sending…' : 'Send Announcement'}
          </button>
        </div>
      </form>
    </div>
  );
}
