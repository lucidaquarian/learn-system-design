import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  arcPath,
  clamp01,
  heldEmphasis,
  pointOnCircle,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Distributed Key-Value Store';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const kvsBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Tile copy. 24 characters is the ceiling on a title at 368 wide; the body
 *  lines are pre-split because SVG does not wrap. */
const KVS_CONSEQUENCES: readonly { title: string; lines: readonly string[] }[] = [
  {
    title: 'Writes must be accepted',
    lines: ['A subset of the replicas may', 'acknowledge on behalf of the', 'whole preference list.'],
  },
  {
    title: 'So a read can be stale',
    lines: ['The newest value is somewhere', 'and not everywhere, and a read', 'may ask the wrong replica.'],
  },
  {
    title: 'And both writes can win',
    lines: ['Two concurrent versions of one', 'cart, and something above the', 'store has to merge them.'],
  },
];

/** The requirement, and the three things it costs. */
function RequirementScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cost = kvsBeat(frame, 5.6, 0.42, 16);
  const verdict = kvsBeat(frame, 10.6, 0.4, 16);

  const tileW = 368;
  const gap = 24;
  const x0 = CONTENT.left;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={92} size={FONT.heading} color={palette.textMuted}>
        {'What the product asked for'}
      </Label>

      <rect
        x={210}
        y={116}
        width={860}
        height={72}
        rx={12}
        fill={withAlpha(palette.accent, 0.1)}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={153} size={30} weight={650} color={palette.accent}>
        {'Never tell a customer their cart is unavailable'}
      </Label>

      {KVS_CONSEQUENCES.map((tile, i) => {
        const x = x0 + i * (tileW + gap);
        return (
          <g key={tile.title} opacity={cost}>
            <rect
              x={x}
              y={224}
              width={tileW}
              height={188}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + tileW / 2} y={268} size={20} weight={700} color={palette.text}>
              {tile.title}
            </Label>
            <Caption
              x={x + tileW / 2}
              y={314}
              lines={[...tile.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <text
        x={CONTENT.centreX}
        y={468}
        textAnchor="middle"
        fontSize={19}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'40M carts   120k reads/s   25k writes/s   99.99% write availability'}
      </text>

      <Label x={CONTENT.centreX} y={528} size={24} weight={650} color={palette.text} opacity={verdict}>
        {'The design is where the inconsistency goes, not whether to have it'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface RingPosition {
  /** Degrees, 0 at twelve o'clock, clockwise. */
  deg: number;
  machine: string;
}

/**
 * Eight ring positions over five machines. The two `node-c` entries are
 * deliberately adjacent in the walk, because the lesson's point is that the
 * second of them is skipped.
 */
const KVS_RING: readonly RingPosition[] = [
  { deg: 18, machine: 'node-a' },
  { deg: 58, machine: 'node-b' },
  { deg: 96, machine: 'node-c' },
  { deg: 132, machine: 'node-c' },
  { deg: 170, machine: 'node-d' },
  { deg: 214, machine: 'node-e' },
  { deg: 262, machine: 'node-a' },
  { deg: 310, machine: 'node-b' },
];

const KVS_KEY_DEG = 70;

const KVS_PREFERENCE: readonly { name: string; note: string; skipped?: boolean }[] = [
  { name: 'node-c', note: 'replica 1 - first position clockwise' },
  { name: 'node-c', note: 'skipped - already holds a copy', skipped: true },
  { name: 'node-d', note: 'replica 2' },
  { name: 'node-e', note: 'replica 3' },
];

/** Machine colour. Each dot also carries its own letter, so the hue is never
 *  the only channel — compute green and cache amber collapse under red-green
 *  dichromacy (D-026). */
function machineColor(palette: ReturnType<typeof usePalette>, machine: string): string {
  switch (machine) {
    case 'node-a':
      return palette.compute;
    case 'node-b':
      return palette.data;
    case 'node-c':
      return palette.cache;
    case 'node-d':
      return palette.queue;
    default:
      return palette.route;
  }
}

/** The ring, the walk, and the preference list it produces — one diagram
 *  across four beats rather than four scenes. */
function RingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const cx = 400;
  const cy = 330;
  const r = 180;

  // The walk extends on its own cues; the ring, the nodes, the key and the
  // panel are all drawn from the scene's first frame.
  const arcEnd =
    seconds < 5.5
      ? KVS_KEY_DEG
      : seconds < 11.5
        ? KVS_KEY_DEG + 26 * clamp01((seconds - 5.5) / 1.2)
        : 96 + 118 * clamp01((seconds - 11.5) / 2.2);

  const rowsLit = kvsBeat(frame, 11.5, 0.4, 16);
  const skipLit = kvsBeat(frame, 17.5, 0.35, 16);
  const ownerLit = kvsBeat(frame, 5.5, 0.3, 14);

  const key = pointOnCircle(cx, cy, r, KVS_KEY_DEG);
  const keyLabel = pointOnCircle(cx, cy, r + 20, KVS_KEY_DEG);

  const panelX = 680;
  const panelW = 520;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Where a key lives, and where its copies live'}
      </Label>

      <circle cx={cx} cy={cy} r={r} fill="none" stroke={palette.border} strokeWidth={3} />

      {arcEnd > KVS_KEY_DEG + 0.5 ? (
        <path
          d={arcPath(cx, cy, r, KVS_KEY_DEG, arcEnd)}
          fill="none"
          stroke={palette.accent}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : null}

      {KVS_RING.map((position, i) => {
        const point = pointOnCircle(cx, cy, r, position.deg);
        const tone = machineColor(palette, position.machine);
        const chosen = i === 2 || i === 4 || i === 5;
        const skipped = i === 3;
        const ring = chosen ? ownerLit : skipped ? skipLit : 0;
        return (
          <g key={`${position.machine}-${position.deg}`}>
            {ring > 0.02 ? (
              <circle
                cx={point.x}
                cy={point.y}
                r={24}
                fill="none"
                stroke={skipped ? palette.danger : tone}
                strokeWidth={2.4}
                opacity={ring}
              />
            ) : null}
            <circle cx={point.x} cy={point.y} r={16} fill={withAlpha(tone, 0.9)} />
            <text
              x={point.x}
              y={point.y + 6}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill={palette.bg}
              style={{ fontFamily: MONO_STACK }}
            >
              {position.machine.slice(-1)}
            </text>
          </g>
        );
      })}

      <rect
        x={key.x - 7}
        y={key.y - 7}
        width={14}
        height={14}
        transform={`rotate(45 ${key.x} ${key.y})`}
        fill={palette.accent}
      />
      <Label x={keyLabel.x} y={keyLabel.y - 10} size={16} anchor="start" color={palette.accent} mono>
        {'cart:8812'}
      </Label>

      <Caption
        x={cx}
        y={cy + r + 56}
        lines={['One letter per machine. Eight positions, five machines.']}
        size={17}
        color={palette.textMuted}
      />

      {/* The panel is on screen from the first frame; the beats light its rows
          rather than introduce the panel. */}
      <rect
        x={panelX}
        y={146}
        width={panelW}
        height={368}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={panelX + panelW / 2} y={186} size={20} weight={700} color={palette.text}>
        {'Preference list for cart:8812'}
      </Label>

      {KVS_PREFERENCE.map((row, i) => {
        const y = 236 + i * 54;
        const tone = row.skipped ? palette.danger : machineColor(palette, row.name);
        const lit = row.skipped ? skipLit : rowsLit;
        return (
          <g key={`${row.name}-${i}`} opacity={lit}>
            <rect x={panelX + 24} y={y - 20} width={panelW - 48} height={40} rx={7} fill={withAlpha(tone, 0.12)} />
            <rect x={panelX + 36} y={y - 6} width={12} height={12} rx={3} fill={tone} />
            <Label x={panelX + 60} y={y} size={18} anchor="start" color={palette.text} mono>
              {row.name}
            </Label>
            <Label x={panelX + 154} y={y} size={16} anchor="start" color={palette.textMuted}>
              {row.note}
            </Label>
          </g>
        );
      })}

      <Caption
        x={panelX + panelW / 2}
        y={464}
        lines={['Three copies on three machines.', 'A rack-aware ring skips the rack as well.']}
        size={16}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

interface QuorumBeat {
  /** Seconds from the start of the scene. */
  at: number;
  write: readonly number[];
  read: readonly number[];
  formula: string;
  verdict: string;
}

const KVS_QUORUM_BEATS: readonly QuorumBeat[] = [
  {
    at: 0,
    write: [0, 1, 2],
    read: [2, 3, 4],
    formula: 'N 5   W 3   R 3',
    verdict: 'Three plus three is six, and six is more than five.',
  },
  {
    at: 6,
    write: [0, 1, 2],
    read: [2, 3, 4],
    formula: 'R + W > N',
    verdict: 'Replica 3 is in both sets, so the newest value is among the answers.',
  },
  {
    at: 12,
    write: [0, 1],
    read: [3, 4],
    formula: 'N 5   W 2   R 2',
    verdict: 'Two plus two is four. The read set can miss the write set completely.',
  },
];

/** The R and W dials on one row of five replicas. */
function QuorumScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < KVS_QUORUM_BEATS.length; i += 1) {
    if (seconds >= (KVS_QUORUM_BEATS[i] as QuorumBeat).at) index = i;
  }
  const beat = KVS_QUORUM_BEATS[index] as QuorumBeat;
  const overlap = beat.write.filter((i) => beat.read.includes(i));
  const nodeX = (i: number) => CONTENT.centreX + (i - 2) * 200;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'How many replicas a request waits for'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={136}
        textAnchor="middle"
        fontSize={32}
        fontWeight={700}
        fill={overlap.length > 0 ? palette.ok : palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {beat.formula}
      </text>

      {/* The overlap column is a property of the current beat, drawn behind
          the replicas so the eye reads the shared replica first. */}
      {overlap.map((i) => (
        <rect
          key={`overlap-${i}`}
          x={nodeX(i) - 72}
          y={196}
          width={144}
          height={300}
          rx={12}
          fill={withAlpha(palette.ok, 0.14)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
      ))}

      {[0, 1, 2, 3, 4].map((i) => {
        const inWrite = beat.write.includes(i);
        const inRead = beat.read.includes(i);
        return (
          <g key={i}>
            {inWrite ? (
              <g>
                <rect x={nodeX(i) - 34} y={218} width={68} height={32} rx={7} fill={withAlpha(palette.client, 0.2)} />
                <Label x={nodeX(i)} y={234} size={17} weight={700} color={palette.client}>
                  {'write'}
                </Label>
              </g>
            ) : null}

            <Database x={nodeX(i)} y={330} width={104} height={84} label={`replica ${i + 1}`} />

            {inRead ? (
              <g>
                <rect x={nodeX(i) - 34} y={446} width={68} height={32} rx={7} fill={withAlpha(palette.edge, 0.2)} />
                <Label x={nodeX(i)} y={462} size={17} weight={700} color={palette.edge}>
                  {'read'}
                </Label>
              </g>
            ) : null}
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={548}
        size={23}
        weight={650}
        color={overlap.length > 0 ? palette.text : palette.danger}
      >
        {beat.verdict}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Panel copy for the two resolutions. 56 characters is the ceiling on a line
 *  at 560 wide and 18px. */
const KVS_RESOLUTIONS: readonly {
  at: number;
  title: string;
  lines: readonly string[];
  tone: 'danger' | 'ok';
}[] = [
  {
    at: 6,
    title: 'Last-write-wins',
    lines: [
      'Keep the larger timestamp and discard the other.',
      "node-e's clock ran 40 ms fast, so the socks are gone",
      'and nothing anywhere records that they existed.',
    ],
    tone: 'danger',
  },
  {
    at: 12,
    title: 'Vector clocks',
    lines: [
      'Neither stamp descends from the other, so both are',
      'kept as siblings and returned together on the next',
      'read. A cart merges as a set union. A balance cannot.',
    ],
    tone: 'ok',
  },
];

/** Two concurrent writes, and the two ways to resolve them. */
function ConflictScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const laneX0 = 252;
  const laneX1 = 1148;
  const laneAY = 196;
  const laneBY = 342;

  const lanes = [
    { y: laneAY, tone: palette.cache, name: 'node-c', op: 'put cart += socks', stamp: '[c:4]', at: 620 },
    { y: laneBY, tone: palette.route, name: 'node-e', op: 'put cart += hat', stamp: '[e:2]', at: 800 },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Two clients, one cart, no ordering between them'}
      </Label>

      {lanes.map((lane) => (
        <g key={lane.name}>
          <Label x={laneX0} y={lane.y - 46} size={17} anchor="start" color={lane.tone} weight={600}>
            {`coordinator ${lane.name}`}
          </Label>
          <line x1={laneX0} y1={lane.y} x2={laneX1} y2={lane.y} stroke={palette.border} strokeWidth={2} />
          <line x1={lane.at} y1={lane.y - 8} x2={lane.at} y2={lane.y + 8} stroke={lane.tone} strokeWidth={2.4} />
          <circle cx={lane.at} cy={lane.y} r={9} fill={lane.tone} />
          {/* Above the line, not across it: SVG text has no background and the
              lane would otherwise strike through the operation. */}
          <Label x={lane.at - 14} y={lane.y - 18} size={16} anchor="end" color={palette.text} mono>
            {lane.op}
          </Label>
          <Label x={lane.at + 14} y={lane.y - 18} size={16} anchor="start" color={lane.tone} mono>
            {lane.stamp}
          </Label>
        </g>
      ))}

      {/* The partition splits the two coordinators, so it is a band between the
          lanes rather than a line style: a dashed line carries no meaning
          (D-030). */}
      <rect
        x={laneX0}
        y={244}
        width={laneX1 - laneX0}
        height={38}
        rx={8}
        fill={withAlpha(palette.danger, 0.14)}
      />
      <Label x={CONTENT.centreX} y={263} size={16} weight={600} color={palette.danger}>
        {'partition - neither coordinator can reach the other'}
      </Label>

      <Label x={CONTENT.centreX} y={372} size={18} color={palette.textMuted}>
        {'Both writes acknowledged at W 1. Neither saw the other.'}
      </Label>

      {KVS_RESOLUTIONS.map((panel, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        const tone = panel.tone === 'ok' ? palette.ok : palette.danger;
        return (
          <g key={panel.title} opacity={kvsBeat(frame, panel.at, 0.42, 16)}>
            <rect
              x={x}
              y={400}
              width={w}
              height={166}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={432} size={22} weight={700} color={tone}>
              {panel.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={474}
              lines={[...panel.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const KVS_REPAIRS: readonly { at: number; title: string; covers: string; lines: readonly string[] }[] =
  [
    {
      at: 5.5,
      title: 'Hinted handoff',
      covers: 'a replica down for minutes',
      lines: [
        'The write goes to the next healthy',
        'node with a hint naming who it was',
        'for. The hint is delivered when the',
        'node returns, then dropped.',
      ],
    },
    {
      at: 8.0,
      title: 'Read repair',
      covers: 'drift a read happens to find',
      lines: [
        'The read already compared versions.',
        'The coordinator writes the winner',
        'back to the stale replica - free,',
        'and useless for keys nobody reads.',
      ],
    },
    {
      at: 12.0,
      title: 'Anti-entropy',
      covers: 'everything else',
      lines: [
        'Replicas compare merkle roots in the',
        'background and descend only the',
        'branches that differ. One bad key in',
        'a million costs about twenty hashes.',
      ],
    },
  ];

/** Node positions for one four-leaf merkle tree, in local coordinates. */
const KVS_TREE: readonly { x: number; y: number; depth: number; index: number }[] = [
  { x: 0, y: 0, depth: 0, index: 0 },
  { x: -70, y: 56, depth: 1, index: 0 },
  { x: 70, y: 56, depth: 1, index: 1 },
  { x: -105, y: 112, depth: 2, index: 0 },
  { x: -35, y: 112, depth: 2, index: 1 },
  { x: 35, y: 112, depth: 2, index: 2 },
  { x: 105, y: 112, depth: 2, index: 3 },
];

/** Parent of each node, as an index into KVS_TREE. */
const KVS_TREE_EDGES: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
];

/** The path that differs: root, right child, right-most leaf. */
const KVS_TREE_DIFFERS = new Set([0, 2, 6]);

/** The three repair mechanisms, drawn complete with the cue moving the emphasis. */
function RepairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const tileW = 368;
  const gap = 24;
  const treeLit = kvsBeat(frame, 12, 0.3, 16);
  const treeTop = 428;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'What makes "eventually" happen'}
      </Label>

      {KVS_REPAIRS.map((panel, i) => {
        const x = CONTENT.left + i * (tileW + gap);
        const tone = [palette.client, palette.compute, palette.data][i] as string;
        return (
          <g key={panel.title} opacity={kvsBeat(frame, panel.at, 0.55, 14)}>
            <rect
              x={x}
              y={136}
              width={tileW}
              height={240}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + tileW / 2} y={176} size={22} weight={700} color={tone}>
              {panel.title}
            </Label>
            <Label x={x + tileW / 2} y={206} size={15} color={palette.textMuted}>
              {`covers ${panel.covers}`}
            </Label>
            <line x1={x + 28} y1={228} x2={x + tileW - 28} y2={228} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + tileW / 2}
              y={262}
              lines={[...panel.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      {/* A merkle comparison, so the third panel's claim has a picture under it. */}
      <g opacity={treeLit}>
        {[0, 1].map((side) => {
          const baseX = side === 0 ? 400 : 880;
          return (
            <g key={side}>
              <Label x={baseX} y={treeTop - 30} size={16} color={palette.textMuted}>
                {side === 0 ? 'replica 1' : 'replica 2'}
              </Label>
              {KVS_TREE_EDGES.map(([from, to]) => {
                const a = KVS_TREE[from] as { x: number; y: number };
                const b = KVS_TREE[to] as { x: number; y: number };
                const hot = KVS_TREE_DIFFERS.has(from) && KVS_TREE_DIFFERS.has(to);
                return (
                  <line
                    key={`${from}-${to}`}
                    x1={baseX + a.x}
                    y1={treeTop + a.y}
                    x2={baseX + b.x}
                    y2={treeTop + b.y}
                    stroke={hot ? palette.warn : palette.border}
                    strokeWidth={hot ? 2.4 : 1.4}
                  />
                );
              })}
              {KVS_TREE.map((node, i) => {
                const hot = KVS_TREE_DIFFERS.has(i);
                return (
                  <circle
                    key={i}
                    cx={baseX + node.x}
                    cy={treeTop + node.y}
                    r={node.depth === 0 ? 11 : 8}
                    fill={hot ? palette.warn : withAlpha(palette.border, 0.9)}
                  />
                );
              })}
            </g>
          );
        })}

        <Arrow
          from={{ x: 428, y: treeTop }}
          to={{ x: 852, y: treeTop }}
          color={palette.warn}
          width={2}
          bidirectional
        />
        <Label x={CONTENT.centreX} y={treeTop - 20} size={16} weight={600} color={palette.warn}>
          {'root hashes differ'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={treeTop + 154}
          lines={['Equal hashes end the comparison, so only the branch that differs is descended.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const branches: readonly { answer: string; verdict: string; tone: string }[] = [
    { answer: 'It can', verdict: 'Vector clocks, siblings, and this store', tone: palette.ok },
    { answer: 'It cannot', verdict: 'A store that coordinates, and pay for it', tone: palette.warn },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={186} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={250}
        lines={['Can the application merge', 'two versions of this value?']}
        size={38}
        color={palette.text}
        lineHeight={1.45}
      />

      {branches.map((branch, i) => {
        const w = 460;
        const x = CONTENT.centreX - w - 16 + i * (w + 32);
        return (
          <g key={branch.answer} opacity={kvsBeat(frame, 1.2 + i * 0.4, 0.3, 14)}>
            <rect
              x={x}
              y={412}
              width={w}
              height={96}
              rx={12}
              fill={palette.surface}
              stroke={branch.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={444} size={21} weight={700} color={branch.tone}>
              {branch.answer}
            </Label>
            <Label x={x + w / 2} y={476} size={17} color={palette.textMuted}>
              {branch.verdict}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

export default function DesignKeyValueStore() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.1} name="requirement">
        <RequirementScene />
      </Scene>

      <Scene from={17.5} durationInSeconds={23.5} name="ring">
        <RingScene />
      </Scene>

      <Scene from={41} durationInSeconds={18} name="quorum">
        <QuorumScene />
      </Scene>

      <Scene from={59} durationInSeconds={20} name="conflict">
        <ConflictScene />
      </Scene>

      <Scene from={79} durationInSeconds={18} name="repair">
        <RepairScene />
      </Scene>

      <Scene from={97} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
