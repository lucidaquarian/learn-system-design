import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  DiagramThemeProvider,
  FONT_STACK,
  fadeInOut,
  paletteFor,
  riseIn,
  type ThemeMode,
} from '@course/diagram-kit';
import { Captions } from './Captions';
import { FPS, HEIGHT, WIDTH } from './constants';
import type { Cue } from './narration';

export interface LessonVideoProps {
  title: string;
  /** Module or section name, shown under the title. */
  eyebrow?: string;
  cues: readonly Cue[];
  mode?: ThemeMode;
  /** Seconds the title card is on screen. Set 0 to skip it. */
  titleSeconds?: number;
  children: ReactNode;
}

/**
 * The shell every lesson composition uses: theme, background, an opening title
 * card, and the caption band. Compositions supply only their scenes, which is
 * what keeps 155 videos looking like one course.
 */
export function LessonVideo({
  title,
  eyebrow,
  cues,
  mode = 'dark',
  titleSeconds = 2.4,
  children,
}: LessonVideoProps) {
  const frame = useCurrentFrame();
  const palette = paletteFor(mode);
  const titleFrames = Math.round(titleSeconds * FPS);

  /*
   * The card clears in the frames before the first scene begins, not across it,
   * so the lesson never shows a title lying over a diagram.
   */
  // The card is gone by the frame the first scene starts, so the lesson never
  // shows a title lying across a diagram.
  const titleOpacity = titleSeconds > 0 ? fadeInOut(frame, 0, titleFrames - 20, 10) : 0;
  const { dy } = riseIn(frame, 4, 20, 18);

  return (
    <DiagramThemeProvider mode={mode} fps={FPS}>
      <AbsoluteFill style={{ backgroundColor: palette.bg, fontFamily: FONT_STACK }}>
        <AbsoluteFill>{children}</AbsoluteFill>

        {titleOpacity > 0.001 ? (
          <AbsoluteFill
            style={{
              backgroundColor: palette.bg,
              opacity: titleOpacity,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                fontSize: 60,
                fontWeight: 600,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                color: palette.text,
                textAlign: 'center',
                maxWidth: WIDTH - 240,
                transform: `translateY(${dy}px)`,
              }}
            >
              {title}
            </div>
            {eyebrow ? (
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 400,
                  color: palette.textMuted,
                  transform: `translateY(${dy}px)`,
                }}
              >
                {eyebrow}
              </div>
            ) : null}
          </AbsoluteFill>
        ) : null}

        <Captions cues={cues} />
      </AbsoluteFill>
    </DiagramThemeProvider>
  );
}

export const videoSize = { width: WIDTH, height: HEIGHT } as const;
