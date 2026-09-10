import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { getLesson, getLessonSlugs } from '@course/content';
import { LessonPlayer } from '@/components/LessonPlayer';
import { Quiz } from '@/components/Quiz';
import { ExercisePanel } from '@/components/ExercisePanel';
import { GlossaryStrip, GoDeeperPanel, PrerequisitePanel } from '@/components/LessonPanels';
import { mdxComponents } from '@/components/mdx';
import { getLessonProgress, getTrack } from '@/lib/learner';
import { showExercise, showGoDeeper, showPrerequisites } from '@/lib/panels';

export function generateStaticParams() {
  return getLessonSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) return { title: 'Lesson not found' };
  return { title: lesson.frontmatter.title, description: lesson.frontmatter.summary };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const [track, progress] = await Promise.all([getTrack(), getLessonProgress(slug)]);
  const fm = lesson.frontmatter;

  const { content } = await compileMDX({
    source: lesson.body,
    components: mdxComponents(lesson.glossary),
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  return (
    <article className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--dk-accent)]">
        {fm.layer} · {fm.duration_minutes} min
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{fm.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-[var(--dk-text-muted)]">{fm.summary}</p>

      <div className="mt-8">
        <LessonPlayer slug={slug} title={fm.title} initialSeconds={progress.secondsWatched} />
      </div>

      {showPrerequisites(track, fm.layer) ? (
        <PrerequisitePanel lessons={lesson.prerequisites} />
      ) : null}

      <div className="lesson-prose mt-10">{content}</div>

      <GlossaryStrip entries={lesson.glossary.filter((entry) => entry.definition)} />

      {showGoDeeper(track, fm.layer) ? <GoDeeperPanel lessons={lesson.goDeeper} /> : null}

      <Quiz slug={slug} questions={lesson.quiz} />

      {lesson.exercise && showExercise(track) ? (
        <ExercisePanel slug={slug} exercise={lesson.exercise} />
      ) : null}

      <nav className="mt-14 flex items-stretch justify-between gap-4 border-t border-[var(--dk-border)] pt-6 text-sm">
        {lesson.neighbours.previous ? (
          <Link
            href={`/learn/${lesson.neighbours.previous.slug}`}
            className="flex-1 rounded-lg border border-[var(--dk-border)] p-3 hover:border-[var(--dk-accent)]"
          >
            <span className="block text-xs text-[var(--dk-text-muted)]">Previous</span>
            <span className="font-semibold">{lesson.neighbours.previous.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
        {lesson.neighbours.next ? (
          <Link
            href={`/learn/${lesson.neighbours.next.slug}`}
            className="flex-1 rounded-lg border border-[var(--dk-border)] p-3 text-right hover:border-[var(--dk-accent)]"
          >
            <span className="block text-xs text-[var(--dk-text-muted)]">Next</span>
            <span className="font-semibold">{lesson.neighbours.next.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </article>
  );
}
