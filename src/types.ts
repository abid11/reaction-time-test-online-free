export type TestMode = 'click' | 'spacebar' | 'aim';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  mode: TestMode;
  averageMs: number;
  bestMs: number;
  medianMs: number;
  consistencyMs: number;
  rounds: number[];
  accuracyPct?: number;
  targetCount?: number;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface BlogArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedDate: string;
  updatedDate: string;
  author: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  relatedSlugs: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type ThemeMode = 'light' | 'dark';
export type CookieConsentState = 'accepted' | 'declined' | null;
