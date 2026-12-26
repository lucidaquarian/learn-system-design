import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  Packet,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  packetTravel,
  progress,
  usePalette,
  withAlpha,
  type Palette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Adding a Cache and Watching It Help';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ shared
 * Every scene is composed at frame 0 and the narration cue only moves the
 * emphasis. Built the other way round — one `fadeIn` per cue — this lesson
 * spent its first seconds assembling itself in front of the viewer: the
 * opening scene was three boxes on a wide dark frame while the first sentence
 * was spoken. See CLAUDE.md, "Composing a scene".
 */

/** Emphasis keyed to a scene-local cue in seconds, held from the first frame. */
const beat = (frame: number, at: number, rest = 0.45, duration = 14): number =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** A focus ring that opens on its cue over something already on screen. */
const ringAt = (frame: number, at: number, duration = 14): number =>
  progress(frame, at * FPS, duration, easeInOut);

/** Which beat a scene is in, for a readout that must always carry a line. */
const beatIndex = (frame: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (frame >= at * FPS ? i : best), 0);

type Tone = keyof Palette;
const toneOf = (palette: Palette, tone: Tone): string => palette[tone];

/** The module's shared layout: one row, the same four x positions every time. */
const COL = { client: 175, app: 500, cache: 800, db: 1090 } as const;
/** Half-widths of the four node shapes, so arrows meet their edges. */
const HALF = { client: 54, app: 74, cache: 70, db: 66 } as const;
/**
 * Where a routed leg drops out of the underside of the Server box.
 *
 * Not the box's centre: NodeFrame centres the node's label directly under it,
 * so a leg leaving at `COL.app` descends through the middle of the word
 * "instance". 56px left of centre is still 18px inside the 148px box.
 */
const APP_TAP = COL.app - 56;

/** A bordered block. Panels are drawn at frame 0; only their contents dim. */
function Panel({
  x,
  y,
  width,
  height,
  tone,
  opacity = 1,
  fill,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: string;
  opacity?: number;
  fill?: string;
}) {
  const palette = usePalette();
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={12}
      fill={fill ?? palette.surface}
      stroke={tone ?? palette.border}
      strokeWidth={1.4}
      opacity={opacity}
    />
  );
}

/* ------------------------------------------------------------------ scene 1
 * The system from lesson two, the four numbers worth recording, and the
 * lopsided traffic that makes a cache worth trying at all. All three bands are
 * on screen from frame 0; the cues light the readouts and then the skew.
 */
interface BaselineCard {
  title: string;
  value: string;
  note: string;
  tone: Tone;
}

const BASELINE_CARDS: BaselineCard[] = [
  { title: 'Latency', value: '9 / 34 ms', note: 'p50 and p99, both, always', tone: 'text' },
  { title: 'Throughput', value: '500 /s', note: 'served, not just offered', tone: 'compute' },
  { title: 'Database queries', value: '500 /s', note: 'one lookup per redirect', tone: 'data' },
  {
    title: 'Where the time goes',
    value: 'the lookup',
    note: 'most of a request waits here',
    tone: 'warn',
  },
];

/** A Zipf-ish profile: a few codes fetched constantly, a very long tail. */
const SKEW_BARS = 28;
const SKEW_BASE = 592;
const skewHeight = (i: number): number => 204 / Math.pow(i + 1, 0.62);

function BaselineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const numbers = beat(frame, 5.1, 0.42);
  const skew = beat(frame, 10.6, 0.4);
  const rowY = 268;

  const load = packetTravel(Math.max(0, frame - 10) % 46, 0, 32, [
    { x: COL.client + HALF.client, y: rowY },
    { x: COL.app, y: rowY },
    { x: COL.db - HALF.db, y: rowY },
  ]);

  const cardWidth = 276;
  const cardGap = (CONTENT.right - CONTENT.left - 4 * cardWidth) / 3;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Measure first, or you cannot tell whether it helped'}
      </Label>

      {/* ---- the four numbers to record, full width across the top ---- */}
      {BASELINE_CARDS.map((card, i) => {
        const x = CONTENT.left + i * (cardWidth + cardGap);
        const tone = toneOf(palette, card.tone);
        return (
          <g key={card.title}>
            <Panel x={x} y={96} width={cardWidth} height={92} />
            <rect x={x} y={96} width={cardWidth} height={3} rx={1.5} fill={tone} />
            {/* 24 characters at 13px is the ceiling inside this card. */}
            <Label
              x={x + 16}
              y={122}
              size={13}
              color={palette.textMuted}
              anchor="start"
              weight={600}
            >
              {card.title}
            </Label>
            <Label
              x={x + 16}
              y={150}
              size={26}
              weight={700}
              color={tone}
              anchor="start"
              mono
              opacity={numbers}
            >
              {card.value}
            </Label>
            <Label
              x={x + 16}
              y={174}
              size={13}
              color={palette.textMuted}
              anchor="start"
              opacity={numbers}
            >
              {card.note}
            </Label>
          </g>
        );
      })}

      {/* ---- the system the numbers came off ---- */}
      <Client x={COL.client} y={rowY} label="client" />
      <Arrow
        from={{ x: COL.client + HALF.client, y: rowY }}
        to={{ x: COL.app - HALF.app, y: rowY }}
        color={palette.client}
        width={2.4}
      />
      <Server x={COL.app} y={rowY} width={148} label="instance" />
      <Arrow
        from={{ x: COL.app + HALF.app, y: rowY }}
        to={{ x: COL.db - HALF.db, y: rowY }}
        color={palette.data}
        width={2.4}
        label="one lookup per redirect"
      />
      <Database
        x={COL.db}
        y={rowY}
        width={132}
        height={112}
        label="links"
        highlight={ringAt(frame, 10.6)}
      />
      <Packet at={load.point} size={14} color={palette.packet} trail={20} />

      {/* ---- why a cache is worth trying at all ---- */}
      <g opacity={skew}>
        <Label x={CONTENT.left} y={364} size={15} color={palette.textMuted} anchor="start">
          {'Lookups a second, by link'}
        </Label>
        {Array.from({ length: SKEW_BARS }, (_, i) => {
          const pitch = (CONTENT.right - CONTENT.left) / SKEW_BARS;
          const h = skewHeight(i);
          const popular = i < 4;
          return (
            <rect
              key={i}
              x={CONTENT.left + i * pitch}
              y={SKEW_BASE - h}
              width={30}
              height={h}
              rx={4}
              fill={withAlpha(palette.data, popular ? 0.85 : 0.4)}
              stroke={palette.data}
              strokeWidth={popular ? 1.6 : 1}
            />
          );
        })}
        <Caption
          x={230}
          y={404}
          lines={['a handful of codes,', 'fetched constantly']}
          size={16}
          color={palette.text}
          anchor="start"
          lineHeight={1.5}
        />
        <Label x={560} y={452} size={16} color={palette.textMuted} anchor="start">
          {'the rest, fetched once or twice ever'}
        </Label>
        <Caption
          x={CONTENT.right}
          y={404}
          lines={['500 /s in total,', 'the same answer over and over']}
          size={16}
          color={palette.text}
          anchor="end"
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Look, miss, fetch, store. The diagram, the four lines and both notes are all
 * drawn at frame 0; the cue moves a highlight down the code and lights one of
 * the two verdicts, so no part of the frame waits its turn to exist.
 */
interface Step {
  code: string;
  /** SVG collapses leading whitespace, so the nesting is an x offset. */
  indent: number;
  note: string;
  at: number;
  tone: Tone;
}

/*
 * Scene-local beats, in seconds, keyed to the narration this scene runs under.
 * The lookup leaves the instance as "Look in the cache" is spoken and lands
 * `LOOK_FRAMES` later; that arrival — not the departure — is the moment the
 * miss is known, so the Miss badge and the `if url is null` line light with it.
 */
const LOOK = 5.5;
const LOOK_FRAMES = 22;
const MISS = LOOK + LOOK_FRAMES / FPS;
const FETCH = 11;
const STORE = 16.5;

const STEPS: Step[] = [
  { code: 'url = cache.get(code)', indent: 0, note: '1. look', at: 0.6, tone: 'cache' },
  { code: 'if url is null:', indent: 0, note: '2. a miss', at: MISS, tone: 'warn' },
  {
    code: 'url = db.lookup(code)',
    indent: 1,
    note: '3. fetch from the source',
    at: FETCH,
    tone: 'data',
  },
  {
    code: 'cache.set(code, url, ttl=60s)',
    indent: 1,
    note: '4. store, with an expiry',
    at: STORE,
    tone: 'cache',
  },
];

const STEP_BEATS = STEPS.map((s) => s.at);

function CacheAsideScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowY = 272;
  const stored = frame >= STORE * FPS;
  const active = beatIndex(frame, STEP_BEATS);

  /* Routed out of the instance, under the row and up the far side of the
   * cylinder: in cache-aside the cache never talks to the database, and a leg
   * up the middle would run straight through the database's own label. It
   * leaves at APP_TAP rather than the box's centre, which is where NodeFrame
   * puts the word "instance". */
  const missPath: Point[] = [
    { x: APP_TAP, y: rowY + 37 },
    { x: APP_TAP, y: 392 },
    { x: 1184, y: 392 },
    { x: 1184, y: rowY },
  ];
  const missEnd: Point = { x: COL.db + HALF.db + 4, y: rowY };

  const lookHop = packetTravel(frame, LOOK * FPS, LOOK_FRAMES, [
    { x: COL.app + HALF.app, y: rowY },
    { x: COL.cache - HALF.cache, y: rowY },
  ]);
  const missHop = packetTravel(frame, FETCH * FPS, 38, [...missPath, missEnd]);
  const storeHop = packetTravel(frame, STORE * FPS, 20, [
    { x: COL.app + HALF.app, y: rowY - 24 },
    { x: COL.cache - HALF.cache, y: rowY - 24 },
  ]);
  const hitHop = packetTravel(frame, (STORE + 3.4) * FPS, 22, [
    { x: COL.cache - HALF.cache, y: rowY + 24 },
    { x: COL.app + HALF.app, y: rowY + 24 },
  ]);

  const verdicts = [
    { key: 'miss', text: 'Miss', x: 747, tone: palette.warn, live: frame >= MISS * FPS && !stored },
    { key: 'hit', text: 'Hit', x: 853, tone: palette.ok, live: stored },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Cache-aside: the cache never talks to the database'}
      </Label>

      {/* ---- what the pattern is, in one line, full width ---- */}
      <Panel x={CONTENT.left} y={96} width={CONTENT.right - CONTENT.left} height={54} />
      <Label x={CONTENT.left + 24} y={123} size={17} color={palette.text} anchor="start">
        {'Ask the cache first. On a miss, fetch from the source of truth and put the answer back.'}
      </Label>
      <Label x={CONTENT.right - 24} y={123} size={15} color={palette.textMuted} anchor="end">
        {'usually Redis or Memcached'}
      </Label>

      {/* ---- both verdicts drawn, one of them live ---- */}
      {verdicts.map((v) => (
        <g key={v.key}>
          <rect
            x={v.x - 47}
            y={170}
            width={94}
            height={42}
            rx={9}
            fill={v.live ? withAlpha(v.tone, 0.2) : 'none'}
            stroke={v.tone}
            strokeWidth={v.live ? 2 : 1.4}
            opacity={v.live ? 1 : 0.4}
            {...(v.live ? {} : { strokeDasharray: '5 5' })}
          />
          <Label x={v.x} y={191} size={21} weight={700} color={v.tone} opacity={v.live ? 1 : 0.42}>
            {v.text}
          </Label>
        </g>
      ))}

      {/* ---- the request path ---- */}
      <Client x={COL.client} y={rowY} label="client" />
      <Arrow
        from={{ x: COL.client + HALF.client, y: rowY }}
        to={{ x: COL.app - HALF.app, y: rowY }}
        color={palette.client}
        width={2.4}
      />
      <Server x={COL.app} y={rowY} width={148} label="instance" />
      <Arrow
        from={{ x: COL.app + HALF.app, y: rowY }}
        to={{ x: COL.cache - HALF.cache, y: rowY }}
        color={palette.cache}
        width={2.4}
      />
      <Cache
        x={COL.cache}
        y={rowY}
        width={140}
        height={92}
        label="cache"
        sublabel={stored ? 'k3f9qz to example.com' : 'empty'}
        highlight={stored ? ringAt(frame, STORE, 12) : 0}
      />
      <Arrow
        from={missPath[0] as Point}
        to={missEnd}
        via={missPath.slice(1)}
        color={palette.data}
        width={2.4}
        label="only on a miss"
        labelOffset={-14}
      />
      <Database
        x={COL.db}
        y={rowY}
        width={132}
        height={112}
        label="links"
        sublabel="source of truth"
        highlight={frame >= FETCH * FPS ? ringAt(frame, FETCH, 12) : 0}
      />

      {lookHop.visible ? (
        <Packet at={lookHop.point} size={14} color={palette.cache} trail={18} />
      ) : null}
      {missHop.visible ? (
        <Packet at={missHop.point} size={14} color={palette.data} trail={18} />
      ) : null}
      {storeHop.visible ? (
        <Packet at={storeHop.point} size={14} color={palette.cache} trail={18} label="set" />
      ) : null}
      {hitHop.visible ? <Packet at={hitHop.point} size={14} color={palette.ok} trail={18} /> : null}

      {/* ---- the four lines, with the live one marked ---- */}
      <Panel x={CONTENT.left} y={416} width={676} height={180} />
      <Label x={CONTENT.left + 24} y={444} size={15} color={palette.textMuted} anchor="start">
        {'Four lines, in the application'}
      </Label>
      {STEPS.map((step, i) => {
        const y = 482 + i * 30;
        const tone = toneOf(palette, step.tone);
        const live = active === i;
        return (
          <g key={step.note}>
            <rect
              x={CONTENT.left + 12}
              y={y - 15}
              width={652}
              height={30}
              rx={6}
              fill={withAlpha(tone, live ? 0.16 : 0)}
              stroke={tone}
              strokeWidth={1.4}
              opacity={live ? ringAt(frame, step.at, 10) * 0.9 : 0}
            />
            {/* 31 monospace characters at 17px is the ceiling before the note. */}
            <Label
              x={CONTENT.left + 28 + step.indent * 22}
              y={y}
              size={17}
              anchor="start"
              mono
              color={live ? palette.text : palette.textMuted}
            >
              {step.code}
            </Label>
            <Label
              x={470}
              y={y}
              size={15}
              anchor="start"
              weight={live ? 650 : 400}
              color={live ? tone : palette.textMuted}
            >
              {step.note}
            </Label>
          </g>
        );
      })}

      {/* ---- what the shape of the pattern buys and costs ---- */}
      <Panel x={764} y={416} width={CONTENT.right - 764} height={180} />
      <Label x={788} y={444} size={15} color={palette.textMuted} anchor="start">
        {'What the pattern does not do'}
      </Label>
      {/* Not a restatement of the heading: what the application is left
       * holding, which is what scene 5 then charges it for. ~52 characters
       * at 15px is the ceiling inside this panel. */}
      <Caption
        x={788}
        y={478}
        lines={[
          'It does not notice a write to the database.',
          'The application is in charge of both copies.',
        ]}
        size={15}
        color={palette.text}
        anchor="start"
        lineHeight={1.6}
      />
      <line x1={788} y1={524} x2={1192} y2={524} stroke={palette.border} strokeWidth={1} />
      <Label x={788} y={550} size={15} color={palette.textMuted} anchor="start">
        {'If the cache is unavailable'}
      </Label>
      <Label x={788} y={578} size={15} color={palette.ok} anchor="start">
        {'Reads fall through: slower, not broken.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * A hundred lookups, four of which miss. The complete grid is drawn at frame 0
 * — it is the one thing the scene is about, and building it up a row at a time
 * left the count invisible for the seconds the count was being explained.
 */
const MISSES = new Set([7, 23, 58, 81]);
const CELL = 40;
const CELL_GAP = 8;
const GRID_X = CONTENT.left;
const GRID_Y = 124;

function HitRateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const RESULT = 6;
  const result = beat(frame, RESULT, 0.42);
  const aside = beat(frame, RESULT, 0.5);
  const missRing = ringAt(frame, RESULT, 16);
  const rightX = 568;
  const rightMid = (rightX + CONTENT.right) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Hit rate: the share of lookups that find what they wanted'}
      </Label>

      <Label x={CONTENT.left} y={106} size={16} color={palette.textMuted} anchor="start">
        {'One hundred lookups'}
      </Label>
      {Array.from({ length: 100 }, (_, i) => {
        const row = Math.floor(i / 10);
        const col = i % 10;
        const miss = MISSES.has(i);
        const x = GRID_X + col * (CELL + CELL_GAP);
        const y = GRID_Y + row * (CELL + CELL_GAP);
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={CELL}
              height={CELL}
              rx={7}
              fill={withAlpha(miss ? palette.data : palette.cache, 0.8)}
              stroke={miss ? palette.data : palette.cache}
              strokeWidth={1.5}
            />
            {miss ? (
              <rect
                x={x - 5}
                y={y - 5}
                width={CELL + 10}
                height={CELL + 10}
                rx={10}
                fill="none"
                stroke={palette.text}
                strokeWidth={2}
                opacity={missRing * 0.9}
              />
            ) : null}
          </g>
        );
      })}

      {/* ---- the number itself ---- */}
      <Panel x={rightX} y={GRID_Y} width={CONTENT.right - rightX} height={140} />
      <Label x={rightMid} y={160} size={19} color={palette.text} mono>
        {'hit rate = hits / (hits + misses)'}
      </Label>
      <Label
        x={rightMid}
        y={216}
        size={30}
        weight={700}
        color={palette.cache}
        mono
        opacity={result}
      >
        {'96 / (96 + 4) = 96%'}
      </Label>

      {/* ---- and what it takes off the database ---- */}
      <Panel x={rightX} y={280} width={CONTENT.right - rightX} height={140} />
      <Label x={rightMid} y={312} size={15} color={palette.textMuted}>
        {'What the database is still asked for'}
      </Label>
      <g opacity={result}>
        <Label x={712} y={362} size={30} weight={700} color={palette.textMuted} mono>
          {'500 /s'}
        </Label>
        <Arrow
          from={{ x: 790, y: 362 }}
          to={{ x: 1000, y: 362 }}
          color={palette.ok}
          width={2.4}
          label="4 in 100 still miss"
          labelOffset={-18}
        />
        <Label x={1072} y={362} size={30} weight={700} color={palette.ok} mono>
          {'20 /s'}
        </Label>
        <Label x={712} y={398} size={13} color={palette.textMuted}>
          {'before'}
        </Label>
        <Label x={1072} y={398} size={13} color={palette.textMuted}>
          {'after'}
        </Label>
      </g>

      {/* ---- the legend, and what a low number would be telling you ---- */}
      <Panel x={rightX} y={436} width={CONTENT.right - rightX} height={160} />
      {[
        { key: 'hit', tone: palette.cache, text: '96 served from the cache', y: 468 },
        { key: 'miss', tone: palette.data, text: '4 went to the database', y: 504 },
      ].map((row) => (
        <g key={row.key}>
          <rect
            x={rightX + 24}
            y={row.y - 11}
            width={22}
            height={22}
            rx={5}
            fill={withAlpha(row.tone, 0.8)}
            stroke={row.tone}
            strokeWidth={1.5}
          />
          <Label x={rightX + 58} y={row.y} size={16} color={palette.text} anchor="start">
            {row.text}
          </Label>
        </g>
      ))}
      <Caption
        x={rightX + 24}
        y={552}
        lines={[
          'Keys too specific, an expiry too short, or a working set',
          'too big: a low hit rate is a diagnosis, not a dead end.',
        ]}
        size={15}
        color={palette.textMuted}
        anchor="start"
        lineHeight={1.6}
        opacity={aside}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The same load measured again, and the arithmetic that explains why the tail
 * did not move with the median. Both bars of both rows are drawn at the start:
 * the comparison *is* the scene, so there is nothing to withhold.
 */
interface BarRow {
  label: string;
  before: number;
  after: number;
  y: number;
}

const BAR_ROWS: BarRow[] = [
  { label: 'p50', before: 9, after: 4, y: 158 },
  { label: 'p99', before: 34, after: 20, y: 268 },
];

const BAR_X = 180;
const BAR_SCALE = 10;

function ResultScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WHY = 6;
  const CLOSER = 12.5;
  const grow = progress(frame, 0, 18, easeInOut);
  const why = beat(frame, WHY, 0.45);
  const closer = beat(frame, CLOSER, 0.4);
  const rightX = 696;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same 500 requests a second, measured again'}
      </Label>

      {/* ---- latency, before and after ---- */}
      <Panel x={CONTENT.left} y={96} width={608} height={284} />
      <Label x={CONTENT.left + 24} y={126} size={15} color={palette.textMuted} anchor="start">
        {'Response time, in milliseconds'}
      </Label>
      {BAR_ROWS.map((row) => (
        <g key={row.label}>
          <Label x={80} y={row.y + 44} size={24} weight={700} color={palette.text} anchor="start">
            {row.label}
          </Label>
          {[
            { tag: 'before', value: row.before, y: row.y, colour: palette.textMuted },
            { tag: 'after', value: row.after, y: row.y + 50, colour: palette.ok },
          ].map((bar) => (
            <g key={bar.tag}>
              <Label x={172} y={bar.y + 19} size={13} color={bar.colour} anchor="end">
                {bar.tag}
              </Label>
              <rect
                x={BAR_X}
                y={bar.y}
                width={bar.value * BAR_SCALE * grow}
                height={38}
                rx={7}
                fill={withAlpha(bar.colour, 0.32)}
                stroke={bar.colour}
                strokeWidth={2}
              />
              <Label
                x={BAR_X + bar.value * BAR_SCALE * grow + 14}
                y={bar.y + 19}
                size={22}
                weight={700}
                color={bar.colour}
                anchor="start"
                mono
              >
                {`${bar.value} ms`}
              </Label>
            </g>
          ))}
        </g>
      ))}

      {/* ---- and what the database was asked for ---- */}
      <Panel x={CONTENT.left} y={396} width={608} height={200} />
      <Label x={CONTENT.left + 24} y={426} size={15} color={palette.textMuted} anchor="start">
        {'And what the database was asked for'}
      </Label>
      <Label x={230} y={484} size={34} weight={700} color={palette.textMuted} mono>
        {'500 /s'}
      </Label>
      <Arrow from={{ x: 320, y: 484 }} to={{ x: 430, y: 484 }} color={palette.ok} width={2.4} />
      <Label x={520} y={484} size={34} weight={700} color={palette.ok} mono>
        {'20 /s'}
      </Label>
      <Label x={230} y={520} size={13} color={palette.textMuted}>
        {'before'}
      </Label>
      <Label x={520} y={520} size={13} color={palette.textMuted}>
        {'after'}
      </Label>
      <Label x={CONTENT.left + 24} y={562} size={15} color={palette.text} anchor="start">
        {'A twenty-fifth of the reads it carried before.'}
      </Label>

      {/* ---- why the tail did not halve ---- */}
      <Panel x={rightX} y={96} width={CONTENT.right - rightX} height={500} />
      <Label x={rightX + 24} y={126} size={17} weight={650} color={palette.text} anchor="start">
        {'Why the tail did not halve'}
      </Label>
      <g opacity={why}>
        <Caption
          x={rightX + 24}
          y={172}
          lines={[
            '96 in 100 are hits. 4 in 100 miss.',
            'The slowest 1 in 100 sits inside that 4,',
            'so p99 still measures a miss, and a miss',
            'now pays for the cache lookup as well.',
          ]}
          size={16}
          color={palette.text}
          anchor="start"
          lineHeight={1.62}
        />
        <rect
          x={rightX + 24}
          y={286}
          width={CONTENT.right - rightX - 48}
          height={100}
          rx={10}
          fill={palette.surfaceAlt}
        />
        <Label x={956} y={318} size={23} color={palette.text} mono>
          {'0.96 + 0.04x = 0.99'}
        </Label>
        <Label x={956} y={358} size={23} weight={700} color={palette.accent} mono>
          {'x = 0.75'}
        </Label>
        <Caption
          x={rightX + 24}
          y={420}
          lines={[
            'The overall p99 is now the 75th percentile',
            'of the misses, where it used to be the 99th',
            'of everything: a far less extreme point of',
            'the same distribution.',
          ]}
          size={16}
          color={palette.textMuted}
          anchor="start"
          lineHeight={1.62}
        />
      </g>
      <Caption
        x={rightX + 24}
        y={540}
        lines={['A cache moves the typical request a long', 'way, and the tail hardly at all.']}
        size={17}
        color={palette.accent}
        anchor="start"
        lineHeight={1.6}
        opacity={closer}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * One fact in two places, the window in which they disagree, and the two blunt
 * instruments for it. One scene, three beats: the write is drawn into a
 * diagram that is already standing, rather than cutting to a new one.
 */
interface Tool {
  key: string;
  title: string;
  lines: string[];
  tone: Tone;
  x: number;
}

const TOOLS: Tool[] = [
  {
    key: 'ttl',
    title: 'A time to live',
    lines: [
      'Bounds how wrong you can be: 60 seconds,',
      'guaranteed, with no extra code. It costs hit rate.',
    ],
    tone: 'warn',
    x: CONTENT.left,
  },
  {
    key: 'delete',
    title: 'Delete the key on write',
    lines: [
      'Closes the window in the common case. If the',
      'delete fails, the expiry is the backstop.',
    ],
    tone: 'ok',
    x: 652,
  },
];

function StalenessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WRITE = 6;
  const TOOLS_AT = 12;
  const written = frame >= WRITE * FPS;
  const windowLit = beat(frame, WRITE, 0.4);
  const tools = beat(frame, TOOLS_AT, 0.4);
  const rowY = 220;

  /* Same routing as the miss path in scene 2, and leaving the box at APP_TAP
   * for the same reason: the centred "instance" label sits under COL.app. */
  const writePath: Point[] = [
    { x: APP_TAP, y: rowY + 37 },
    { x: APP_TAP, y: 340 },
    { x: 1184, y: 340 },
    { x: 1184, y: rowY },
  ];
  const writeEnd: Point = { x: COL.db + HALF.db + 4, y: rowY };
  const writeHop = packetTravel(frame, WRITE * FPS, 34, [...writePath, writeEnd]);

  const railY = 404;
  const WRITE_X = 200;
  const EXPIRY_X = 880;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two copies of one fact'}
      </Label>

      <Panel x={CONTENT.left} y={96} width={CONTENT.right - CONTENT.left} height={54} />
      <Label x={CONTENT.left + 24} y={123} size={17} color={palette.text} anchor="start">
        {'Before this lesson, one fact lived in one place. Now the mapping exists twice.'}
      </Label>
      <Label x={CONTENT.right - 24} y={123} size={15} color={palette.textMuted} anchor="end">
        {'and the copies can disagree'}
      </Label>

      {/* ---- the write, landing on one copy only ---- */}
      <Client x={COL.client} y={rowY} label="editor" />
      <Arrow
        from={{ x: COL.client + HALF.client, y: rowY }}
        to={{ x: COL.app - HALF.app, y: rowY }}
        color={palette.client}
        width={2.4}
        label="edit the link"
      />
      <Server x={COL.app} y={rowY} width={148} label="instance" />
      <Arrow
        from={{ x: COL.app + HALF.app, y: rowY }}
        to={{ x: COL.cache - HALF.cache, y: rowY }}
        color={palette.cache}
        width={2.4}
        dashed
        label="reads still come here"
      />
      <Cache
        x={COL.cache}
        y={rowY}
        width={140}
        height={92}
        label="cache"
        sublabel={written ? 'still example.com/old' : 'example.com/old'}
        status={written ? 'danger' : 'idle'}
        highlight={written ? ringAt(frame, WRITE, 14) : 0}
      />
      <Arrow
        from={writePath[0] as Point}
        to={writeEnd}
        via={writePath.slice(1)}
        color={palette.data}
        width={2.4}
        label="only the database is written"
        labelOffset={-14}
      />
      <Database
        x={COL.db}
        y={rowY}
        width={132}
        height={112}
        label="links"
        sublabel={written ? 'now example.com/new' : 'example.com/old'}
        status={written ? 'ok' : 'idle'}
      />
      {/* No label on the packet: it rides the y=340 run, where its label would
       * share a baseline with the arrow's own "only the database is written". */}
      {writeHop.visible ? (
        <Packet at={writeHop.point} size={14} color={palette.data} trail={18} />
      ) : null}

      {/* ---- the window you just agreed to ---- */}
      <g opacity={windowLit}>
        <Panel x={CONTENT.left} y={railY} width={CONTENT.right - CONTENT.left} height={40} />
        <rect
          x={WRITE_X}
          y={railY}
          width={EXPIRY_X - WRITE_X}
          height={40}
          fill={withAlpha(palette.danger, 0.22)}
        />
        <rect
          x={EXPIRY_X}
          y={railY}
          width={CONTENT.right - EXPIRY_X}
          height={40}
          rx={8}
          fill={withAlpha(palette.ok, 0.16)}
        />
        {[WRITE_X, EXPIRY_X].map((x) => (
          <line
            key={x}
            x1={x}
            y1={railY}
            x2={x}
            y2={railY + 40}
            stroke={palette.text}
            strokeWidth={2}
          />
        ))}
        <Label x={WRITE_X + 6} y={390} size={15} color={palette.text} anchor="start">
          {'the write commits'}
        </Label>
        <Label x={EXPIRY_X + 6} y={390} size={15} color={palette.text} anchor="start">
          {'the entry expires'}
        </Label>
        <Label x={132} y={424} size={13} color={palette.textMuted}>
          {'in step'}
        </Label>
        <Label x={540} y={424} size={14} color={palette.danger}>
          {'every reader still gets the old destination, for up to 60 seconds'}
        </Label>
        <Label x={1048} y={424} size={14} color={palette.ok}>
          {'the next reader takes the miss'}
        </Label>
        <Label x={CONTENT.left} y={468} size={15} color={palette.textMuted} anchor="start">
          {'A stale read: the two copies disagree until the entry expires.'}
        </Label>
      </g>

      {/* ---- the two blunt instruments ---- */}
      {TOOLS.map((tool) => {
        const tone = toneOf(palette, tool.tone);
        return (
          <g key={tool.key} opacity={tools}>
            <Panel x={tool.x} y={488} width={564} height={108} tone={tone} />
            <Label x={tool.x + 24} y={518} size={18} weight={700} color={tone} anchor="start">
              {tool.title}
            </Label>
            <Caption
              x={tool.x + 24}
              y={550}
              lines={tool.lines}
              size={15}
              color={palette.text}
              anchor="start"
              lineHeight={1.6}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * The closing card: the finished system, its numbers, and the one number
 * nobody has measured yet.
 */
interface Readout {
  value: string;
  label: string;
  tone: Tone;
}

const CLOSING_READOUTS: Readout[] = [
  { value: '4 ms', label: 'p50, was 9', tone: 'ok' },
  { value: '20 ms', label: 'p99, was 34', tone: 'text' },
  { value: '20 /s', label: 'database, was 500', tone: 'data' },
  { value: '? /s', label: 'capacity, unmeasured', tone: 'danger' },
];

function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const rowY = 250;
  const settle = progress(frame, 0, 16, easeInOut);

  /* The leftover 20 /s leaves the *instance*, not the cache: the scene before
   * this one spends twenty-two seconds on the fact that in cache-aside the
   * cache never talks to the database, and the closing card is the picture the
   * viewer is left with. Same routing as that scene's miss path. */
  const missPath: Point[] = [
    { x: APP_TAP, y: rowY + 37 },
    { x: APP_TAP, y: 372 },
    { x: 1184, y: 372 },
    { x: 1184, y: rowY },
  ];
  const missEnd: Point = { x: COL.db + HALF.db + 4, y: rowY };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What you have now'}
      </Label>

      <Client x={COL.client} y={rowY} label="client" />
      <Arrow
        from={{ x: COL.client + HALF.client, y: rowY }}
        to={{ x: COL.app - HALF.app, y: rowY }}
        color={palette.client}
        width={2.4}
      />
      <Server x={COL.app} y={rowY} width={148} label="instance" sublabel="stateless" />
      <Arrow
        from={{ x: COL.app + HALF.app, y: rowY }}
        to={{ x: COL.cache - HALF.cache, y: rowY }}
        color={palette.cache}
        width={2.4}
      />
      <Cache x={COL.cache} y={rowY} width={140} height={92} label="cache" sublabel="96% hit rate" />
      <Arrow
        from={missPath[0] as Point}
        to={missEnd}
        via={missPath.slice(1)}
        color={palette.data}
        width={2.4}
        dashed
        label="20 /s"
        labelOffset={-14}
      />
      <Database x={COL.db} y={rowY} width={132} height={112} label="links" />

      <Panel x={CONTENT.left} y={396} width={CONTENT.right - CONTENT.left} height={104} />
      {CLOSING_READOUTS.map((readout, i) => {
        const x = CONTENT.left + 138 + i * 292;
        const tone = toneOf(palette, readout.tone);
        return (
          <g key={readout.label} opacity={settle}>
            <Label x={x} y={442} size={32} weight={700} color={tone} mono>
              {readout.value}
            </Label>
            <Label x={x} y={476} size={14} color={palette.textMuted}>
              {readout.label}
            </Label>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={552}
        size={24}
        weight={700}
        color={palette.accent}
        opacity={settle}
      >
        {'Next: find the limits on purpose'}
      </Label>
    </Stage>
  );
}

export default function AddACache() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.6} name="baseline">
        <BaselineScene />
      </Scene>

      <Scene from={18} durationInSeconds={22} name="cache-aside">
        <CacheAsideScene />
      </Scene>

      <Scene from={40} durationInSeconds={12} name="hit-rate">
        <HitRateScene />
      </Scene>

      <Scene from={52} durationInSeconds={18.5} name="result">
        <ResultScene />
      </Scene>

      <Scene from={70.5} durationInSeconds={18} name="staleness">
        <StalenessScene />
      </Scene>

      <Scene from={88.5} durationInSeconds={7.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
