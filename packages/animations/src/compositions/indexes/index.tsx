import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Indexes: B-Trees and LSM Trees';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for a beat inside a scene, in scene-local seconds. Everything is
 *  on screen from frame 0; the beat only moves the eye. */
const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/**
 * The standing panel along the bottom of both structure scenes. It is present
 * from the first frame of its scene and only its contents change, so the lower
 * third of the frame is never empty while the narration is describing it.
 */
function CostBand({ cost, note, tone }: { cost: string; note: readonly string[]; tone: string }) {
  const palette = usePalette();
  const top = 452;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={104}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Caption
        x={CONTENT.left + 28}
        y={top + 30}
        lines={['What this costs']}
        size={14}
        anchor="start"
      />
      {/* 23 characters at this size is the ceiling before the note's column
          starts; every string below is inside it. */}
      <text
        x={CONTENT.left + 28}
        y={top + 72}
        fontSize={26}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 42}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/** Eight rows in arrival order, and the same eight sorted. Real values, so the
 *  two columns can be read against each other. */
const ROWS = [612, 184, 907, 184, 455, 731, 184, 268];
const SORTED = [...ROWS].map((v, i) => ({ v, row: i })).sort((a, b) => a.v - b.v);

function WhatAnIndexIsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const INDEX = 5.6;
  const PRICES = 11.1;

  const ROW_H = 30;
  const TOP = 148;
  const tableX = 150;
  const tableW = 330;
  const indexX = 700;
  const indexW = 330;
  const rowY = (i: number) => TOP + 36 + i * ROW_H;

  const indexEmphasis = beat(frame, INDEX, 0.4, 18);
  const pricesEmphasis = beat(frame, PRICES, 0.35, 18);

  const PRICES_LIST = [
    ['Written', 'on every insert and update'],
    ['Stored', 'the column, a second time'],
    ['Matched', 'or it helps nothing at all'],
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'An index is a second copy, kept in a different order'}
      </Label>

      {/* the table, in arrival order */}
      <g>
        <rect
          x={tableX}
          y={TOP}
          width={tableW}
          height={ROW_H * ROWS.length + 48}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        <text
          x={tableX + 18}
          y={TOP + 24}
          fontSize={15}
          fontWeight={600}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          orders — arrival order
        </text>
        {ROWS.map((value, i) => (
          <g key={i}>
            <text
              x={tableX + 24}
              y={rowY(i) + 14}
              fontSize={14}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`row ${i + 1}`}
            </text>
            <text
              x={tableX + tableW - 24}
              y={rowY(i) + 14}
              textAnchor="end"
              fontSize={16}
              fill={value === 184 ? palette.accent : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`customer ${value}`}
            </text>
          </g>
        ))}
      </g>

      {/* the index, sorted */}
      <g opacity={indexEmphasis}>
        <rect
          x={indexX}
          y={TOP}
          width={indexW}
          height={ROW_H * ROWS.length + 48}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <text
          x={indexX + 18}
          y={TOP + 24}
          fontSize={15}
          fontWeight={600}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          index on customer
        </text>
        {SORTED.map((entry, i) => (
          <g key={i}>
            <text
              x={indexX + 24}
              y={rowY(i) + 14}
              fontSize={16}
              fill={entry.v === 184 ? palette.accent : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry.v}
            </text>
            <text
              x={indexX + indexW - 24}
              y={rowY(i) + 14}
              textAnchor="end"
              fontSize={14}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`-> row ${entry.row + 1}`}
            </text>
          </g>
        ))}
      </g>

      {/* three of the eight rows share a customer: the index gathers them */}
      {SORTED.filter((e) => e.v === 184).map((entry, i) => (
        <Arrow
          key={entry.row}
          from={{ x: indexX - 8, y: rowY(i) + 9 }}
          to={{ x: tableX + tableW + 8, y: rowY(entry.row) + 9 }}
          curve={i === 1 ? 0 : 16}
          color={palette.accent}
          width={1.6}
          opacity={0.75 * indexEmphasis}
        />
      ))}

      <g opacity={pricesEmphasis}>
        {PRICES_LIST.map(([name, detail], i) => {
          const w = 340;
          const x = CONTENT.centreX - (3 * w + 2 * 24) / 2 + i * (w + 24);
          return (
            <g key={name}>
              <rect
                x={x}
                y={462}
                width={w}
                height={76}
                rx={9}
                fill={palette.surface}
                stroke={palette.warn}
                strokeWidth={1.6}
              />
              <Label x={x + w / 2} y={490} size={20} weight={650} color={palette.warn}>
                {name as string}
              </Label>
              <Caption x={x + w / 2} y={518} lines={[detail as string]} size={15} />
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/**
 * The B-tree, across four beats, in one scene. The tree is drawn complete at
 * frame 0 and the beats light a path through it — splitting this per beat
 * would rebuild the tree under the viewer four times.
 */
function BTreeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LOOKUP = 6.5;
  const RANGE = 12.5;
  const WRITE = 18.5;

  const ROOT_Y = 142;
  const MID_Y = 236;
  const LEAF_Y = 336;
  const LEAF_H = 44;

  const midW = 190;
  const midX = (i: number) => CONTENT.centreX - (3 * midW + 2 * 90) / 2 + i * (midW + 90);
  const leafW = 150;
  const leafGap = (CONTENT.right - CONTENT.left - 6 * leafW) / 5;
  const leafX = (i: number) => CONTENT.left + i * (leafW + leafGap);

  const phase: 'idle' | 'lookup' | 'range' | 'write' =
    seconds >= WRITE ? 'write' : seconds >= RANGE ? 'range' : seconds >= LOOKUP ? 'lookup' : 'idle';

  const pathLit = beat(frame, LOOKUP, 0, 14);
  const rangeLit = beat(frame, RANGE, 0, 14);
  const writeLit = beat(frame, WRITE, 0, 14);

  const onPath = (level: 'root' | 'mid' | 'leaf', i: number): number => {
    if (phase === 'idle') return 0;
    const live = phase === 'write' ? writeLit : phase === 'range' ? rangeLit : pathLit;
    if (level === 'root') return live;
    if (level === 'mid') return i === 1 ? live : 0;
    if (phase === 'range') return i >= 2 && i <= 4 ? live : 0;
    return i === 3 ? live : 0;
  };

  const accent = phase === 'write' ? palette.warn : phase === 'range' ? palette.ok : palette.accent;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    idle: {
      cost: 'depth 3',
      note: [
        'Each box is one page. Fan-out is in the hundreds,',
        'so the depth stays at three or four.',
      ],
      tone: palette.textMuted,
    },
    lookup: {
      cost: '3 page reads',
      note: ['One page read per level — and that count does', 'not grow as the table grows.'],
      tone: palette.accent,
    },
    range: {
      cost: '1 seek + 3 pages',
      note: ['Seek once to the start of the range, then walk', 'the linked leaves in order.'],
      tone: palette.ok,
    },
    write: {
      cost: '1 read + 1 random write',
      note: ['A forty-byte row costs a whole page, rewritten', 'in place at a random offset.'],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'B-tree: sorted, and updated in place'}
      </Label>

      {/* edges */}
      {[0, 1, 2].map((i) => (
        <line
          key={`e1-${i}`}
          x1={CONTENT.centreX}
          y1={ROOT_Y + 44}
          x2={midX(i) + midW / 2}
          y2={MID_Y}
          stroke={palette.border}
          strokeWidth={1.6}
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line
          key={`e2-${i}`}
          x1={midX(Math.floor(i / 2)) + midW / 2}
          y1={MID_Y + 42}
          x2={leafX(i) + leafW / 2}
          y2={LEAF_Y}
          stroke={palette.border}
          strokeWidth={1.6}
        />
      ))}

      {/* the sibling chain */}
      <line
        x1={leafX(0) + leafW / 2}
        y1={LEAF_Y + LEAF_H + 18}
        x2={leafX(5) + leafW / 2}
        y2={LEAF_Y + LEAF_H + 18}
        stroke={phase === 'range' ? palette.ok : palette.border}
        strokeWidth={phase === 'range' ? 3 : 1.6}
        opacity={phase === 'range' ? 0.35 + 0.65 * rangeLit : 0.6}
      />
      <Caption
        x={CONTENT.centreX}
        y={LEAF_Y + LEAF_H + 42}
        lines={['leaves linked in key order']}
        size={15}
        color={phase === 'range' ? palette.ok : palette.textMuted}
      />

      <rect
        x={CONTENT.centreX - 150}
        y={ROOT_Y}
        width={300}
        height={44}
        rx={7}
        fill={withAlpha(accent, 0.08 + 0.3 * onPath('root', 0))}
        stroke={onPath('root', 0) > 0.5 ? accent : palette.border}
        strokeWidth={onPath('root', 0) > 0.5 ? 2.6 : 1.6}
      />
      <text
        x={CONTENT.centreX}
        y={ROOT_Y + 29}
        textAnchor="middle"
        fontSize={17}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'root  | 400 | 700 |'}
      </text>

      {['| 150 | 280 |', '| 455 | 610 |', '| 790 | 900 |'].map((keys, i) => (
        <g key={keys}>
          <rect
            x={midX(i)}
            y={MID_Y}
            width={midW}
            height={42}
            rx={7}
            fill={withAlpha(accent, 0.08 + 0.3 * onPath('mid', i))}
            stroke={onPath('mid', i) > 0.5 ? accent : palette.border}
            strokeWidth={onPath('mid', i) > 0.5 ? 2.6 : 1.6}
          />
          <text
            x={midX(i) + midW / 2}
            y={MID_Y + 27}
            textAnchor="middle"
            fontSize={15}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {keys}
          </text>
        </g>
      ))}

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={`leaf-${i}`}>
          <rect
            x={leafX(i)}
            y={LEAF_Y}
            width={leafW}
            height={LEAF_H}
            rx={6}
            fill={withAlpha(accent, 0.08 + 0.32 * onPath('leaf', i))}
            stroke={onPath('leaf', i) > 0.5 ? accent : palette.border}
            strokeWidth={onPath('leaf', i) > 0.5 ? 2.6 : 1.6}
          />
          <text
            x={leafX(i) + leafW / 2}
            y={LEAF_Y + 28}
            textAnchor="middle"
            fontSize={14}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`page ${i + 1}`}
          </text>
        </g>
      ))}

      {phase === 'write' ? (
        <text
          x={leafX(3) + leafW / 2}
          y={LEAF_Y - 12}
          textAnchor="middle"
          fontSize={16}
          fontWeight={700}
          fill={palette.warn}
          opacity={writeLit}
        >
          whole page rewritten
        </text>
      ) : null}

      <CostBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** The LSM tree across five beats, in one scene. */
function LsmScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const FLUSH = 6.5;
  const READ = 13.0;
  const FILTERS = 19.0;
  const COMPACT = 25.5;

  const MEM_Y = 136;
  const LEVELS = [
    { name: 'L0', count: 3 },
    { name: 'L1', count: 2 },
    { name: 'L2', count: 1 },
  ];
  const levelY = (i: number) => 240 + i * 62;
  const trackX = CONTENT.left + 56;
  const trackW = CONTENT.right - trackX - 176;

  const phase: 'write' | 'flush' | 'read' | 'filters' | 'compact' =
    seconds >= COMPACT
      ? 'compact'
      : seconds >= FILTERS
        ? 'filters'
        : seconds >= READ
          ? 'read'
          : seconds >= FLUSH
            ? 'flush'
            : 'write';

  const flushLit = beat(frame, FLUSH, 0, 14);
  const readLit = beat(frame, READ, 0, 14);
  const filtersLit = beat(frame, FILTERS, 0, 14);
  const compactLit = beat(frame, COMPACT, 0, 14);

  /** The one run the key is actually in; the Bloom filters rule out the rest. */
  const ANSWER = { level: 1, index: 0 };

  const runFill = (level: number, index: number): number => {
    if (phase === 'read') return readLit;
    if (phase === 'filters')
      return level === ANSWER.level && index === ANSWER.index ? filtersLit : 0;
    if (phase === 'compact') return level <= 1 ? compactLit * 0.8 : compactLit;
    return 0;
  };
  const skipped = (level: number, index: number): boolean =>
    phase === 'filters' && !(level === ANSWER.level && index === ANSWER.index);

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    write: {
      cost: '1 sequential append',
      note: ['Into a sorted table in memory, and onto', 'an append-only log on disk. No seek.'],
      tone: palette.ok,
    },
    flush: {
      cost: '1 file written',
      note: [
        'Memory fills and is flushed whole into a sorted',
        'file that is never modified again.',
      ],
      tone: palette.cache,
    },
    read: {
      cost: 'up to 6 files',
      note: ['A key could be in any of them, so a read works', 'through the files newest-first.'],
      tone: palette.danger,
    },
    filters: {
      cost: '1 file read',
      note: ['A filter on each file answers "not here",', 'so five of the six reads never happen.'],
      tone: palette.ok,
    },
    compact: {
      cost: 'write amplification',
      note: ['Compaction merges files downward later —', 'the same bytes written more than once.'],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'LSM tree: append now, tidy up later'}
      </Label>

      {/* memtable and log: present from the first frame, lit on the write beat */}
      <g opacity={phase === 'write' ? 1 : 0.55}>
        <rect
          x={CONTENT.centreX - 300}
          y={MEM_Y}
          width={330}
          height={56}
          rx={8}
          fill={withAlpha(palette.cache, 0.16)}
          stroke={palette.cache}
          strokeWidth={2}
        />
        <text
          x={CONTENT.centreX - 135}
          y={MEM_Y + 34}
          textAnchor="middle"
          fontSize={17}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          memtable (sorted, in RAM)
        </text>
        <rect
          x={CONTENT.centreX + 54}
          y={MEM_Y}
          width={246}
          height={56}
          rx={8}
          fill={withAlpha(palette.data, 0.14)}
          stroke={palette.data}
          strokeWidth={2}
        />
        <text
          x={CONTENT.centreX + 177}
          y={MEM_Y + 34}
          textAnchor="middle"
          fontSize={17}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          append-only log
        </text>
      </g>

      {/* the flush */}
      <Arrow
        from={{ x: CONTENT.centreX - 135, y: MEM_Y + 62 }}
        to={{ x: trackX + 80, y: levelY(0) - 8 }}
        color={palette.cache}
        width={2.4}
        opacity={phase === 'flush' ? 0.3 + 0.7 * flushLit : 0.3}
        label={phase === 'flush' ? 'flush' : undefined}
      />

      {LEVELS.map((row, level) => {
        const gap = 14;
        const runW = (trackW - (row.count - 1) * gap) / row.count;
        return (
          <g key={row.name}>
            <text
              x={CONTENT.left}
              y={levelY(level) + 29}
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.name}
            </text>
            {Array.from({ length: row.count }, (_, i) => (
              <g key={i}>
                <rect
                  x={trackX + i * (runW + gap)}
                  y={levelY(level)}
                  width={runW}
                  height={44}
                  rx={6}
                  fill={withAlpha(palette.data, 0.1 + 0.34 * runFill(level, i))}
                  stroke={runFill(level, i) > 0.5 ? palette.accent : palette.border}
                  strokeWidth={runFill(level, i) > 0.5 ? 2.6 : 1.6}
                  opacity={skipped(level, i) ? 0.4 : 1}
                />
                <text
                  x={trackX + i * (runW + gap) + runW / 2}
                  y={levelY(level) + 29}
                  textAnchor="middle"
                  fontSize={15}
                  fill={palette.textMuted}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {skipped(level, i) ? 'skipped' : 'sorted file'}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      {/* compaction, as a standing part of the picture rather than a reveal */}
      <g opacity={phase === 'compact' ? 0.4 + 0.6 * compactLit : 0.4}>
        <Arrow
          from={{ x: CONTENT.right - 150, y: levelY(0) + 22 }}
          to={{ x: CONTENT.right - 150, y: levelY(2) + 22 }}
          via={[
            { x: CONTENT.right - 102, y: levelY(0) + 22 },
            { x: CONTENT.right - 102, y: levelY(2) + 22 },
          ]}
          color={palette.warn}
          width={2.2}
        />
        <text
          x={CONTENT.right - 86}
          y={levelY(0) - 14}
          textAnchor="middle"
          fontSize={16}
          fontWeight={600}
          fill={palette.warn}
        >
          compaction
        </text>
      </g>

      <CostBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** The composite index, and the leftmost-prefix rule it implies. */
const COMPOSITE_ROWS: readonly [string, string][] = [
  ['tenant 7', '2024-03-02'],
  ['tenant 7', '2024-03-09'],
  ['tenant 7', '2024-03-11'],
  ['tenant 8', '2024-03-02'],
  ['tenant 8', '2024-03-09'],
  ['tenant 8', '2024-03-15'],
  ['tenant 9', '2024-03-01'],
  ['tenant 9', '2024-03-09'],
];

const COMPOSITE_QUERIES = [
  {
    query: 'where tenant_id = 8 and created_at > ...',
    verdict: 'Served: a seek, then sequential',
    ok: true,
  },
  { query: 'where tenant_id = 8', verdict: 'Served: the leftmost column alone', ok: true },
  {
    query: 'where created_at = 2024-03-09',
    verdict: 'Not served: those rows are scattered',
    ok: false,
  },
] as const;

function CompositeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const VERDICT = 6.5;

  const listX = CONTENT.left + 40;
  const listW = 400;
  const ROW_H = 40;
  const top = 152;

  const verdict = beat(frame, VERDICT, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'index on (tenant_id, created_at)'}
      </Label>

      <rect
        x={listX}
        y={top}
        width={listW}
        height={ROW_H * COMPOSITE_ROWS.length + 20}
        rx={10}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.8}
      />
      {COMPOSITE_ROWS.map(([tenant, date], i) => {
        // The three rows a date-only filter would want, scattered through
        // three tenants' sections: the picture that makes the rule obvious.
        const scattered = date === '2024-03-09';
        return (
          <g key={`${tenant}-${date}`}>
            <text
              x={listX + 26}
              y={top + 36 + i * ROW_H}
              fontSize={18}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {tenant}
            </text>
            <text
              x={listX + listW - 26}
              y={top + 36 + i * ROW_H}
              textAnchor="end"
              fontSize={18}
              fill={scattered ? palette.danger : palette.textMuted}
              opacity={scattered ? 0.5 + 0.5 * verdict : 1}
              style={{ fontFamily: MONO_STACK }}
            >
              {date}
            </text>
            {scattered ? (
              <circle
                cx={listX + 12}
                cy={top + 30 + i * ROW_H}
                r={4.5}
                fill={palette.danger}
                opacity={verdict}
              />
            ) : null}
          </g>
        );
      })}
      <Caption
        x={listX + listW / 2}
        y={top + ROW_H * COMPOSITE_ROWS.length + 48}
        lines={['sorted by tenant, then by date within each tenant']}
        size={16}
      />

      {COMPOSITE_QUERIES.map((entry, i) => {
        const x = listX + listW + 70;
        const y = 170 + i * 130;
        const colour = entry.ok ? palette.ok : palette.danger;
        return (
          <g key={entry.query} opacity={entry.ok ? 1 : verdict}>
            <rect
              x={x}
              y={y}
              width={CONTENT.right - x}
              height={104}
              rx={10}
              fill={palette.surface}
              stroke={colour}
              strokeWidth={2}
            />
            <text
              x={x + 24}
              y={y + 42}
              fontSize={18}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry.query}
            </text>
            <text x={x + 24} y={y + 76} fontSize={17} fontWeight={650} fill={colour}>
              {entry.verdict}
            </text>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 18}
        lines={[
          'The leftmost prefix rule: an index on (a, b, c) serves a, then a and b, then all three.',
        ]}
        size={19}
        color={palette.text}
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
      <Label x={CONTENT.centreX} y={252} size={FONT.heading} color={palette.accent}>
        {'The two questions'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={320}
        lines={['Which queries does this index serve?', 'What does every write now cost?']}
        size={38}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function Indexes() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="what-an-index-is">
        <WhatAnIndexIsScene />
      </Scene>

      <Scene from={20} durationInSeconds={25} name="btree">
        <BTreeScene />
      </Scene>

      <Scene from={45} durationInSeconds={31.5} name="lsm">
        <LsmScene />
      </Scene>

      <Scene from={76.5} durationInSeconds={13} name="composite">
        <CompositeScene />
      </Scene>

      <Scene from={89.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
