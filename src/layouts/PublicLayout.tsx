import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  ArrowUp,
  LogIn,
  LayoutDashboard,
  Mail,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#292929]">
      {/* Sticky Single-Row 3-Zone Header */}
      <header
        className={`sticky top-0 z-40 h-16 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#FFFFFF]/95 backdrop-blur-md border-[#E9DED6] shadow-sm'
            : 'bg-[#FAF8F5]/90 backdrop-blur-sm border-[#E9DED6]/80'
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
              <span className="block text-sm sm:text-base font-bold tracking-tight text-[#481421] font-display whitespace-nowrap">
                KUST University
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#716B68] whitespace-nowrap">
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
                      ? 'text-[#702333] bg-[#F3EBDD]/75 font-semibold'
                      : 'text-[#292929] hover:text-[#702333] hover:bg-[#F3EBDD]/45'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#702333] text-[#FFFFFF] text-sm font-semibold hover:bg-[#481421] transition-all whitespace-nowrap shrink-0 shadow-xs hover:shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Open Dashboard</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/portal/login')}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#702333] text-[#FFFFFF] text-sm font-semibold hover:bg-[#481421] transition-all whitespace-nowrap shrink-0 shadow-xs hover:shadow-sm"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Portal Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E9DED6] bg-[#FFFFFF] text-[#292929] hover:border-[#702333]/35 hover:text-[#702333] transition-colors"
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
              className="fixed inset-0 bg-[#481421]/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-80 max-w-[85vw] h-full bg-[#FAF8F5] border-l border-[#E9DED6] flex flex-col"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-[#E9DED6] bg-[#FFFFFF]">
                <div className="flex items-center gap-2.5">
                  <KustBrandMark className="w-8 h-8" />
                  <span className="text-sm font-bold text-[#481421] font-display">
                    KUST Navigation
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg text-[#716B68] hover:bg-[#F3EBDD] hover:text-[#481421] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#716B68]">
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
                            ? 'bg-[#702333] text-[#FFFFFF] font-semibold'
                            : 'text-[#292929] hover:bg-[#F3EBDD]/70'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#716B68]">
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
                            ? 'bg-[#702333] text-[#FFFFFF] font-semibold'
                            : 'text-[#716B68] hover:bg-[#F3EBDD]/70 hover:text-[#292929]'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-t border-[#E9DED6] bg-[#FFFFFF] space-y-2.5">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenDashboard();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#702333] hover:bg-[#481421] text-[#FFFFFF] text-sm font-semibold transition-colors"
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
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#702333] hover:bg-[#481421] text-[#FFFFFF] text-sm font-semibold transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    Portal Login
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Public Content */}
      <main className="flex-1">{children}</main>

      {/* Deep Burgundy University Footer */}
      <footer className="bg-[#481421] text-[#FFFFFF] border-t border-[#8C3549]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: KUST University Branding & Description */}
            <div className="lg:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="inline-flex items-center gap-3 group"
              >
                <KustBrandMark className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-[1.04]" />
                <div>
                  <p className="text-base font-bold text-[#FFFFFF] font-display">
                    KUST University
                  </p>
                  <p className="text-xs text-[#F3EBDD]/90">
                    Complaint Management System
                  </p>
                </div>
              </a>
              <p className="text-sm text-[#F3EBDD]/85 leading-relaxed max-w-sm">
                Kohat University of Science & Technology’s official grievance portal empowering students to raise documented concerns and track transparent institutional resolution.
              </p>
              <div className="flex items-center gap-2 text-xs text-[#F3EBDD] pt-1">
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#F3EBDD]/90" />
                <span className="font-mono">complaints@kust.edu.pk</span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F3EBDD]">
                Quick Links
              </h2>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#F3EBDD]/80 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Portal & Support */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F3EBDD]">
                Student Support & Portal
              </h2>
              <ul className="space-y-2.5 text-sm">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#F3EBDD]/80 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Governance & Legal */}
            <div className="lg:col-span-2 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F3EBDD]">
                Governance
              </h2>
              <ul className="space-y-2.5 text-sm">
                {LEGAL_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-[#F3EBDD]/80 hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Footer Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-[#FFFFFF]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F3EBDD]/80">
            <p className="text-center sm:text-left leading-relaxed text-[#F3EBDD]/85">
              © 2026 KUST Complaint Management System. All Rights Reserved. Designed &amp; Developed by{' '}
              <span className="font-semibold text-[#D4AF7F]">Yousaf</span>.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#702333] hover:border-[#FFFFFF]/40 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5 text-[#F3EBDD]" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
