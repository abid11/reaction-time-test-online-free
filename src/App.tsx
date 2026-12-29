import { useCallback, useEffect, useState } from 'react';
import { CookieConsentState, HistoryEntry, ThemeMode } from './types';
import { Layout } from './components/Layout';
import { CookieConsent } from './components/CookieConsent';
import { HomePage } from './pages/HomePage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { AboutPage, ContactPage, PrivacyPage } from './pages/StaticPages';
import { getArticleBySlug } from './data/blogIndex';
import { HOME_FAQS } from './data/faqs';
import {
  COOKIE_STORAGE_KEY,
  loadHistory,
  MAX_HISTORY_ENTRIES,
  saveHistory,
  SOUND_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './utils/stats';
import { applySeo, SITE_URL } from './utils/seo';

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const withoutTrailing = raw.replace(/\/+$/, '');
  return withoutTrailing === '' ? '/' : withoutTrailing;
}

export default function App() {
  // Clean History-API pathname state (never hash routing)
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [cookieConsent, setCookieConsent] = useState<CookieConsentState>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (saved === 'accepted' || saved === 'declined') return saved;
      return null;
    } catch {
      return null;
    }
  });

  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((rawPath: string) => {
    const next = normalizePath(rawPath);
    if (next !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleSaveSession = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY_ENTRIES);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const handleCookieChoice = useCallback((choice: 'accepted' | 'declined') => {
    setCookieConsent(choice);
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, choice);
    } catch {
      // Ignore
    }
  }, []);

  // Route matching
  const blogSlug = currentPath.startsWith('/blog/')
    ? currentPath.slice('/blog/'.length)
    : null;
  const matchedArticle = blogSlug ? getArticleBySlug(blogSlug) : undefined;

  // Dynamic SEO metadata & JSON-LD per clean URL
  useEffect(() => {
    if (currentPath === '/') {
      applySeo({
        title: 'Reaction Time Test — Test Your Reflexes in Milliseconds Online Free',
        description:
          'Take our free online reaction time test to measure your reflexes in milliseconds. Click, tap, or spacebar modes, 5-round average, percentile rank, history charts, and aim trainer.',
        path: '/',
        ogType: 'website',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Reaction Time Test — Test Your Reflexes in Milliseconds Online Free',
            url: `${SITE_URL}/`,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: HOME_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ],
      });
    } else if (currentPath === '/blog') {
      applySeo({
        title: 'Reaction Time Blog — 10 Science & Training Guides',
        description:
          'Explore 10 in-depth guides on reaction time benchmarks, neuroscience, aging, sleep, caffeine, gaming setups, and reflex training exercises.',
        path: '/blog',
        ogType: 'website',
      });
    } else if (matchedArticle) {
      applySeo({
        title: matchedArticle.metaTitle,
        description: matchedArticle.metaDescription,
        path: `/blog/${matchedArticle.slug}`,
        ogType: 'article',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: matchedArticle.title,
            description: matchedArticle.metaDescription,
            datePublished: matchedArticle.publishedDate,
            dateModified: matchedArticle.updatedDate,
            author: { '@type': 'Organization', name: matchedArticle.author },
            publisher: { '@type': 'Organization', name: 'Reaction Time Test' },
            mainEntityOfPage: `${SITE_URL}/blog/${matchedArticle.slug}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
              {
                '@type': 'ListItem',
                position: 3,
                name: matchedArticle.title,
                item: `${SITE_URL}/blog/${matchedArticle.slug}`,
              },
            ],
          },
        ],
      });
    } else if (currentPath === '/about') {
      applySeo({
        title: 'About — Reaction Time Test',
        description:
          'Learn how our free browser-based reaction time test measures visual and keyboard reflexes accurately without backend tracking.',
        path: '/about',
      });
    } else if (currentPath === '/privacy') {
      applySeo({
        title: 'Privacy Policy — Reaction Time Test',
        description:
          'How Reaction Time Test uses localStorage for scores, theme, sound, and cookie consent preferences with zero backend data collection.',
        path: '/privacy',
      });
    } else if (currentPath === '/contact') {
      applySeo({
        title: 'Contact — Reaction Time Test',
        description:
          'Get in touch with Reaction Time Test via email for feedback, bug reports, accessibility improvements, or article questions.',
        path: '/contact',
      });
    } else {
      applySeo({
        title: 'Page Not Found — Reaction Time Test',
        description: 'Return to the free online reaction time test or browse our reflex science guides.',
        path: currentPath,
      });
    }
  }, [currentPath, matchedArticle]);

  let content: React.ReactNode;
  if (currentPath === '/') {
    content = (
      <HomePage
        history={history}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onSaveSession={handleSaveSession}
        onClearHistory={handleClearHistory}
        onNavigate={navigate}
      />
    );
  } else if (currentPath === '/blog') {
    content = <BlogListPage onNavigate={navigate} />;
  } else if (matchedArticle) {
    content = <BlogArticlePage article={matchedArticle} onNavigate={navigate} />;
  } else if (currentPath === '/about') {
    content = <AboutPage onNavigate={navigate} />;
  } else if (currentPath === '/privacy') {
    content = <PrivacyPage onNavigate={navigate} />;
  } else if (currentPath === '/contact') {
    content = <ContactPage onNavigate={navigate} />;
  } else {
    content = (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <p className="font-mono text-sm text-slate-500 dark:text-slate-400">404</p>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The page you requested does not exist. Head back to run a reaction time test or browse our guides.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            Go to Test
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigate('/blog');
            }}
            className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Browse Blog
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <Layout
        currentPath={currentPath}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      >
        {content}
      </Layout>

      <CookieConsent
        consent={cookieConsent}
        onAccept={() => handleCookieChoice('accepted')}
        onDecline={() => handleCookieChoice('declined')}
        onNavigatePrivacy={() => navigate('/privacy')}
      />
    </>
  );
}
