import Link from 'next/link';
import type { LessonSummary } from '@course/content';

function LessonLinkList({ lessons }: { lessons: LessonSummary[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {lessons.map((lesson) => (
        <li key={lesson.slug}>
          <Link
            href={`/learn/${lesson.slug}`}
            className="group flex items-baseline justify-between gap-3 rounded-lg border border-[var(--dk-border)] p-3 hover:border-[var(--dk-accent)]"
          >
            <span>
              <span className="font-semibold group-hover:text-[var(--dk-accent)]">
                {lesson.title}
              </span>
              <span className="mt-0.5 block text-sm text-[var(--dk-text-muted)]">
                {lesson.summary}
              </span>
            </span>
            <span className="shrink-0 text-xs text-[var(--dk-text-muted)]">
              {lesson.durationMinutes} min
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shown to learners whose placement suggests they may not have the background
 * yet — foundations learners see it, staff learners do not.
 */
export function PrerequisitePanel({ lessons }: { lessons: LessonSummary[] }) {
  if (lessons.length === 0) return null;
  return (
    <section className="my-8 rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5">
      <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--dk-text-muted)]">
        Before this lesson
      </h2>
      <p className="mt-1 text-sm text-[var(--dk-text-muted)]">
        This lesson assumes you are comfortable with the following.
      </p>
      <LessonLinkList lessons={lessons} />
    </section>
  );
}

/** Shown to core and staff learners: where this thread continues. */
export function GoDeeperPanel({ lessons }: { lessons: LessonSummary[] }) {
  if (lessons.length === 0) return null;
  return (
    <section className="my-8 rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5">
      <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--dk-text-muted)]">
        Go deeper
      </h2>
      <LessonLinkList lessons={lessons} />
    </section>
  );
}

export function GlossaryStrip({ entries }: { entries: { term: string; definition: string }[] }) {
  if (entries.length === 0) return null;
  return (
    <section className="my-8">
      <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--dk-text-muted)]">
        Terms in this lesson
      </h2>
      <dl className="mt-3 space-y-2 text-sm">
        {entries.map((entry) => (
          <div key={entry.term} className="rounded-lg border border-[var(--dk-border)] p-3">
            <dt className="font-semibold">{entry.term}</dt>
            <dd className="mt-0.5 text-[var(--dk-text-muted)]">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
