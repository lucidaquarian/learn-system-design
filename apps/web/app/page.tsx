import Link from 'next/link';
import { getModulesForTrack } from '@course/content';
import { TRACK_LABELS } from '@/lib/placement';
import { getCompletedSlugs, getTrack } from '@/lib/learner';
import { moduleAccent } from '@/lib/module-accent';

export default async function HomePage() {
  const [track, completed] = await Promise.all([getTrack(), getCompletedSlugs()]);
  const modules = getModulesForTrack(track);
  const lessons = modules.flatMap((module) =>
    module.lessons.map((lesson) => ({ ...lesson, module })),
  );
  const label = TRACK_LABELS[track];

  // Where you left off: the first lesson on this track you have not finished.
  const resume = lessons.find((lesson) => !completed.has(lesson.slug));
  const positionInModule = resume
    ? resume.module.lessons.findIndex((lesson) => lesson.slug === resume.slug) + 1
    : 0;

  return (
    <div className="mx-auto max-w-[1040px] px-6 py-10">
      <div className="border-b border-app-ink pb-6">
        <h1 className="t-display measure-display">Every system you will be asked to design</h1>
        <p className="t-body measure mt-4 text-app-ink-muted">{label.blurb}</p>
      </div>

      {resume ? (
        /* The one plate on this page. */
        <div className="rounded-plate mt-6 flex flex-wrap items-center justify-between gap-6 border border-app-border bg-app-plate px-6 py-5">
          <div className="measure">
            <p className="t-label font-semibold">Where you left off</p>
            <p className="t-readout mt-1.5">
              {resume.title}, {positionInModule} of {resume.module.lessons.length} in{' '}
              {resume.module.title.toLowerCase()}
            </p>
          </div>
          <Link
            href={`/learn/${resume.slug}`}
            className="t-label rounded-control shrink-0 bg-app-accent px-5 py-3 font-medium text-app-on-accent"
          >
            Keep going
          </Link>
        </div>
      ) : null}

      {modules.length === 0 ? (
        <p className="t-body mt-10 text-app-ink-muted">
          No lessons are published for this track yet.
        </p>
      ) : (
        <>
          <p className="t-label mt-8 text-app-ink-muted">
            {modules.length} module{modules.length === 1 ? '' : 's'} on this track, {completed.size}{' '}
            of {lessons.length} lesson{lessons.length === 1 ? '' : 's'} done.
          </p>

          <ol className="mt-3 grid border-t border-app-border sm:grid-cols-2 sm:gap-x-10">
            {modules.map((module) => {
              const done = module.lessons.filter((lesson) => completed.has(lesson.slug)).length;
              return (
                <li key={module.id} className="border-b border-app-border">
                  <Link
                    href={`/learn/${module.lessons[0]?.slug ?? ''}`}
                    className="flex gap-3 py-3.5"
                  >
                    <span
                      aria-hidden
                      className="w-[3px] shrink-0 rounded-full"
                      style={{ background: moduleAccent(module.id) }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="t-body font-medium">{module.title}</span>
                        <span className="t-tick shrink-0 text-app-ink-muted">
                          {done > 0 ? `${done}/${module.lessons.length}` : module.lessons.length}
                        </span>
                      </span>
                      <span className="t-label mt-0.5 block text-app-ink-muted">
                        {module.description}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-app-ink pt-5">
        <p className="t-body measure text-app-ink-muted">
          Six questions decide whether you start at what a server is, or at migrating a monolith
          under load.
        </p>
        <Link
          href="/placement"
          className="t-label rounded-control shrink-0 border border-app-border-strong px-5 py-3 font-medium hover:border-app-ink"
        >
          Find my starting point
        </Link>
      </div>
    </div>
  );
}
