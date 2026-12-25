import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Server,
  Stage,
  clamp01,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  interpolate,
  packetTravel,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'REST, RPC, and GraphQL';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* -------------------------------------------------------------------------
 * Scene 1 — one backend, three interfaces.
 *
 * All three rows are drawn from the scene's first frame; the cue moves the
 * emphasis rather than adding a row. The three callers are the ones the lesson
 * opens with, so scene 4's "choose by caller" lands on faces already seen.
 * ---------------------------------------------------------------------- */

interface StyleRow {
  caller: string;
  style: string;
  /** Mono, 17px, inside a 540px card: 48 characters is the ceiling. */
  request: string;
  madeOf: string;
  /** Seconds into the scene at which this row takes the foreground. */
  cue: number;
  kind: 'client' | 'compute' | 'queue';
}

const STYLE_ROWS: readonly StyleRow[] = [
  {
    caller: 'partner',
    style: 'REST',
    request: 'GET /orders/42',
    madeOf: 'made of nouns',
    cue: 6.1,
    kind: 'client',
  },
  {
    caller: 'payments',
    style: 'RPC',
    request: 'OrderService.GetOrderDetail(42)',
    madeOf: 'made of verbs',
    cue: 11.6,
    kind: 'compute',
  },
  {
    caller: 'mobile app',
    style: 'GraphQL',
    request: 'query { order(id:42){ total items } }',
    madeOf: 'made of a query',
    cue: 16.6,
    kind: 'queue',
  },
];

const ROW_GAP = 34;
const ROW_HEIGHT = 130;
/** Vertically centred stack of three rows — never a hardcoded y. */
const rowTop = CONTENT.centreY - (3 * ROW_HEIGHT + 2 * ROW_GAP) / 2;
const rowY = (i: number) => rowTop + ROW_HEIGHT / 2 + i * (ROW_HEIGHT + ROW_GAP);

const CALLER_X = 168;
const CARD_X = 300;
const CARD_W = 580;
const BACKEND_X = 1120;

function StylesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const backend: Point = { x: BACKEND_X - 70, y: CONTENT.centreY };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        One backend, three interfaces
      </Label>

      <Server
        x={BACKEND_X}
        y={CONTENT.centreY}
        width={124}
        height={92}
        label="orders service"
        color={palette.compute}
      />

      {STYLE_ROWS.map((row, i) => {
        const y = rowY(i);
        const emphasis = heldEmphasis(frame, row.cue * FPS);
        const accent = palette[row.kind];

        return (
          <g key={row.style} opacity={emphasis}>
            <Client
              x={CALLER_X}
              y={y}
              width={104}
              height={66}
              label={row.caller}
              color={accent}
              highlight={emphasis > 0.9 ? 1 : 0}
            />

            <Arrow
              from={{ x: CALLER_X + 56, y }}
              to={{ x: CARD_X - 10, y }}
              color={palette.border}
              width={2}
              head={false}
            />

            <rect
              x={CARD_X}
              y={y - 48}
              width={CARD_W}
              height={96}
              rx={10}
              fill={palette.surface}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={2}
            />
            <Label x={CARD_X + 22} y={y - 22} size={21} weight={700} color={accent} anchor="start">
              {row.style}
            </Label>
            <Label
              x={CARD_X + CARD_W - 22}
              y={y - 22}
              size={14}
              color={palette.textMuted}
              anchor="end"
            >
              {row.madeOf}
            </Label>
            <Label x={CARD_X + 22} y={y + 18} size={17} color={palette.text} anchor="start" mono>
              {row.request}
            </Label>

            <Arrow
              from={{ x: CARD_X + CARD_W + 10, y }}
              to={backend}
              color={accent}
              width={2}
              opacity={0.8}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 2 — the round trips, and what comes back.
 *
 * Both ladders are on screen from the first frame at reduced emphasis, so
 * neither half of the frame is ever blank while the narration describes it.
 * ---------------------------------------------------------------------- */

const LADDER_TOP = 196;
const LADDER_BOTTOM = 430;
/** Three round trips on the left, one on the right. */
const TRIP_LEFT = [0, 1, 2].map((i) => LADDER_TOP + 18 + i * 74);

/** 14 fields come back; the screen uses 4. */
const FIELD_COLS = 7;
const FIELD_ROWS = 2;
const USED_FIELDS = 4;

interface LadderProps {
  clientX: number;
  serverX: number;
  trips: readonly number[];
  requests: readonly string[];
  emphasis: number;
  accent: string;
  heading: string;
  /** Scene-local frame, for the packet that walks the ladder. */
  frame: number;
  packetStart: number;
  /** Lifelines stop where the trips do, so one trip does not draw two long
   *  empty rails down the right half of the frame. */
  lifelineBottom: number;
}

function Ladder({
  clientX,
  serverX,
  trips,
  requests,
  emphasis,
  accent,
  heading,
  frame,
  packetStart,
  lifelineBottom,
}: LadderProps) {
  const palette = usePalette();
  const midX = (clientX + serverX) / 2;

  const path: Point[] = trips.flatMap((y) => [
    { x: clientX, y },
    { x: serverX, y: y + 24 },
    { x: clientX, y: y + 48 },
  ]);
  const travel = packetTravel(frame, packetStart, 54 * trips.length, path);

  return (
    <g opacity={emphasis}>
      <Label x={midX} y={132} size={19} weight={700} color={accent}>
        {heading}
      </Label>

      <Client x={clientX} y={172} width={92} height={48} color={palette.client} />
      <Server x={serverX} y={172} width={92} height={48} color={palette.compute} />

      {[clientX, serverX].map((x) => (
        <line
          key={x}
          x1={x}
          y1={LADDER_TOP}
          x2={x}
          y2={lifelineBottom}
          stroke={palette.border}
          strokeWidth={1.5}
        />
      ))}

      {trips.map((y, i) => (
        <g key={y}>
          <Arrow from={{ x: clientX, y }} to={{ x: serverX, y: y + 24 }} color={accent} width={2} />
          <Arrow
            from={{ x: serverX, y: y + 24 }}
            to={{ x: clientX, y: y + 48 }}
            color={palette.textMuted}
            width={1.6}
            opacity={0.8}
          />
          <Label x={midX} y={y - 8} size={14} color={palette.text} mono>
            {requests[i] ?? ''}
          </Label>
        </g>
      ))}

      {travel.visible ? (
        <Packet at={travel.point} size={12} color={palette.packet} trail={14} />
      ) : null}
    </g>
  );
}

function RoundTripScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const restCue = 6.0 * FPS;
  const graphCue = 12.5 * FPS;
  const restEmphasis = heldEmphasis(frame, restCue);
  const graphEmphasis = heldEmphasis(frame, graphCue);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={80} size={FONT.heading} color={palette.textMuted}>
        An order, its customer, its line items
      </Label>

      <line
        x1={CONTENT.centreX}
        y1={110}
        x2={CONTENT.centreX}
        y2={CONTENT.bottom - 10}
        stroke={palette.border}
        strokeWidth={1}
        opacity={0.6}
      />

      <Ladder
        clientX={210}
        serverX={520}
        trips={TRIP_LEFT}
        requests={['GET /orders/42', 'GET /orders/42/items', 'GET /customers/19']}
        emphasis={restEmphasis}
        accent={palette.client}
        heading="REST: three dependent trips"
        frame={frame}
        packetStart={14}
        lifelineBottom={LADDER_BOTTOM}
      />

      <Ladder
        clientX={790}
        serverX={1100}
        trips={[TRIP_LEFT[0] as number]}
        requests={['query { order(id:42) }']}
        emphasis={graphEmphasis}
        accent={palette.queue}
        heading="GraphQL: one trip"
        frame={frame}
        packetStart={14}
        lifelineBottom={LADDER_TOP + 96}
      />

      {/* The gap the single trip leaves is filled by the thing that made it one
          trip: the fields the caller asked for. Mono 15px, left-aligned; the
          longest line here is 18 characters and the panel allows about 30.
          Written flat rather than indented because SVG collapses leading
          whitespace, so an indented block loses its indent. */}
      <g opacity={graphEmphasis}>
        <Label x={860} y={320} size={13} color={palette.textMuted} anchor="start">
          fields asked for
        </Label>
        {['order(id: 42)', 'total', 'customer { name }', 'items { sku qty }'].map((line, i) => (
          <Label
            key={line}
            x={860}
            y={350 + i * 26}
            size={15}
            color={palette.text}
            anchor="start"
            mono
          >
            {line}
          </Label>
        ))}
      </g>

      <g opacity={restEmphasis}>
        <Caption x={365} y={458} size={15} lines={['trip 3 cannot start until trip 1 answers']} />
      </g>

      {/* What comes back. Left: 14 fields for 4 used. Right: 4 for 4. */}
      <g opacity={restEmphasis}>
        <Label x={365} y={496} size={15} color={palette.textMuted}>
          14 fields back, 4 used
        </Label>
        {Array.from({ length: FIELD_COLS * FIELD_ROWS }, (_, i) => {
          const used = i < USED_FIELDS;
          return (
            <rect
              key={i}
              x={365 - (FIELD_COLS * 28) / 2 + (i % FIELD_COLS) * 28}
              y={516 + Math.floor(i / FIELD_COLS) * 28}
              width={22}
              height={22}
              rx={4}
              fill={used ? palette.client : withAlpha(palette.textMuted, 0.25)}
              stroke={used ? palette.client : palette.border}
              strokeWidth={1.5}
            />
          );
        })}
      </g>

      <g opacity={graphEmphasis}>
        <Label x={945} y={496} size={15} color={palette.textMuted}>
          4 fields back, 4 used
        </Label>
        {Array.from({ length: USED_FIELDS }, (_, i) => (
          <rect
            key={i}
            x={945 - (USED_FIELDS * 28) / 2 + i * 28}
            y={516}
            width={22}
            height={22}
            rx={4}
            fill={palette.queue}
            stroke={palette.queue}
            strokeWidth={1.5}
          />
        ))}
        <Caption x={945} y={574} lines={['the caller wrote the shape']} size={14} />
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 3 — the N+1 moves to the server, and batching moves it back.
 *
 * One scene, two beats, driven from the scene-local frame. The fifty resolver
 * squares and the database never move; what changes is where their arrows land,
 * which is the thing the lesson is actually about. Splitting this across two
 * `<Scene>`s would rebuild the fan under the viewer.
 * ---------------------------------------------------------------------- */

const RESOLVER_COLS = 10;
const RESOLVER_ROWS = 5;
const RESOLVER_COUNT = RESOLVER_COLS * RESOLVER_ROWS;
const RESOLVER_CELL = 24;
const GRID_CX = 330;
const GRID_CY = CONTENT.centreY + 62;
/** Below the fan, not inside it: before batching the fifty lines run from the
 *  grid to the database, and a box sitting on that path reads as part of it. */
const BATCH_X = 770;
const BATCH_Y = CONTENT.bottom - 110;
const DB_X = 1060;

const resolverAt = (i: number): Point => ({
  x: GRID_CX - ((RESOLVER_COLS - 1) * RESOLVER_CELL) / 2 + (i % RESOLVER_COLS) * RESOLVER_CELL,
  y:
    GRID_CY -
    ((RESOLVER_ROWS - 1) * RESOLVER_CELL) / 2 +
    Math.floor(i / RESOLVER_COLS) * RESOLVER_CELL,
});

function ResolverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  /** Seconds into the scene at which batching is introduced. */
  const BATCH_AT = 12.5 * FPS;
  const batched = progress(frame, BATCH_AT, 34, easeOutCubic);

  const dbEdge: Point = { x: DB_X - 58, y: CONTENT.centreY + 10 };
  const batchEdge: Point = { x: BATCH_X - 78, y: BATCH_Y };
  const queries = Math.round(interpolate(batched, [0, 1], [51, 2]));

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={78} size={FONT.heading} color={palette.textMuted}>
        Every field is backed by a resolver
      </Label>
      <Label x={CONTENT.centreX} y={112} size={17} color={palette.text} mono>
        {'query { orders(first:50) { total customer { name } } }'}
      </Label>

      <Database x={DB_X} y={CONTENT.centreY + 10} label="orders database" />

      {/* The orders resolver: one query, always. */}
      <Server
        x={GRID_CX}
        y={CONTENT.top + 108}
        width={200}
        height={58}
        label="orders resolver"
        color={palette.queue}
      />
      <Arrow
        from={{ x: GRID_CX + 104, y: CONTENT.top + 108 }}
        to={{ x: dbEdge.x, y: CONTENT.centreY - 24 }}
        color={palette.queue}
        width={2.2}
        label="1 query"
        labelOffset={-12}
      />

      {/* Fifty customer resolvers — the complete set, from the first frame. */}
      <Label x={GRID_CX} y={GRID_CY - 96} size={16} color={palette.text}>
        50 customer resolvers
      </Label>
      {Array.from({ length: RESOLVER_COUNT }, (_, i) => {
        const at = resolverAt(i);
        const target: Point = {
          x: interpolate(batched, [0, 1], [dbEdge.x, batchEdge.x]),
          y: interpolate(batched, [0, 1], [dbEdge.y, batchEdge.y]),
        };
        return (
          <g key={i}>
            <Arrow
              from={at}
              to={target}
              color={batched > 0.5 ? palette.queue : palette.danger}
              width={1}
              opacity={0.3}
              head={false}
            />
            <rect
              x={at.x - 8}
              y={at.y - 8}
              width={16}
              height={16}
              rx={3}
              fill={withAlpha(palette.queue, 0.5)}
              stroke={palette.queue}
              strokeWidth={1.2}
            />
          </g>
        );
      })}

      {/* The batch loader. Outlined from the first frame, so the reveal fills a
          slot the viewer is already looking at. */}
      <rect
        x={BATCH_X - 78}
        y={BATCH_Y - 36}
        width={156}
        height={72}
        rx={10}
        fill={withAlpha(palette.ok, 0.14 * batched)}
        stroke={palette.ok}
        strokeWidth={2}
        strokeDasharray={batched > 0.5 ? undefined : '7 7'}
        opacity={0.35 + 0.65 * batched}
      />
      <Label x={BATCH_X} y={BATCH_Y - 6} size={16} weight={700} color={palette.ok}>
        batch loader
      </Label>
      <Label x={BATCH_X} y={BATCH_Y + 18} size={14} color={palette.textMuted} mono>
        id in (50 ids)
      </Label>
      <Arrow
        from={{ x: BATCH_X + 82, y: BATCH_Y }}
        to={{ x: dbEdge.x, y: CONTENT.centreY + 48 }}
        color={palette.ok}
        width={2.4}
        opacity={batched}
        label="1 query"
        labelOffset={16}
      />

      {/* The readout falls as the fan collapses, so the number is watched. */}
      <g>
        <text
          x={GRID_CX + 70}
          y={CONTENT.bottom - 34}
          textAnchor="middle"
          fontSize={38}
          fontWeight={700}
          fill={batched > 0.5 ? palette.ok : palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${queries} database queries`}
        </text>
        <Caption x={GRID_CX + 70} y={CONTENT.bottom - 6} lines={['for one request']} size={15} />
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 4 — choose by caller.
 * ---------------------------------------------------------------------- */

interface CallerCard {
  caller: string;
  style: string;
  reason: string[];
  /** What the default costs, so the card is a trade-off rather than a verdict. */
  cost: string[];
  kind: 'client' | 'compute' | 'queue';
  cue: number;
}

const CALLER_CARDS: readonly CallerCard[] = [
  {
    caller: 'Public or partner API',
    style: 'REST over JSON',
    reason: ['Every HTTP client already', 'works, and responses cache'],
    cost: ['actions that are not nouns', 'never quite fit'],
    kind: 'client',
    cue: 5.5,
  },
  {
    caller: 'Service to service',
    style: 'gRPC',
    reason: ['A contract a compiler checks,', 'and nobody reads the wire'],
    cost: ['opaque on the wire, and', 'every caller needs the schema'],
    kind: 'compute',
    cue: 11.5,
  },
  {
    caller: 'Mobile or aggregating',
    style: 'GraphQL, or a gateway',
    reason: ['Round trips are the cost,', 'so let the caller ask once'],
    cost: ['you now own query cost', 'and caching'],
    kind: 'queue',
    cue: 11.5,
  },
];

const CARD_WIDTH = 340;
const CARD_GAP = 66;
const CARD_HEIGHT = 384;

function ChooseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const left = CONTENT.centreX - (3 * CARD_WIDTH + 2 * CARD_GAP) / 2;
  const top = CONTENT.centreY - CARD_HEIGHT / 2 + 22;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={92} size={26} weight={700} color={palette.text}>
        Choose by caller, not by taste
      </Label>

      {CALLER_CARDS.map((card, i) => {
        const x = left + i * (CARD_WIDTH + CARD_GAP);
        const cx = x + CARD_WIDTH / 2;
        const emphasis = heldEmphasis(frame, card.cue * FPS);
        const accent = palette[card.kind];

        return (
          <g key={card.caller} opacity={emphasis}>
            <rect
              x={x}
              y={top}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
              rx={12}
              fill={palette.surface}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={2}
            />
            <Client x={cx} y={top + 56} width={86} height={46} color={accent} />
            <Label x={cx} y={top + 124} size={17} color={palette.textMuted}>
              {card.caller}
            </Label>
            <Label x={cx} y={top + 170} size={24} weight={700} color={accent}>
              {card.style}
            </Label>
            <line
              x1={cx - 44}
              y1={top + 196}
              x2={cx + 44}
              y2={top + 196}
              stroke={accent}
              strokeWidth={2}
              opacity={0.6}
            />
            <Caption x={cx} y={top + 226} lines={card.reason} size={15} />
            <line
              x1={x + 28}
              y1={top + 288}
              x2={x + CARD_WIDTH - 28}
              y2={top + 288}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={cx} y={top + 314} size={13} color={palette.textMuted}>
              and it costs you
            </Label>
            <Caption x={cx} y={top + 340} lines={card.cost} size={15} color={palette.warn} />
          </g>
        );
      })}
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 5 — the question to carry out.
 * ---------------------------------------------------------------------- */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={clamp01(opacity)} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
          The question to ask
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['Who is the caller,', 'and what can they not change?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={410}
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

export default function ApiStyles() {
  return (
    <LessonVideo title={title} eyebrow="API Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={22.1} name="three-styles">
        <StylesScene />
      </Scene>

      <Scene from={24.5} durationInSeconds={19} name="round-trips">
        <RoundTripScene />
      </Scene>

      <Scene from={43.5} durationInSeconds={19} name="resolvers">
        <ResolverScene />
      </Scene>

      <Scene from={62.5} durationInSeconds={18} name="choose-by-caller">
        <ChooseScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
