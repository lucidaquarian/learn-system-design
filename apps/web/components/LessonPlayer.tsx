'use client';

import { useEffect, useRef, useState } from 'react';
import { recordProgressAction } from '@/lib/actions';

export interface LessonPlayerProps {
  slug: string;
  title: string;
  /** Seconds already watched, so the learner resumes where they left off. */
  initialSeconds: number;
}

/** Treat a lesson as watched once the learner reaches 90% of the video. */
const COMPLETION_RATIO = 0.9;
const PING_SECONDS = 10;

export function LessonPlayer({ slug, title, initialSeconds }: LessonPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastPing = useRef(0);
  const completed = useRef(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || initialSeconds <= 0) return;
    const resume = () => {
      if (initialSeconds < video.duration - 5) video.currentTime = initialSeconds;
    };
    video.addEventListener('loadedmetadata', resume, { once: true });
    return () => video.removeEventListener('loadedmetadata', resume);
  }, [initialSeconds]);

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const seconds = video.currentTime;
    const isComplete = seconds / video.duration >= COMPLETION_RATIO;

    if (isComplete && !completed.current) {
      completed.current = true;
      void recordProgressAction(slug, seconds, true);
      return;
    }
    if (seconds - lastPing.current >= PING_SECONDS) {
      lastPing.current = seconds;
      void recordProgressAction(slug, seconds, false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--dk-border)] bg-black">
      {missing ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-[var(--dk-surface)] p-6 text-center">
          <p className="text-sm font-semibold text-[var(--dk-text)]">Video not rendered yet</p>
          <p className="text-xs text-[var(--dk-text-muted)]">
            Run <code className="rounded bg-[var(--dk-surface-alt)] px-1">pnpm render {slug}</code>{' '}
            to produce <code className="rounded bg-[var(--dk-surface-alt)] px-1">{slug}.mp4</code>.
          </p>
        </div>
      ) : null}
      <video
        ref={videoRef}
        data-testid="lesson-video"
        data-slug={slug}
        controls
        preload="metadata"
        playsInline
        title={title}
        onTimeUpdate={onTimeUpdate}
        onError={() => setMissing(true)}
        className={`aspect-video w-full ${missing ? 'hidden' : 'block'}`}
        poster={`/videos/${slug}.jpg`}
        src={`/videos/${slug}.mp4`}
      >
        <track kind="captions" label="Captions are burned into the video" />
      </video>
    </div>
  );
}
