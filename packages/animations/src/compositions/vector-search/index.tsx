import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Stage,
  hash32,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Vector Search and Approximate Nearest Neighbours';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis that is already on screen at frame 0 and takes the foreground on
 *  its cue, with the cue given in scene-local seconds. */
const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Deterministic 0..1 from a seed, so the point field is identical every render. */
const rand = (seed: string) => hash32(seed) / 0xffffffff;

/* ------------------------------------------------------------------ scene 1 */

const FIELD_CENTRE: Point = { x: 372, y: 348 };
const FIELD_RADIUS = 196;

/** A corpus as a disc of points, with the query at its centre. */
const FIELD_POINTS: Point[] = Array.from({ length: 164 }, (_, i) => {
  const angle = rand(`vs-angle-${i}`) * Math.PI * 2;
  // sqrt keeps the density even rather than crowding the centre.
  const radius = Math.sqrt(rand(`vs-radius-${i}`)) * FIELD_RADIUS;
  return {
    x: FIELD_CENTRE.x + Math.cos(angle) * radius,
    y: FIELD_CENTRE.y + Math.sin(angle) * radius * 0.92,
  };
});

const distanceToQuery = (p: Point) => Math.hypot(p.x - FIELD_CENTRE.x, p.y - FIELD_CENTRE.y);

/** The ten the approximate search actually returns. */
const NEAREST = [...FIELD_POINTS.keys()]
  .sort((a, b) => distanceToQuery(FIELD_POINTS[a] as Point) - distanceToQuery(FIELD_POINTS[b] as Point))
  .slice(0, 10);
const NEAREST_SET = new Set(NEAREST);

interface ScanRow {
  label: string;
  exact: string;
  approx: string;
}

const SCAN_ROWS: readonly ScanRow[] = [
  { label: 'Vectors compared', exact: '2,000,000', approx: '~1,200' },
  { label: 'Bytes read', exact: '12 GB', approx: 'a few MB' },
  { label: 'Query latency', exact: 'hundreds of ms', approx: 'single-digit ms' },
  { label: 'Recall at ten', exact: '100%', approx: '97%' },
];

function ExactScanScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COMPARE = 5.0;
  const COST = 10.2;
  const APPROX = 15.6;

  const compare = beat(frame, COMPARE, 0.5, 18);
  const cost = beat(frame, COST, 0.3, 18);
  const approx = beat(frame, APPROX, 0, 20);

  // Panel geometry. 536 wide leaves the three columns clear of each other at
  // the sizes below; the longest value string is "hundreds of ms" at 18px.
  const PANEL_X = 664;
  const PANEL_W = CONTENT.right - PANEL_X;
  const PANEL_Y = 150;
  const ROW_Y = (i: number) => 246 + i * 62;
  const EXACT_X = PANEL_X + 244;
  const APPROX_X = PANEL_X + 424;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Nearest neighbours, exactly or approximately'}
      </Label>

      {/* The corpus is drawn whole from the first frame; the cues move the
          emphasis over it rather than adding points one at a time. */}
      <ellipse
        cx={FIELD_CENTRE.x}
        cy={FIELD_CENTRE.y}
        rx={FIELD_RADIUS + 34}
        ry={FIELD_RADIUS * 0.92 + 34}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={FIELD_CENTRE.x} y={FIELD_CENTRE.y + FIELD_RADIUS * 0.92 + 58} size={16} color={palette.textMuted}>
        {'two million help articles, as points'}
      </Label>

      {FIELD_POINTS.map((p, i) => {
        const near = NEAREST_SET.has(i);
        // Every ray exists from the start at low emphasis. On the approximate
        // cue all but the ten nearest drop away.
        const rayOpacity = near
          ? 0.1 + 0.3 * compare + 0.6 * approx
          : (0.1 + 0.28 * compare) * (1 - 0.92 * approx);
        return (
          <g key={i}>
            <line
              x1={FIELD_CENTRE.x}
              y1={FIELD_CENTRE.y}
              x2={p.x}
              y2={p.y}
              stroke={near ? palette.accent : palette.textMuted}
              strokeWidth={near ? 1.6 : 0.9}
              opacity={rayOpacity}
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={near ? 4.6 : 3.4}
              fill={near ? palette.accent : palette.textMuted}
              opacity={near ? 0.55 + 0.45 * approx : 0.75 - 0.3 * approx}
            />
            {near ? (
              <circle
                cx={p.x}
                cy={p.y}
                r={9}
                fill="none"
                stroke={palette.accent}
                strokeWidth={1.5}
                opacity={approx}
              />
            ) : null}
          </g>
        );
      })}

      <Packet at={FIELD_CENTRE} size={18} color={palette.client} />
      <Label x={FIELD_CENTRE.x} y={FIELD_CENTRE.y - 32} size={15} color={palette.client}>
        {'query'}
      </Label>

      {/* Readout. The approximate column is an outlined slot from frame 0, so
          the reveal fills a space the viewer is already looking at. */}
      <rect
        x={PANEL_X}
        y={PANEL_Y}
        width={PANEL_W}
        height={344}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={APPROX_X - 98}
        y={PANEL_Y + 18}
        width={196}
        height={308}
        rx={10}
        fill={approx > 0.05 ? withAlpha(palette.ok, 0.08) : 'none'}
        stroke={palette.ok}
        strokeWidth={1.4}
        strokeDasharray={approx > 0.9 ? undefined : '8 7'}
        opacity={0.35 + 0.65 * approx}
      />
      <Label x={EXACT_X} y={PANEL_Y + 44} size={17} weight={650} color={palette.danger}>
        {'Exact'}
      </Label>
      <Label
        x={APPROX_X}
        y={PANEL_Y + 44}
        size={17}
        weight={650}
        color={palette.ok}
        opacity={0.4 + 0.6 * approx}
      >
        {'Approximate'}
      </Label>

      {SCAN_ROWS.map((row, i) => {
        const lit = i < 2 ? compare : cost;
        return (
          <g key={row.label}>
            <line
              x1={PANEL_X + 20}
              y1={ROW_Y(i) - 26}
              x2={PANEL_X + PANEL_W - 20}
              y2={ROW_Y(i) - 26}
              stroke={palette.border}
              strokeWidth={1}
              opacity={0.7}
            />
            <Label
              x={PANEL_X + 22}
              y={ROW_Y(i)}
              size={16}
              anchor="start"
              color={palette.textMuted}
              opacity={0.55 + 0.45 * lit}
            >
              {row.label}
            </Label>
            <text
              x={EXACT_X}
              y={ROW_Y(i) + 6}
              textAnchor="middle"
              fontSize={18}
              fontWeight={650}
              fill={palette.danger}
              opacity={(0.5 + 0.5 * lit) * (1 - 0.45 * approx)}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.exact}
            </text>
            <text
              x={APPROX_X}
              y={ROW_Y(i) + 6}
              textAnchor="middle"
              fontSize={18}
              fontWeight={650}
              fill={palette.ok}
              opacity={approx}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.approx}
            </text>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** A small graph, laid out once so the walk and the edges agree. */
const GRAPH_NODES: Point[] = Array.from({ length: 30 }, (_, i) => ({
  x: 108 + rand(`vs-gx-${i}`) * 436,
  y: 190 + rand(`vs-gy-${i}`) * 254,
}));

/** Each node joined to its three nearest, which is what HNSW's lower layer is. */
const GRAPH_EDGES: Array<[number, number]> = (() => {
  const edges = new Set<string>();
  GRAPH_NODES.forEach((node, i) => {
    const near = [...GRAPH_NODES.keys()]
      .filter((j) => j !== i)
      .sort(
        (a, b) =>
          Math.hypot(GRAPH_NODES[a]!.x - node.x, GRAPH_NODES[a]!.y - node.y) -
          Math.hypot(GRAPH_NODES[b]!.x - node.x, GRAPH_NODES[b]!.y - node.y),
      )
      .slice(0, 3);
    for (const j of near) edges.add([i, j].sort((a, b) => a - b).join('-'));
  });
  return [...edges].map((k) => k.split('-').map(Number) as [number, number]);
})();

/** Entry at the top, target near the bottom right: the greedy walk between them. */
const WALK = (() => {
  const target = [...GRAPH_NODES.keys()].reduce((best, i) =>
    GRAPH_NODES[i]!.x + GRAPH_NODES[i]!.y > GRAPH_NODES[best]!.x + GRAPH_NODES[best]!.y ? i : best,
  0);
  const entry = [...GRAPH_NODES.keys()].reduce((best, i) =>
    GRAPH_NODES[i]!.x + GRAPH_NODES[i]!.y < GRAPH_NODES[best]!.x + GRAPH_NODES[best]!.y ? i : best,
  0);
  const path = [entry];
  const goal = GRAPH_NODES[target] as Point;
  for (let step = 0; step < 8; step += 1) {
    const here = path[path.length - 1] as number;
    if (here === target) break;
    const neighbours = GRAPH_EDGES.filter(([a, b]) => a === here || b === here).map(([a, b]) =>
      a === here ? b : a,
    );
    const next = neighbours.reduce(
      (best, j) =>
        Math.hypot(GRAPH_NODES[j]!.x - goal.x, GRAPH_NODES[j]!.y - goal.y) <
        Math.hypot(GRAPH_NODES[best]!.x - goal.x, GRAPH_NODES[best]!.y - goal.y)
          ? j
          : best,
      here,
    );
    if (next === here) break;
    path.push(next);
  }
  return { path, target, entry };
})();

const CELL_COLS = 4;
const CELL_ROWS = 3;
const CELL_X0 = 700;
const CELL_Y0 = 184;
const CELL_W = 122;
const CELL_H = 86;
const CELL_GAP = 12;
/** Cells the query probes, and the one holding the neighbour it therefore misses. */
const PROBED = new Set([5, 6]);
const MISSED_CELL = 9;

function IndexFamiliesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WALK_CUE = 6.0;
  const MEMORY = 12.5;
  const CELLS = 19.0;
  const RECALL = 25.5;

  const walkLit = beat(frame, WALK_CUE, 0.4, 18);
  const memory = beat(frame, MEMORY, 0.25, 18);
  const cells = beat(frame, CELLS, 0.4, 18);
  const recall = beat(frame, RECALL, 0.2, 18);

  // The two halves swap foreground, but neither ever leaves the frame.
  const leftSide = 0.55 + 0.45 * walkLit - 0.3 * cells;
  const rightSide = 0.6 + 0.4 * cells;

  const walkSteps = interpolate(frame, [WALK_CUE * FPS, (WALK_CUE + 2.6) * FPS], [0, WALK.path.length - 1]);

  const queryCell: Point = {
    x: CELL_X0 + ((CELL_W + CELL_GAP) * 1.5 + CELL_W / 2) - CELL_W / 2 + 14,
    y: CELL_Y0 + (CELL_H + CELL_GAP) * 1 + CELL_H / 2,
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Two index families'}
      </Label>
      <line
        x1={CONTENT.centreX}
        y1={126}
        x2={CONTENT.centreX}
        y2={CONTENT.bottom - 24}
        stroke={palette.border}
        strokeWidth={1.4}
      />

      {/* --- HNSW ------------------------------------------------------- */}
      <g opacity={leftSide}>
        <Label x={326} y={154} size={23} weight={650} color={palette.route}>
          {'HNSW: a graph you walk'}
        </Label>
        {GRAPH_EDGES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={GRAPH_NODES[a]!.x}
            y1={GRAPH_NODES[a]!.y}
            x2={GRAPH_NODES[b]!.x}
            y2={GRAPH_NODES[b]!.y}
            stroke={palette.route}
            strokeWidth={1.1}
            opacity={0.34 + 0.2 * memory}
          />
        ))}
        {GRAPH_NODES.map((n, i) => (
          <circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={i === WALK.target ? 7 : 4.4}
            fill={i === WALK.target ? palette.accent : palette.route}
            opacity={0.8}
          />
        ))}
        {WALK.path.slice(1).map((node, i) => {
          const from = GRAPH_NODES[WALK.path[i] as number] as Point;
          const to = GRAPH_NODES[node] as Point;
          const stepProgress = Math.min(1, Math.max(0, walkSteps - i));
          return (
            <Arrow
              key={node}
              from={from}
              to={to}
              progress={stepProgress}
              color={palette.accent}
              width={2.6}
              head={false}
              opacity={0.35 + 0.65 * walkLit}
            />
          );
        })}
        <Packet at={GRAPH_NODES[WALK.entry] as Point} size={14} color={palette.client} />
      </g>
      {/* Cost line: outlined from the first frame, filled on its cue. */}
      <g opacity={0.4 + 0.6 * memory}>
        <rect
          x={92}
          y={486}
          width={468}
          height={66}
          rx={10}
          fill={memory > 0.1 ? withAlpha(palette.warn, 0.1) : 'none'}
          stroke={palette.warn}
          strokeWidth={1.4}
          strokeDasharray={memory > 0.9 ? undefined : '8 7'}
        />
        <Caption
          x={326}
          y={514}
          lines={['Pays in memory: graph and edges sit in RAM,', 'and a delete leaves a hole to compact later']}
          size={16}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      {/* --- IVF -------------------------------------------------------- */}
      <g opacity={rightSide}>
        <Label x={954} y={154} size={23} weight={650} color={palette.data}>
          {'IVF: cells you probe'}
        </Label>
        {Array.from({ length: CELL_COLS * CELL_ROWS }, (_, i) => {
          const col = i % CELL_COLS;
          const row = Math.floor(i / CELL_COLS);
          const x = CELL_X0 + col * (CELL_W + CELL_GAP);
          const y = CELL_Y0 + row * (CELL_H + CELL_GAP);
          const probed = PROBED.has(i);
          const missed = i === MISSED_CELL;
          const tone = probed ? palette.data : missed ? palette.danger : palette.border;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={CELL_W}
                height={CELL_H}
                rx={8}
                fill={probed ? withAlpha(palette.data, 0.14 + 0.1 * cells) : 'none'}
                stroke={tone}
                strokeWidth={probed || (missed && recall > 0.3) ? 2 : 1.2}
                opacity={missed ? 0.5 + 0.5 * recall : 1}
              />
              {Array.from({ length: 5 }, (_, k) => {
                const px = x + 18 + rand(`vs-cx-${i}-${k}`) * (CELL_W - 36);
                const py = y + 18 + rand(`vs-cy-${i}-${k}`) * (CELL_H - 36);
                const isMiss = missed && k === 0;
                return (
                  <circle
                    key={k}
                    cx={isMiss ? x + 16 : px}
                    cy={isMiss ? y + 20 : py}
                    r={isMiss ? 6 : 3.2}
                    fill={isMiss ? palette.danger : probed ? palette.data : palette.textMuted}
                    opacity={isMiss ? 0.4 + 0.6 * recall : 0.8}
                  />
                );
              })}
              <circle cx={x + CELL_W / 2} cy={y + CELL_H / 2} r={4.5} fill={tone} opacity={0.9} />
            </g>
          );
        })}
        <Packet at={queryCell} size={15} color={palette.client} />
        <Label x={queryCell.x} y={queryCell.y - 24} size={14} color={palette.client}>
          {'query'}
        </Label>
      </g>
      <g opacity={0.4 + 0.6 * recall}>
        <rect
          x={716}
          y={486}
          width={468}
          height={66}
          rx={10}
          fill={recall > 0.1 ? withAlpha(palette.danger, 0.1) : 'none'}
          stroke={palette.danger}
          strokeWidth={1.4}
          strokeDasharray={recall > 0.9 ? undefined : '8 7'}
        />
        <Caption
          x={950}
          y={514}
          lines={['Pays in recall: the true neighbour sits', 'one cell over, and that cell was not probed']}
          size={16}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

interface DialRow {
  label: string;
  /** Handle position at scene start and after the trade, 0..1. */
  from: number;
  to: number;
  left: string;
  right: string;
  tone: 'ok' | 'warn' | 'flat';
}

const DIALS: readonly DialRow[] = [
  { label: 'Recall', from: 0.3, to: 0.84, left: 'fast', right: 'accurate', tone: 'ok' },
  { label: 'Latency', from: 0.26, to: 0.78, left: 'low', right: 'high', tone: 'warn' },
  { label: 'Memory', from: 0.62, to: 0.62, left: 'small', right: 'large', tone: 'flat' },
];

const GAUGES: readonly { label: string; value: string; state: 'ok' | 'unknown' }[] = [
  { label: 'p99 latency', value: '4 ms', state: 'ok' },
  { label: 'Index memory', value: '11 GB', state: 'ok' },
  { label: 'Recall at ten', value: 'not measured', state: 'unknown' },
];

function ThreeWayDialScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TRADE = 1.4;
  const SILENT = 6.5;

  const trade = interpolate(frame, [TRADE * FPS, (TRADE + 2.8) * FPS], [0, 1]);
  const silent = beat(frame, SILENT, 0.35, 18);

  const TRACK_X = 268;
  const TRACK_W = 300;
  const rowY = (i: number) => 196 + i * 116;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three quantities, and you get two of them'}
      </Label>

      {DIALS.map((dial, i) => {
        const at = dial.from + (dial.to - dial.from) * trade;
        const tone =
          dial.tone === 'ok' ? palette.ok : dial.tone === 'warn' ? palette.danger : palette.textMuted;
        return (
          <g key={dial.label}>
            <Label x={CONTENT.left + 24} y={rowY(i)} size={21} weight={650} anchor="start" color={palette.text}>
              {dial.label}
            </Label>
            <line
              x1={TRACK_X}
              y1={rowY(i)}
              x2={TRACK_X + TRACK_W}
              y2={rowY(i)}
              stroke={palette.border}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <line
              x1={TRACK_X}
              y1={rowY(i)}
              x2={TRACK_X + TRACK_W * at}
              y2={rowY(i)}
              stroke={tone}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <circle cx={TRACK_X + TRACK_W * at} cy={rowY(i)} r={11} fill={tone} />
            <Label x={TRACK_X} y={rowY(i) + 30} size={14} color={palette.textMuted}>
              {dial.left}
            </Label>
            <Label x={TRACK_X + TRACK_W} y={rowY(i) + 30} size={14} color={palette.textMuted}>
              {dial.right}
            </Label>
          </g>
        );
      })}
      <Caption
        x={CONTENT.left + 24}
        y={514}
        lines={['Widen the search beam and recall rises —', 'so does latency, on the same turn of the knob.']}
        size={18}
        anchor="start"
        color={palette.text}
        lineHeight={1.5}
      />

      {/* The dashboard that cannot see the third quantity. */}
      <g opacity={0.45 + 0.55 * silent}>
        <rect
          x={678}
          y={154}
          width={CONTENT.right - 678}
          height={358}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={704} y={190} size={17} weight={650} anchor="start" color={palette.textMuted}>
          {'What the dashboard reports'}
        </Label>
        {GAUGES.map((gauge, i) => {
          const y = 254 + i * 84;
          const unknown = gauge.state === 'unknown';
          const tone = unknown ? palette.danger : palette.ok;
          return (
            <g key={gauge.label} opacity={unknown ? 0.4 + 0.6 * silent : 1}>
              <circle cx={722} cy={y} r={9} fill={unknown ? 'none' : tone} stroke={tone} strokeWidth={2} />
              {unknown ? (
                <line x1={716} y1={y} x2={728} y2={y} stroke={tone} strokeWidth={2} />
              ) : null}
              <Label x={748} y={y} size={19} anchor="start" color={palette.text}>
                {gauge.label}
              </Label>
              <text
                x={CONTENT.right - 26}
                y={y + 6}
                textAnchor="end"
                fontSize={19}
                fontWeight={650}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {gauge.value}
              </text>
            </g>
          );
        })}
      </g>
      <Caption
        x={678 + (CONTENT.right - 678) / 2}
        y={552}
        lines={['A wrong answer arrives with the same', 'status code and the same latency.']}
        size={18}
        color={palette.danger}
        opacity={0.4 + 0.6 * silent}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

interface FilterCard {
  heading: string;
  /** Of ten retrieved dots, which survive the predicate. */
  kept: number;
  retrieved: number;
  verdict: string[];
  tone: 'bad' | 'mixed' | 'good';
}

const FILTER_CARDS: readonly FilterCard[] = [
  {
    heading: 'Post-filter',
    retrieved: 10,
    kept: 0,
    verdict: ['Search, then discard.', 'Returns fewer than asked — or none.'],
    tone: 'bad',
  },
  {
    heading: 'Pre-filter',
    retrieved: 10,
    kept: 10,
    verdict: ['Restrict, then search.', 'Correct, and the graph walk stalls.'],
    tone: 'mixed',
  },
  {
    heading: 'Partition',
    retrieved: 10,
    kept: 10,
    verdict: ['One index per tenant.', 'The filter becomes routing.'],
    tone: 'good',
  },
];

function FilteringScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const EMPTY = 6.5;
  const OTHERS = 13.0;

  const empty = beat(frame, EMPTY, 0.15, 18);
  const others = beat(frame, OTHERS, 0.45, 18);

  const CARD_W = 365;
  const CARD_GAP = 28;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Nearest neighbours this tenant may read'}
      </Label>

      {FILTER_CARDS.map((card, i) => {
        const lit = i === 0 ? 1 : others;
        const tone =
          card.tone === 'bad' ? palette.danger : card.tone === 'mixed' ? palette.warn : palette.ok;
        const x = cardX(i);
        const shown = i === 0 ? Math.round(card.kept + (card.retrieved - card.kept) * (1 - empty)) : card.kept;
        return (
          <g key={card.heading} opacity={lit}>
            <rect
              x={x}
              y={132}
              width={CARD_W}
              height={392}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + CARD_W / 2} y={170} size={23} weight={650} color={tone}>
              {card.heading}
            </Label>

            {/* Ten candidates, always all ten drawn; the predicate greys them. */}
            <Label x={x + 26} y={222} size={15} anchor="start" color={palette.textMuted}>
              {'retrieved'}
            </Label>
            {Array.from({ length: 10 }, (_, k) => (
              <rect
                key={k}
                x={x + 26 + k * 31}
                y={240}
                width={22}
                height={22}
                rx={5}
                fill={withAlpha(palette.accent, 0.85)}
              />
            ))}

            <Label x={x + 26} y={300} size={15} anchor="start" color={palette.textMuted}>
              {'after the predicate'}
            </Label>
            {Array.from({ length: 10 }, (_, k) => {
              const survives = k < (i === 0 ? shown : card.kept);
              return (
                <rect
                  key={k}
                  x={x + 26 + k * 31}
                  y={318}
                  width={22}
                  height={22}
                  rx={5}
                  fill={survives ? withAlpha(tone, 0.85) : 'none'}
                  stroke={survives ? tone : palette.border}
                  strokeWidth={1.4}
                  strokeDasharray={survives ? undefined : '4 4'}
                />
              );
            })}

            <text
              x={x + CARD_W / 2}
              y={396}
              textAnchor="middle"
              fontSize={30}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${i === 0 ? shown : card.kept} of 10`}
            </text>
            <Caption
              x={x + CARD_W / 2}
              y={444}
              lines={[...card.verdict]}
              size={17}
              color={palette.text}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={566}
        lines={['A per-tenant index is the sharding lesson\u2019s partition key, in a new coat.']}
        size={18}
        color={palette.textMuted}
        opacity={0.35 + 0.65 * others}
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
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['What recall, at what latency,', 'over how many vectors?']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function VectorSearch() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={21.6} name="exact-scan">
        <ExactScanScene />
      </Scene>

      <Scene from={24} durationInSeconds={32} name="index-families">
        <IndexFamiliesScene />
      </Scene>

      <Scene from={56} durationInSeconds={13.5} name="three-way-dial">
        <ThreeWayDialScene />
      </Scene>

      <Scene from={69.5} durationInSeconds={19.5} name="filtering">
        <FilteringScene />
      </Scene>

      <Scene from={89} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
