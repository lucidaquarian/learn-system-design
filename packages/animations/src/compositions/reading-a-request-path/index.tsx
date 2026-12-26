import type { ComponentType } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Region,
  Server,
  Stage,
  easeInOut,
  fadeIn,
  heldEmphasis,
  packetTravel,
  progress,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
  type NodeProps,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Tracing a Request Through a Diagram';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const SCENE = { hops: 2.4, budget: 24, chain: 40, fanout: 57, close: 74 } as const;

/* ------------------------------------------------------------------ shared
 * Every scene is laid out against CONTENT: a heading and a rule across the
 * top, the body filling the middle, and a full-width band along the bottom.
 * The band is what guarantees the lowest fifth of the frame is never dark,
 * and it carries the beat's claim in words, so the frame is composed at every
 * frame rather than only at the one where the last element has arrived.
 */
const HEADING_Y = CONTENT.top + 18;
const RULE_Y = 122;
const BAND_Y = 512;
const BAND_H = 74;

/** Index of the last beat whose second has passed. Beats are scene-local. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, second, i) => (seconds >= second ? i : best), 0);

/** Emphasis held from the scene's first frame, lifted on a scene-local cue. */
const beat = (frame: number, second: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, second * FPS, rest, duration);

/** A focus ring's 0..1 strength, for the one element a beat is about. */
const ring = (frame: number, second: number): number =>
  progress(frame, second * FPS, 14, easeInOut);

function HeadingRule({ children }: { children: string }) {
  const palette = usePalette();
  return (
    <g>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {children}
      </Label>
      <line
        x1={CONTENT.left}
        y1={RULE_Y}
        x2={CONTENT.right}
        y2={RULE_Y}
        stroke={palette.border}
        strokeWidth={1.4}
      />
    </g>
  );
}

/**
 * The bottom band. A mono readout on the left, two lines of note on the right.
 * 22 characters of readout at 24px and 44 of note at 18px are the ceilings
 * before the two columns meet in the middle.
 */
function Band({ readout, note, tone }: { readout: string; note: readonly string[]; tone: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_Y}
        width={CONTENT.right - CONTENT.left}
        height={BAND_H}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 24}
        y={BAND_Y + 46}
        fontSize={24}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={BAND_Y + 28}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.45}
      />
    </g>
  );
}

type Tone = 'accent' | 'warn' | 'ok' | 'danger' | 'route';

const toneColor = (palette: ReturnType<typeof usePalette>, tone: Tone): string => {
  switch (tone) {
    case 'warn':
      return palette.warn;
    case 'ok':
      return palette.ok;
    case 'danger':
      return palette.danger;
    case 'route':
      return palette.route;
    default:
      return palette.accent;
  }
};

interface BandBeat {
  at: number;
  readout: string;
  note: readonly [string, string];
  tone: Tone;
}

function BeatBand({ frame, beats }: { frame: number; beats: readonly BandBeat[] }) {
  const palette = usePalette();
  const index = beatIndex(
    frame / FPS,
    beats.map((b) => b.at),
  );
  const current = beats[index] as BandBeat;
  return (
    <Band readout={current.readout} note={current.note} tone={toneColor(palette, current.tone)} />
  );
}

/* ------------------------------------------------------------------ scene 1
 * The six hops, drawn complete at frame 0: a column per hop, each with the
 * question it answers, its shape, what it costs and whether anybody drew it.
 * The narration cue moves the focus ring and lifts that column's card; the
 * packet carries the sense of progress. Nothing waits for a cue to exist.
 *
 * The same six hops, in the same order and with the same figures, as the
 * RequestLifecycle widget embedded in the lesson. One list means the video
 * and the page can never quote different numbers at the learner.
 */
interface Column {
  id: string;
  label: string;
  Shape: ComponentType<NodeProps>;
  kind: 'client' | 'route' | 'compute' | 'cache' | 'data';
  step: string;
  asks: string;
  figure: string;
  /** Two lines at 14px; 19 characters is the ceiling inside a 150px card. */
  does: readonly [string, string];
  verdict: string;
  drawn: boolean;
  /** Scene-local second of the narration line that names this hop. */
  cue: number;
  ms: number;
  /** Skipped on a cache hit. */
  onMissOnly?: boolean;
}

const CLIENT: Column = {
  id: 'client',
  label: 'client',
  Shape: Client,
  kind: 'client',
  step: 'start',
  asks: 'the caller',
  figure: 'GET /feed',
  does: ['one request,', 'six hops to answer'],
  verdict: 'where it starts',
  drawn: true,
  cue: 0,
  ms: 0,
};

const HOPS: Column[] = [
  {
    id: 'dns',
    label: 'DNS',
    Shape: LoadBalancer,
    kind: 'route',
    step: 'hop 1',
    asks: 'where is it?',
    figure: '20 ms',
    does: ['name to address,', 'often cached'],
    verdict: 'never drawn',
    drawn: false,
    cue: 4.1,
    ms: 20,
  },
  {
    id: 'tls',
    label: 'TCP + TLS',
    Shape: LoadBalancer,
    kind: 'route',
    step: 'hop 2',
    asks: 'can we talk?',
    figure: '60 ms',
    does: ['round trips before', 'a byte is sent'],
    verdict: 'never drawn',
    drawn: false,
    cue: 7.1,
    ms: 60,
  },
  {
    id: 'lb',
    label: 'load balancer',
    Shape: LoadBalancer,
    kind: 'route',
    step: 'hop 3',
    asks: 'which instance?',
    figure: '2 ms',
    does: ['one healthy', 'instance, chosen'],
    verdict: 'on the diagram',
    drawn: true,
    cue: 10.1,
    ms: 2,
  },
  {
    id: 'app',
    label: 'application',
    Shape: Server,
    kind: 'compute',
    step: 'hop 4',
    asks: 'what runs?',
    figure: '8 ms',
    does: ['your handler runs,', 'at last'],
    verdict: 'on the diagram',
    drawn: true,
    cue: 12.6,
    ms: 8,
  },
  {
    id: 'cache',
    label: 'cache',
    Shape: Cache,
    kind: 'cache',
    step: 'hop 5',
    asks: 'do we have it?',
    figure: '1 ms',
    does: ['a hit answers here', 'and stops'],
    verdict: 'on the diagram',
    drawn: true,
    cue: 15.1,
    ms: 1,
  },
  {
    id: 'db',
    label: 'database',
    Shape: Database,
    kind: 'data',
    step: 'hop 6',
    asks: 'what answers?',
    figure: '30 ms',
    does: ['only on a miss,', 'and the slow one'],
    verdict: 'on the diagram',
    drawn: true,
    cue: 17.6,
    ms: 30,
    onMissOnly: true,
  },
];

const COLUMNS: Column[] = [CLIENT, ...HOPS];

const MISS_TOTAL = HOPS.reduce((sum, hop) => sum + hop.ms, 0);
const HIT_TOTAL = HOPS.filter((hop) => !hop.onMissOnly).reduce((sum, hop) => sum + hop.ms, 0);

/** Seven columns laid out across the full content width. */
const COL_W = 150;
const COL_STEP = 167;
const colX = (i: number) => CONTENT.left + COL_W / 2 + i * COL_STEP;
const NODE_Y = 196;
const CARD_TOP = 290;
const CARD_H = 138;

const HOP_BEATS: BandBeat[] = [
  {
    at: 0,
    readout: 'one request, six hops',
    note: [
      'Start at the client and name every step',
      'out loud, in order, until something answers.',
    ],
    tone: 'accent',
  },
  {
    at: 4.1,
    readout: 'name to address',
    note: ['A lookup nobody drew, and it is not', 'always cached. Twenty milliseconds, gone.'],
    tone: 'warn',
  },
  {
    at: 7.1,
    readout: 'handshake, then keys',
    note: [
      'Round trips to open the connection and',
      'agree the encryption, before a byte is sent.',
    ],
    tone: 'warn',
  },
  {
    at: 10.1,
    readout: 'one healthy instance',
    note: ['The first hop that is on the diagram,', 'and the cheapest one on the path.'],
    tone: 'route',
  },
  {
    at: 12.6,
    readout: 'your code, at last',
    note: ['Eighty-two of the hundred and twenty-one', 'milliseconds ran before your handler did.'],
    tone: 'accent',
  },
  {
    at: 15.1,
    readout: 'hit, or fall through',
    note: ['A hit answers in a millisecond.', 'A miss pays for the hop behind it.'],
    tone: 'accent',
  },
  {
    at: 17.6,
    readout: 'two hops, never drawn',
    note: [
      'Name resolution and the handshake are on',
      'nobody’s architecture page, and real time.',
    ],
    tone: 'warn',
  },
];

function HopsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const stops: Point[] = COLUMNS.map((_, i) => ({ x: colX(i), y: NODE_Y }));
  const departure = (i: number) => at((HOPS[i] as Column).cue - 1.2);

  // The packet sits at the last hop it reached, so the request is always
  // somewhere on the chain rather than blinking out between beats.
  let point = stops[0] as Point;
  for (let i = 0; i < HOPS.length; i += 1) {
    const start = departure(i);
    if (frame >= start) {
      point = packetTravel(frame, start, 18, [stops[i] as Point, stops[i + 1] as Point]).point;
    }
  }

  const active = beatIndex(
    seconds,
    COLUMNS.map((column) => column.cue),
  );
  const hidden = beat(frame, 17.6, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <HeadingRule>{'Name every hop, in order'}</HeadingRule>

      {/* The grouping the lesson is about: a boundary chosen, not one drawn. */}
      <Region
        x={colX(1) - COL_W / 2 - 10}
        y={140}
        width={COL_STEP + COL_W + 20}
        height={304}
        color={palette.warn}
        opacity={hidden}
      />
      <Label x={(colX(1) + colX(2)) / 2} y={462} size={17} color={palette.warn} opacity={hidden}>
        {'Not on your architecture diagram'}
      </Label>

      {COLUMNS.map((column, i) => {
        const x = colX(i);
        const accent = column.kind === 'client' ? palette.client : palette[column.kind];
        const lift = column.cue === 0 ? 1 : beat(frame, column.cue, 0.5);
        const focus = i === active && i > 0 ? ring(frame, column.cue) : 0;
        const { Shape } = column;
        return (
          <g key={column.id}>
            <Label x={x} y={106} size={16} color={i === active ? palette.text : palette.textMuted}>
              {column.asks}
            </Label>

            {i > 0 ? (
              <Arrow
                from={{ x: colX(i - 1) + 68, y: NODE_Y }}
                to={{ x: x - 70, y: NODE_Y }}
                progress={1}
                color={palette.border}
                width={2.5}
                head={false}
              />
            ) : null}

            <Shape
              x={x}
              y={NODE_Y}
              width={132}
              height={88}
              label={column.label}
              sublabel={column.step}
              color={accent}
              highlight={focus > 0 ? focus * (0.55 + 0.45 * pulse(frame, 34)) : 0}
            />

            {/* The card is drawn at full from frame 0; the cue lifts its text. */}
            <rect
              x={x - COL_W / 2}
              y={CARD_TOP}
              width={COL_W}
              height={CARD_H}
              rx={12}
              fill={palette.surface}
              stroke={focus > 0 ? accent : palette.border}
              strokeWidth={focus > 0 ? 2 : 1.3}
            />
            <rect x={x - COL_W / 2} y={CARD_TOP} width={COL_W} height={4} rx={2} fill={accent} />
            <g opacity={lift}>
              <text
                x={x}
                y={CARD_TOP + 32}
                textAnchor="middle"
                fontSize={22}
                fontWeight={700}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {column.figure}
              </text>
              <Caption x={x} y={CARD_TOP + 66} lines={[...column.does]} size={14} />
              <Label
                x={x}
                y={CARD_TOP + 118}
                size={13}
                color={column.drawn ? palette.textMuted : palette.warn}
              >
                {column.verdict}
              </Label>
            </g>
          </g>
        );
      })}

      <Packet at={point} size={20} color={palette.packet} trail={24} />

      <BeatBand frame={frame} beats={HOP_BEATS} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The same six hops as a budget. One table, complete at frame 0: name, cost,
 * bar, running total. The beats move a highlight across rows and strike one
 * out; nothing has to arrive for the frame to be worth looking at.
 */
const BUDGET_ROW = 56;
const budgetRowY = (i: number) => 158 + i * BUDGET_ROW;
const NAME_X = 72;
const MS_X = 290;
const BAR_X = 310;
const PER_MS = 7.5;
const CHART_TOP = 132;
const CHART_BOTTOM = 466;
const PANEL_X = 900;
const PANEL_W = CONTENT.right - PANEL_X;
const GRID_MS = [15, 30, 45, 60];

/** Milliseconds elapsed once each hop has answered. */
const CUMULATIVE = HOPS.reduce<number[]>((acc, hop, i) => {
  acc.push((acc[i - 1] ?? 0) + hop.ms);
  return acc;
}, []);

const AFTER = [
  'after DNS',
  'after TCP + TLS',
  'after the balancer',
  'after the handler',
  'after the cache',
  'after the database',
] as const;

const BUDGET_BEATS: BandBeat[] = [
  {
    at: 0,
    readout: `${MISS_TOTAL} ms, cache miss`,
    note: ['Six hops, one after another. The request', 'is not done until the last one answers.'],
    tone: 'accent',
  },
  {
    at: 5.5,
    readout: `${CUMULATIVE[1] as number} ms just connecting`,
    note: ['Two thirds of the request, before a line', 'of your own code has run.'],
    tone: 'warn',
  },
  {
    at: 11,
    readout: `${HIT_TOTAL} ms, cache hit`,
    note: ['The database hop is gone: thirty', 'milliseconds, a quarter of the total.'],
    tone: 'ok',
  },
];

function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CONNECT = 5.5;
  const HIT = 11;
  const connecting = ring(frame, CONNECT);
  const hit = frame >= at(HIT);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <HeadingRule>{'Where the time goes'}</HeadingRule>

      <Label x={CONTENT.left} y={106} size={15} color={palette.textMuted} anchor="start">
        {'hop'}
      </Label>
      <Label x={BAR_X} y={106} size={15} color={palette.textMuted} anchor="start">
        {'milliseconds on the wire'}
      </Label>
      <Label x={CONTENT.right} y={106} size={15} color={palette.textMuted} anchor="end">
        {'running total'}
      </Label>

      {/* The two hops that are only getting connected, taken together. */}
      <rect
        x={CONTENT.left}
        y={budgetRowY(0) - 27}
        width={PANEL_X - 24 - CONTENT.left}
        height={BUDGET_ROW * 2 - 2}
        rx={10}
        fill={withAlpha(palette.route, 0.14)}
        stroke={palette.route}
        strokeWidth={1.6}
        opacity={connecting * (hit ? 0.35 : 1)}
      />

      {GRID_MS.map((ms) => (
        <line
          key={ms}
          x1={BAR_X + ms * PER_MS}
          y1={CHART_TOP}
          x2={BAR_X + ms * PER_MS}
          y2={CHART_BOTTOM}
          stroke={palette.grid}
          strokeWidth={1.5}
        />
      ))}
      {GRID_MS.map((ms) => (
        <text
          key={ms}
          x={BAR_X + ms * PER_MS}
          y={486}
          textAnchor="middle"
          fontSize={14}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {ms === 60 ? '60 ms' : `${ms}`}
        </text>
      ))}

      {HOPS.map((hop, i) => {
        const y = budgetRowY(i);
        const dropped = hit && hop.onMissOnly === true;
        const barWidth = Math.max(6, hop.ms * PER_MS);
        const lit = !hit && hop.kind === 'route' && hop.id !== 'lb' ? connecting : 0;
        return (
          <g key={hop.id} opacity={dropped ? 0.26 : 1}>
            <Label x={NAME_X} y={y} size={20} color={palette.text} anchor="start">
              {hop.label}
            </Label>
            <text
              x={MS_X}
              y={y + 7}
              textAnchor="end"
              fontSize={20}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${hop.ms} ms`}
            </text>
            <rect
              x={BAR_X}
              y={y - 17}
              width={barWidth}
              height={34}
              rx={6}
              fill={palette[hop.kind]}
              opacity={lit > 0 ? 0.85 + 0.15 * pulse(frame, 30) : 0.85}
            />
            {dropped ? (
              <line
                x1={NAME_X - 8}
                y1={y}
                x2={BAR_X + barWidth + 16}
                y2={y}
                stroke={palette.ok}
                strokeWidth={3}
                opacity={fadeIn(frame, at(HIT), 10)}
              />
            ) : null}
          </g>
        );
      })}

      {/* Running total: the arithmetic the narration asks for, row by row. */}
      <rect
        x={PANEL_X}
        y={CHART_TOP}
        width={PANEL_W}
        height={CHART_BOTTOM - CHART_TOP}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {HOPS.map((hop, i) => {
        const y = budgetRowY(i);
        const dropped = hit && hop.onMissOnly === true;
        const final = hit ? i === 4 : i === 5;
        return (
          <g key={hop.id} opacity={dropped ? 0.26 : 1}>
            <Label x={PANEL_X + 20} y={y} size={14} color={palette.textMuted} anchor="start">
              {AFTER[i] as string}
            </Label>
            <text
              x={CONTENT.right - 20}
              y={y + 8}
              textAnchor="end"
              fontSize={final ? 25 : 21}
              fontWeight={final ? 700 : 500}
              fill={final ? (hit ? palette.ok : palette.text) : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${CUMULATIVE[i] as number} ms`}
            </text>
            {dropped ? (
              <line
                x1={PANEL_X + 16}
                y1={y}
                x2={CONTENT.right - 20}
                y2={y}
                stroke={palette.ok}
                strokeWidth={2.5}
                opacity={fadeIn(frame, at(HIT), 10)}
              />
            ) : null}
          </g>
        );
      })}
      <Label
        x={CONTENT.right - 20}
        y={budgetRowY(1) + 26}
        size={14}
        color={palette.warn}
        anchor="end"
        opacity={connecting * (hit ? 0 : 1)}
      >
        {'two thirds of the request'}
      </Label>
      <Label
        x={CONTENT.right - 20}
        y={budgetRowY(4) + 26}
        size={14}
        color={palette.ok}
        anchor="end"
        opacity={hit ? fadeIn(frame, at(HIT) + 8, 12) : 0}
      >
        {'30 ms less, a quarter of it'}
      </Label>

      <BeatBand frame={frame} beats={BUDGET_BEATS} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * What a synchronous chain does to time and to uptime. The waterfall is drawn
 * complete at frame 0 and a marker sweeps it once, so the strip is never a
 * row of empty slots; the two panels below are full from the first frame and
 * the beats raise one at a time.
 */
const WATERFALL_STEP = 194;
const WATERFALL_W = 180;
const AVAILABILITY = [
  { hops: '1', path: '99.9%', down: '43 min' },
  { hops: '3', path: '99.7%', down: '2 h 9 min' },
  { hops: '6', path: '99.4%', down: '4 h 19 min' },
  { hops: '10', path: '99.0%', down: '7 h 10 min' },
] as const;

const CHAIN_BEATS: BandBeat[] = [
  {
    at: 0,
    readout: 'every hop is a wait',
    note: ['Nothing on this path is a queue. The caller', 'holds the connection open throughout.'],
    tone: 'accent',
  },
  {
    at: 5.5,
    readout: '6 x 10 ms = 60 ms',
    note: ['Add a hop and the caller waits longer,', 'by exactly that hop.'],
    tone: 'accent',
  },
  {
    at: 11,
    readout: '0.999 ^ 6 = 0.994',
    note: ['Six hops at 99.9 percent give a path at', '99.4 percent: four hours down a month.'],
    tone: 'danger',
  },
];

function ChainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const sweep = progress(frame, 18, 126, easeInOut);
  const sweepX = CONTENT.left + sweep * (CONTENT.right - CONTENT.left);
  const latency = beat(frame, 5.5, 0.55);
  const uptime = beat(frame, 11, 0.55);
  const uptimeRing = ring(frame, 11);

  const PANEL_TOP = 262;
  const PANEL_H = 230;
  const LEFT_W = 548;
  const RIGHT_X = CONTENT.left + LEFT_W + 20;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <HeadingRule>{'The caller waits at every hop'}</HeadingRule>

      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = CONTENT.left + i * WATERFALL_STEP;
        const reached = Math.max(0, Math.min(1, (sweepX - x) / WATERFALL_W));
        return (
          <g key={i}>
            <text
              x={x + WATERFALL_W / 2}
              y={112}
              textAnchor="middle"
              fontSize={14}
              fill={palette.textMuted}
              opacity={0.4 + 0.6 * reached}
              style={{ fontFamily: MONO_STACK }}
            >
              {`waited ${(i + 1) * 10} ms`}
            </text>
            <rect
              x={x}
              y={132}
              width={WATERFALL_W}
              height={64}
              rx={10}
              fill={withAlpha(palette.accent, 0.1 + 0.16 * reached)}
              stroke={palette.accent}
              strokeWidth={1.6}
              opacity={0.55 + 0.45 * reached}
            />
            <Label x={x + WATERFALL_W / 2} y={154} size={17} color={palette.text}>
              {`hop ${i + 1}`}
            </Label>
            <text
              x={x + WATERFALL_W / 2}
              y={184}
              textAnchor="middle"
              fontSize={18}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {'10 ms'}
            </text>
          </g>
        );
      })}
      <line
        x1={sweepX}
        y1={126}
        x2={sweepX}
        y2={202}
        stroke={palette.packet}
        strokeWidth={3}
        opacity={0.9 * (1 - progress(frame, 150, 18, easeInOut))}
      />
      <line
        x1={CONTENT.left}
        y1={212}
        x2={CONTENT.right}
        y2={212}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={236} size={18} color={palette.textMuted}>
        {'The caller is blocked for all sixty milliseconds'}
      </Label>

      {/* ---- latency adds ---- */}
      <rect
        x={CONTENT.left}
        y={PANEL_TOP}
        width={LEFT_W}
        height={PANEL_H}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <g opacity={latency}>
        <Label x={CONTENT.left + LEFT_W / 2} y={296} size={24} color={palette.accent}>
          {'Latency adds'}
        </Label>
        <text
          x={CONTENT.left + LEFT_W / 2}
          y={360}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'6 x 10 ms = 60 ms'}
        </text>
        <line
          x1={CONTENT.left + 28}
          y1={388}
          x2={CONTENT.left + LEFT_W - 28}
          y2={388}
          stroke={palette.border}
          strokeWidth={1.2}
        />
        {[
          ['one more hop', '+10 ms'],
          ['one hop at 120 ms', '170 ms'],
        ].map(([what, value], i) => (
          <g key={what}>
            <Label
              x={CONTENT.left + 28}
              y={416 + i * 42}
              size={18}
              color={palette.textMuted}
              anchor="start"
            >
              {what as string}
            </Label>
            <text
              x={CONTENT.left + LEFT_W - 28}
              y={422 + i * 42}
              textAnchor="end"
              fontSize={20}
              fontWeight={600}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {value as string}
            </text>
          </g>
        ))}
      </g>

      {/* ---- availability multiplies ---- */}
      <rect
        x={RIGHT_X}
        y={PANEL_TOP}
        width={CONTENT.right - RIGHT_X}
        height={PANEL_H}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <g opacity={uptime}>
        <Label x={(RIGHT_X + CONTENT.right) / 2} y={296} size={24} color={palette.danger}>
          {'Availability multiplies'}
        </Label>
        {(['hops', 'path', 'down a month'] as const).map((head, c) => (
          <Label
            key={head}
            x={c === 0 ? RIGHT_X + 32 : c === 1 ? RIGHT_X + 348 : CONTENT.right - 28}
            y={330}
            size={14}
            color={palette.textMuted}
            anchor={c === 0 ? 'start' : 'end'}
          >
            {head}
          </Label>
        ))}
        {AVAILABILITY.map((row, i) => {
          const y = 366 + i * 32;
          const named = row.hops === '6';
          return (
            <g key={row.hops}>
              {named ? (
                <rect
                  x={RIGHT_X + 16}
                  y={y - 16}
                  width={CONTENT.right - RIGHT_X - 32}
                  height={32}
                  rx={7}
                  fill={withAlpha(palette.danger, 0.16)}
                  opacity={uptimeRing}
                />
              ) : null}
              <text
                x={RIGHT_X + 32}
                y={y + 6}
                fontSize={19}
                fill={named ? palette.text : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.hops}
              </text>
              <text
                x={RIGHT_X + 348}
                y={y + 6}
                textAnchor="end"
                fontSize={19}
                fill={named ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.path}
              </text>
              <text
                x={CONTENT.right - 28}
                y={y + 6}
                textAnchor="end"
                fontSize={19}
                fill={named ? palette.text : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.down}
              </text>
            </g>
          );
        })}
      </g>

      <BeatBand frame={frame} beats={CHAIN_BEATS} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * One request in, five out. Every call and every response time is on screen
 * from frame 0; the beat marks which one you are actually waiting for.
 */
const CALLS = [
  { name: 'profiles', ms: 9 },
  { name: 'ranking', ms: 12 },
  { name: 'counts', ms: 7 },
  { name: 'ads', ms: 180 },
  { name: 'friends', ms: 11 },
] as const;
const SLOWEST = CALLS.reduce((worst, call) => (call.ms > worst.ms ? call : worst), CALLS[0]);
const MEAN = Math.round(CALLS.reduce((sum, call) => sum + call.ms, 0) / CALLS.length);

/* The five calls sit in a row across the full content width, one box per
 * column, so the fan reads as a fan and every column of the frame carries
 * something. Stacking them down the right-hand side was the earlier shape and
 * it could not be made to fit: five labelled boxes need more vertical room
 * than there is between the rule and the band. */
const CALL_W = 190;
const CALL_STEP = 240.5;
const callX = (i: number) => CONTENT.left + CALL_W / 2 + i * CALL_STEP;
const CALL_Y = 396;
const FAN_FROM: Point = { x: CONTENT.centreX, y: 288 };
const FAN_PANEL_TOP = 136;
const FAN_PANEL_BOTTOM = 276;
const SIDE_W = 416;

const FAN_BEATS: BandBeat[] = [
  {
    at: 0,
    readout: 'one in, five out',
    note: ['A fan-out is still one request. Five calls', 'leave, and all five have to come back.'],
    tone: 'accent',
  },
  {
    at: 5,
    readout: `you wait ${SLOWEST.ms} ms`,
    note: [`The average call took ${MEAN} ms. You do not`, 'get the average, you get the slowest.'],
    tone: 'danger',
  },
  {
    at: 11,
    readout: '1 request in 10 is slow',
    note: ['Ten calls, each slow one time in a', 'hundred. The odds compound against you.'],
    tone: 'danger',
  },
];

function FanOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const slow = ring(frame, 5);
  const tail = beat(frame, 11, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <HeadingRule>{'One request in, five out'}</HeadingRule>

      {/* ---- what arrives ---- */}
      <rect
        x={CONTENT.left}
        y={FAN_PANEL_TOP}
        width={SIDE_W}
        height={FAN_PANEL_BOTTOM - FAN_PANEL_TOP}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 24} y={164} size={15} color={palette.textMuted} anchor="start">
        {'what the caller asked for'}
      </Label>
      <text
        x={CONTENT.left + 24}
        y={212}
        fontSize={26}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'GET /feed'}
      </text>
      <Caption
        x={CONTENT.left + 24}
        y={242}
        lines={['One request from one person,', 'and one answer expected back.']}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.4}
      />

      {/* ---- what it costs when the fan is wider ---- */}
      <rect
        x={CONTENT.right - SIDE_W}
        y={FAN_PANEL_TOP}
        width={SIDE_W}
        height={FAN_PANEL_BOTTOM - FAN_PANEL_TOP}
        rx={14}
        fill={palette.surface}
        stroke={withAlpha(palette.danger, 0.55)}
        strokeWidth={1.8}
      />
      <g opacity={tail}>
        <Label
          x={CONTENT.right - SIDE_W + 24}
          y={164}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'and if the fan were ten calls wide'}
        </Label>
        <text
          x={CONTENT.right - SIDE_W + 24}
          y={212}
          fontSize={26}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1 - 0.99 ^ 10 = 0.10'}
        </text>
        <Caption
          x={CONTENT.right - SIDE_W + 24}
          y={242}
          lines={[
            'Ten calls, each slow one time in a hundred:',
            'one request in ten comes back slow.',
          ]}
          size={16}
          anchor="start"
          color={palette.danger}
          lineHeight={1.4}
        />
      </g>

      <Server x={CONTENT.centreX} y={196} width={250} height={108} label="feed service" />

      {CALLS.map((call, i) => {
        const x = callX(i);
        const slowest = call.name === SLOWEST.name;
        const mark = slowest ? slow : 0;
        const tone = mark > 0 ? palette.danger : palette.compute;
        return (
          <g key={call.name}>
            {mark > 0 ? (
              <rect
                x={x - CALL_W / 2 - 10}
                y={352}
                width={CALL_W + 20}
                height={148}
                rx={14}
                fill={withAlpha(palette.danger, 0.14)}
                opacity={mark}
              />
            ) : null}
            <Arrow
              from={FAN_FROM}
              to={{ x, y: 361 }}
              progress={1}
              color={mark > 0 ? palette.danger : palette.border}
              width={mark > 0 ? 3.5 : 2.5}
            />
            <Server
              x={x}
              y={CALL_Y}
              width={CALL_W}
              height={62}
              label={call.name}
              color={tone}
              status={mark > 0 ? 'danger' : 'ok'}
              opacity={mark > 0 ? 0.82 + 0.18 * pulse(frame, 30) : 1}
            />
            {/* One pixel a millisecond on a common track, so the four fast
                calls read as bars against the slow one and not as dots. */}
            <rect
              x={x - CALL_W / 2}
              y={456}
              width={CALL_W}
              height={12}
              rx={4}
              fill={palette.surfaceAlt}
            />
            <rect
              x={x - CALL_W / 2}
              y={456}
              width={Math.max(5, call.ms)}
              height={12}
              rx={4}
              fill={tone}
              opacity={0.9}
            />
            <text
              x={x}
              y={490}
              textAnchor="middle"
              fontSize={20}
              fontWeight={slowest ? 700 : 500}
              fill={mark > 0 ? palette.danger : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${call.ms} ms`}
            </text>
          </g>
        );
      })}

      <BeatBand frame={frame} beats={FAN_BEATS} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The procedure, which is the thing to remember. One line of type by design.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'Four moves, every time'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['Name the hops. Add them up.', 'Mark what waits. Find the fans.']}
          size={48}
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
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function ReadingARequestPath() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE.hops} durationInSeconds={21.6} name="hops">
        <HopsScene />
      </Scene>
      <Scene from={SCENE.budget} durationInSeconds={16} name="budget">
        <BudgetScene />
      </Scene>
      <Scene from={SCENE.chain} durationInSeconds={17} name="synchronous-chain">
        <ChainScene />
      </Scene>
      <Scene from={SCENE.fanout} durationInSeconds={17} name="fan-out">
        <FanOutScene />
      </Scene>
      <Scene from={SCENE.close} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
