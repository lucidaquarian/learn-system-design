import Link from 'next/link';
import type { Track } from '@course/content-schema';
import { getModulesForTrack } from '@course/content';

/**
 * Course navigation, filtered to the learner's track. A `foundations` learner
 * never sees the staff modules; a `staff` learner sees everything tagged for
 * them, which is the whole point of one library serving two audiences.
 */
export function Sidebar({
  track,
  currentSlug,
  completed,
}: {
  track: Track;
  currentSlug?: string;
  completed: Set<string>;
}) {
  const modules = getModulesForTrack(track);

  return (
    <nav
      aria-label="Course navigation"
      className="h-full overflow-y-auto border-r border-[var(--dk-border)] bg-[var(--dk-surface)] px-4 py-6"
    >
      <Link href="/" className="block text-sm font-bold tracking-tight">
        System Design
      </Link>
      <p className="mt-0.5 text-xs uppercase tracking-wider text-[var(--dk-text-muted)]">
        {track} track
      </p>

      <ol className="mt-6 space-y-5">
        {modules.map((module) => (
          <li key={module.id}>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--dk-text-muted)]">
              {module.title}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {module.lessons.map((lesson) => {
                const active = lesson.slug === currentSlug;
                return (
                  <li key={lesson.slug}>
                    <Link
                      href={`/learn/${lesson.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                        active
                          ? 'bg-[var(--dk-surface-alt)] font-semibold text-[var(--dk-accent)]'
                          : 'text-[var(--dk-text-muted)] hover:bg-[var(--dk-surface-alt)] hover:text-[var(--dk-text)]'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`inline-block size-1.5 shrink-0 rounded-full ${
                          completed.has(lesson.slug) ? 'bg-[var(--dk-ok)]' : 'bg-[var(--dk-border)]'
                        }`}
                      />
                      {lesson.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <Link
        href="/placement"
        className="mt-8 block rounded-lg border border-[var(--dk-border)] p-3 text-xs text-[var(--dk-text-muted)] hover:border-[var(--dk-accent)]"
      >
        Not sure where to start? Take the 6-question placement.
      </Link>
    </nav>
  );
}
