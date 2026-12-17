import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  ArrowUp,
  LogIn,
  LayoutDashboard,
  Mail,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { KustBrandMark } from '../components/public/KustBrandMark';
import type { PublicRoutePath } from '../lib/routes';

const PRIMARY_NAV: Array<{ label: string; path: PublicRoutePath }> = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Departments', path: '/departments' },
  { label: 'Contact Us', path: '/contact' },
];

const QUICK_LINKS: Array<{ label: string; path: PublicRoutePath }> = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Departments', path: '/departments' },
  { label: 'Contact Us', path: '/contact' },
];

const SUPPORT_LINKS: Array<{ label: string; path: PublicRoutePath }> = [
  { label: 'FAQ', path: '/faq' },
  { label: 'Complaint Guidelines', path: '/guidelines' },
  { label: 'Help & Support', path: '/support' },
  { label: 'Portal Login', path: '/portal/login' },
];

const LEGAL_LINKS: Array<{ label: string; path: PublicRoutePath }> = [
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Terms & Conditions', path: '/terms' },
];

export function PublicLayout({
  currentPath,
  onNavigate,
  isAuthenticated,
  onOpenDashboard,
  children,
}: {
  currentPath: PublicRoutePath;
  onNavigate: (path: PublicRoutePath) => void;
  isAuthenticated: boolean;
  onOpenDashboard: () => void;
  children: React.ReactNode;
}) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent, path: PublicRoutePath) => {
    e.preventDefault();
    onNavigate(path);
    setMobileOpen(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E7] dark:bg-[#0D1612] text-[#18251F] dark:text-[#F5F1E7]">
      {/* Sticky Single-Row 3-Zone Header */}
      <header
        className={`sticky top-0 z-40 h-16 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#F5F1E7]/90 dark:bg-[#0D1612]/90 backdrop-blur-xl border-[#123D32]/15 dark:border-[#D6B66B]/18 shadow-sm'
            : 'bg-[#F5F1E7]/80 dark:bg-[#0D1612]/80 backdrop-blur-md border-[#123D32]/10 dark:border-[#D6B66B]/12'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <KustBrandMark className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.04]" />
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-bold tracking-tight text-[#123D32] dark:text-[#F5F1E7] font-display whitespace-nowrap">
                KUST University
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#55665D] dark:text-[#A9B7A8] whitespace-nowrap">
                Complaint Management System
              </span>
            </div>
          </a>

          {/* Zone 2: Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {PRIMARY_NAV.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#123D32] dark:text-[#D6B66B] bg-[#123D32]/8 dark:bg-[#D6B66B]/12 font-semibold'
                      : 'text-[#3B4C44] dark:text-[#C5D1C5] hover:text-[#123D32] dark:hover:text-[#F5F1E7] hover:bg-[#123D32]/5 dark:hover:bg-[#18251F]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#123D32]/15 dark:border-[#D6B66B]/20 bg-white/75 dark:bg-[#18251F]/80 text-[#18251F] dark:text-[#D6B66B] hover:bg-white dark:hover:bg-[#1E2E27] transition-colors"
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Open Dashboard</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/portal/login')}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Portal Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#123D32]/15 dark:border-[#D6B66B]/20 bg-white/80 dark:bg-[#18251F] text-[#18251F] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27]"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0D1612]/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-80 max-w-[85vw] h-full bg-[#F5F1E7] dark:bg-[#15201B] border-l border-[#123D32]/15 dark:border-[#D6B66B]/20 flex flex-col"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-[#123D32]/12 dark:border-[#D6B66B]/15">
                <div className="flex items-center gap-2.5">
                  <KustBrandMark className="w-8 h-8" />
                  <span className="text-sm font-bold text-[#123D32] dark:text-[#F5F1E7] font-display">
                    KUST Navigation
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg text-[#4C5E55] dark:text-[#A9B7A8] hover:bg-[#123D32]/10 dark:hover:bg-[#1E2E27]"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55665D] dark:text-[#A9B7A8]">
                    Explore
                  </p>
                  {PRIMARY_NAV.map((item) => {
                    const active = currentPath === item.path;
                    return (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#123D32] text-[#F5F1E7] dark:bg-[#D6B66B] dark:text-[#18251F] font-semibold'
                            : 'text-[#18251F] dark:text-[#F5F1E7] hover:bg-white/70 dark:hover:bg-[#1E2E27]'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55665D] dark:text-[#A9B7A8]">
                    Support & Governance
                  </p>
                  {[...SUPPORT_LINKS.slice(0, 3), ...LEGAL_LINKS].map((item) => {
                    const active = currentPath === item.path;
                    return (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className={`block px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#123D32] text-[#F5F1E7] dark:bg-[#D6B66B] dark:text-[#18251F] font-semibold'
                            : 'text-[#4C5E55] dark:text-[#A9B7A8] hover:bg-white/70 dark:hover:bg-[#1E2E27]'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 space-y-2.5">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenDashboard();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Open Dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate('/portal/login');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold"
                  >
                    <LogIn className="w-4 h-4" />
                    Portal Login
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#123D32]/18 dark:border-[#D6B66B]/22 text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-[#D6B66B]" /> : <Moon className="w-4 h-4 text-[#123D32]" />}
                  <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Public Content */}
      <main className="flex-1">{children}</main>

      {/* Royal Forest Charcoal University Footer */}
      <footer className="bg-[#121D18] text-[#D7DED6] border-t border-[#D6B66B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: KUST University Branding & Description */}
            <div className="lg:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="inline-flex items-center gap-3"
              >
                <KustBrandMark className="w-10 h-10 shrink-0" />
                <div>
                  <p className="text-base font-bold text-[#F5F1E7] font-display">
                    KUST University
                  </p>
                  <p className="text-xs text-[#D6B66B]">
                    Complaint Management System
                  </p>
                </div>
              </a>
              <p className="text-sm text-[#A9B7A8] leading-relaxed max-w-sm">
                Kohat University of Science & Technology’s official grievance portal empowering students to raise documented concerns and track transparent institutional resolution.
              </p>
              <div className="flex items-center gap-2 text-xs text-[#D6B66B] pt-1">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono">complaints@kust.edu.pk</span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6B66B]">
                Quick Links
              </h2>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#A9B7A8] hover:text-[#F5F1E7] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Portal & Support */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6B66B]">
                Student Support & Portal
              </h2>
              <ul className="space-y-2.5 text-sm">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#A9B7A8] hover:text-[#F5F1E7] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Governance & Legal */}
            <div className="lg:col-span-2 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6B66B]">
                Governance
              </h2>
              <ul className="space-y-2.5 text-sm">
                {LEGAL_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#A9B7A8] hover:text-[#F5F1E7] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Footer Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-[#D6B66B]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A9B7A8]">
            <p>
              © {new Date().getFullYear()} Kohat University of Science & Technology · Complaint Management System
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6B66B]/20 hover:border-[#D6B66B]/45 hover:text-[#F5F1E7] transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#D6B66B]" /> : <Moon className="w-3.5 h-3.5 text-[#D6B66B]" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6B66B]/20 hover:border-[#D6B66B]/45 hover:text-[#F5F1E7] transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5 text-[#D6B66B]" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
