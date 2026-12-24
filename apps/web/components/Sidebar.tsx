import Link from 'next/link';
import type { Track } from '@course/content-schema';
import { getModulesForTrack } from '@course/content';
import { TRACK_LABELS } from '@/lib/placement';
import { moduleAccent } from '@/lib/module-accent';

/**
 * Course navigation, filtered to the learner's track. A `foundations` learner
 * never sees the staff modules; a `staff` learner sees everything tagged for
 * them, which is the whole point of one library serving two audiences.
 *
 * Each module carries its diagram colour as a three-pixel mark against its own
 * name — the one place chrome borrows from the diagram vocabulary.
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
      className="h-full overflow-y-auto border-r border-app-border px-4 py-5"
    >
      <Link href="/" className="t-label block font-semibold">
        System Design
      </Link>
      <p className="t-label mt-0.5 text-app-ink-muted">{TRACK_LABELS[track].title} track</p>

      <ol className="mt-6 space-y-5">
        {modules.map((module) => (
          <li key={module.id}>
            <p
              className="t-label border-l-2 pl-2.5 font-semibold"
              style={{ borderColor: moduleAccent(module.id) }}
            >
              {module.title}
            </p>
            <ul className="mt-1.5 space-y-px">
              {module.lessons.map((lesson) => {
                const active = lesson.slug === currentSlug;
                return (
                  <li key={lesson.slug}>
                    <Link
                      href={`/learn/${lesson.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={`t-label flex items-center gap-2 rounded-control px-2.5 py-1.5 ${
                        active
                          ? 'bg-app-well font-semibold text-app-ink'
                          : 'text-app-ink-muted hover:text-app-ink'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`inline-block size-1.5 shrink-0 rounded-full ${
                          completed.has(lesson.slug) ? 'bg-app-ink' : 'bg-app-border-strong'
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
        className="t-label mt-8 block border-t border-app-border pt-4 text-app-ink-muted hover:text-app-ink"
      >
        Six questions decide where you start.
      </Link>
    </nav>
  );
}
