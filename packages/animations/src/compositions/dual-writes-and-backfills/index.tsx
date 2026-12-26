import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Dual Writes and Backfills';
export const durationInFrames = narrationDuration(cues);
export { cues };

const dualBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const dualActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band every scene shares. */
function DualBand({
  readout,
  note,
  tone,
  top = 524,
  height = 72,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 26}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A cross drawn beside a line, since the line style itself says nothing. */
function DualCross({
  x,
  y,
  color,
  opacity = 1,
}: {
  x: number;
  y: number;
  color: string;
  opacity?: number;
}) {
  return (
    <g stroke={color} strokeWidth={2.6} strokeLinecap="round" opacity={opacity}>
      <line x1={x - 7} y1={y - 7} x2={x + 7} y2={y + 7} />
      <line x1={x + 7} y1={y - 7} x2={x - 7} y2={y + 7} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One write path across four beats. The path, both stores, their values and
 * the complete list of four outcomes are all on screen from frame 0; the beats
 * change what the two stores hold and move the ring down the list.
 */
const OUTCOMES = [
  // 44 characters at 14px is the ceiling inside a 356px card.
  { key: 'both', title: 'Both succeed', note: 'The only one with a happy ending.' },
  { key: 'fails', title: 'Second write fails', note: 'The caller already saw success.' },
  { key: 'dies', title: 'Process dies between', note: 'No error line anywhere to find.' },
  { key: 'orders', title: 'Two writers, two orders', note: 'All four writes succeeded.' },
] as const;

const DUAL_BEATS = [0, 5.6, 11.2, 16.6] as const;

const STORE_STATE = [
  { old: 'total = 40.00', fresh: 'total = 40.00', divergent: false, broken: false },
  { old: 'total = 40.00', fresh: 'total = 25.00', divergent: true, broken: true },
  { old: 'total = 40.00', fresh: 'total = 25.00', divergent: true, broken: true },
  { old: 'total = 40.00', fresh: 'total = 25.00', divergent: true, broken: false },
] as const;

const DUAL_READOUT = [
  {
    readout: 'in agreement',
    note: ['One fact, two stores, and two separate calls', 'with nothing holding them together.'],
    tone: 'ok' as const,
  },
  {
    readout: 'divergent',
    note: ['The old store committed, the new one did not,', 'and the caller was told it worked.'],
    tone: 'danger' as const,
  },
  {
    readout: 'divergent',
    note: ['No exception, no log line, no alert.', 'The only evidence is the difference itself.'],
    tone: 'danger' as const,
  },
  {
    readout: 'divergent',
    note: [
      'A then B on the left, B then A on the right.',
      'Both stores are doing exactly as they were told.',
    ],
    tone: 'danger' as const,
  },
] as const;

function TwoWritesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = dualActive(seconds, DUAL_BEATS);
  const state = STORE_STATE[active] as (typeof STORE_STATE)[number];
  const band = DUAL_READOUT[active] as (typeof DUAL_READOUT)[number];
  const tone = band.tone === 'ok' ? palette.ok : palette.danger;

  const newTone = state.divergent ? palette.danger : palette.ok;
  const orderBeat = active === 3;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two writes, and nothing holding them together'}
      </Label>

      <Client x={122} y={300} width={96} height={72} label="Caller" sublabel="told it worked" />
      <Arrow
        from={{ x: 172, y: 300 }}
        to={{ x: 252, y: 300 }}
        progress={1}
        color={palette.client}
        width={2.4}
      />
      <Server x={330} y={300} width={152} height={78} label="Order service" />

      <Arrow
        from={{ x: 408, y: 278 }}
        to={{ x: 496, y: 214 }}
        progress={1}
        color={palette.data}
        width={2.4}
      />
      <Arrow
        from={{ x: 408, y: 322 }}
        to={{ x: 496, y: 388 }}
        progress={1}
        color={state.broken ? palette.danger : palette.data}
        width={2.4}
      />
      {state.broken ? <DualCross x={456} y={358} color={palette.danger} /> : null}

      <Database x={566} y={200} width={108} height={86} label="Old store" />
      <Database x={566} y={400} width={108} height={86} label="New store" />

      {/* What each store actually holds, which is the point of the scene. */}
      <rect
        x={636}
        y={176}
        width={180}
        height={48}
        rx={8}
        fill={withAlpha(palette.ok, 0.14)}
        stroke={palette.ok}
        strokeWidth={1.5}
      />
      <text x={652} y={206} fontSize={16} fill={palette.text} style={{ fontFamily: MONO_STACK }}>
        {orderBeat ? 'applied A, B' : state.old}
      </text>
      <rect
        x={636}
        y={376}
        width={180}
        height={48}
        rx={8}
        fill={withAlpha(newTone, 0.14)}
        stroke={newTone}
        strokeWidth={1.5}
      />
      <text x={652} y={406} fontSize={16} fill={palette.text} style={{ fontFamily: MONO_STACK }}>
        {orderBeat ? 'applied B, A' : state.fresh}
      </text>

      {/* the two lines this whole lesson is about */}
      <rect
        x={72}
        y={434}
        width={356}
        height={86}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <text x={92} y={466} fontSize={16} fill={palette.text} style={{ fontFamily: MONO_STACK }}>
        {'db.save(order)'}
      </text>
      <text x={92} y={494} fontSize={16} fill={palette.text} style={{ fontFamily: MONO_STACK }}>
        {'newStore.save(order)'}
      </text>
      <Label x={414} y={466} size={14} color={palette.textMuted} anchor="end">
        {'committed'}
      </Label>
      <Label x={414} y={494} size={14} color={palette.textMuted} anchor="end">
        {'hopefully'}
      </Label>

      {/* ---- the complete list of outcomes, ringed one at a time ---- */}
      {OUTCOMES.map((outcome, i) => {
        const y = 140 + i * 92;
        const ring =
          i === active ? progress(frame, (DUAL_BEATS[i] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={outcome.key}>
            <rect
              x={860}
              y={y}
              width={356}
              height={80}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={856}
              y={y - 4}
              width={364}
              height={88}
              rx={13}
              fill="none"
              stroke={i === 0 ? palette.ok : palette.danger}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={880} y={y + 30} size={18} weight={650} color={palette.text} anchor="start">
              {outcome.title}
            </Label>
            <Label x={880} y={y + 58} size={14} color={palette.textMuted} anchor="start">
              {outcome.note}
            </Label>
          </g>
        );
      })}

      <DualBand readout={band.readout} note={band.note} tone={tone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Two orderings on one time axis. Both rows are complete at frame 0 so the
 * comparison is available before the cue; the beats light the gap, then the
 * seam.
 */
const TRACK_LEFT = 318;
const TRACK_RIGHT = 1196;
const TRACK_SPAN = TRACK_RIGHT - TRACK_LEFT;
const atT = (t: number) => TRACK_LEFT + TRACK_SPAN * t;

/** Writes along the axis. `t` is 0..1 across the window shown. */
const WRITES = [0.08, 0.18, 0.27, 0.36, 0.44, 0.52, 0.62, 0.71, 0.8, 0.9] as const;

function OrderingRow({
  y,
  title,
  scanFrom,
  scanTo,
  dualFrom,
  lostBefore,
  tone,
  opacity,
  lostOpacity,
  seamLabel,
}: {
  y: number;
  title: string;
  scanFrom: number;
  scanTo: number;
  dualFrom: number;
  /** Writes before this point are lost; null when none are. */
  lostBefore: number | null;
  tone: string;
  opacity: number;
  lostOpacity: number;
  seamLabel: string;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <Label x={CONTENT.left} y={y - 54} size={20} weight={650} color={tone} anchor="start">
        {title}
      </Label>

      {/* the time axis */}
      <line
        x1={TRACK_LEFT - 28}
        y1={y}
        x2={TRACK_RIGHT}
        y2={y}
        stroke={palette.border}
        strokeWidth={2}
      />

      {/* the backfill scan. An opaque plate first: the axis line would
          otherwise show through a translucent bar. */}
      <rect
        x={atT(scanFrom)}
        y={y - 20}
        width={atT(scanTo) - atT(scanFrom)}
        height={40}
        rx={6}
        fill={palette.bg}
      />
      <rect
        x={atT(scanFrom)}
        y={y - 20}
        width={atT(scanTo) - atT(scanFrom)}
        height={40}
        rx={6}
        fill={withAlpha(palette.data, 0.3)}
        stroke={palette.data}
        strokeWidth={1.5}
      />
      <Label x={(atT(scanFrom) + atT(scanTo)) / 2} y={y + 6} size={15} color={palette.text}>
        {'backfill scan'}
      </Label>

      {/* the dual write, on from its moment to the end of the window */}
      <rect
        x={atT(dualFrom)}
        y={y + 30}
        width={TRACK_RIGHT - atT(dualFrom)}
        height={28}
        rx={6}
        fill={withAlpha(palette.ok, 0.28)}
        stroke={palette.ok}
        strokeWidth={1.5}
      />
      <Label x={(atT(dualFrom) + TRACK_RIGHT) / 2} y={y + 50} size={14} color={palette.text}>
        {'dual write on'}
      </Label>
      <line
        x1={atT(dualFrom)}
        y1={y - 36}
        x2={atT(dualFrom)}
        y2={y + 58}
        stroke={palette.ok}
        strokeWidth={2}
      />
      <Label x={atT(dualFrom) + 8} y={y - 66} size={14} color={palette.ok} anchor="start">
        {seamLabel}
      </Label>

      {/* every write in the window, with the lost ones marked */}
      {WRITES.map((t) => {
        const lost = lostBefore !== null && t < lostBefore;
        return (
          <g key={t} opacity={lost ? lostOpacity : 1}>
            <circle
              cx={atT(t)}
              cy={y - 40}
              r={6}
              fill={lost ? palette.danger : palette.textMuted}
            />
            {lost ? (
              <line
                x1={atT(t)}
                y1={y - 34}
                x2={atT(t)}
                y2={y - 22}
                stroke={palette.danger}
                strokeWidth={2}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function OrderingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const lost = dualBeat(frame, 5.6, 0.5);
  const wrongOpacity = seconds >= 12 ? 1 - 0.5 * progress(frame, 12 * FPS, 16, easeInOut) : 1;
  const rightOpacity = dualBeat(frame, 12, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same four phases, in two orders'}
      </Label>

      <OrderingRow
        y={200}
        title="Backfill, then dual write"
        scanFrom={0.0}
        scanTo={0.55}
        dualFrom={0.55}
        lostBefore={0.55}
        tone={palette.danger}
        opacity={wrongOpacity}
        lostOpacity={lost}
        seamLabel="dual write starts here"
      />
      <Label x={atT(0.275)} y={272} size={15} color={palette.danger}>
        {'every change made behind the scanner is stale'}
      </Label>

      <OrderingRow
        y={408}
        title="Dual write, then backfill"
        scanFrom={0.16}
        scanTo={0.72}
        dualFrom={0.02}
        lostBefore={null}
        tone={palette.ok}
        opacity={rightOpacity}
        lostOpacity={1}
        seamLabel="T"
      />
      <Label x={atT(0.44)} y={480} size={15} color={palette.ok}>
        {'before T from the copy, after T from the dual write'}
      </Label>

      <DualBand
        readout="one instant, not a window"
        note={[
          'The gap in the first order is as long as the backfill.',
          'In the second there is no gap, only a seam at T.',
        ]}
        tone={palette.accent}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Two runs of the same backfill, drawn complete at frame 0: the fast one and
 * the one that took the rate from a signal.
 */
/* The axis below has a zero origin and the objective is drawn at 0.45, so the panel captions
 * only hold if the fast series roughly doubles off its baseline and breaches that line, and the
 * throttled one stays flat well under it. Keep both baselines equal: it is the same system. */
const FAST_P99 = [0.26, 0.28, 0.42, 0.5, 0.54, 0.53, 0.5, 0.34, 0.28, 0.27] as const;
const SLOW_P99 = [0.26, 0.27, 0.29, 0.28, 0.3, 0.29, 0.29, 0.28, 0.27, 0.26] as const;

function ThrottlePanel({
  x,
  title,
  series,
  verdict,
  tone,
  opacity,
}: {
  x: number;
  title: string;
  series: readonly number[];
  verdict: readonly string[];
  tone: string;
  opacity: number;
}) {
  const palette = usePalette();
  const chartLeft = x + 52;
  const chartRight = x + 500;
  const base = 404;
  const top = 196;
  const points = series
    .map((v, i) => {
      const px = chartLeft + ((chartRight - chartLeft) * i) / (series.length - 1);
      const py = base - (base - top) * v;
      return `${px},${py}`;
    })
    .join(' ');

  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={120}
        width={552}
        height={352}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + 28} y={160} size={22} weight={700} color={tone} anchor="start">
        {title}
      </Label>

      {/* the objective, as a line the series is read against */}
      <line
        x1={chartLeft}
        y1={base - (base - top) * 0.45}
        x2={chartRight - 104}
        y2={base - (base - top) * 0.45}
        stroke={palette.warn}
        strokeWidth={1.6}
      />
      <Label
        x={chartRight}
        y={base - (base - top) * 0.45 - 10}
        size={13}
        color={palette.warn}
        anchor="end"
      >
        {'p99 objective'}
      </Label>

      <line
        x1={chartLeft}
        y1={base}
        x2={chartRight}
        y2={base}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <line
        x1={chartLeft}
        y1={top}
        x2={chartLeft}
        y2={base}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <Label x={chartLeft - 10} y={top + 8} size={13} color={palette.textMuted} anchor="end">
        {'p99'}
      </Label>

      <polyline points={points} fill="none" stroke={tone} strokeWidth={3} strokeLinejoin="round" />

      <Caption
        x={x + 28}
        y={432}
        lines={[...verdict]}
        size={17}
        anchor="start"
        color={palette.text}
        lineHeight={1.4}
      />
    </g>
  );
}

function ThrottleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const throttled = dualBeat(frame, 5.6, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same 1.2 billion rows, copied two ways'}
      </Label>

      <ThrottlePanel
        x={64}
        title="As fast as the disks allow"
        series={FAST_P99}
        verdict={[
          'Six hours, and the serving p99 doubled.',
          'An outage you scheduled and then took.',
        ]}
        tone={palette.danger}
        opacity={1}
      />
      <ThrottlePanel
        x={664}
        title="Rate taken from the signal"
        series={SLOW_P99}
        verdict={['Three and a half days, p99 untouched.', 'The copier backs off; it never stops.']}
        tone={palette.ok}
        opacity={throttled}
      />

      <DualBand
        readout="4 000 rows/s"
        note={[
          '1.2 billion rows is 83 hours of continuous copying,',
          'and a deploy in the middle must not reset the cursor.',
        ]}
        tone={palette.accent}
        top={492}
        height={84}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The three checks, the rate they produce, and the three things a mismatch can
 * be. All three bands are drawn at frame 0; the cues walk down them.
 */
const CHECKS = [
  {
    key: 'counts',
    title: 'Counts per range',
    note: [
      'Finds a whole range missing:',
      'a batch that failed quietly,',
      'a shard nobody pointed at.',
    ],
  },
  {
    key: 'checksums',
    title: 'Checksums per range',
    note: [
      'Finds different content,',
      'which is most of what differs.',
      'A hash per key range, both sides.',
    ],
  },
  {
    key: 'shadow',
    title: 'Shadow reads',
    note: [
      'The only check that tests',
      'the new read path itself:',
      'new query, new index, new shape.',
    ],
  },
] as const;

const CLASSES = [
  { key: 'write', label: 'Write-path defect', fix: 'fix the path, not the row' },
  { key: 'copy', label: 'Copy defect', fix: 're-run that range' },
  { key: 'race', label: 'A race', fix: 'nothing to fix' },
] as const;

const MISMATCH_SERIES = [
  0.3, 0.26, 0.31, 0.28, 0.33, 0.29, 0.3, 0.27, 0.32, 0.55, 0.78, 0.9,
] as const;

function VerifyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const ringAt = [6.0, 7.8, 9.6] as const;
  const ringed = ringAt.reduce<number>((best, at, i) => (frame / FPS >= at ? i : best), -1);
  const rate = dualBeat(frame, 12.0, 0.5);
  const classify = dualBeat(frame, 16.6, 0.45);

  const chartLeft = CONTENT.left + 300;
  const chartRight = CONTENT.right - 150;
  const base = 414;
  const top = 346;
  const points = MISMATCH_SERIES.map((v, i) => {
    const px = chartLeft + ((chartRight - chartLeft) * i) / (MISMATCH_SERIES.length - 1);
    return `${px},${base - (base - top) * v}`;
  }).join(' ');

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A comparison you keep running'}
      </Label>

      {CHECKS.map((check, i) => {
        const x = CONTENT.left + i * 393;
        const ring = i === ringed ? progress(frame, (ringAt[i] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={check.key}>
            <rect
              x={x}
              y={104}
              width={365}
              height={198}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 4}
              y={100}
              width={373}
              height={206}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 24} y={148} size={21} weight={700} color={palette.text} anchor="start">
              {check.title}
            </Label>
            <Caption
              x={x + 24}
              y={192}
              lines={[...check.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      {/* the rate the checks produce, which is never zero */}
      <g opacity={rate}>
        <rect
          x={CONTENT.left}
          y={320}
          width={CONTENT.right - CONTENT.left}
          height={114}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Caption
          x={CONTENT.left + 24}
          y={356}
          lines={['Mismatches per million,', 'by day']}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.4}
        />
        <line
          x1={chartLeft}
          y1={base - (base - top) * 0.4}
          x2={chartRight}
          y2={base - (base - top) * 0.4}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label
          x={chartRight + 10}
          y={base - (base - top) * 0.4 + 5}
          size={14}
          color={palette.warn}
          anchor="start"
        >
          {'budget'}
        </Label>
        <polyline
          points={points}
          fill="none"
          stroke={palette.accent}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </g>

      {/* what a mismatch can be, which is three things with three fixes */}
      <g opacity={classify}>
        {CLASSES.map((item, i) => {
          const x = CONTENT.left + i * 393;
          return (
            <g key={item.key}>
              <rect
                x={x}
                y={448}
                width={365}
                height={72}
                rx={10}
                fill={palette.surfaceAlt}
                stroke={palette.border}
                strokeWidth={1.3}
              />
              <Label x={x + 20} y={478} size={18} weight={650} color={palette.text} anchor="start">
                {item.label}
              </Label>
              <Label x={x + 20} y={503} size={15} color={palette.textMuted} anchor="start">
                {item.fix}
              </Label>
            </g>
          );
        })}
      </g>

      <DualBand
        readout="classify first"
        note={[
          'One repair script over all three makes them',
          'vanish together, and takes the evidence with them.',
        ]}
        tone={palette.warn}
        top={534}
        height={62}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.textMuted}>
        {'While both stores are live'}
      </Label>
      <Label x={CONTENT.centreX} y={304} size={38} weight={650} color={palette.text}>
        {'Who is comparing them today?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={364}
        lines={[
          'What rate are they seeing, and what would make',
          'them stop the cutover rather than explain it?',
        ]}
        size={25}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function DualWritesAndBackfills() {
  return (
    <LessonVideo title={title} eyebrow="Designing for Change" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="two-writes">
        <TwoWritesScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={20} name="ordering">
        <OrderingScene />
      </Scene>

      <Scene from={46.4} durationInSeconds={15} name="throttle">
        <ThrottleScene />
      </Scene>

      <Scene from={61.4} durationInSeconds={21} name="verify">
        <VerifyScene />
      </Scene>

      <Scene from={82.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
