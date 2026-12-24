import Link from 'next/link';
import type { LessonSummary } from '@course/content';
import type { OutlineEntry } from '@/lib/outline';

function LessonLinkList({ lessons }: { lessons: LessonSummary[] }) {
  return (
    <ul className="mt-3 divide-y divide-app-border border-y border-app-border">
      {lessons.map((lesson) => (
        <li key={lesson.slug}>
          <Link
            href={`/learn/${lesson.slug}`}
            className="group flex items-baseline justify-between gap-4 py-3"
          >
            <span>
              <span className="t-body block font-medium">{lesson.title}</span>
              <span className="t-label mt-0.5 block text-app-ink-muted">{lesson.summary}</span>
            </span>
            <span className="t-tick shrink-0 text-app-ink-muted">{lesson.durationMinutes} min</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The rail beside the script: where you are, what the lesson assumes, and how
 * long it runs. Sticky, so it stays useful the whole way down — which is why
 * the quiz counter lives in the quiz and not here. Hidden below `xl`, where
 * there is no room for a second column and the content is the whole page.
 */
export function LessonRail({
  outline,
  prerequisites,
  durationMinutes,
  questionCount,
}: {
  outline: OutlineEntry[];
  prerequisites: LessonSummary[];
  durationMinutes: number;
  questionCount: number;
}) {
  return (
    <aside className="hidden w-44 shrink-0 xl:block">
      <div className="sticky top-6 space-y-6">
        {outline.length > 0 ? (
          <nav aria-label="On this page">
            <p className="t-label font-semibold">On this page</p>
            <ul className="mt-2 space-y-1.5">
              {outline.map((entry) => (
                <li key={entry.id}>
                  <a
                    href={`#${entry.id}`}
                    className="t-label block border-l-2 border-app-border pl-2.5 text-app-ink-muted hover:border-app-ink hover:text-app-ink"
                  >
                    {entry.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#quiz"
                  className="t-label block border-l-2 border-app-border pl-2.5 text-app-ink-muted hover:border-app-ink hover:text-app-ink"
                >
                  Check your understanding
                </a>
              </li>
            </ul>
          </nav>
        ) : null}

        {prerequisites.length > 0 ? (
          <div className="border-t border-app-border pt-4">
            <p className="t-label font-semibold">Assumed known</p>
            <ul className="mt-2 space-y-1.5">
              {prerequisites.map((lesson) => (
                <li key={lesson.slug}>
                  <Link
                    href={`/learn/${lesson.slug}`}
                    className="t-label border-b border-app-border-strong text-app-ink hover:border-app-ink"
                  >
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="border-t border-app-border pt-4">
          <p className="t-label font-semibold">
            {durationMinutes} minute{durationMinutes === 1 ? '' : 's'}
          </p>
          <p className="t-label mt-1 text-app-ink-muted">
            Watch, read, then answer {questionCount} question
            {questionCount === 1 ? '' : 's'}.
          </p>
        </div>
      </div>
    </aside>
  );
}

/** Where this thread continues. Shown to core and staff learners. */
export function GoDeeperPanel({ lessons }: { lessons: LessonSummary[] }) {
  if (lessons.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="t-label font-semibold">Go deeper</h2>
      <LessonLinkList lessons={lessons} />
    </section>
  );
}

/**
 * Terms used in this lesson, gathered where the script ends. In-context lookup
 * is the `<Term>` tooltip's job, so this is a glossary rather than a sidebar —
 * which is one column fewer on a page that is mostly reading.
 */
export function GlossaryStrip({ entries }: { entries: { term: string; definition: string }[] }) {
  if (entries.length === 0) return null;
  return (
    <section className="mt-12 border-t border-app-border pt-5">
      <h2 className="t-label font-semibold">Terms used here</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <div key={entry.term}>
            <dt className="t-label font-medium">{entry.term}</dt>
            <dd className="t-label mt-0.5 text-app-ink-muted">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
