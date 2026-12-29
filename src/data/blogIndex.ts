import { BlogArticle } from '../types';
import { ARTICLES_PART_1 } from './articlesPart1';
import { ARTICLES_PART_2 } from './articlesPart2';

export const ALL_ARTICLES: BlogArticle[] = [...ARTICLES_PART_1, ...ARTICLES_PART_2];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getWordCount(article: BlogArticle): number {
  const parts: string[] = [article.title, article.excerpt, ...article.keyTakeaways];
  for (const s of article.sections) {
    parts.push(s.heading, ...s.paragraphs);
    if (s.bullets) parts.push(...s.bullets);
    if (s.table) {
      parts.push(...s.table.headers);
      for (const row of s.table.rows) parts.push(...row);
    }
  }
  return parts.join(' ').trim().split(/\s+/).length;
}
