import Link from 'next/link';
import { getModulesForTrack } from '@course/content';
import { TRACK_LABELS } from '@/lib/placement';
import { getCompletedSlugs, getTrack } from '@/lib/learner';

export default async function HomePage() {
  const [track, completed] = await Promise.all([getTrack(), getCompletedSlugs()]);
  const modules = getModulesForTrack(track);
  const lessonCount = modules.reduce((total, m) => total + m.lessons.length, 0);
  const label = TRACK_LABELS[track];

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--dk-accent)]">
        {label.title} track
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">System Design, Animated</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[var(--dk-text-muted)]">
        {label.blurb}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <Link
          href="/placement"
          className="rounded-lg bg-[var(--dk-accent)] px-4 py-2 font-semibold text-[var(--dk-bg)]"
        >
          Take the placement
        </Link>
        <span className="text-[var(--dk-text-muted)]">
          {lessonCount} lesson{lessonCount === 1 ? '' : 's'} across {modules.length} module
          {modules.length === 1 ? '' : 's'} on this track
          {completed.size > 0 ? ` · ${completed.size} completed` : ''}
        </span>
      </div>

      {modules.length === 0 ? (
        <p className="mt-12 rounded-xl border border-[var(--dk-border)] p-6 text-[var(--dk-text-muted)]">
          No lessons are published for this track yet.
        </p>
      ) : (
        <ol className="mt-12 space-y-10">
          {modules.map((module) => (
            <li key={module.id}>
              <h2 className="text-xl font-bold tracking-tight">{module.title}</h2>
              <p className="mt-1 max-w-2xl text-sm text-[var(--dk-text-muted)]">
                {module.description}
              </p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {module.lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link
                      href={`/learn/${lesson.slug}`}
                      className="flex h-full flex-col rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-4 hover:border-[var(--dk-accent)]"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="font-semibold">{lesson.title}</span>
                        {completed.has(lesson.slug) ? (
                          <span
                            aria-label="completed"
                            className="mt-1 inline-block size-2 shrink-0 rounded-full bg-[var(--dk-ok)]"
                          />
                        ) : null}
                      </span>
                      <span className="mt-1.5 text-sm leading-relaxed text-[var(--dk-text-muted)]">
                        {lesson.summary}
                      </span>
                      <span className="mt-3 text-xs uppercase tracking-wide text-[var(--dk-text-muted)]">
                        {lesson.layer} · {lesson.durationMinutes} min
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
