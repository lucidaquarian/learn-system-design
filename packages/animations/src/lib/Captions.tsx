import { useCurrentFrame } from 'remotion';
import { usePalette, withAlpha, FONT_STACK } from '@course/diagram-kit';
import { CAPTION_BAND_HEIGHT, FPS, HEIGHT, WIDTH } from './constants';
import { captionOpacity, cueAt, type Cue } from './narration';

/**
 * Burned-in captions. Every lesson video carries them: the course is watched
 * muted often enough that the animation has to be readable without audio.
 *
 * The band's opacity is `captionOpacity` in `./narration`, which is a pure function so that
 * `narration.test.ts` can pin it. It is pinned because the defect it replaced was invisible to
 * `pnpm validate` and to a still at any round second: the band blinked only on the single frame
 * each cue began.
 */
export function Captions({ cues }: { cues: readonly Cue[] }) {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const cue = cueAt(cues, frame, FPS);
  if (!cue) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: WIDTH,
        height: CAPTION_BAND_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 96px',
        boxSizing: 'border-box',
        opacity: captionOpacity(cues, frame, FPS),
      }}
    >
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize: 25,
          lineHeight: 1.35,
          fontWeight: 500,
          color: palette.text,
          textAlign: 'center',
          background: withAlpha(palette.surface, 0.94),
          border: `1px solid ${palette.border}`,
          borderRadius: 12,
          padding: '12px 22px',
          maxWidth: WIDTH - 220,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
}

export const captionBandTop = HEIGHT - CAPTION_BAND_HEIGHT;
