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
    /*
      The one raised object on a lesson page: a plate holding the video. On the
      light ground it is framed rather than lifted, because nothing is lighter
      than the page; on the dark ground the same plate lifts.
    */
    <div className="rounded-plate border border-app-border bg-app-plate p-2.5">
      {missing ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-control bg-app-well p-6 text-center">
          <p className="t-label font-semibold">This lesson has no rendered video yet</p>
          <p className="t-label text-app-ink-muted">
            Run{' '}
            <code className="t-tick rounded-control bg-app-surface px-1">pnpm render {slug}</code>{' '}
            to produce it.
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
        className={`aspect-video w-full rounded-control bg-black ${missing ? 'hidden' : 'block'}`}
        poster={`/videos/${slug}.jpg`}
        src={`/videos/${slug}.mp4`}
      >
        <track kind="captions" label="Captions are burned into the video" />
      </video>
    </div>
  );
}
