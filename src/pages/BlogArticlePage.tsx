import { ArrowLeft, ArrowRight, Zap } from 'lucide-react';
import { BlogArticle } from '../types';
import { getArticleBySlug } from '../data/blogIndex';
import { AdPlaceholder } from '../components/AdPlaceholder';

interface BlogArticlePageProps {
  article: BlogArticle;
  onNavigate: (path: string) => void;
}

export function BlogArticlePage({ article, onNavigate }: BlogArticlePageProps) {
  const related = article.relatedSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((a): a is BlogArticle => Boolean(a));

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <article className="max-w-3xl mx-auto space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline"
            >
              Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href="/blog"
              onClick={(e) => handleNav(e, '/blog')}
              className="hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline"
            >
              Blog
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-slate-700 dark:text-slate-300 truncate max-w-[240px]">
            {article.category}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {article.category} · {article.readTime} · Updated {article.updatedDate} · By{' '}
          {article.author}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          {article.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {article.excerpt}
        </p>
      </header>

      {/* Key Takeaways */}
      <section
        aria-labelledby="takeaways-heading"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-5 sm:p-6"
      >
        <h2
          id="takeaways-heading"
          className="text-sm font-semibold text-slate-900 dark:text-white mb-3"
        >
          Key Takeaways
        </h2>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
          {article.keyTakeaways.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>

      {/* Body Sections */}
      <div className="space-y-9 text-[15px] sm:text-base text-slate-700 dark:text-slate-300 leading-[1.72]">
        {article.sections.map((section, idx) => (
          <div key={section.heading} className="space-y-4">
            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {section.heading}
              </h2>

              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}

              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="overflow-x-auto my-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E]">
                  <table className="w-full text-left text-sm min-w-[460px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                        {section.table.headers.map((h) => (
                          <th
                            key={h}
                            className="px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 text-xs sm:text-sm ${
                                cIdx === 0
                                  ? 'font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap tabular-nums'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Single mid-article AdSense placeholder */}
            {idx === 1 && (
              <AdPlaceholder
                slotLabel="In-Article Display Unit"
                format="inline"
                className="my-6"
              />
            )}
          </div>
        ))}
      </div>

      {/* Inline Test CTA */}
      <section className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Measure your own reflexes right now
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Run a quick 5-round click, tap, or spacebar test and compare your score to these benchmarks.
          </p>
        </div>
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Zap className="w-4 h-4" aria-hidden="true" />
          Start Free Test
        </a>
      </section>

      {/* Related Guides */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-4 pt-2">
          <h2
            id="related-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Related Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <a
                key={item.slug}
                href={`/blog/${item.slug}`}
                onClick={(e) => handleNav(e, `/blog/${item.slug}`)}
                className="group rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-4 hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.category} · {item.readTime}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1.5 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug">
                  {item.title}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 mt-3">
                  Read
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <a
          href="/blog"
          onClick={(e) => handleNav(e, '/blog')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to all articles
        </a>
      </div>
    </article>
  );
}
