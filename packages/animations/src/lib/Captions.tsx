import { useCurrentFrame } from 'remotion';
import { usePalette, withAlpha, FONT_STACK } from '@course/diagram-kit';
import { CAPTION_BAND_HEIGHT, FPS, HEIGHT, WIDTH } from './constants';
import { cueAt, cueFrames, type Cue } from './narration';

/**
 * Burned-in captions. Every lesson video carries them: the course is watched
 * muted often enough that the animation has to be readable without audio.
 */
export function Captions({ cues }: { cues: readonly Cue[] }) {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const cue = cueAt(cues, frame, FPS);
  if (!cue) return null;

  const { start, end } = cueFrames(cue, FPS);
  // Short cross-fade at both ends so lines do not snap in and out.
  const fadeFrames = 5;
  const opacity = Math.min(1, (frame - start) / fadeFrames, (end - frame) / fadeFrames);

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
        opacity: Math.max(0, opacity),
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
