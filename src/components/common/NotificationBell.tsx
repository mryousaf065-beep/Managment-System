import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { NotificationItem } from '../../types';
import { markAllNotificationsRead, markNotificationRead } from '../../services/firestoreService';

export function NotificationBell({
  notifications,
  onNavigate,
  onViewAll,
}: {
  notifications: NotificationItem[];
  onNavigate?: (complaintId: string) => void;
  onViewAll: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#123D32]/15 dark:border-[#D6B66B]/20 bg-white dark:bg-[#18251F] text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27] transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-md bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#123D32]/15 dark:border-[#D6B66B]/22 bg-white dark:bg-[#15201B] shadow-2xl z-40 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#123D32]/10 dark:border-[#D6B66B]/15 bg-[#F5F1E7]/50 dark:bg-[#18251F]">
              <div>
                <h4 className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                  Notifications
                </h4>
                <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
                  {unreadCount} unread
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllNotificationsRead(notifications)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12">
              {notifications.length === 0 ? (
                <div className="py-10 px-4 text-center text-sm text-[#55665D] dark:text-[#A9B7A8]">
                  You are completely caught up.
                </div>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (!n.isRead) void markNotificationRead(n.id);
                      if (n.relatedComplaintId && onNavigate) {
                        onNavigate(n.relatedComplaintId);
                      }
                      setOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F5F1E7]/60 dark:hover:bg-[#1E2E27] transition-colors ${
                      !n.isRead ? 'bg-[#123D32]/[0.04] dark:bg-[#D6B66B]/[0.06]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums shrink-0">
                        {n.createdAt
                          ? n.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] mt-1 line-clamp-2">
                      {n.message}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[#123D32]/10 dark:border-[#D6B66B]/15 bg-[#F5F1E7]/40 dark:bg-[#18251F]">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onViewAll();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline py-1"
              >
                <span>Open Notification Center</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
