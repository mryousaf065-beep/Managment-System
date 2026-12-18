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
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#641E32]/15 bg-white text-[#30252A] hover:bg-[#F4EBDD] transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-md bg-[#641E32] text-[#FFFFFF] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums shadow-xs">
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
            className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#641E32]/15 bg-white shadow-2xl z-40 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#641E32]/10 bg-[#F4EBDD]/50">
              <div>
                <h4 className="text-sm font-bold font-display text-[#451322]">
                  Notifications
                </h4>
                <p className="text-xs text-[#6E5B63] tabular-nums">
                  {unreadCount} unread
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllNotificationsRead(notifications)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#641E32] hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#641E32]/10">
              {notifications.length === 0 ? (
                <div className="py-10 px-4 text-center text-sm text-[#6E5B63]">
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
                    className={`w-full text-left px-4 py-3 hover:bg-[#F4EBDD]/60 transition-colors ${
                      !n.isRead ? 'bg-[#641E32]/[0.04]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#30252A]">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[#6E5B63] tabular-nums shrink-0">
                        {n.createdAt
                          ? n.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E4D54] mt-1 line-clamp-2">
                      {n.message}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[#641E32]/10 bg-[#F4EBDD]/40">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onViewAll();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#641E32] hover:underline py-1"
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
