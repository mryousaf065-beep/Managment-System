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
          <h1 className="text-2xl font-bold font-display text-[#451322]">
            Notifications
          </h1>
          <p className="text-sm text-[#5E4D54] mt-1">
            Real-time updates for complaint submissions, status changes, and official announcements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/80 border border-[#641E32]/12">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-[#641E32] text-[#FFFFFF]'
                  : 'text-[#5E4D54]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filter === 'unread'
                  ? 'bg-[#641E32] text-[#FFFFFF]'
                  : 'text-[#5E4D54]'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllNotificationsRead(notifications)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#641E32]/18 bg-white text-xs font-semibold text-[#30252A] hover:bg-[#F4EBDD]"
            >
              <CheckCheck className="w-4 h-4 text-[#641E32]" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="royal-glass rounded-2xl divide-y divide-[#641E32]/10 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#C7B2A8] mx-auto" />
            <p className="text-sm font-semibold text-[#30252A]">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
            <p className="text-xs text-[#6E5B63]">
              Updates will appear here automatically as complaints progress.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !item.isRead ? 'bg-[#641E32]/[0.035]' : ''
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#30252A]">
                    {item.title}
                  </span>
                  <span className="text-[#C7B2A8]">·</span>
                  <span className="text-[#6E5B63] capitalize">
                    {item.type.replace('_', ' ')}
                  </span>
                  <span className="text-[#C7B2A8]">·</span>
                  <span className="text-[#6E5B63] font-mono tabular-nums">
                    {item.createdAt ? item.createdAt.toLocaleString() : ''}
                  </span>
                </div>
                <p className="text-sm text-[#5E4D54] leading-relaxed">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#641E32]/20 text-xs font-semibold text-[#30252A] hover:bg-[#F4EBDD]"
                  >
                    <span>View Case</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#641E32] hover:bg-[#641E32]/10"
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
