import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { ThemeMode } from '../types';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Test', path: '/' },
  { label: 'Blog', path: '/blog' },
  { label: 'About', path: '/about' },
  { label: 'Privacy', path: '/privacy' },
  { label: 'Contact', path: '/contact' },
];

export function Layout({
  currentPath,
  onNavigate,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#07090E] dark:text-slate-100 transition-colors">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#0B0E16]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Reaction Time Test
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
                    active
                      ? 'border-blue-600 dark:border-blue-400 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single utility action (theme switch) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E16] px-4 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E16]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-2">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="font-display font-bold text-base text-slate-900 dark:text-white"
              >
                Reaction Time Test
              </a>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md leading-relaxed">
                Free browser-based tool to test your visual and keyboard reflexes in milliseconds. Track 5-round averages, consistency, percentiles, and aim speed with zero sign-up.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Pages
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {NAV_LINKS.map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                    >
                      {link.label === 'Test' ? 'Reaction Time Test' : link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Popular Guides
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href="/blog/what-is-a-good-reaction-time"
                    onClick={(e) => handleLinkClick(e, '/blog/what-is-a-good-reaction-time')}
                    className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    What Is a Good Reaction Time?
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/how-to-improve-reaction-time"
                    onClick={(e) => handleLinkClick(e, '/blog/how-to-improve-reaction-time')}
                    className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    How to Improve Reaction Time
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/reaction-time-by-age"
                    onClick={(e) => handleLinkClick(e, '/blog/reaction-time-by-age')}
                    className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    Reaction Time by Age
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/reaction-time-for-gaming"
                    onClick={(e) => handleLinkClick(e, '/blog/reaction-time-for-gaming')}
                    className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    Reaction Time for Gaming
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Reaction Time Test. All results stay locally in your browser.</p>
            <a
              href="mailto:dmexecutivly@gmail.com"
              className="hover:text-slate-900 dark:hover:text-white underline underline-offset-4"
            >
              dmexecutivly@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
