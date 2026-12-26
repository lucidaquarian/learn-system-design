import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
  easeOutCubic,
  heldEmphasis,
  linear,
  packetTravel,
  progress,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Where Systems Break: Reading for Bottlenecks';
export const durationInFrames = narrationDuration(cues);
export { cues };

const SCENE = {
  pipeline: 2.4,
  resources: 22,
  configured: 40.5,
  queueing: 46,
  second: 62,
  thumb: 73.5,
  close: 79,
} as const;

/* -------------------------------------------------------------- scaffolding
 * One frame shape for every scene, positioned against CONTENT so nothing is
 * laid out from a hardcoded top edge: heading, a rule that spans the content
 * width, a body that runs to BODY_BOTTOM, and a full-width band underneath.
 * The band carries the beat's readout, which is what lets a scene change what
 * it says without redrawing the picture above it.
 */
const HEAD_Y = CONTENT.top + 22; // 78
const RULE_Y = CONTENT.top + 48; // 104
const BODY_TOP = CONTENT.top + 68; // 124
const BODY_BOTTOM = 508;
const BAND_TOP = 528;
const BAND_H = 68; // bottom edge 596, clear of CONTENT.bottom at 600
const BODY_W = CONTENT.right - CONTENT.left;

const at = (seconds: number) => Math.round(seconds * FPS);

/** Which beat of a scene is running, from scene-local seconds. */
const beatIndex = (frame: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, t, i) => (frame >= at(t) ? i : best), 0);

/** On screen from the scene's first frame, foregrounded on its cue (D-029). */
const held = (frame: number, cueSeconds: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, at(cueSeconds), rest, duration);

/**
 * Emphasis that rises on one beat and falls on the next, so a focus walking a
 * finished set never snaps. `to === null` holds it to the end of the scene.
 */
const focus = (
  frame: number,
  from: number,
  to: number | null,
  rest = 0.5,
  duration = 12,
): number => {
  const up = progress(frame, at(from), duration, easeOutCubic);
  const down = to === null ? 0 : progress(frame, at(to), duration, easeOutCubic);
  return rest + (1 - rest) * Math.max(0, up - down);
};

/**
 * A node's label drawn outside the primitive. `Database`'s focus ring ends ten
 * pixels above the baseline of the label the primitive draws for itself, so a
 * highlighted cylinder has its ring struck through its own name. Both
 * cylinders in this lesson are highlighted, so both take their label from here
 * instead, clear of the ring. Same type as the primitive's: 15px, weight 600,
 * body colour, baseline at `y`.
 */
function NodeLabel({
  x,
  y,
  children,
  dimmed = false,
}: {
  x: number;
  y: number;
  children: string;
  dimmed?: boolean;
}) {
  const palette = usePalette();
  return (
    <Label
      x={x}
      y={y}
      size={15}
      weight={600}
      baseline="auto"
      color={palette.text}
      opacity={dimmed ? 0.32 : 1}
    >
      {children}
    </Label>
  );
}

function SceneFrame({ heading, children }: { heading: string; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={22} color={palette.textMuted}>
        {heading}
      </Label>
      <line
        x1={CONTENT.left}
        y1={RULE_Y}
        x2={CONTENT.right}
        y2={RULE_Y}
        stroke={palette.border}
        strokeWidth={2}
      />
      {children}
    </Stage>
  );
}

interface BeatBand {
  readout: string;
  note: readonly string[];
  tone: 'accent' | 'ok' | 'warn' | 'danger';
}

/**
 * The band at the foot of every scene. The readout is mono and sits left; the
 * note is two right-aligned lines. 24 characters is the ceiling on the readout
 * and 50 on a note line before the two columns meet.
 */
function Band({ band }: { band: BeatBand }) {
  const palette = usePalette();
  const tone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={BODY_W}
        height={BAND_H}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 22}
        y={BAND_TOP + BAND_H / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {band.readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 26}
        lines={[...band.note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One picture across four beats: a fast stage feeding a slow one, the queue
 * that forms between them, and the fast stage looking unbothered.
 *
 * Everything is drawn at frame 0 — the nodes, both arrows' worth of flow, the
 * three rate readouts and the per-stage notes. The beats change the picture by
 * filling the queue, turning the database over to danger and moving the
 * emphasis, never by adding an element to an empty region.
 */
const PIPE_BEATS = [0, 4.6, 9.6, 14.6] as const;

const PIPE_BAND: readonly BeatBand[] = [
  {
    readout: 'the narrowest point',
    note: ['Everything upstream can only go as fast', 'as the slowest stage drains.'],
    tone: 'accent',
  },
  {
    readout: '2,000 in, 500 out',
    note: [
      'Two thousand arrive each second, five hundred',
      'are served. The other fifteen hundred wait.',
    ],
    tone: 'warn',
  },
  {
    readout: 'find the queue',
    note: [
      'A queue forms immediately upstream of the thing',
      'that is too slow, so it is a pointer.',
    ],
    tone: 'warn',
  },
  {
    // Names the box the frame shows at 12%, rather than "the constraint":
    // the constraint in this picture is the database, and it reads 100%.
    readout: 'CPU 12%, blocked',
    note: [
      'The application reads 12% CPU. It is not resting,',
      'it is blocked — and blocked looks like relaxed.',
    ],
    tone: 'danger',
  },
];

/** Readouts across the top. Tone is the course's semantic set, not decoration. */
const RATES = [
  { value: '2,000 / s', label: 'offered by clients', tone: 'accent' as const, cue: 4.6 },
  { value: '500 / s', label: 'served by the system', tone: 'danger' as const, cue: 4.6 },
  { value: '+1,500 / s', label: 'backing up', tone: 'warn' as const, cue: 9.6 },
];

const PIPE_Y = 306;
/** Centre x, half-width and the two note lines for each stage of the path. */
const STAGES = [
  { x: 165, note: ['retries queue work', 'outside the system'], cue: 4.6 },
  { x: 460, note: ['capacity 2,000 / s', 'CPU 12% — blocked, not resting'], cue: 14.6 },
  { x: 752, note: ['2,000 / s in, 500 / s out', 'backlog grows 1,500 / s'], cue: 9.6 },
  { x: 1065, note: ['capacity 500 / s', '100% busy — the constraint'], cue: 9.6 },
];

function PipelineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, PIPE_BEATS);
  const band = PIPE_BAND[index] as BeatBand;

  // Three readouts assert a backlog from the 4.6s beat onward — the band note
  // ("the other fifteen hundred wait"), the "+1,500 / s backing up" panel above
  // the queue and the stage note below it — so the box labelled "waiting"
  // carries depth from the scene's first frame and then fills under them,
  // rather than standing empty while all three say it is not. Linear: a queue
  // growing at a flat 1,500 / s grows at a flat rate. Two slots at the start,
  // full by the beat that says to go and find it.
  const backlog = 0.4 + 0.6 * progress(frame, at(4.6), 150);
  const filled = Math.round(backlog * 5);
  // The constraint turns over on its own beat. The cylinder is drawn complete
  // from frame 0; this is emphasis moving, not an element arriving.
  const strain = progress(frame, at(9.6), 38, easeOutCubic);
  const idle = progress(frame, at(14.6), 16, easeOutCubic);

  const legs: Record<string, Point[]> = {
    in: [
      { x: 245, y: PIPE_Y },
      { x: 355, y: PIPE_Y },
    ],
    mid: [
      { x: 565, y: PIPE_Y },
      { x: 652, y: PIPE_Y },
    ],
    out: [
      { x: 852, y: PIPE_Y },
      { x: 980, y: PIPE_Y },
    ],
  };

  /** A packet looping its leg, so two rates read as two rates. */
  const flow = (path: Point[], period: number, offset: number) =>
    packetTravel((frame + offset) % period, 0, period, path, linear).point;

  return (
    <SceneFrame heading="The narrowest point sets the pace">
      {/* ---- what is going in, what is coming out, what is piling up ---- */}
      {RATES.map((rate, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          rate.tone === 'danger'
            ? palette.danger
            : rate.tone === 'warn'
              ? palette.warn
              : palette.accent;
        return (
          <g key={rate.label} opacity={held(frame, rate.cue, 0.5)}>
            <rect
              x={x}
              y={BODY_TOP}
              width={w}
              height={62}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={BODY_TOP} width={4} height={62} rx={2} fill={tone} />
            <text
              x={x + 20}
              y={BODY_TOP + 41}
              fontSize={30}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {rate.value}
            </text>
            <Label
              x={x + w - 20}
              y={BODY_TOP + 33}
              size={16}
              anchor="end"
              color={palette.textMuted}
            >
              {rate.label}
            </Label>
          </g>
        );
      })}

      {/* ---- the path itself ---- */}
      <Arrow from={legs.in![0]!} to={legs.in![1]!} color={palette.border} width={2.5} />
      <Arrow from={legs.mid![0]!} to={legs.mid![1]!} color={palette.border} width={2.5} />
      <Arrow from={legs.out![0]!} to={legs.out![1]!} color={palette.border} width={2.5} />

      <Client x={165} y={PIPE_Y} width={160} height={120} label="clients" />
      <Server
        x={460}
        y={PIPE_Y}
        width={210}
        height={130}
        label="application"
        status={idle > 0.5 ? 'ok' : undefined}
      />
      <Queue
        x={752}
        y={PIPE_Y}
        width={200}
        height={96}
        filled={filled}
        label="waiting"
        highlight={strain * (0.4 + 0.6 * pulse(frame, 32))}
      />
      {/* Label drawn below, not by the primitive: see NodeLabel. The ring ends
          at PIPE_Y + 94; this baseline is eight pixels clear of it. */}
      <Database
        x={1065}
        y={PIPE_Y}
        width={170}
        height={170}
        color={strain > 0.5 ? palette.danger : palette.data}
        status={strain > 0.5 ? 'danger' : undefined}
        highlight={strain}
      />
      <NodeLabel x={1065} y={PIPE_Y + 113}>
        {'database'}
      </NodeLabel>

      {[0, 10, 20].map((offset) => (
        <Packet
          key={`in-${offset}`}
          at={flow(legs.in!, 30, offset)}
          size={16}
          color={palette.packet}
        />
      ))}
      {[0, 15].map((offset) => (
        <Packet
          key={`mid-${offset}`}
          at={flow(legs.mid!, 30, offset)}
          size={16}
          color={palette.packet}
        />
      ))}
      <Packet at={flow(legs.out!, 110, 0)} size={16} color={palette.packet} />

      {/* ---- what each stage can do, and what it is doing ---- */}
      {STAGES.map((stage) => (
        <Caption
          key={stage.x}
          x={stage.x}
          y={444}
          lines={[...stage.note]}
          size={16}
          lineHeight={1.5}
          color={palette.textMuted}
          opacity={held(frame, stage.cue, 0.5)}
        />
      ))}

      <Band band={band} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The four physical limits as four full-height columns, complete at frame 0.
 * The cue walks a focus across a finished set rather than building it: an
 * earlier cut revealed one card per narration line and left three quarters of
 * the frame empty for most of the scene.
 *
 * 24 characters at 17px is the ceiling inside a 276px column.
 */
interface Resource {
  id: string;
  title: string;
  looks: readonly string[];
  signature: readonly string[];
  measure: readonly string[];
  from: number;
  to: number | null;
}

const RESOURCES: readonly Resource[] = [
  {
    id: 'cpu',
    title: 'CPU',
    looks: ['Latency climbs gently,', 'then steeply.'],
    signature: ['Requests wait for a core', 'instead of using one.'],
    measure: ['Run queue length against', 'the number of cores.'],
    from: 4.5,
    to: 8,
  },
  {
    id: 'memory',
    title: 'Memory',
    looks: ['No gradual slope. 95% is', 'healthy until it is not.'],
    signature: ['A cliff: thrash, swap,', 'or killed outright.'],
    measure: ['Page faults, swap rate,', 'and pause times.'],
    from: 8,
    to: 11.5,
  },
  {
    id: 'disk',
    title: 'Disk I/O',
    looks: ['Every read goes slow,', 'even the instant ones.'],
    signature: ['Two separate limits, and', 'either one is enough.'],
    measure: ['Operations per second,', 'and bytes per second.'],
    from: 11.5,
    to: 15,
  },
  {
    id: 'network',
    title: 'Network',
    looks: ['The link fills; packets', 'queue, then drop.'],
    signature: ['Asymmetric: small in,', 'large out.'],
    measure: ['Outbound bytes against', 'the link, not inbound.'],
    from: 15,
    to: null,
  },
];

const RESOURCE_BEATS = [0, 4.5, 8, 11.5, 15] as const;

const RESOURCE_BAND: readonly BeatBand[] = [
  {
    readout: 'four physical limits',
    note: [
      'Every constraint bottoms out in one of these four,',
      'and each fails with its own signature.',
    ],
    tone: 'accent',
  },
  {
    readout: 'the run queue',
    note: ['Work arrives faster than the processor retires it,', 'so requests queue for a core.'],
    tone: 'warn',
  },
  {
    readout: '95%, then nothing',
    note: ['Memory does not degrade, it cliffs — and there is', 'no gradual slope to warn you.'],
    tone: 'danger',
  },
  {
    readout: 'IOPS and bytes / s',
    note: [
      'Hitting either limit makes every read slow,',
      'including the ones that should be instant.',
    ],
    tone: 'warn',
  },
  {
    readout: 'in small, out large',
    note: [
      'A service can exhaust its outbound capacity',
      'while its inbound side still looks quiet.',
    ],
    tone: 'warn',
  },
];

const COL_W = 276;
const COL_GAP = 16;
const colX = (i: number) => CONTENT.left + i * (COL_W + COL_GAP);

function ResourcesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, RESOURCE_BEATS);
  const band = RESOURCE_BAND[index] as BeatBand;

  const block = (x: number, y: number, head: string, lines: readonly string[], tone: string) => (
    <g>
      <Label x={x} y={y} size={14} anchor="start" color={palette.textMuted}>
        {head}
      </Label>
      <Caption
        x={x}
        y={y + 26}
        lines={[...lines]}
        size={17}
        anchor="start"
        color={tone}
        lineHeight={1.4}
      />
    </g>
  );

  return (
    <SceneFrame heading="Four things run out">
      {RESOURCES.map((resource, i) => {
        const x = colX(i);
        const emphasis = focus(frame, resource.from, resource.to, 0.52);
        const lit = emphasis > 0.75;
        const inner = x + 20;
        return (
          <g key={resource.id}>
            <rect
              x={x}
              y={BODY_TOP}
              width={COL_W}
              height={BODY_BOTTOM - BODY_TOP}
              rx={12}
              fill={lit ? withAlpha(palette.accent, 0.08) : palette.surface}
              stroke={lit ? palette.accent : palette.border}
              strokeWidth={lit ? 2.4 : 1.4}
            />
            <Label
              x={inner}
              y={BODY_TOP + 44}
              size={28}
              weight={650}
              anchor="start"
              color={lit ? palette.accent : palette.text}
            >
              {resource.title}
            </Label>
            <g opacity={emphasis}>
              {[
                { head: 'What it looks like', lines: resource.looks, y: BODY_TOP + 96 },
                { head: 'The signature', lines: resource.signature, y: BODY_TOP + 206 },
                { head: 'What to look at', lines: resource.measure, y: BODY_TOP + 316 },
              ].map((part) => (
                <g key={part.head}>
                  <line
                    x1={inner}
                    y1={part.y - 28}
                    x2={x + COL_W - 20}
                    y2={part.y - 28}
                    stroke={palette.border}
                    strokeWidth={1}
                  />
                  {block(inner, part.y, part.head, part.lines, palette.text)}
                </g>
              ))}
            </g>
          </g>
        );
      })}

      <Band band={band} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The fifth limit, which is the one you will actually hit. Five rows, all of
 * them on screen from the first frame: the narration spends a single cue here,
 * so there is no beat to reveal them against, and a panel that fills itself in
 * over five seconds would be three-quarters empty while it did.
 *
 * 42 characters at 18px is the ceiling in the right-hand column.
 */
const CONFIGURED = [
  {
    setting: 'pool_size: 20',
    caps: 'Database connections',
    seen: 'Forty requests want twenty; twenty wait.',
  },
  {
    setting: 'worker_threads: 8',
    caps: 'Requests in flight per process',
    seen: 'The ninth request waits for a thread.',
  },
  {
    setting: 'max_connections: 100',
    caps: 'Clients the database accepts',
    seen: 'Connection refused, not a slow query.',
  },
  {
    setting: 'rate_limit: 1000/s',
    caps: 'Requests admitted per second',
    seen: 'The 1,001st is rejected, not queued.',
  },
  {
    setting: 'ulimit -n: 1024',
    caps: 'Open sockets and files',
    seen: 'Accepts fail while the box looks idle.',
  },
] as const;

const CONFIGURED_BAND: BeatBand = {
  readout: 'on no graph anywhere',
  note: [
    'When every machine looks half-empty and the system',
    'still will not go faster, look for a number in a file.',
  ],
  tone: 'warn',
};

const ROW_H = 66;
const COL_A = CONTENT.left + 20;
const DIV_1 = 360;
const COL_B = 380;
const DIV_2 = 724;
const COL_C = CONTENT.right - 20;

function ConfiguredLimitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const settle = progress(frame, 0, 14, easeOutCubic);
  const headY = BODY_TOP + 42;
  const tableBottom = BODY_TOP + 50 + CONFIGURED.length * ROW_H;

  return (
    <SceneFrame heading="And a fifth, usually the real one">
      <g opacity={settle}>
        <rect
          x={CONTENT.left}
          y={BODY_TOP}
          width={BODY_W}
          height={50}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={COL_A} y={headY - 16} size={15} anchor="start" color={palette.warn}>
          {'A number somebody configured'}
        </Label>
        <Label x={COL_B} y={headY - 16} size={15} anchor="start" color={palette.textMuted}>
          {'What it caps'}
        </Label>
        <Label x={COL_C} y={headY - 16} size={15} anchor="end" color={palette.textMuted}>
          {'What you see when you hit it'}
        </Label>

        {[DIV_1, DIV_2].map((x) => (
          <line
            key={x}
            x1={x}
            y1={BODY_TOP}
            x2={x}
            y2={tableBottom}
            stroke={palette.border}
            strokeWidth={1}
          />
        ))}

        {CONFIGURED.map((row, i) => {
          const y = BODY_TOP + 50 + i * ROW_H;
          return (
            <g key={row.setting}>
              <rect
                x={CONTENT.left}
                y={y}
                width={BODY_W}
                height={ROW_H}
                fill={i % 2 === 0 ? withAlpha(palette.warn, 0.07) : 'none'}
              />
              <line
                x1={CONTENT.left}
                y1={y + ROW_H}
                x2={CONTENT.right}
                y2={y + ROW_H}
                stroke={palette.border}
                strokeWidth={1}
              />
              <text
                x={COL_A}
                y={y + 42}
                fontSize={22}
                fontWeight={700}
                fill={palette.warn}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.setting}
              </text>
              <Label x={COL_B} y={y + 34} size={18} anchor="start" color={palette.text}>
                {row.caps}
              </Label>
              <Label x={COL_C} y={y + 34} size={18} anchor="end" color={palette.textMuted}>
                {row.seen}
              </Label>
            </g>
          );
        })}
      </g>

      <Band band={CONFIGURED_BAND} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Waiting time against utilisation. The curve alone leaves most of a chart
 * empty — that is the shape of u / (1 - u), not a layout mistake — so the left
 * third carries the same figures as a table and the chart's own empty corner
 * carries the model the figures come from.
 */
const WAIT_ROWS = [
  { u: '50%', wait: '1×', from: 0, to: 5.5 },
  { u: '80%', wait: '4×', from: 10, to: null },
  { u: '90%', wait: '9×', from: 5.5, to: 10 },
  { u: '95%', wait: '19×', from: 5.5, to: 10 },
  { u: '99%', wait: '99×', from: 5.5, to: 10 },
] as const;

const QUEUE_BEATS = [0, 5.5, 10] as const;

const QUEUE_BAND: readonly BeatBand[] = [
  {
    readout: 'u / (1 - u)',
    note: ['At half busy, a request waits about as long', 'as it takes to serve one.'],
    tone: 'accent',
  },
  {
    readout: '90% → 9×, 99% → 99×',
    note: ['The curve bends upward sharply long before', 'any resource reads as full.'],
    tone: 'danger',
  },
  {
    readout: '80% is not headroom',
    note: ['"We are only at eighty percent" is a sentence', 'worth arguing with.'],
    tone: 'warn',
  },
];

const TABLE_RIGHT = 496;
const CHART_LEFT = 540;
const X0 = 596;
const X1 = 1180;
const Y0 = 452;
const CHART_TOP = 150;
const WAIT_CAP = 20;

function QueueingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, QUEUE_BEATS);
  const band = QUEUE_BAND[index] as BeatBand;

  const xFor = (u: number) => X0 + u * (X1 - X0);
  const yFor = (wait: number) => Y0 - Math.min(wait, WAIT_CAP) * ((Y0 - CHART_TOP) / WAIT_CAP);

  // Stops where the cap is, rather than clamping on past it: a curve that runs
  // flat along the top of the plot reads as levelling off, which is the one
  // thing u / (1 - u) never does.
  const samples = Array.from({ length: 96 }, (_, i) => i / 100);
  const drawn = Math.max(2, Math.round(samples.length * progress(frame, 0, 18, easeOutCubic)));
  const path = samples
    .slice(0, drawn)
    .map((u, i) => `${i === 0 ? 'M' : 'L'} ${xFor(u)} ${yFor(u / (1 - u))}`)
    .join(' ');

  const marks = [
    { u: 0.5, wait: 1, text: '1×', from: 0, to: 5.5 },
    { u: 0.8, wait: 4, text: '4×', from: 10, to: null },
    { u: 0.9, wait: 9, text: '9×', from: 5.5, to: 10 },
  ] as const;

  return (
    <SceneFrame heading="Waiting is not linear">
      {/* ---- the same curve as a table of numbers ---- */}
      <rect
        x={CONTENT.left}
        y={BODY_TOP}
        width={TABLE_RIGHT - CONTENT.left}
        height={46}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={CONTENT.left + 20}
        y={BODY_TOP + 24}
        size={15}
        anchor="start"
        color={palette.textMuted}
      >
        {'Utilisation'}
      </Label>
      <Label
        x={TABLE_RIGHT - 20}
        y={BODY_TOP + 24}
        size={15}
        anchor="end"
        color={palette.textMuted}
      >
        {'Wait, in service times'}
      </Label>
      {WAIT_ROWS.map((row, i) => {
        const y = BODY_TOP + 46 + i * 64;
        const emphasis = focus(frame, row.from, row.to, 0.45);
        const lit = emphasis > 0.75;
        return (
          <g key={row.u}>
            <rect
              x={CONTENT.left}
              y={y}
              width={TABLE_RIGHT - CONTENT.left}
              height={64}
              fill={lit ? withAlpha(palette.accent, 0.1) : 'none'}
            />
            <line
              x1={CONTENT.left}
              y1={y + 64}
              x2={TABLE_RIGHT}
              y2={y + 64}
              stroke={palette.border}
              strokeWidth={1}
            />
            <g opacity={emphasis}>
              <text
                x={CONTENT.left + 20}
                y={y + 43}
                fontSize={26}
                fontWeight={700}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.u}
              </text>
              <text
                x={TABLE_RIGHT - 20}
                y={y + 43}
                textAnchor="end"
                fontSize={28}
                fontWeight={700}
                fill={lit ? palette.accent : palette.danger}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.wait}
              </text>
            </g>
          </g>
        );
      })}

      {/* ---- the chart ---- */}
      <rect
        x={CHART_LEFT}
        y={BODY_TOP}
        width={CONTENT.right - CHART_LEFT}
        height={BODY_BOTTOM - BODY_TOP}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={palette.border} strokeWidth={2} />
      <line x1={X0} y1={Y0} x2={X0} y2={CHART_TOP} stroke={palette.border} strokeWidth={2} />
      <Label x={X0} y={BODY_TOP + 24} size={16} anchor="start" color={palette.textMuted}>
        {'× service time'}
      </Label>
      <Label x={X0} y={Y0 + 46} size={16} anchor="start" color={palette.textMuted}>
        {'Utilisation'}
      </Label>

      {/* The model the table's figures come from, written into the corner the
          curve never reaches. The lines run long on purpose: the upper left of
          this plot is empty by arithmetic, not by oversight, and it is the
          right place for the caveats. */}
      <g opacity={held(frame, 0, 0.75, 20)}>
        <text
          x={X0 + 10}
          y={CHART_TOP + 38}
          fontSize={20}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'wait = service time × u / (1 - u)'}
        </text>
        <Caption
          x={X0 + 10}
          y={CHART_TOP + 70}
          lines={[
            'Random arrivals, one server. Real systems are messier,',
            'but the shape of the bend is right, and the bend is the point.',
          ]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
      <Caption
        x={X0 + 10}
        y={CHART_TOP + 132}
        // Broken here, not after "6×": a longer first line runs its last
        // glyphs under the 9× mark's label.
        lines={[
          'Sixteen servers sharing one queue at 99% busy',
          'wait about 6×, not 99× — softer, but still a bend.',
        ]}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
        opacity={held(frame, 5.5, 0.4)}
      />

      <path d={path} fill="none" stroke={palette.danger} strokeWidth={5} strokeLinecap="round" />

      {marks.map((mark) => {
        const emphasis = focus(frame, mark.from, mark.to, 0.4);
        return (
          <g key={mark.text} opacity={emphasis}>
            <line
              x1={xFor(mark.u)}
              y1={yFor(mark.wait)}
              x2={xFor(mark.u)}
              y2={Y0}
              stroke={palette.accent}
              strokeWidth={1.5}
              strokeDasharray="5 5"
            />
            <circle cx={xFor(mark.u)} cy={yFor(mark.wait)} r={9} fill={palette.accent} />
            {/* Left of the point, never above it: the curve is vertical here,
                so a centred label would sit on the line it describes. */}
            <text
              x={xFor(mark.u) - 18}
              y={yFor(mark.wait) - 14}
              textAnchor="end"
              fontSize={28}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {mark.text}
            </text>
            <Label x={xFor(mark.u)} y={Y0 + 24} size={15} color={palette.textMuted}>
              {`${Math.round(mark.u * 100)}%`}
            </Label>
          </g>
        );
      })}

      <Band band={band} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Optimising anything but the constraint, priced. Both bars are on screen from
 * the first frame; the second is a dashed outline until its cue, so the reveal
 * fills a slot the viewer has already been looking at rather than arriving in
 * an empty half of the frame. The two panels underneath hold the arithmetic
 * for latency and the same result for throughput.
 */
const SECOND_BEATS = [0, 6] as const;

const SECOND_BAND: readonly BeatBand[] = [
  {
    readout: '40 ms + 300 ms',
    note: ['Nearly nine tenths of the request is spent', 'waiting on the database.'],
    tone: 'warn',
  },
  {
    readout: 'a fortnight, 6%',
    note: ['Capacity added anywhere except the constraint', 'is capacity you cannot use.'],
    tone: 'danger',
  },
];

const BAR_X = 300;
const BAR_SCALE = 2.2;
const BAR_H = 62;
const DB_MS = 300;
const PANEL_TOP = 366;

function SecondWorstScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, SECOND_BEATS);
  const band = SECOND_BAND[index] as BeatBand;
  const reveal = progress(frame, at(6), 16, easeOutCubic);

  const bar = (y: number, appMs: number, label: string, fill: number) => (
    <g>
      <Label
        x={BAR_X - 24}
        y={y}
        size={20}
        anchor="end"
        color={palette.text}
        opacity={0.45 + 0.55 * fill}
      >
        {label}
      </Label>
      {(
        [
          ['app', BAR_X, appMs * BAR_SCALE, palette.compute],
          ['db', BAR_X + appMs * BAR_SCALE, DB_MS * BAR_SCALE, palette.data],
        ] as [string, number, number, string][]
      ).map(([key, x, width, colour]) => (
        <rect
          key={key}
          x={x}
          y={y - BAR_H / 2}
          width={width}
          height={BAR_H}
          rx={6}
          fill={colour}
          fillOpacity={0.9 * fill}
          stroke={colour}
          strokeWidth={2}
          strokeOpacity={0.35 + 0.35 * (1 - fill)}
          strokeDasharray={fill > 0.97 ? undefined : '10 8'}
        />
      ))}
      <text
        x={CONTENT.right - 20}
        y={y + 11}
        textAnchor="end"
        fontSize={30}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
        opacity={fill}
      >
        {`${appMs + DB_MS} ms`}
      </text>
    </g>
  );

  const panel = (
    x: number,
    w: number,
    head: string,
    rows: readonly [string, string][],
    cue: number,
  ) => (
    <g opacity={held(frame, cue, 0.5)}>
      <rect
        x={x}
        y={PANEL_TOP}
        width={w}
        height={BODY_BOTTOM - PANEL_TOP}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={x + 20} y={PANEL_TOP + 24} size={15} anchor="start" color={palette.textMuted}>
        {head}
      </Label>
      {/* Last row's descenders must clear the panel's bottom edge at 508. */}
      {rows.map(([left, right], i) => (
        <g key={left}>
          <Label
            x={x + 20}
            y={PANEL_TOP + 56 + i * 32}
            size={18}
            anchor="start"
            color={palette.text}
          >
            {left}
          </Label>
          <text
            x={x + w - 20}
            y={PANEL_TOP + 62 + i * 32}
            textAnchor="end"
            fontSize={19}
            fontWeight={700}
            fill={i === 2 ? palette.danger : palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {right}
          </text>
        </g>
      ))}
    </g>
  );

  return (
    <SceneFrame heading="Fixing the second-worst thing">
      <g>
        <rect
          x={CONTENT.left}
          y={BODY_TOP + 8}
          width={30}
          height={18}
          rx={4}
          fill={palette.compute}
        />
        <Label
          x={CONTENT.left + 42}
          y={BODY_TOP + 17}
          size={18}
          anchor="start"
          color={palette.textMuted}
        >
          {'application'}
        </Label>
        <rect
          x={CONTENT.left + 190}
          y={BODY_TOP + 8}
          width={30}
          height={18}
          rx={4}
          fill={palette.data}
        />
        <Label
          x={CONTENT.left + 232}
          y={BODY_TOP + 17}
          size={18}
          anchor="start"
          color={palette.textMuted}
        >
          {'waiting on the database'}
        </Label>
        <Label x={CONTENT.right} y={BODY_TOP + 17} size={18} anchor="end" color={palette.textMuted}>
          {'one request, end to end'}
        </Label>
      </g>

      {bar(215, 40, 'today', 1)}
      {bar(312, 20, 'app twice as fast', reveal)}

      {panel(
        CONTENT.left,
        572,
        'Latency, per request',
        [
          ['today', '40 + 300 = 340 ms'],
          ['app twice as fast', '20 + 300 = 320 ms'],
          ['bought by a fortnight', '20 ms — 5.9%'],
        ],
        6,
      )}
      {panel(
        660,
        CONTENT.right - 660,
        'Throughput, per second',
        [
          ['app 2,000 / s, database 500 / s', '500 / s'],
          ['app 4,000 / s, database 500 / s', '500 / s'],
          ['bought by four times the app', 'nothing'],
        ],
        6,
      )}

      <Band band={band} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 6
 * The thumb test. Every box and every verdict is on screen from frame 0; the
 * beats cover one box at a time by dimming it, and the strip underneath says
 * what that costs. The verdicts are a finished set, so no part of the frame
 * waits for a cue to be filled.
 */
const THUMB_BEATS = [0, 1, 2.6, 4] as const;

const THUMB_BAND: readonly BeatBand[] = [
  {
    readout: 'first pass',
    note: [
      'Put your thumb over each box in turn and ask',
      'whether a request can still be served.',
    ],
    tone: 'accent',
  },
  {
    readout: 'app 1 covered',
    note: ['Requests still reach the database through app 2,', 'so app 1 is not the constraint.'],
    tone: 'ok',
  },
  {
    readout: 'database covered',
    note: ['Nothing is served at all. Every request needs it,', 'so it is on the critical path.'],
    tone: 'danger',
  },
  {
    readout: 'three candidates',
    note: ['The gateway, the auth service and the database', 'each sit on every request path.'],
    tone: 'danger',
  },
];

interface Verdict {
  id: string;
  name: string;
  covered: string;
  tag: string;
  fatal: boolean;
  /**
   * Scene-local seconds this box is the one under the thumb. `from: null` is a
   * box no beat covers on its own: app 2 is the reason covering app 1 is
   * survivable, so its cell holds the pair's verdict at rest while app 1's
   * lights. Lighting both would say two boxes are covered at once, which is
   * the one reading that makes "still served" wrong.
   */
  from: number | null;
  to: number | null;
}

const VERDICTS: readonly Verdict[] = [
  {
    id: 'gateway',
    name: 'gateway',
    covered: 'nothing is served',
    tag: 'candidate',
    fatal: true,
    from: 4,
    to: null,
  },
  {
    id: 'auth',
    name: 'auth service',
    covered: 'nothing is served',
    tag: 'candidate',
    fatal: true,
    from: 4,
    to: null,
  },
  {
    id: 'app1',
    name: 'app 1',
    covered: 'still served',
    tag: 'not the constraint',
    fatal: false,
    from: 1,
    to: 2.6,
  },
  {
    id: 'app2',
    name: 'app 2',
    covered: 'still served',
    tag: 'not the constraint',
    fatal: false,
    from: null,
    to: null,
  },
  {
    id: 'database',
    name: 'database',
    covered: 'nothing is served',
    tag: 'candidate',
    fatal: true,
    from: 2.6,
    to: null,
  },
];

const NODE_Y = 262;
const CELL_W = 219;
const CELL_X = (i: number) => CONTENT.left + i * 233;

function ThumbScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, THUMB_BEATS);
  const band = THUMB_BAND[index] as BeatBand;

  const appCovered = index === 1;
  const dbCovered = index >= 2;
  const settled = index >= 3;
  const fatalTone = (on: boolean) => (on ? palette.danger : palette.border);

  return (
    <SceneFrame heading="Cover each box in turn">
      <Arrow
        from={{ x: 210, y: NODE_Y }}
        to={{ x: 280, y: NODE_Y }}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 440, y: NODE_Y }}
        to={{ x: 493, y: NODE_Y }}
        color={fatalTone(settled)}
        width={2.5}
      />
      <Arrow
        from={{ x: 665, y: NODE_Y - 16 }}
        to={{ x: 740, y: 214 }}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 665, y: NODE_Y + 16 }}
        to={{ x: 740, y: 310 }}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 920, y: 200 }}
        to={{ x: 1002, y: NODE_Y - 22 }}
        color={fatalTone(dbCovered)}
        width={2.5}
        opacity={appCovered ? 0.35 : 1}
      />
      <Arrow
        from={{ x: 920, y: 324 }}
        to={{ x: 1002, y: NODE_Y + 22 }}
        color={fatalTone(dbCovered)}
        width={2.5}
      />

      <Client x={140} y={NODE_Y} width={140} height={104} label="clients" />
      {/* No focus ring on these two: the hexagon's ring is a 1.16 scale of the
          shape, so it reaches past the label underneath it and past the arrow
          that lands on it. Colour and the status dot carry the emphasis. */}
      <LoadBalancer
        x={360}
        y={NODE_Y}
        width={160}
        height={112}
        label="gateway"
        color={settled ? palette.danger : undefined}
        status={settled ? 'danger' : undefined}
      />
      <Server
        x={580}
        y={NODE_Y}
        width={170}
        height={112}
        label="auth service"
        color={settled ? palette.danger : undefined}
        status={settled ? 'danger' : undefined}
      />
      <Server x={830} y={186} width={180} height={96} label="app 1" dimmed={appCovered} />
      <Server x={830} y={338} width={180} height={96} label="app 2" />
      {/* Label drawn below, not by the primitive: see NodeLabel. The ring ends
          at NODE_Y + 73; this baseline is eight pixels clear of it. */}
      <Database
        x={1090}
        y={NODE_Y}
        width={150}
        height={128}
        dimmed={dbCovered && !settled}
        color={dbCovered ? palette.danger : palette.data}
        highlight={dbCovered ? 0.4 + 0.6 * pulse(frame, 30) : 0}
      />
      <NodeLabel x={1090} y={NODE_Y + 92} dimmed={dbCovered && !settled}>
        {'one database'}
      </NodeLabel>

      {/* ---- the verdict for every box, complete from the first frame ---- */}
      {VERDICTS.map((verdict, i) => {
        const x = CELL_X(i);
        const emphasis = verdict.from === null ? 0.5 : focus(frame, verdict.from, verdict.to, 0.5);
        const lit = emphasis > 0.75;
        const tone = verdict.fatal ? palette.danger : palette.ok;
        return (
          <g key={verdict.id} opacity={emphasis}>
            <rect
              x={x}
              y={420}
              width={CELL_W}
              height={BODY_BOTTOM - 420}
              rx={10}
              fill={lit ? withAlpha(tone, 0.12) : palette.surface}
              stroke={lit ? tone : palette.border}
              strokeWidth={lit ? 2.2 : 1.4}
            />
            <Label x={x + 16} y={444} size={16} anchor="start" color={palette.textMuted}>
              {`cover ${verdict.name}`}
            </Label>
            <Label x={x + 16} y={472} size={18} weight={650} anchor="start" color={tone}>
              {verdict.covered}
            </Label>
            <Label x={x + 16} y={496} size={15} anchor="start" color={palette.textMuted}>
              {verdict.tag}
            </Label>
          </g>
        );
      })}

      <Band band={band} />
    </SceneFrame>
  );
}

/* ------------------------------------------------------------------ scene 7
 * The question to leave every design review with. One line of type by design.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = CONTENT.centreY - 96;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['Which resource runs out first,', 'and at what number?']}
          size={50}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={progress(frame, 16, 14, easeOutCubic)}
        />
      </g>
    </Stage>
  );
}

export default function SpottingTheBottleneck() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE.pipeline} durationInSeconds={19.6} name="pipeline">
        <PipelineScene />
      </Scene>
      <Scene from={SCENE.resources} durationInSeconds={18.5} name="resources">
        <ResourcesScene />
      </Scene>
      <Scene from={SCENE.configured} durationInSeconds={5.5} name="configured-limit">
        <ConfiguredLimitScene />
      </Scene>
      <Scene from={SCENE.queueing} durationInSeconds={16} name="queueing">
        <QueueingScene />
      </Scene>
      <Scene from={SCENE.second} durationInSeconds={11.5} name="second-worst">
        <SecondWorstScene />
      </Scene>
      <Scene from={SCENE.thumb} durationInSeconds={5.5} name="thumb-test">
        <ThumbScene />
      </Scene>
      <Scene from={SCENE.close} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
