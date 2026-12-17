import React, { useState } from 'react';
import { Bell, Check, CheckCheck, ExternalLink } from 'lucide-react';
import type { NotificationItem } from '../../types';
import { markAllNotificationsRead, markNotificationRead } from '../../services/firestoreService';

export function NotificationsPage({
  notifications,
  onOpenComplaint,
}: {
  notifications: NotificationItem[];
  onOpenComplaint: (complaintId: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const filtered = filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
            Notifications
          </h1>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
            Real-time updates for complaint submissions, status changes, and official announcements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/80 dark:bg-[#18251F] border border-[#123D32]/12 dark:border-[#D6B66B]/18">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-[#123D32] text-[#F5F1E7] dark:bg-[#D6B66B] dark:text-[#18251F]'
                  : 'text-[#4C5E55] dark:text-[#A9B7A8]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filter === 'unread'
                  ? 'bg-[#123D32] text-[#F5F1E7] dark:bg-[#D6B66B] dark:text-[#18251F]'
                  : 'text-[#4C5E55] dark:text-[#A9B7A8]'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllNotificationsRead(notifications)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#123D32]/18 dark:border-[#D6B66B]/22 bg-white dark:bg-[#18251F] text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27]"
            >
              <CheckCheck className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B]" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="royal-glass rounded-2xl divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/14 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#A9B7A8] mx-auto" />
            <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
            <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
              Updates will appear here automatically as complaints progress.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !item.isRead ? 'bg-[#123D32]/[0.035] dark:bg-[#D6B66B]/[0.05]' : ''
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    {item.title}
                  </span>
                  <span className="text-[#A9B7A8]">·</span>
                  <span className="text-[#55665D] dark:text-[#A9B7A8] capitalize">
                    {item.type.replace('_', ' ')}
                  </span>
                  <span className="text-[#A9B7A8]">·</span>
                  <span className="text-[#55665D] dark:text-[#A9B7A8] font-mono tabular-nums">
                    {item.createdAt ? item.createdAt.toLocaleString() : ''}
                  </span>
                </div>
                <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                  {item.message}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.relatedComplaintId && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.isRead) void markNotificationRead(item.id);
                      onOpenComplaint(item.relatedComplaintId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/22 text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27]"
                  >
                    <span>View Case</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:bg-[#123D32]/10 dark:hover:bg-[#D6B66B]/12"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
