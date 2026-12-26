import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  CacheStrategyCompare,
  Caption,
  FONT,
  Label,
  STEP_FRAMES,
  STRATEGIES,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Cache-Aside, Write-Through, Write-Back';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The five as a table, because the point of the scene is that they differ in
 * two columns and agree in the rest. Drawn complete at frame 0; the cue moves
 * a band of emphasis across the columns it is talking about.
 */
interface Row {
  name: string;
  miss: string;
  write: string;
  ack: string;
}

const ROWS: readonly Row[] = [
  { name: 'Cache-aside', miss: 'the application', write: 'origin, then delete key', ack: 'origin' },
  { name: 'Read-through', miss: 'the cache', write: 'a separate policy', ack: '—' },
  { name: 'Write-through', miss: 'the cache', write: 'cache, then origin', ack: 'both' },
  { name: 'Write-back', miss: 'the cache', write: 'cache only, for now', ack: 'cache' },
  { name: 'Write-around', miss: 'the application', write: 'origin only', ack: 'origin' },
];

const COLS = [
  { key: 'name' as const, x: 96, w: 248, head: 'Strategy' },
  { key: 'miss' as const, x: 344, w: 236, head: 'Who fetches on a miss' },
  { key: 'write' as const, x: 580, w: 350, head: 'What a write touches' },
  { key: 'ack' as const, x: 930, w: 254, head: 'Acknowledged after' },
];

const ROW_H = 62;
const TABLE_TOP = stackTop(6, ROW_H, 0);

function TableScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Column 1 is named at 5.1s, columns 2 and 3 at 11.1s. Both are on screen
  // from frame 0 at reduced emphasis, so no region of the table is ever blank.
  const emphasis = [
    1,
    heldEmphasis(frame, 5.1 * FPS),
    heldEmphasis(frame, 11.1 * FPS),
    heldEmphasis(frame, 11.1 * FPS),
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'Two questions decide which one you have'}
      </Label>

      {COLS.map((col, c) => (
        <g key={col.key} opacity={emphasis[c]}>
          <rect
            x={col.x}
            y={TABLE_TOP}
            width={col.w - 8}
            height={ROW_H * 6}
            rx={8}
            fill={c === 0 ? 'none' : withAlpha(palette.accent, 0.05 * (emphasis[c] as number))}
          />
          <Label
            x={col.x + 16}
            y={TABLE_TOP + 34}
            size={FONT.sublabel}
            weight={700}
            color={c === 0 ? palette.textMuted : palette.accent}
            anchor="start"
          >
            {col.head}
          </Label>
          {ROWS.map((row, r) => (
            <Label
              key={row.name}
              x={col.x + 16}
              y={TABLE_TOP + ROW_H * (r + 1) + ROW_H / 2}
              size={c === 0 ? 20 : 17}
              weight={c === 0 ? 700 : 400}
              color={c === 0 ? palette.text : palette.textMuted}
              anchor="start"
            >
              {row[col.key]}
            </Label>
          ))}
        </g>
      ))}

      {[0, 1, 2, 3, 4, 5].map((r) => (
        <line
          key={r}
          x1={96}
          y1={TABLE_TOP + ROW_H * (r + 1)}
          x2={1184}
          y2={TABLE_TOP + ROW_H * (r + 1)}
          stroke={palette.border}
          strokeWidth={1}
        />
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One widget, six beats. The three boxes are the same in every strategy, so
 * cutting between six scenes would rebuild an identical diagram six times to
 * change a sequence beside it. The strategy and the traced path are props
 * instead, and the trace loops for as long as its beat lasts.
 */
interface TraceBeat {
  /** Seconds from the start of this scene. */
  at: number;
  strategy: string;
  path: 'read' | 'write';
}

const TRACE_BEATS: readonly TraceBeat[] = [
  { at: 0, strategy: 'cache-aside', path: 'read' },
  { at: 6.5, strategy: 'cache-aside', path: 'write' },
  { at: 13, strategy: 'read-through', path: 'read' },
  { at: 19.5, strategy: 'write-through', path: 'write' },
  { at: 26, strategy: 'write-back', path: 'write' },
  { at: 39.5, strategy: 'write-around', path: 'write' },
];

const stepsIn = (beat: TraceBeat): number => {
  const strategy = STRATEGIES.find((s) => s.id === beat.strategy);
  return (beat.path === 'write' ? strategy?.write.length : strategy?.read.length) ?? 1;
};

function TraceScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < TRACE_BEATS.length; i += 1) {
    if (seconds >= (TRACE_BEATS[i] as TraceBeat).at) index = i;
  }
  const beat = TRACE_BEATS[index] as TraceBeat;
  const since = frame - Math.round(beat.at * FPS);
  // Looping the trace keeps the beat moving: a four-step read takes 3.5s and
  // the beat it belongs to can last twice that.
  const local = since % (stepsIn(beat) * STEP_FRAMES);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1000, height: 573 }}>
        <CacheStrategyCompare
          presentation
          staticFrame={local}
          strategy={beat.strategy}
          path={beat.path}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The verdict column. Five rows, complete from frame 0, emphasis moving.
 */
interface Verdict {
  name: string;
  loses: boolean;
  risk: string;
  fits: string;
}

const VERDICTS: readonly Verdict[] = [
  {
    name: 'Cache-aside',
    loses: false,
    risk: 'Races, bounded by expiry',
    fits: 'Reads, with rare writes',
  },
  {
    name: 'Read-through',
    loses: false,
    risk: 'Cache is on the critical path',
    fits: 'One read path, in one place',
  },
  {
    name: 'Write-through',
    loses: false,
    risk: 'Two writes; the second can fail',
    fits: 'Writes read back at once',
  },
  {
    name: 'Write-back',
    loses: true,
    risk: 'Loses acknowledged writes',
    fits: 'Many writes to few keys',
  },
  {
    name: 'Write-around',
    loses: false,
    risk: 'The next read misses, or is stale',
    fits: 'Writes rarely read back',
  },
];

const V_ROW_H = 64;
const V_GAP = 10;
const V_TOP = stackTop(5, V_ROW_H, V_GAP) - 14;

function VerdictScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const fitsEmphasis = heldEmphasis(frame, 0.5 * FPS);
  const asideEmphasis = heldEmphasis(frame, 6.5 * FPS, 0.55, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'Only one of them can lose a write'}
      </Label>

      {VERDICTS.map((v, i) => {
        const y = V_TOP + i * (V_ROW_H + V_GAP);
        const accent = v.loses ? palette.danger : palette.ok;
        const rowEmphasis = v.name === 'Cache-aside' ? asideEmphasis : 1;
        return (
          <g key={v.name} opacity={rowEmphasis}>
            <rect
              x={96}
              y={y}
              width={1088}
              height={V_ROW_H}
              rx={8}
              fill={withAlpha(accent, v.loses ? 0.1 : 0.04)}
              stroke={v.loses ? accent : palette.border}
              strokeWidth={v.loses ? 2 : 1}
            />
            <rect x={96} y={y + 14} width={3} height={V_ROW_H - 28} rx={2} fill={accent} />
            <Label
              x={120}
              y={y + V_ROW_H / 2}
              size={19}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {v.name}
            </Label>
            <Label x={366} y={y + V_ROW_H / 2} size={16} weight={600} color={accent} anchor="start">
              {v.loses ? 'Can lose data' : 'Cannot lose data'}
            </Label>
            <Label x={580} y={y + V_ROW_H / 2} size={16} color={palette.textMuted} anchor="start">
              {v.risk}
            </Label>
            <g opacity={fitsEmphasis}>
              <Label x={900} y={y + V_ROW_H / 2} size={16} color={palette.textMuted} anchor="start">
                {v.fits}
              </Label>
            </g>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={566}
        lines={[
          'Cache-aside is the default because it asks nothing of the cache, and falls through to the origin when the cache is gone',
        ]}
        size={FONT.caption}
        opacity={heldEmphasis(frame, 13 * FPS)}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Ask of any caching code'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['What happens on a miss,', 'and what happens on a write?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function CacheStrategies() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.1} name="two-questions">
        <TableScene />
      </Scene>

      <Scene from={25.5} durationInSeconds={46} name="the-five">
        <TraceScene />
      </Scene>

      <Scene from={71.5} durationInSeconds={19.5} name="verdict">
        <VerdictScene />
      </Scene>

      <Scene from={91} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
