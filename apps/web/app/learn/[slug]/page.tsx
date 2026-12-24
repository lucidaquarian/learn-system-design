import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { getLesson, getLessonSlugs } from '@course/content';
import { LessonPlayer } from '@/components/LessonPlayer';
import { Quiz } from '@/components/Quiz';
import { ExercisePanel } from '@/components/ExercisePanel';
import { GlossaryStrip, GoDeeperPanel, LessonRail } from '@/components/LessonPanels';
import { mdxComponents } from '@/components/mdx';
import { getLessonProgress, getTrack } from '@/lib/learner';
import { outlineOf } from '@/lib/outline';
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
    <div className="mx-auto flex max-w-[1040px] justify-center gap-12 px-6 py-10">
      <LessonRail
        outline={outlineOf(lesson.body)}
        prerequisites={showPrerequisites(track, fm.layer) ? lesson.prerequisites : []}
        durationMinutes={fm.duration_minutes}
        questionCount={lesson.quiz.length}
      />

      {/*
        One column of reading at a 70-character measure, and a figure that
        breaks out wider than it. The video is what the lesson is for, so it
        gets the room; the prose does not widen to match.
      */}
      <article className="w-full min-w-0 max-w-[760px]">
        <h1 className="t-readout">{fm.title}</h1>
        <p className="t-body measure mt-3.5">{fm.summary}</p>

        <figure className="mt-7">
          <LessonPlayer slug={slug} title={fm.title} initialSeconds={progress.secondsWatched} />
          <figcaption className="t-label measure mt-3 text-app-ink-muted">
            Captions are burned into the video, so the lesson reads with the sound off.
          </figcaption>
        </figure>

        <div className="lesson-prose mt-9">{content}</div>

        <GlossaryStrip entries={lesson.glossary.filter((entry) => entry.definition)} />

        {showGoDeeper(track, fm.layer) ? <GoDeeperPanel lessons={lesson.goDeeper} /> : null}

        <Quiz slug={slug} questions={lesson.quiz} />

        {lesson.exercise && showExercise(track) ? (
          <ExercisePanel slug={slug} exercise={lesson.exercise} />
        ) : null}

        <nav className="mt-14 flex items-stretch justify-between gap-6 border-t border-app-border pt-5">
          {lesson.neighbours.previous ? (
            <Link href={`/learn/${lesson.neighbours.previous.slug}`} className="group flex-1">
              <span className="t-label block text-app-ink-muted">Previous</span>
              <span className="t-body block font-medium group-hover:underline">
                {lesson.neighbours.previous.title}
              </span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          {lesson.neighbours.next ? (
            <Link
              href={`/learn/${lesson.neighbours.next.slug}`}
              className="group flex-1 text-right"
            >
              <span className="t-label block text-app-ink-muted">Next</span>
              <span className="t-body block font-medium group-hover:underline">
                {lesson.neighbours.next.title}
              </span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
        </nav>
      </article>
    </div>
  );
}
