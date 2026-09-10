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
  /** Module or section name shown under the title card. */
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
 * what keeps 118 videos looking like one course.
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
              gap: 14,
            }}
          >
            {eyebrow ? (
              <div
                style={{
                  fontSize: 17,
                  letterSpacing: 2.4,
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  color: palette.accent,
                  transform: `translateY(${dy}px)`,
                }}
              >
                {eyebrow}
              </div>
            ) : null}
            <div
              style={{
                fontSize: 60,
                fontWeight: 700,
                color: palette.text,
                textAlign: 'center',
                maxWidth: WIDTH - 240,
                transform: `translateY(${dy}px)`,
              }}
            >
              {title}
            </div>
            <div style={{ width: 76, height: 3, background: palette.accent, borderRadius: 2 }} />
          </AbsoluteFill>
        ) : null}

        <Captions cues={cues} />
      </AbsoluteFill>
    </DiagramThemeProvider>
  );
}

export const videoSize = { width: WIDTH, height: HEIGHT } as const;
