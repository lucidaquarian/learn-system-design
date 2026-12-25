import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  IncidentReplay,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Anatomy of a Retry Storm';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const stormBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const stormActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface StormBandCopy {
  readout: string;
  note: readonly string[];
}

/** The running commentary band, in the same place in every scene. */
function StormBand({
  readout,
  note,
  tone,
  top = 492,
  height = 86,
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
      {/* 22 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 32}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

function StormMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 6},${y} ${x - 1},${y + 6} ${x + 7},${y - 7}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The arithmetic that was true for two years. All three bars are on screen
 * from frame 0 — the later two at reduced emphasis — so the comparison is the
 * picture rather than something the scene assembles while it is described.
 */
const RATE_LEFT = 300;
const RATE_RIGHT = 1216;
const RATE_MAX = 3000;
const rateX = (rate: number) => RATE_LEFT + (rate / RATE_MAX) * (RATE_RIGHT - RATE_LEFT);

const RATE_ROWS = [
  { key: 'originals', label: 'Attempts, busy hour', rate: 900, at: 0 },
  { key: 'one', label: 'If each one fails once', rate: 1800, at: 5.6 },
  { key: 'two', label: 'If each one fails twice', rate: 2700, at: 11.6 },
] as const;

const SETUP_BEATS = [0, 5.6, 11.6] as const;

const SETUP_COPY: readonly StormBandCopy[] = [
  {
    readout: '900 of 1,200',
    note: [
      'Seventy-five percent of capacity at the busy hour,',
      'which is an ordinary place for a service to sit.',
    ],
  },
  {
    readout: 'retry twice',
    note: [
      'Immediately, with no backoff and no jitter: a client',
      'library default that nobody chose and nobody questioned.',
    ],
  },
  {
    readout: '2,700 of 1,200',
    note: [
      'The product of the timeout and the retry count had always',
      'been larger than the service. It needed one bad minute.',
    ],
  },
];

function SetupScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = SETUP_COPY[stormActive(seconds, SETUP_BEATS)] as StormBandCopy;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the retry policy was always worth'}
      </Label>

      {/* Capacity, drawn across all three rows; the label carries the meaning. */}
      <line
        x1={rateX(1200)}
        y1={150}
        x2={rateX(1200)}
        y2={434}
        stroke={palette.text}
        strokeWidth={2.2}
      />
      <text
        x={rateX(1200) + 12}
        y={146}
        fontSize={17}
        fontWeight={650}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'payments capacity: 1,200 / s'}
      </text>

      {RATE_ROWS.map((row, i) => {
        const y = 180 + i * 92;
        const emphasis = stormBeat(frame, row.at, i === 0 ? 1 : 0.42);
        const over = row.rate > 1200;
        const colour = over ? palette.danger : palette.client;
        return (
          <g key={row.key} opacity={emphasis}>
            <text x={290} y={y + 8} textAnchor="end" fontSize={18} fill={palette.text}>
              {row.label}
            </text>
            <rect
              x={RATE_LEFT}
              y={y - 29}
              width={rateX(RATE_MAX) - RATE_LEFT}
              height={58}
              rx={5}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <rect
              x={RATE_LEFT}
              y={y - 29}
              width={rateX(row.rate) - RATE_LEFT}
              height={58}
              rx={5}
              fill={withAlpha(colour, 0.55)}
              stroke={colour}
              strokeWidth={1.6}
            />
            <text
              x={rateX(row.rate) - 14}
              y={y + 7}
              textAnchor="end"
              fontSize={21}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${row.rate.toLocaleString('en-GB')} / s`}
            </text>
          </g>
        );
      })}

      <text x={RATE_LEFT} y={460} fontSize={17} fill={palette.textMuted}>
        {'Nothing in this picture is a fault. It is a ratio, and it held for two years.'}
      </text>

      <StormBand readout={copy.readout} note={copy.note} tone={palette.danger} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The incident itself, rendered from the same component the lesson page lets
 * the reader step through. One scene, because the viewer is following one set
 * of graphs across five beats and a cut would rebuild them underneath.
 */
const REPLAY_WIDTH = 1044;
const REPLAY_HEIGHT = 580;

function IncidentScene() {
  const frame = useCurrentFrame();
  // 6 -> 7 -> 9 -> 12 -> 16 -> 21, eased, so the playhead travels rather than
  // jumping between beats.
  const minute =
    6 +
    1 * progress(frame, 5.4 * FPS, 1.2 * FPS, easeInOut) +
    2 * progress(frame, 11.4 * FPS, 1.2 * FPS, easeInOut) +
    3 * progress(frame, 17.4 * FPS, 1.2 * FPS, easeInOut) +
    4 * progress(frame, 23.4 * FPS, 1.2 * FPS, easeInOut) +
    5 * progress(frame, 27 * FPS, 1.5 * FPS, easeInOut);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: REPLAY_WIDTH, height: REPLAY_HEIGHT }}>
        <IncidentReplay presentation staticFrame={frame} scenario="retry-storm" atMinute={minute} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three readings of the same incident, all drawn complete at frame 0 with a
 * focus ring walking across them.
 */
interface MiniPlotProps {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0..1 values, evenly spaced. */
  series: readonly { points: readonly number[]; colour: string; width?: number }[];
  /** 0..1 height of a horizontal line, with its label. */
  reference?: { at: number; label: string };
  caption?: string;
}

function MiniPlot({ x, y, w, h, series, reference, caption }: MiniPlotProps) {
  const palette = usePalette();
  const path = (points: readonly number[]) =>
    points.map((v, i) => `${x + (i / (points.length - 1)) * w},${y + h - v * h}`).join(' ');
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={withAlpha(palette.bg, 0.8)}
        stroke={palette.border}
        strokeWidth={1.2}
      />
      {reference ? (
        <g>
          <line
            x1={x}
            y1={y + h - reference.at * h}
            x2={x + w}
            y2={y + h - reference.at * h}
            stroke={palette.textMuted}
            strokeWidth={1.3}
            strokeDasharray="6 6"
          />
          {/* Left and above: the series this plot is for runs along the
              reference line at its right-hand end, which is the point. */}
          <text
            x={x + 8}
            y={y + h - reference.at * h - 7}
            fontSize={13}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {reference.label}
          </text>
        </g>
      ) : null}
      {series.map((line, i) => (
        <polyline
          key={i}
          points={path(line.points)}
          fill="none"
          stroke={line.colour}
          strokeWidth={line.width ?? 2.4}
          strokeLinejoin="round"
        />
      ))}
      {caption ? (
        <text x={x} y={y + h + 20} fontSize={14} fill={palette.textMuted}>
          {caption}
        </text>
      ) : null}
    </g>
  );
}

const OFFERED_FLAT = [0.72, 0.73, 0.71, 0.72, 0.73, 0.72, 0.71, 0.72, 0.73, 0.72];
const OFFERED_RISING = [0.22, 0.24, 0.3, 0.46, 0.66, 0.84, 0.93, 0.95, 0.92, 0.9];
const SERVED_FALLING = [0.68, 0.66, 0.5, 0.26, 0.12, 0.06, 0.04, 0.04, 0.05, 0.05];
const LATENCY_PINNED = [0.08, 0.09, 0.2, 0.55, 0.8, 0.8, 0.8, 0.8, 0.8, 0.52];

const GRAPH_BEATS = [0, 6, 12] as const;

const GRAPH_COPY: readonly StormBandCopy[] = [
  {
    readout: 'mind the gap',
    note: [
      'Offered and served on one panel, never on two. Nobody saw',
      'this gap open, because the dashboard put them apart.',
    ],
  },
  {
    readout: 'which way?',
    note: [
      'Flat arrivals point inward at a shared resource. Rising',
      'arrivals point at your own clients and their retry policy.',
    ],
  },
  {
    readout: 'count goodput',
    note: [
      'A percentile over answered requests omits the ones that',
      'never came back, and flatters the system as it degrades.',
    ],
  },
];

const GRAPH_CARDS = [
  { key: 'gap', title: 'The gap is the incident' },
  { key: 'direction', title: 'Which way did offered move?' },
  { key: 'timeout', title: 'Flat at a round number' },
] as const;

function GraphsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = stormActive(seconds, GRAPH_BEATS);
  const copy = GRAPH_COPY[active] as StormBandCopy;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Reading the graphs while it is happening'}
      </Label>

      {GRAPH_CARDS.map((card, i) => {
        const x = 64 + i * 393;
        const ring = active === i ? progress(frame, (GRAPH_BEATS[i] ?? 0) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={128}
              width={365}
              height={342}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={123}
              width={375}
              height={352}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ring * 0.9}
            />
            {/* 28 characters at 20px is the ceiling inside this card. */}
            <Label x={x + 24} y={162} size={20} weight={700} color={palette.text} anchor="start">
              {card.title}
            </Label>
          </g>
        );
      })}

      {/* ---- card 1: offered against served, with the gap shaded ---- */}
      <MiniPlot
        x={88}
        y={190}
        w={317}
        h={160}
        series={[
          { points: OFFERED_RISING, colour: palette.client },
          { points: SERVED_FALLING, colour: palette.ok },
        ]}
        caption="offered, blue   ·   served, green"
      />
      <Caption
        x={88}
        y={392}
        lines={[
          'Every incident is the span where',
          'the two lines come apart, and',
          'every mitigation closes it from',
          'one side or the other.',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* ---- card 2: the two shapes, side by side ---- */}
      <MiniPlot
        x={481}
        y={190}
        w={150}
        h={160}
        series={[
          { points: OFFERED_FLAT, colour: palette.client },
          { points: SERVED_FALLING, colour: palette.ok },
        ]}
        caption="inside the service"
      />
      <MiniPlot
        x={655}
        y={190}
        w={150}
        h={160}
        series={[
          { points: OFFERED_RISING, colour: palette.client },
          { points: SERVED_FALLING, colour: palette.ok },
        ]}
        caption="amplifying"
      />
      <Caption
        x={481}
        y={392}
        lines={[
          'Reading the right-hand shape as a',
          'traffic spike is the expensive',
          'mistake of the first ten minutes:',
          'capacity is not what is short.',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* ---- card 3: latency pinned at the timeout ---- */}
      <MiniPlot
        x={874}
        y={190}
        w={317}
        h={160}
        series={[{ points: LATENCY_PINNED, colour: palette.warn }]}
        reference={{ at: 0.8, label: 'timeout 3 s' }}
        caption="p99, over answered requests only"
      />
      <Caption
        x={874}
        y={392}
        lines={[
          'Once it pins, the graph has stopped',
          'measuring the service and started',
          'measuring the timeout. The worst',
          'requests are not in it at all.',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <StormBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Two jobs that get conflated. Both columns are complete at frame 0; the cues
 * move the emphasis between them and then onto the three preventions.
 */
const DURING_ROWS = [
  {
    key: 'retries',
    ok: true,
    text: 'Turn client retries off',
    note: 'instant, reversible, and it cannot slow anything',
  },
  {
    key: 'shed',
    ok: true,
    text: 'Shed at the edge',
    note: 'the same subtraction, from the other side',
  },
  {
    key: 'rollback',
    ok: false,
    text: 'Roll the deploy back',
    note: 'the trigger had already finished at T+12',
  },
] as const;

const AFTER_ROWS = [
  { key: 'budget', text: 'Retry budget', note: 'caps retries at a share of successful traffic' },
  { key: 'jitter', text: 'Jitter', note: 'backoff moves the spike; jitter flattens it' },
  { key: 'headroom', text: 'Headroom for 3x', note: 'the honest version, with a cost attached' },
] as const;

const FIX_BEATS = [0, 6, 12] as const;

const FIX_COPY: readonly StormBandCopy[] = [
  {
    readout: 'can you reach it?',
    note: [
      'A retry setting inside a client library, released on each',
      "team's own schedule, is not a mitigation.",
    ],
  },
  {
    readout: '900 became 4,350',
    note: [
      'The trigger was a deploy. The cause was a policy that could',
      'triple offered load in front of 33% of headroom.',
    ],
  },
  {
    readout: 'make it a number',
    note: [
      'A budget is the only one of the three that makes the',
      'arithmetic impossible rather than merely unlikely.',
    ],
  },
];

function FixesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = FIX_COPY[stormActive(seconds, FIX_BEATS)] as StormBandCopy;
  const after = stormBeat(frame, 6, 0.42);
  const during = seconds >= 6 ? 1 - 0.5 * progress(frame, 6 * FPS, 16, easeInOut) : 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two different jobs, routinely conflated'}
      </Label>

      <g opacity={during}>
        <rect
          x={64}
          y={128}
          width={560}
          height={342}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={92} y={168} size={23} weight={700} color={palette.warn} anchor="start">
          {'During: reduce offered load'}
        </Label>
        {DURING_ROWS.map((row, i) => (
          <g key={row.key}>
            <StormMark
              x={104}
              y={224 + i * 84}
              ok={row.ok}
              color={row.ok ? palette.ok : palette.danger}
            />
            {/* 34 characters at 20px is the ceiling in this column. */}
            <text x={128} y={230 + i * 84} fontSize={20} fontWeight={600} fill={palette.text}>
              {row.text}
            </text>
            <text x={128} y={256 + i * 84} fontSize={15} fill={palette.textMuted}>
              {row.note}
            </text>
          </g>
        ))}
      </g>

      <g opacity={after}>
        <rect
          x={656}
          y={128}
          width={560}
          height={342}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={684} y={168} size={23} weight={700} color={palette.accent} anchor="start">
          {'Afterwards: bound the multiple'}
        </Label>
        {AFTER_ROWS.map((row, i) => (
          <g key={row.key}>
            <rect x={690} y={214 + i * 84} width={6} height={44} rx={3} fill={palette.accent} />
            <text x={714} y={230 + i * 84} fontSize={20} fontWeight={600} fill={palette.text}>
              {row.text}
            </text>
            <text x={714} y={256 + i * 84} fontSize={15} fill={palette.textMuted}>
              {row.note}
            </text>
          </g>
        ))}
      </g>

      <StormBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'The number to know before the next one'}
      </Label>
      <Label x={CONTENT.centreX} y={292} size={38} weight={650} color={palette.text}>
        {'What multiple of normal load can your clients make?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={352}
        lines={[
          'And what in the system makes that multiple a number',
          'somebody has written down, rather than a hope?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={424}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function RetryStormPostmortem() {
  return (
    <LessonVideo title={title} eyebrow="Failure Analysis" cues={cues}>
      <Scene from={2.4} durationInSeconds={20} name="setup">
        <SetupScene />
      </Scene>

      <Scene from={22.4} durationInSeconds={30} name="incident">
        <IncidentScene />
      </Scene>

      <Scene from={52.4} durationInSeconds={20} name="graphs">
        <GraphsScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={16} name="fixes">
        <FixesScene />
      </Scene>

      <Scene from={88.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
