export const SITE_URL = 'https://reaction-time-test-online-free.vercel.app';
export const SITE_NAME = 'Reaction Time Test';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(selector: string, attribute: string, value: string): void {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    if (selector.includes('property=')) {
      const match = selector.match(/property="([^"]+)"/);
      if (match) el.setAttribute('property', match[1]);
    } else if (selector.includes('name=')) {
      const match = selector.match(/name="([^"]+)"/);
      if (match) el.setAttribute('name', match[1]);
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attribute, value);
}

export function applySeo({
  title,
  description,
  path,
  ogType = 'website',
  jsonLd,
}: SeoConfig): void {
  if (typeof document === 'undefined') return;

  const cleanPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_URL}${cleanPath}`;

  document.title = title;
  setMetaTag('meta[name="description"]', 'content', description);
  setMetaTag('meta[property="og:title"]', 'content', title);
  setMetaTag('meta[property="og:description"]', 'content', description);
  setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'content', ogType);
  setMetaTag('meta[name="twitter:title"]', 'content', title);
  setMetaTag('meta[name="twitter:description"]', 'content', description);

  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  const dynamicLdId = 'dynamic-json-ld';
  const existingLd = document.getElementById(dynamicLdId);
  if (existingLd) {
    existingLd.remove();
  }
  if (jsonLd) {
    const script = document.createElement('script');
    script.id = dynamicLdId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}
