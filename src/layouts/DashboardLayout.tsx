import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  LogOut,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
  Globe,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { AvatarInitials, RoleText } from '../components/common/StatusBadge';
import { NotificationBell } from '../components/common/NotificationBell';
import { KustBrandMark } from '../components/public/KustBrandMark';
import type { NotificationItem } from '../types';

export interface NavItem {
  id: string;
  label: string;
  Icon: LucideIcon;
  badgeCount?: number;
}

export function DashboardLayout({
  navItems,
  activeRoute,
  onNavigate,
  breadcrumb,
  notifications,
  onOpenComplaintFromNotification,
  onOpenPublicSite,
  children,
}: {
  navItems: NavItem[];
  activeRoute: string;
  onNavigate: (routeId: string) => void;
  breadcrumb: string;
  notifications: NotificationItem[];
  onOpenComplaintFromNotification: (complaintId: string) => void;
  onOpenPublicSite?: () => void;
  children: React.ReactNode;
}) {
  const { profile, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  if (!profile) return null;

  const isAdmin = profile.role === 'admin' || profile.role === 'super_admin';

  const renderSidebarContent = (collapsed: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-white/85 backdrop-blur-xl border-r border-[#641E32]/12">
      {/* Brand Lockup */}
      <div
        className={`h-16 flex items-center border-b border-[#641E32]/10 shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <KustBrandMark className="w-8 h-8 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#451322] tracking-tight truncate font-display">
                KUST University
              </p>
              <p className="text-[11px] font-medium text-[#8C6535] truncate">
                {isAdmin ? 'Admin Governance' : 'Student Portal'}
              </p>
            </div>
          )}
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#6E5B63] hover:bg-[#641E32]/10"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-[#6E5B63] hover:text-[#641E32] hover:bg-[#641E32]/8 transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Expand Toggle when collapsed */}
      {!isMobileDrawer && collapsed && (
        <div className="px-2 pt-3 flex justify-center shrink-0">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            className="p-2 rounded-xl border border-[#641E32]/12 text-[#6E5B63] hover:bg-[#641E32]/8 transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.Icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2 py-2.5' : 'justify-between gap-3 px-3 py-2.5'
              } rounded-xl text-sm font-medium transition-all text-left relative ${
                active
                  ? 'bg-[#641E32] text-[#FFFFFF] font-semibold shadow-xs'
                  : 'text-[#4A3A40] hover:bg-[#641E32]/7 hover:text-[#641E32]'
              }`}
            >
              <span className={`flex items-center ${collapsed ? '' : 'gap-3 min-w-0'}`}>
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md ${
                    active
                      ? 'bg-[#D4AF7F]/25 text-[#F4EBDD]'
                      : 'bg-[#641E32]/10 text-[#641E32]'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
              {collapsed && typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D4AF7F]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Utility Controls */}
      <div className="p-2.5 border-t border-[#641E32]/10 space-y-1.5 shrink-0">
        <button
          type="button"
          title={collapsed ? `${profile.fullName} — My Profile` : undefined}
          onClick={() => {
            onNavigate('profile');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center p-1.5' : 'gap-3 p-2'
          } rounded-xl hover:bg-[#641E32]/7 transition-colors text-left`}
        >
          <AvatarInitials name={profile.fullName} size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#30252A] truncate">
                {profile.fullName}
              </p>
              <RoleText role={profile.role} />
            </div>
          )}
        </button>

        {onOpenPublicSite && (
          <button
            type="button"
            title={collapsed ? 'University Website' : undefined}
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPublicSite();
            }}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2'
            } rounded-xl text-xs font-medium text-[#5E4D54] hover:bg-[#641E32]/7 transition-colors`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            {!collapsed && <span>University Website</span>}
          </button>
        )}

        <button
          type="button"
          title={collapsed ? 'Sign Out' : undefined}
          onClick={() => void logout()}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2'
          } rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4EBDD] text-[#30252A] flex">
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#19090E]/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[274px] max-w-[85vw] h-full"
            >
              {renderSidebarContent(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#641E32]/12 bg-[#F4EBDD]/88 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#641E32]/15 bg-white/80 text-[#30252A]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="hidden sm:inline text-[#6E5B63] whitespace-nowrap">
                {isAdmin ? 'Admin Console' : 'Student Portal'}
              </span>
              <ChevronRight className="hidden sm:inline w-4 h-4 text-[#8C6535] shrink-0" />
              <span className="font-bold font-display text-[#641E32] truncate">
                {breadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <NotificationBell
              notifications={notifications}
              onNavigate={onOpenComplaintFromNotification}
              onViewAll={() => onNavigate('notifications')}
            />

            {/* Top Header User Account Menu */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#641E32]/15 bg-white/80 hover:bg-white transition-colors"
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                aria-label="Open account menu"
              >
                <AvatarInitials name={profile.fullName} size="sm" />
                <div className="hidden md:block text-left max-w-[140px]">
                  <p className="text-xs font-semibold text-[#30252A] truncate leading-tight">
                    {profile.fullName}
                  </p>
                  <p className="text-[10px] text-[#6E5B63] truncate leading-tight">
                    {profile.role === 'super_admin'
                      ? 'Super Admin'
                      : profile.role === 'admin'
                      ? 'Administrator'
                      : 'Student'}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#6E5B63] shrink-0" />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#641E32]/15 bg-white/95 backdrop-blur-xl shadow-xl py-2 z-50"
                >
                  <div className="px-3.5 py-2.5 border-b border-[#641E32]/10 flex items-center gap-3">
                    <AvatarInitials name={profile.fullName} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#30252A] truncate">
                        {profile.fullName}
                      </p>
                      <p className="text-[11px] text-[#6E5B63] truncate">
                        {profile.email}
                      </p>
                      <div className="mt-0.5">
                        <RoleText role={profile.role} />
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onNavigate('profile');
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#30252A] hover:bg-[#641E32]/8 transition-colors text-left"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#8C6535]" />
                      <span>My Profile</span>
                    </button>

                    {onOpenPublicSite && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenPublicSite();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#30252A] hover:bg-[#641E32]/8 transition-colors text-left"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#8C6535]" />
                        <span>University Website</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-[#641E32]/10" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        void logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
