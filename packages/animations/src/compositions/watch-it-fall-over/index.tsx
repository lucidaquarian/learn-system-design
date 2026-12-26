import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
  countUp,
  easeInOut,
  heldEmphasis,
  packetTravel,
  progress,
  pulse,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Load-Testing Until It Breaks';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ layout
 * Every scene is built from the same three bands, all measured off CONTENT
 * rather than hardcoded: a header strip across the top, a working area, and a
 * readout band across the bottom. The two strips span the full content width,
 * so the top and bottom of the frame are never dark while a diagram sits in
 * the middle third — which is how this lesson scored 60% before.
 */
const HEADER = { top: CONTENT.top + 36, height: 50 };
const BAND = { top: CONTENT.bottom - 88, height: 78 };
const PANEL = { top: HEADER.top + HEADER.height + 16, bottom: BAND.top - 12 };

const FULL_W = CONTENT.right - CONTENT.left;
/** Three panels across the content width, and two. Both rows run edge to edge,
 *  so a scene's top and bottom reach the first and last column of the frame. */
const COL3_GAP = 15;
const COL3_W = (FULL_W - 2 * COL3_GAP) / 3;
const COL3_X = [0, 1, 2].map((i) => CONTENT.left + i * (COL3_W + COL3_GAP));
const COL2_GAP = 12;
const COL2_W = (FULL_W - COL2_GAP) / 2;
const COL2_X = [CONTENT.left, CONTENT.left + COL2_W + COL2_GAP];

/** Which beat of a scene we are in, from scene-local seconds. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/**
 * Emphasis keyed to a scene-local cue in seconds, held from frame 0. Nothing
 * in this lesson arrives on its cue except a measurement that genuinely did
 * not exist a second earlier; everything else is drawn at rest and brought
 * forward. See CLAUDE.md, "Composing a scene".
 */
const held = (frame: number, atSeconds: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** The course focus ring's 0..1 strength, keyed to a scene-local second. */
const ringAt = (frame: number, atSeconds: number): number =>
  progress(frame, atSeconds * FPS, 14, easeInOut);

/** SVG does not wrap, so long notes are split on word boundaries. */
function splitAt(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/** The strip across the top of every scene: what we are looking at, and where
 *  in the run we are. 78 characters at 20px is the ceiling before the badge. */
function SceneHeader({ heading, badge, tone }: { heading: string; badge: string; tone?: string }) {
  const palette = usePalette();
  const accent = tone ?? palette.accent;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={HEADER.top}
        width={FULL_W}
        height={HEADER.height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={CONTENT.left} y={HEADER.top} width={4} height={HEADER.height} rx={2} fill={accent} />
      <Label
        x={CONTENT.left + 22}
        y={HEADER.top + 26}
        size={FONT.heading}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {heading}
      </Label>
      {/* 40 characters at 16px is the ceiling before the heading's column. */}
      <Label x={CONTENT.right - 22} y={HEADER.top + 26} size={16} color={accent} anchor="end">
        {badge}
      </Label>
    </g>
  );
}

/** The strip across the bottom: the beat's number on the left, what it means
 *  on the right. 46 characters at 22px mono is the ceiling before the note. */
function ReadoutBand({
  readout,
  note,
  tone,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND.top}
        width={FULL_W}
        height={BAND.height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 22}
        y={BAND.top + BAND.height / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={BAND.top + 30}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** The course focus ring, drawn round a panel rather than a node. */
function FocusRing({
  x,
  y,
  width,
  height,
  amount,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  amount: number;
}) {
  const palette = usePalette();
  if (amount <= 0.001) return null;
  return (
    <rect
      x={x - 5}
      y={y - 5}
      width={width + 10}
      height={height + 10}
      rx={15}
      fill="none"
      stroke={palette.accent}
      strokeWidth={2}
      opacity={amount * 0.9}
    />
  );
}

/** A panel body. Filled, so its region of the frame is never dark. */
function Panel({
  x,
  y,
  width,
  height,
  tone,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {tone ? <rect x={x} y={y} width={width} height={4} rx={2} fill={tone} /> : null}
    </g>
  );
}

/** The same four boxes, in the same places, as the first three videos. */
const CLIENT_X = 175;
const APP_X = 500;
const CACHE_X = 800;
const DB_X = 1090;

interface Step {
  offered: number;
  done: number;
  p50: string;
  p99: string;
  /** Where the p99 sits on the chart. A step whose p99 never came back is
   *  pegged at the top gridline and drawn hollow, not as a measurement. */
  p99ms: number;
  errors: string;
  /** What the row says on its own, read across. */
  verdict: string;
  bad: boolean;
}

/** One run of the load test, stepped up over several minutes. The lesson text
 *  carries the same table; the numbers are one illustrative run. */
const STEPS: Step[] = [
  {
    offered: 500,
    done: 500,
    p50: '4 ms',
    p99: '20 ms',
    p99ms: 20,
    errors: '0%',
    verdict: 'flat',
    bad: false,
  },
  {
    offered: 1000,
    done: 1000,
    p50: '5 ms',
    p99: '26 ms',
    p99ms: 26,
    errors: '0%',
    verdict: 'flat',
    bad: false,
  },
  {
    offered: 1800,
    done: 1790,
    p50: '9 ms',
    p99: '160 ms',
    p99ms: 160,
    errors: '0%',
    verdict: 'flat',
    bad: false,
  },
  {
    offered: 2000,
    done: 1975,
    p50: '22 ms',
    p99: '5,200 ms',
    p99ms: 5200,
    errors: '0.2%',
    verdict: 'the knee',
    bad: true,
  },
  {
    offered: 2400,
    done: 1950,
    p50: '900 ms',
    p99: 'timeout',
    p99ms: 10000,
    errors: '17%',
    verdict: 'past it',
    bad: true,
  },
  {
    offered: 3000,
    done: 1180,
    p50: 'timeout',
    p99: 'timeout',
    p99ms: 10000,
    errors: '63%',
    verdict: 'the cliff',
    bad: true,
  },
];

/** The best completed rate anywhere in the run — the ceiling the bars hit. */
const BEST_DONE = Math.max(...STEPS.map((s) => s.done));

/* ------------------------------------------------------------------ scene 1
 * The finished system, and the three numbers nobody has. Everything is drawn
 * at frame 0; the load-generator beat changes the client's job, not the
 * contents of the frame.
 */
const UNKNOWNS = [
  {
    key: 'capacity',
    title: 'Capacity',
    note: 'The arrival rate at which completed throughput stops climbing.',
  },
  {
    key: 'latency',
    title: 'Latency at the edge',
    note: 'What the median and the ninety-ninth percentile do as the rate rises.',
  },
  {
    key: 'resource',
    title: 'First to give out',
    note: 'Which of these boxes runs out of headroom before the others.',
  },
] as const;

const UNKNOWN_BEATS = [0, 5.1] as const;

const UNKNOWN_BAND = [
  {
    readout: '?  requests / second',
    note: ['Four boxes, one instance, and not one number', 'anybody in the room can point to.'],
    tone: 'danger' as const,
  },
  {
    readout: 'point it at a copy',
    note: [
      'A load generator against a copy of production,',
      'turning the pressure up until something gives.',
    ],
    tone: 'accent' as const,
  },
] as const;

function UnknownScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, UNKNOWN_BEATS);
  const band = UNKNOWN_BAND[index] as (typeof UNKNOWN_BAND)[number];
  const bandTone = band.tone === 'danger' ? palette.danger : palette.accent;

  const GENERATOR = 5.1 * FPS;
  const rowY = 205;
  const generating = frame >= GENERATOR;

  const stream = packetTravel(Math.max(0, frame - GENERATOR) % 26, 0, 20, [
    { x: CLIENT_X + 58, y: rowY },
    { x: APP_X - 84, y: rowY },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="The system the last three lessons built"
        badge={generating ? 'open model, one copy' : 'four boxes, one instance'}
      />

      {/* ---- the system, unchanged from the first three videos ---- */}
      <Client
        x={CLIENT_X}
        y={rowY}
        label={generating ? 'load generator' : 'client'}
        highlight={generating ? held(frame, 5.1, 0, 12) : 0}
      />
      <Arrow
        from={{ x: CLIENT_X + 58, y: rowY }}
        to={{ x: APP_X - 84, y: rowY }}
        progress={1}
        color={palette.client}
      />
      <Server x={APP_X} y={rowY} width={148} height={86} label="instance" />
      <Arrow
        from={{ x: APP_X + 84, y: rowY }}
        to={{ x: CACHE_X - 76, y: rowY }}
        progress={1}
        color={palette.cache}
      />
      <Cache x={CACHE_X} y={rowY} width={150} height={92} label="cache" sublabel="96% hits" />
      <Arrow
        from={{ x: CACHE_X + 84, y: rowY }}
        to={{ x: DB_X - 74, y: rowY }}
        progress={1}
        color={palette.data}
        dashed
      />
      <Database x={DB_X} y={rowY} width={132} height={112} label="links" />
      {generating ? <Packet at={stream.point} size={14} color={palette.packet} trail={22} /> : null}

      {/* ---- the three numbers the rest of this lesson measures ---- */}
      {UNKNOWNS.map((unknown, i) => {
        const x = COL3_X[i] as number;
        return (
          <g key={unknown.key}>
            <Panel x={x} y={318} width={COL3_W} height={162} tone={palette.danger} />
            {/* 24 characters at 19px is the ceiling before the question mark. */}
            <Label x={x + 20} y={350} size={19} weight={700} color={palette.text} anchor="start">
              {unknown.title}
            </Label>
            <text
              x={x + COL3_W - 20}
              y={360}
              textAnchor="end"
              fontSize={38}
              fontWeight={700}
              fill={palette.danger}
              style={{ fontFamily: MONO_STACK }}
              opacity={0.55 + 0.45 * pulse(frame + i * 12, 40)}
            >
              {'?'}
            </text>
            <line
              x1={x + 20}
              y1={376}
              x2={x + COL3_W - 20}
              y2={376}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption
              x={x + 20}
              y={404}
              lines={splitAt(unknown.note, 40)}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Both test shapes, complete, from the first frame. The cue moves the focus
 * ring; before this, the open panel arrived on its own cue and the right half
 * of the frame was dark for five and a half seconds.
 */
const MODELS = [
  {
    key: 'closed',
    title: 'Closed',
    sub: 'a fixed number of users, each waiting for its response',
    rows: [
      ['users', '100, fixed'],
      ['waits for a reply', 'yes'],
      ['at p50 20 ms', '5,000 /s offered'],
      ['at p50 2 s', '50 /s offered'],
    ],
  },
  {
    key: 'open',
    title: 'Open',
    sub: 'a fixed arrival rate, whether or not anything comes back',
    rows: [
      ['arrival rate', '2,000 /s, fixed'],
      ['waits for a reply', 'no'],
      ['at p50 20 ms', '40 in flight'],
      ['at p50 2 s', '4,000 in flight'],
    ],
  },
] as const;

const MODEL_BEATS = [0, 5.5] as const;

const MODEL_BAND = [
  {
    readout: 'closed: 100 users',
    note: [
      'The users slow down exactly as the system does,',
      'offered load falls, and the cliff never arrives.',
    ],
    tone: 'warn' as const,
  },
  {
    readout: 'open: 2,000 /s, fixed',
    note: [
      'Arrivals keep coming at the same rate, so the',
      'backlog is visible and the cliff shows up.',
    ],
    tone: 'ok' as const,
  },
] as const;

function OpenClosedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, MODEL_BEATS);
  const band = MODEL_BAND[index] as (typeof MODEL_BAND)[number];
  const bandTone = band.tone === 'warn' ? palette.warn : palette.ok;
  const panelH = PANEL.bottom - PANEL.top;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="Two ways to drive the test, and only one finds the cliff"
        badge="use the open one"
      />

      {MODELS.map((model, i) => {
        const x = COL2_X[i] as number;
        const cx = x + COL2_W / 2;
        const tone = i === 0 ? palette.warn : palette.ok;
        return (
          <g key={model.key}>
            <Panel x={x} y={PANEL.top} width={COL2_W} height={panelH} tone={tone} />
            <Label x={cx} y={192} size={26} weight={700} color={tone}>
              {model.title}
            </Label>
            <Caption
              x={cx}
              y={220}
              lines={splitAt(model.sub, 42)}
              size={16}
              color={palette.textMuted}
              lineHeight={1.45}
            />

            {/* the shape of the driver, drawn the same way on both sides */}
            <Client
              x={x + 100}
              y={292}
              width={96}
              height={66}
              label={i === 0 ? 'user' : 'arrivals'}
            />
            {/* The system box is 128 wide on the left and 170 on the right, so
                the arrows stop a few pixels short of each one's own edge. */}
            <Arrow
              from={{ x: x + 152, y: i === 0 ? 282 : 292 }}
              to={{ x: x + (i === 0 ? 215 : 194), y: i === 0 ? 282 : 292 }}
              progress={1}
              color={palette.client}
            />
            {i === 0 ? (
              <Arrow
                from={{ x: x + 215, y: 304 }}
                to={{ x: x + 152, y: 304 }}
                progress={1}
                color={palette.border}
              />
            ) : null}
            {i === 0 ? (
              <Server x={x + 285} y={292} width={128} height={66} label="system" />
            ) : (
              <Queue
                x={x + 285}
                y={292}
                width={170}
                height={66}
                slots={5}
                filled={3}
                label="system"
              />
            )}
            <Arrow
              from={{ x: x + (i === 0 ? 353 : 374), y: 292 }}
              to={{ x: x + 420, y: 292 }}
              progress={1}
              color={i === 0 ? palette.border : palette.queue}
            />
            <Label x={x + 490} y={292} size={15} color={palette.textMuted}>
              {i === 0 ? 'then repeat' : 'and again'}
            </Label>

            <line
              x1={x + 24}
              y1={368}
              x2={x + COL2_W - 24}
              y2={368}
              stroke={palette.border}
              strokeWidth={1}
            />

            {/* 17 characters of label, 16 of value, is the ceiling per row. */}
            {model.rows.map((row, r) => {
              const y = 394 + r * 26;
              const measured = r >= 2;
              return (
                <g key={row[0]}>
                  <Label
                    x={x + 24}
                    y={y}
                    size={15}
                    color={palette.textMuted}
                    anchor="start"
                    weight={measured ? 600 : 500}
                  >
                    {row[0] as string}
                  </Label>
                  <text
                    x={x + COL2_W - 24}
                    y={y + 5}
                    textAnchor="end"
                    fontSize={16}
                    fontWeight={measured ? 700 : 500}
                    fill={measured ? tone : palette.text}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {row[1] as string}
                  </text>
                </g>
              );
            })}

            <FocusRing
              x={x}
              y={PANEL.top}
              width={COL2_W}
              height={panelH}
              amount={index === i ? ringAt(frame, MODEL_BEATS[i] as number) : 0}
            />
          </g>
        );
      })}

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The ramp. The six steps are the plan, so all six rows and all six bar
 * outlines are on screen from the first frame; what arrives on each cue is a
 * measurement, which is the one thing in this lesson that genuinely arrives.
 */
const RAMP_BEATS = [0, 5.5, 11.5, 17.5, 23.5] as const;
/** When each row's measurements land, scene-local. */
const ROW_SECONDS = [5.5, 6.6, 7.7, 11.5, 17.5, 23.5] as const;

const RAMP_BAND = [
  {
    readout: 'three numbers, together',
    note: [
      'Completed throughput, the latency percentiles',
      'and the error rate. Any one alone will lie.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: '500 → 1,800 /s',
    note: [
      'Completed matches offered and the percentiles',
      'barely move. All of this is headroom.',
    ],
    tone: 'ok' as const,
  },
  {
    readout: '2,000 /s: the knee',
    note: [
      'Completed stops climbing at 1,975 a second',
      'and the p99 jumps to 5,200 milliseconds.',
    ],
    tone: 'warn' as const,
  },
  {
    readout: '2,400 /s: past it',
    note: ['900 milliseconds at the median, 17% errors,', 'and completed throughput no higher.'],
    tone: 'danger' as const,
  },
  {
    readout: '3,000 /s: the cliff',
    note: ['Completed falls to 1,180 a second. Past the', 'edge, pushing harder gets less done.'],
    tone: 'danger' as const,
  },
] as const;

/** Table geometry, measured off CONTENT.left. */
const TABLE_RIGHT = 672;
/* Mono at 19px is 11.4px a character, so "5,200 ms" is 91px wide and
 * "timeout" 80px. Every column starts at least 18px past the widest value in
 * the column before it — wider than the 14px space inside "3,000 /s", so the
 * last row's two "timeout" cells read as two values and not one. "the cliff"
 * ends near 650, inside TABLE_RIGHT. */
const TABLE_COLS = [
  { key: 'offered', head: 'Offered', x: 80 },
  { key: 'done', head: 'Completed', x: 190 },
  { key: 'p50', head: 'p50', x: 302 },
  { key: 'p99', head: 'p99', x: 404 },
  { key: 'errors', head: 'Errors', x: 516 },
] as const;
const VERDICT_X = 596;

/** Charts, in the column beside the table. */
const CHART_X = 688;
const CHART_W = CONTENT.right - CHART_X;
const PLOT = { left: 772, right: 1184, top: 212, bottom: 320 };
const BARS = { base: 470, height: 74 };

const xForRate = (offered: number): number =>
  PLOT.left + ((offered - 500) / 2500) * (PLOT.right - PLOT.left);
const yForMs = (ms: number): number =>
  PLOT.bottom - ((Math.log10(ms) - 1) / 3) * (PLOT.bottom - PLOT.top);

function RampScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, RAMP_BEATS);
  const band = RAMP_BAND[index] as (typeof RAMP_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const measuredCount = ROW_SECONDS.filter((at) => seconds >= at).length;
  const measured = STEPS.slice(0, measuredCount);
  const current = measuredCount > 0 ? (STEPS[measuredCount - 1] as Step) : null;
  /* The last two steps have no measured p99: the client gives up at eight
   * seconds, so those requests never came back. They are pegged at the top
   * gridline and drawn hollow, so the curve is not read as topping out at a
   * measured ten seconds. */
  const points = measured.map((s) => ({
    x: xForRate(s.offered),
    y: yForMs(s.p99ms),
    pegged: s.p99 === 'timeout',
  }));
  const ceiling = progress(frame, 11.5 * FPS, 16, easeInOut);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="One run, a fixed arrival rate, stepped up until it stops"
        badge={current ? `${current.offered.toLocaleString('en-US')} /s offered` : 'six steps'}
        tone={current?.bad ? palette.danger : undefined}
      />

      {/* ---- the table: six planned steps, filling in as they are measured ---- */}
      {TABLE_COLS.map((col) => (
        <Label key={col.key} x={col.x} y={170} size={14} color={palette.textMuted} anchor="start">
          {col.head}
        </Label>
      ))}
      <Label x={VERDICT_X} y={170} size={14} color={palette.textMuted} anchor="start">
        {'Verdict'}
      </Label>
      <line
        x1={CONTENT.left}
        y1={184}
        x2={TABLE_RIGHT}
        y2={184}
        stroke={palette.border}
        strokeWidth={1.5}
      />

      {STEPS.map((step, i) => {
        const y = 200 + i * 50;
        const isMeasured = i < measuredCount;
        const tone = step.bad ? palette.danger : palette.text;
        const values = [
          `${step.offered.toLocaleString('en-US')} /s`,
          isMeasured ? `${step.done.toLocaleString('en-US')} /s` : '—',
          isMeasured ? step.p50 : '—',
          isMeasured ? step.p99 : '—',
          isMeasured ? step.errors : '—',
        ];
        return (
          <g key={step.offered}>
            <rect
              x={CONTENT.left}
              y={y}
              width={TABLE_RIGHT - CONTENT.left}
              height={44}
              rx={8}
              fill={isMeasured && step.bad ? withAlpha(palette.danger, 0.13) : palette.surface}
              stroke={palette.border}
              strokeWidth={1}
            />
            {TABLE_COLS.map((col, c) => (
              <text
                key={col.key}
                x={col.x}
                y={y + 29}
                fontSize={19}
                fontWeight={c === 0 ? 700 : 500}
                fill={
                  c === 0
                    ? palette.textMuted
                    : isMeasured
                      ? tone
                      : withAlpha(palette.textMuted, 0.5)
                }
                style={{ fontFamily: MONO_STACK }}
              >
                {values[c] as string}
              </text>
            ))}
            {isMeasured ? (
              <Label
                x={VERDICT_X}
                y={y + 22}
                size={14}
                weight={650}
                color={step.bad ? palette.danger : palette.ok}
                anchor="start"
              >
                {step.verdict}
              </Label>
            ) : null}
            <FocusRing
              x={CONTENT.left}
              y={y}
              width={TABLE_RIGHT - CONTENT.left}
              height={44}
              amount={measuredCount === i + 1 ? ringAt(frame, ROW_SECONDS[i] as number) : 0}
            />
          </g>
        );
      })}

      {/* ---- p99 against offered rate ---- */}
      <Panel x={CHART_X} y={PANEL.top} width={CHART_W} height={182} />
      <Label x={CHART_X + CHART_W / 2} y={184} size={15} color={palette.textMuted}>
        {'p99 latency, log scale'}
      </Label>
      {[
        { ms: 10, text: '10 ms' },
        { ms: 100, text: '100 ms' },
        { ms: 1000, text: '1 s' },
        { ms: 10000, text: '10 s' },
      ].map((tick) => (
        <g key={tick.text}>
          <line
            x1={PLOT.left}
            y1={yForMs(tick.ms)}
            x2={PLOT.right}
            y2={yForMs(tick.ms)}
            stroke={palette.grid}
            strokeWidth={1.5}
          />
          <Label
            x={PLOT.left - 10}
            y={yForMs(tick.ms)}
            size={11}
            color={palette.textMuted}
            anchor="end"
          >
            {tick.text}
          </Label>
        </g>
      ))}
      {/* the planned steps, as guides, from the first frame */}
      {STEPS.map((step) => (
        <line
          key={step.offered}
          x1={xForRate(step.offered)}
          y1={PLOT.top}
          x2={xForRate(step.offered)}
          y2={PLOT.bottom}
          stroke={palette.grid}
          strokeWidth={1}
        />
      ))}
      {points.length > 1 ? (
        <polyline
          points={points.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke={palette.danger}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {points.map((p) =>
        p.pegged ? (
          <circle
            key={p.x}
            cx={p.x}
            cy={p.y}
            r={5.5}
            fill={palette.surface}
            stroke={palette.danger}
            strokeWidth={2.5}
          />
        ) : (
          <circle key={p.x} cx={p.x} cy={p.y} r={5.5} fill={palette.danger} />
        ),
      )}
      {points.some((p) => p.pegged) ? (
        <g>
          <circle
            cx={1062}
            cy={184}
            r={5.5}
            fill={palette.surface}
            stroke={palette.danger}
            strokeWidth={2.5}
          />
          {/* 16 characters at 12px, ending clear of the panel edge at 1216. */}
          <Label x={1076} y={184} size={12} color={palette.textMuted} anchor="start">
            {'no p99 came back'}
          </Label>
        </g>
      ) : null}

      {/* ---- offered against completed ---- */}
      <Panel x={CHART_X} y={352} width={CHART_W} height={PANEL.bottom - 352} />
      <Label x={CHART_X + 18} y={376} size={15} color={palette.textMuted} anchor="start">
        {'Offered against completed'}
      </Label>
      <rect
        x={956}
        y={368}
        width={14}
        height={13}
        rx={3}
        fill="none"
        stroke={palette.textMuted}
        strokeWidth={1.2}
      />
      <Label x={976} y={375} size={12} color={palette.textMuted} anchor="start">
        {'offered'}
      </Label>
      <rect x={1056} y={368} width={14} height={13} rx={3} fill={withAlpha(palette.ok, 0.75)} />
      <Label x={1076} y={375} size={12} color={palette.textMuted} anchor="start">
        {'completed'}
      </Label>
      {STEPS.map((step, i) => {
        const cx = xForRate(step.offered);
        const offeredH = (step.offered / 3000) * BARS.height;
        const isMeasured = i < measuredCount;
        const doneH = isMeasured ? (step.done / 3000) * BARS.height : 0;
        return (
          <g key={step.offered}>
            <rect
              x={cx - 13}
              y={BARS.base - offeredH}
              width={26}
              height={offeredH}
              rx={3}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            {/* Completed is one colour whatever the step did, because the
                legend promises one colour for it; the story here is the gap
                between the outline and the fill, not the fill's hue. */}
            {doneH > 0 ? (
              <rect
                x={cx - 13}
                y={BARS.base - doneH}
                width={26}
                height={doneH}
                rx={3}
                fill={withAlpha(palette.ok, 0.78)}
              />
            ) : null}
          </g>
        );
      })}
      <line
        x1={PLOT.left - 40}
        y1={BARS.base}
        x2={PLOT.right + 16}
        y2={BARS.base}
        stroke={palette.border}
        strokeWidth={2}
      />
      <line
        x1={PLOT.left - 32}
        y1={BARS.base - (BEST_DONE / 3000) * BARS.height}
        x2={PLOT.right + 16}
        y2={BARS.base - (BEST_DONE / 3000) * BARS.height}
        stroke={palette.warn}
        strokeWidth={1.5}
        opacity={ceiling * 0.8}
      />
      <Label
        x={PLOT.left - 28}
        y={BARS.base - (BEST_DONE / 3000) * BARS.height - 17}
        size={11}
        color={palette.warn}
        anchor="start"
        opacity={ceiling}
      >
        {'completed stops here'}
      </Label>
      <Label x={CHART_X + 18} y={490} size={12} color={palette.textMuted} anchor="start">
        {'offered rate, 500 to 3,000 a second'}
      </Label>

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Both sides of capacity, side by side, complete from the first frame. The
 * arithmetic is held at rest until its cue rather than appearing on it.
 */
const QUEUE_SIDES = [
  {
    key: 'below',
    title: 'Below capacity',
    sub: 'arrivals clear before the next ones land',
    filled: 1,
    sum: '1,975 /s × 22 ms = 43',
    /* Two lines at 46 characters. A third would land under the readout band. */
    note: 'Forty-three requests inside the system at once, and the queue empties between arrivals.',
  },
  {
    key: 'above',
    title: 'Above capacity',
    sub: 'arrivals land faster than they clear',
    filled: 5,
    sum: '1,975 /s × 5 s = 9,875',
    note: 'Nearly ten thousand waiting at once, each one holding a connection and some memory.',
  },
] as const;

const QUEUE_BEATS = [0, 6] as const;

const QUEUE_BAND = [
  {
    readout: 'the queue decides',
    note: ['Below capacity it empties between arrivals.', 'Above it, it only ever grows.'],
    tone: 'accent' as const,
  },
  {
    readout: '43 → 9,875 in flight',
    note: [
      'In flight is arrival rate times time inside.',
      'The rate did not change. The time did.',
    ],
    tone: 'danger' as const,
  },
] as const;

function QueueingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, QUEUE_BEATS);
  const band = QUEUE_BAND[index] as (typeof QUEUE_BAND)[number];
  const bandTone = band.tone === 'danger' ? palette.danger : palette.accent;
  const panelH = PANEL.bottom - PANEL.top;
  const maths = held(frame, 6, 0.45, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="What the queue does on either side of capacity"
        badge="one instance, about 2,000 /s"
      />

      {QUEUE_SIDES.map((side, i) => {
        const x = COL2_X[i] as number;
        const cx = x + COL2_W / 2;
        const tone = i === 0 ? palette.ok : palette.danger;
        return (
          <g key={side.key}>
            <Panel x={x} y={PANEL.top} width={COL2_W} height={panelH} tone={tone} />
            <Label x={cx} y={192} size={26} weight={700} color={tone}>
              {side.title}
            </Label>
            <Label x={cx} y={222} size={16} color={palette.textMuted}>
              {side.sub}
            </Label>

            <Client x={x + 100} y={292} width={96} height={66} label="arrivals" />
            <Arrow
              from={{ x: x + 152, y: 292 }}
              to={{ x: x + 196, y: 292 }}
              progress={1}
              color={palette.client}
            />
            {/* Same height as the boxes either side, so the three labels under
                them sit on one line. */}
            <Queue
              x={x + 285}
              y={292}
              width={170}
              height={66}
              slots={5}
              filled={side.filled}
              label="waiting"
              status={i === 0 ? 'ok' : 'danger'}
            />
            <Arrow
              from={{ x: x + 374, y: 292 }}
              to={{ x: x + 416, y: 292 }}
              progress={1}
              color={palette.compute}
            />
            <Server
              x={x + 478}
              y={292}
              width={120}
              height={66}
              label="instance"
              status={i === 0 ? 'ok' : 'danger'}
            />

            <line
              x1={x + 24}
              y1={368}
              x2={x + COL2_W - 24}
              y2={368}
              stroke={palette.border}
              strokeWidth={1}
            />
            <g opacity={maths}>
              <Label x={cx} y={392} size={14} color={palette.textMuted}>
                {'in flight  =  arrival rate  ×  time inside'}
              </Label>
              {/* 24 characters at 24px mono is the ceiling across this panel. */}
              <text
                x={cx}
                y={438}
                textAnchor="middle"
                fontSize={24}
                fontWeight={700}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {side.sum}
              </text>
            </g>
            <Caption
              x={cx}
              y={464}
              lines={splitAt(side.note, 46)}
              size={15}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Three resources, compared. All three cards are up from the first frame —
 * revealed one at a time, this scene opened on a single card in a corner under
 * a heading that promised a comparison, with 85% of the frame empty.
 */
const RESOURCES = [
  {
    key: 'database',
    title: 'Database',
    lines: ['CPU 12%', 'pool 2 of 10 in use', 'no wait for a connection'],
    verdict: 'not the bottleneck',
    at: 0,
    guilty: false,
  },
  {
    key: 'cache',
    title: 'Cache',
    lines: ['hit rate 96%', 'sub-millisecond reads', 'unbothered throughout'],
    verdict: 'not the bottleneck',
    at: 6,
    guilty: false,
  },
  {
    key: 'app',
    title: 'App instance',
    lines: ['CPU 100%', 'pinned for the whole step', 'everything waiting on it'],
    verdict: 'the bottleneck',
    at: 12,
    guilty: true,
  },
] as const;

const BOTTLENECK_BEATS = [0, 6, 12, 18] as const;
const CONFIRM_SECONDS = 18;

const BOTTLENECK_BAND = [
  {
    readout: 'CPU 12%',
    note: [
      'The database was everybody\u2019s first guess,',
      'and it was twelve percent busy throughout.',
    ],
    tone: 'data' as const,
  },
  {
    readout: '2 of 10 connections',
    note: ['No wait for a pool connection, and the cache', 'still answering 96% of reads.'],
    tone: 'cache' as const,
  },
  {
    readout: 'CPU 100%',
    note: ['The app instance was pinned for the whole', 'step. Everything else was waiting on it.'],
    tone: 'danger' as const,
  },
  {
    readout: '1,975 → 3,900 /s',
    note: ['Two instances, nothing else changed, and', 'capacity nearly doubled. Confirmed.'],
    tone: 'ok' as const,
  },
] as const;

/** The confirmation block under the three cards, and the throughput bars in
 *  its right half. The track stops at 1,060 so the readout beside it clears
 *  both the track and the panel's right edge. */
const LOWER = { top: 338, height: PANEL.bottom - 338 };
const BAR = { x: 790, width: 270, scale: 4500 };

function BottleneckScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, BOTTLENECK_BEATS);
  const band = BOTTLENECK_BAND[index] as (typeof BOTTLENECK_BAND)[number];
  const bandTone =
    band.tone === 'data'
      ? palette.data
      : band.tone === 'cache'
        ? palette.cache
        : band.tone === 'danger'
          ? palette.danger
          : palette.ok;

  const confirm = held(frame, CONFIRM_SECONDS, 0.35, 16);
  const confirmed = seconds >= CONFIRM_SECONDS;
  const after = confirmed
    ? Math.round(countUp(frame, CONFIRM_SECONDS * FPS + 8, 26, 3900) / 10) * 10
    : 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader heading="Everyone guessed the database" badge="read at the 2,400 /s step" />

      {RESOURCES.map((resource, i) => {
        const x = COL3_X[i] as number;
        const tone = i === 0 ? palette.data : i === 1 ? palette.cache : palette.danger;
        return (
          <g key={resource.key}>
            <Panel x={x} y={PANEL.top} width={COL3_W} height={168} tone={tone} />
            <Label x={x + COL3_W / 2} y={194} size={23} weight={700} color={tone}>
              {resource.title}
            </Label>
            <Caption
              x={x + COL3_W / 2}
              y={228}
              lines={[...resource.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.5}
            />
            <g opacity={held(frame, resource.at, 0.4, 16)}>
              <rect
                x={x + 20}
                y={292}
                width={COL3_W - 40}
                height={26}
                rx={7}
                fill={withAlpha(tone, resource.guilty ? 0.2 : 0.12)}
                opacity={resource.guilty ? 0.6 + 0.4 * pulse(Math.max(0, frame - 12 * FPS), 36) : 1}
              />
              {/* 20 characters at 14px is the ceiling inside this chip. */}
              <Label x={x + COL3_W / 2} y={305} size={14} weight={700} color={tone}>
                {resource.verdict}
              </Label>
            </g>
            <FocusRing
              x={x}
              y={PANEL.top}
              width={COL3_W}
              height={168}
              amount={index === i ? ringAt(frame, resource.at) : 0}
            />
          </g>
        );
      })}

      {/* ---- the confirmation: change one thing and measure again ---- */}
      <Panel x={COL2_X[0] as number} y={LOWER.top} width={COL2_W} height={LOWER.height} />
      <Label x={CONTENT.left + 22} y={358} size={15} color={palette.textMuted} anchor="start">
        {'Two instances, nothing else changed'}
      </Label>
      {/* A Server draws three vent lines from 30px below its top edge, so
          anything shorter than about 55px spills them out of its own box. The
          labels sit beside these two rather than under them, to keep the
          second one clear of the readout band. */}
      <LoadBalancer x={160} y={433} width={88} height={62} label="router" />
      <Arrow from={{ x: 206, y: 418 }} to={{ x: 290, y: 400 }} progress={1} color={palette.route} />
      <Arrow
        from={{ x: 206, y: 448 }}
        to={{ x: 290, y: 466 }}
        progress={1}
        color={palette.route}
        opacity={confirm}
      />
      <Server x={360} y={400} width={130} height={58} />
      <Label x={436} y={400} size={15} color={palette.text} anchor="start">
        {'instance 1'}
      </Label>
      <g opacity={confirm}>
        <Server x={360} y={466} width={130} height={58} />
        <Label x={436} y={466} size={15} color={palette.text} anchor="start">
          {'instance 2'}
        </Label>
      </g>

      <Panel x={COL2_X[1] as number} y={LOWER.top} width={COL2_W} height={LOWER.height} />
      {/* Not "at the same offered rate": 1,975 is the most this system ever
          completed, read at the 2,000 /s step, while the header badge and the
          three cards above are read at 2,400 /s. Capacity is the honest word
          for both bars, and it is the word the narration uses. */}
      <Label x={668} y={358} size={15} color={palette.textMuted} anchor="start">
        {'Capacity, one instance against two'}
      </Label>
      {[
        { key: 'one', label: 'one instance', y: 386, value: 1975, text: '1,975 /s', live: true },
        {
          key: 'two',
          label: 'two instances',
          y: 438,
          value: after,
          text: confirmed ? `${after.toLocaleString('en-US')} /s` : '—',
          live: confirmed,
        },
      ].map((row) => {
        const width = (row.value / BAR.scale) * BAR.width;
        return (
          <g key={row.key}>
            <Label x={BAR.x - 14} y={row.y + 14} size={15} color={palette.textMuted} anchor="end">
              {row.label}
            </Label>
            <rect
              x={BAR.x}
              y={row.y}
              width={BAR.width}
              height={28}
              rx={6}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            {width > 1 ? (
              <rect
                x={BAR.x}
                y={row.y}
                width={width}
                height={28}
                rx={6}
                fill={withAlpha(palette.ok, row.key === 'one' ? 0.55 : 0.8)}
              />
            ) : null}
            <text
              x={BAR.x + BAR.width + 14}
              y={row.y + 20}
              fontSize={16}
              fontWeight={700}
              fill={row.live ? palette.ok : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.text}
            </text>
          </g>
        );
      })}
      <FocusRing
        x={COL2_X[1] as number}
        y={LOWER.top}
        width={COL2_W}
        height={LOWER.height}
        amount={index === 3 ? confirm : 0}
      />

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * A hundred requests, and where they actually landed. The grid used to build
 * itself over the scene's first second and a half, so the scene opened on a
 * black frame; it is complete at frame 0 now and the cue moves the emphasis to
 * the mean, which sits in the gap the picture already shows.
 */
const GRID = { cell: 36, gap: 9, cols: 25, rows: 4, top: PANEL.top };
const GRID_X = (WIDTH - (GRID.cols * GRID.cell + (GRID.cols - 1) * GRID.gap)) / 2;
const SLOW_REQUESTS = new Set([38, 71]);

const AXIS = { y: 470, left: CONTENT.left + 76, right: CONTENT.right - 66 };
const xForLatency = (ms: number): number =>
  AXIS.left + ((Math.log10(ms) - 1) / 3) * (AXIS.right - AXIS.left);

const AVERAGE_BEATS = [0, 6] as const;

const AVERAGE_BAND = [
  {
    readout: '98 fast, 2 slow',
    note: [
      'Ninety-eight percent came back in about',
      'twenty-two milliseconds. Two percent did not.',
    ],
    tone: 'ok' as const,
  },
  {
    readout: 'the mean: 120 ms',
    note: [
      'A number no request experienced. It sits in',
      'the gap between the fast group and the slow.',
    ],
    tone: 'warn' as const,
  },
] as const;

function AverageScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, AVERAGE_BEATS);
  const band = AVERAGE_BAND[index] as (typeof AVERAGE_BAND)[number];
  const bandTone = band.tone === 'warn' ? palette.warn : palette.ok;

  const meanX = xForLatency(120);
  const fastX = xForLatency(22);
  const slowX = xForLatency(5200);
  const mean = held(frame, 6, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="One hundred requests, one step of the ramp"
        badge="p50 22 ms · p99 5,200 ms"
      />

      {/* ---- the hundred, complete from the first frame ---- */}
      {Array.from({ length: 100 }, (_, i) => {
        const slow = SLOW_REQUESTS.has(i);
        return (
          <rect
            key={i}
            x={GRID_X + (i % GRID.cols) * (GRID.cell + GRID.gap)}
            y={GRID.top + Math.floor(i / GRID.cols) * (GRID.cell + GRID.gap)}
            width={GRID.cell}
            height={GRID.cell}
            rx={7}
            fill={slow ? palette.danger : withAlpha(palette.ok, 0.7)}
            stroke={slow ? palette.danger : palette.ok}
            strokeWidth={1.5}
            opacity={slow ? 0.6 + 0.4 * pulse(frame, 38) : 1}
          />
        );
      })}

      {/* ---- and where they landed ---- */}
      <Panel x={CONTENT.left} y={342} width={FULL_W} height={PANEL.bottom - 342} />
      <Label x={CONTENT.left + 22} y={366} size={15} color={palette.textMuted} anchor="start">
        {'Where those hundred requests actually landed'}
      </Label>
      <line
        x1={AXIS.left}
        y1={AXIS.y}
        x2={AXIS.right}
        y2={AXIS.y}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {[
        { ms: 10, text: '10 ms' },
        { ms: 100, text: '100 ms' },
        { ms: 1000, text: '1 s' },
        { ms: 10000, text: '10 s' },
      ].map((tick) => (
        <g key={tick.text}>
          <line
            x1={xForLatency(tick.ms)}
            y1={AXIS.y}
            x2={xForLatency(tick.ms)}
            y2={AXIS.y + 7}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label x={xForLatency(tick.ms)} y={AXIS.y + 20} size={12} color={palette.textMuted}>
            {tick.text}
          </Label>
        </g>
      ))}

      {/* 98 of them, piled on 22 milliseconds */}
      {Array.from({ length: 98 }, (_, i) => (
        <circle
          key={i}
          cx={fastX - 55.9 + (i % 14) * 8.6}
          cy={408.4 + Math.floor(i / 14) * 8.6}
          r={3.3}
          fill={withAlpha(palette.ok, 0.85)}
        />
      ))}
      <Label x={fastX} y={392} size={13} color={palette.ok}>
        {'98 requests at about 22 ms'}
      </Label>

      {/* and two of them, five seconds away */}
      {[0, 1].map((i) => (
        <circle key={i} cx={slowX} cy={451.4 + i * 8.6} r={3.3} fill={palette.danger} />
      ))}
      <Label x={slowX} y={430} size={13} color={palette.danger}>
        {'2 requests over 5 seconds'}
      </Label>

      {/* the mean, in the gap between them */}
      <g opacity={mean}>
        <line x1={meanX} y1={AXIS.y} x2={meanX} y2={398} stroke={palette.warn} strokeWidth={2} />
        <circle cx={meanX} cy={398} r={4.5} fill={palette.warn} />
        <Caption
          x={meanX + 14}
          y={392}
          lines={['the mean, 120 ms', 'nothing landed here']}
          size={13}
          anchor="start"
          color={palette.warn}
          lineHeight={1.5}
        />
      </g>

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7
 * The same failure, from the only seat that matters. The three beats are drawn
 * at rest from the first frame and brought forward one at a time.
 */
const USER_BEATS = [0, 4.6] as const;

/** The client window is 128 tall centred on 250, and the Client primitive
 *  draws its two content rules down to y=236, so the status glyph — spinner
 *  first, then the error — is centred in the clear band between 236 and the
 *  window's bottom edge at 314. A 26px arc centred any higher crosses them. */
const STATUS_Y = 274;

const USER_STEPS = [
  {
    key: 'spinner',
    title: '0 s — a spinner',
    note: 'The request has not failed. It is in a queue thousands deep.',
    at: 0,
  },
  {
    key: 'error',
    title: 'About 8 s — an error',
    note: 'The client gave up. The server is still working on it.',
    at: 2.6,
  },
  {
    key: 'reload',
    title: 'Then — a reload',
    note: 'One more arrival, at the moment there is least capacity.',
    at: 4.6,
  },
] as const;

const USER_BAND = [
  {
    readout: 'the spinner is the p99',
    note: [
      'The request has not failed and has not come',
      'back. It is waiting behind everything else.',
    ],
    tone: 'warn' as const,
  },
  {
    readout: 'nobody experiences an average',
    note: [
      'A retry is indistinguishable from new traffic,',
      'and it lands when there is least capacity.',
    ],
    tone: 'accent' as const,
  },
] as const;

function UserScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, USER_BEATS);
  const band = USER_BAND[index] as (typeof USER_BAND)[number];
  const bandTone = band.tone === 'warn' ? palette.warn : palette.accent;

  const ERROR = 2.6 * FPS;
  const RELOAD = 4.6 * FPS;
  const reload = held(frame, 4.6, 0, 12);
  const retry = packetTravel(frame, RELOAD + 10, 30, [
    { x: 372, y: 280 },
    { x: 918, y: 280 },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <SceneHeader
        heading="To one person, past the edge"
        badge="17% of 2,400 /s is 408 errors a second"
        tone={palette.danger}
      />

      <Panel x={CONTENT.left} y={PANEL.top} width={FULL_W} height={214} />
      <Client x={280} y={250} width={168} height={128} label="one person" />
      {frame < ERROR ? (
        <g transform={`translate(280 ${STATUS_Y}) rotate(${(frame * 7) % 360})`}>
          <path
            d="M 0 -26 A 26 26 0 1 1 -26 0"
            fill="none"
            stroke={palette.textMuted}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
      ) : (
        <Label x={280} y={STATUS_Y} size={34} weight={700} color={palette.danger}>
          {'error'}
        </Label>
      )}
      <Server
        x={1000}
        y={250}
        width={150}
        height={104}
        label="instance"
        sublabel="past its capacity"
        status="danger"
      />
      <Arrow
        from={{ x: 372, y: 224 }}
        to={{ x: 918, y: 224 }}
        progress={1}
        color={palette.textMuted}
        opacity={0.6}
        label="the request they are still waiting on"
        labelOffset={-14}
      />
      <g opacity={reload}>
        <Arrow
          from={{ x: 372, y: 280 }}
          to={{ x: 918, y: 280 }}
          progress={1}
          color={palette.danger}
          width={2.4}
          label="reload"
          labelOffset={24}
        />
        {retry.visible ? (
          <Packet at={retry.point} size={15} color={palette.danger} trail={20} />
        ) : null}
      </g>

      {USER_STEPS.map((step, i) => {
        const x = COL3_X[i] as number;
        return (
          <g key={step.key} opacity={held(frame, step.at, 0.4, 16)}>
            <Panel
              x={x}
              y={386}
              width={COL3_W}
              height={114}
              tone={i === 2 ? palette.danger : palette.warn}
            />
            {/* 24 characters at 17px is the ceiling across this chip. */}
            <Label x={x + 20} y={418} size={17} weight={700} color={palette.text} anchor="start">
              {step.title}
            </Label>
            <Caption
              x={x + 20}
              y={448}
              lines={splitAt(step.note, 42)}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <ReadoutBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

export default function WatchItFallOver() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.6} name="unknown">
        <UnknownScene />
      </Scene>

      <Scene from={13} durationInSeconds={11} name="open-vs-closed">
        <OpenClosedScene />
      </Scene>

      <Scene from={24} durationInSeconds={29.5} name="ramp">
        <RampScene />
      </Scene>

      <Scene from={53.5} durationInSeconds={12.5} name="queueing">
        <QueueingScene />
      </Scene>

      <Scene from={66} durationInSeconds={24} name="bottleneck">
        <BottleneckScene />
      </Scene>

      <Scene from={90} durationInSeconds={11.5} name="average">
        <AverageScene />
      </Scene>

      <Scene from={101.5} durationInSeconds={7.7} name="user">
        <UserScene />
      </Scene>
    </LessonVideo>
  );
}
