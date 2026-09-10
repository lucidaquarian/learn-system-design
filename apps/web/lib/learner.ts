import 'server-only';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import type { Track } from '@course/content-schema';
import type { ThemeMode } from '@course/diagram-kit';
import { getCurrentUserId } from './auth';
import { getDb } from './db';
import { lessonProgress, placements } from './db/schema';

export const TRACK_COOKIE = 'course_track';
export const THEME_COOKIE = 'course_theme';

const isTrack = (value: string | undefined): value is Track =>
  value === 'foundations' || value === 'core' || value === 'staff';

/**
 * The learner's track. A signed-in learner's stored placement wins; otherwise a
 * cookie carries the anonymous result so placement is not lost on refresh.
 * Defaults to `core`, which is the widest useful view of the library.
 */
export async function getTrack(): Promise<Track> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (userId && db) {
    const row = (
      await db.select().from(placements).where(eq(placements.userId, userId)).limit(1)
    ).at(0);
    if (row) return row.track;
  }
  const cookieValue = (await cookies()).get(TRACK_COOKIE)?.value;
  return isTrack(cookieValue) ? cookieValue : 'core';
}

/** Theme is read on the server and passed down, so SSR and hydration agree. */
export async function getThemeMode(): Promise<ThemeMode> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return value === 'light' ? 'light' : 'dark';
}

export interface LessonProgressState {
  status: 'not_started' | 'in_progress' | 'completed';
  secondsWatched: number;
}

export async function getLessonProgress(slug: string): Promise<LessonProgressState> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) return { status: 'not_started', secondsWatched: 0 };

  const row = (
    await db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId)).limit(200)
  ).find((r) => r.slug === slug);

  return row
    ? { status: row.status, secondsWatched: row.secondsWatched }
    : { status: 'not_started', secondsWatched: 0 };
}

/** Slugs the learner has completed, for ticks in the sidebar and module index. */
export async function getCompletedSlugs(): Promise<Set<string>> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) return new Set();
  const rows = await db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
  return new Set(rows.filter((r) => r.status === 'completed').map((r) => r.slug));
}
