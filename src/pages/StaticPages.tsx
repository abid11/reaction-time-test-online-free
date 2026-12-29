import { Mail, ArrowLeft } from 'lucide-react';

interface StaticPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: StaticPageProps) {
  return (
    <article className="max-w-3xl mx-auto space-y-8">
      <div>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 mb-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to test
        </a>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          About Reaction Time Test
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
          A straightforward, privacy-first web utility designed to measure visual and keyboard reaction speed in milliseconds without logins, bloat, or pop-ups.
        </p>
      </div>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Why We Built This Tool
        </h2>
        <p>
          Many online reflex tests bury the start box beneath aggressive ads, force full-screen redirects, or evaluate only a single click that is easy to fake by guessing. Reaction Time Test focuses on clean measurement: a high-contrast wait-for-green panel timed with <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">performance.now()</code> aligned to your display’s animation frame.
        </p>
        <p>
          Every full set collects five valid rounds so you can inspect your mean average, median, best single round, and consistency (standard deviation). We also include a dedicated Spacebar mode, an Aim Trainer mini-mode, an estimated percentile curve, and a history chart stored purely in your own browser.
        </p>
      </section>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Measurement Notes &amp; Limitations
        </h2>
        <p>
          Web browsers cannot replace calibrated laboratory chronoscopes. Your display’s refresh rate (60 Hz vs. 144–240 Hz), operating system compositor, mouse/keyboard polling rate, Bluetooth latency, and touchscreen digitizers all add small delays on top of human nerve conduction. Because of that, the most accurate way to use this site is to compare your own sessions on the same device over time.
        </p>
      </section>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Educational Guides
        </h2>
        <p>
          Alongside the interactive tester, our editorial library publishes ten in-depth guides covering benchmarks, neuroscience, aging, sleep, gaming performance, caffeine, sensory modalities, and practical reflex drills. Explore the full index on our{' '}
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="text-blue-600 dark:text-blue-400 underline underline-offset-4"
          >
            Blog
          </a>
          .
        </p>
      </section>
    </article>
  );
}

export function PrivacyPage({ onNavigate }: StaticPageProps) {
  return (
    <article className="max-w-3xl mx-auto space-y-8">
      <div>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 mb-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to test
        </a>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          Last updated: December 29, 2026
        </p>
      </div>

      <div className="space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            1. Zero Backend Data Collection
          </h2>
          <p>
            Reaction Time Test runs entirely inside your web browser. We do not operate user accounts, do not collect names or email addresses during testing, and do not transmit your reaction time scores to any remote server or database.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            2. Local Browser Storage (localStorage)
          </h2>
          <p>
            To keep your experience convenient across visits, we store only four small items directly inside your browser’s local storage:
          </p>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>Your recent reaction time and Aim Trainer session history (clearable anytime with one click).</li>
            <li>Your preferred light or dark theme selection.</li>
            <li>Your sound effects toggle preference (on/off).</li>
            <li>Your cookie consent choice (accepted or declined).</li>
          </ul>
          <p>
            You can remove all stored data at any time via the “Clear History” control on the test page or through your browser’s site-data settings.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            3. Cookies &amp; Future Advertising
          </h2>
          <p>
            The current version displays placeholder ad containers only and does not load live third-party ad-network scripts. Should Google AdSense or similar advertising services be enabled in the future, those partners may use cookies to serve relevant ads subject to your explicit consent choice via our bottom consent banner. You can change your preference anytime by clearing site data for this domain.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            4. External Links &amp; Contact
          </h2>
          <p>
            Our site uses standard web fonts served from Google Fonts and links only to internal pages or email correspondence. If you have privacy questions, please contact us at{' '}
            <a
              href="mailto:dmexecutivly@gmail.com"
              className="text-blue-600 dark:text-blue-400 underline underline-offset-4"
            >
              dmexecutivly@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}

export function ContactPage({ onNavigate }: StaticPageProps) {
  return (
    <article className="max-w-3xl mx-auto space-y-8">
      <div>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 mb-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to test
        </a>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Contact Us
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
          Have a bug report, feature idea, accessibility suggestion, or editorial correction? Reach out directly by email.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Direct Email
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Click below to open your default email client. We review feedback, browser compatibility reports, and article inquiries as quickly as possible.
            </p>
            <a
              href="mailto:dmexecutivly@gmail.com?subject=Reaction%20Time%20Test%20Inquiry"
              className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Email dmexecutivly@gmail.com
            </a>
          </div>
        </div>
      </section>

      <section className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Helpful Details for Bug Reports
        </h2>
        <p>
          If you are reporting an unexpected timing result or layout issue, please mention your device type (desktop, laptop, phone), browser name, display refresh rate if known, and whether you tested using mouse click, tap, or spacebar mode.
        </p>
      </section>
    </article>
  );
}
