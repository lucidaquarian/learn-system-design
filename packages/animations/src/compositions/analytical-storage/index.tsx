import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Lakehouses and Open Table Formats';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ---------------------------------------------------------------- shared
 * Both layout scenes draw the same 16x7 extract of the table, so the second
 * scene reads as the same data rearranged rather than as a new diagram.
 */
const COLS = 16;
const ROWS = 7;
const CELL_W = 56;
const CELL_H = 34;
const CELL_GAP = 4;
const GRID_W = COLS * (CELL_W + CELL_GAP) - CELL_GAP;
const GRID_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - GRID_W) / 2;
const GRID_TOP = CONTENT.top + 118;
/** The two columns the query actually names. */
const WANTED = [3, 11];

const cellX = (c: number) => GRID_LEFT + c * (CELL_W + CELL_GAP);
const cellY = (r: number) => GRID_TOP + r * (CELL_H + CELL_GAP);

function Grid({ wantedOnly, bandColour }: { wantedOnly: boolean; bandColour: string }) {
  const palette = usePalette();
  return (
    <g>
      {Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => {
          const wanted = WANTED.includes(c);
          const read = wantedOnly ? wanted : true;
          return (
            <rect
              key={`${r}-${c}`}
              x={cellX(c)}
              y={cellY(r)}
              width={CELL_W}
              height={CELL_H}
              rx={4}
              fill={
                wanted
                  ? withAlpha(bandColour, 0.42)
                  : read
                    ? withAlpha(palette.danger, 0.2)
                    : withAlpha(palette.grid, 0.5)
              }
              stroke={wanted ? bandColour : palette.border}
              strokeWidth={wanted ? 1.6 : 1}
            />
          );
        }),
      )}
      {WANTED.map((c) => (
        <Label
          key={c}
          x={cellX(c) + CELL_W / 2}
          y={GRID_TOP - 20}
          size={13}
          weight={700}
          color={bandColour}
          mono
        >
          {c === 3 ? 'region' : 'total'}
        </Label>
      ))}
    </g>
  );
}

function ReadStat({
  x,
  value,
  note,
  tone,
  opacity,
}: {
  x: number;
  value: string;
  note: string;
  tone: string;
  opacity: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect x={x} y={CONTENT.bottom - 118} width={3} height={62} rx={2} fill={palette.border} />
      <text
        x={x + 18}
        y={CONTENT.bottom - 86}
        fontSize={30}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
      <Label x={x + 18} y={CONTENT.bottom - 60} size={14} color={palette.textMuted} anchor="start">
        {note}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */
function RowLayoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const replica = heldEmphasis(frame, 6 * FPS, 0.45, 14);
  const narrow = heldEmphasis(frame, 12 * FPS, 0.42, 16);
  const waste = heldEmphasis(frame, 19 * FPS, 0.4, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Stored by row, read by column'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 58}
        textAnchor="middle"
        fontSize={17}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'SELECT region, SUM(total_cents) FROM orders GROUP BY region'}
      </text>
      <Label
        x={CONTENT.centreX}
        y={CONTENT.top + 86}
        size={15}
        color={palette.danger}
        opacity={replica}
      >
        {'nine minutes — and nine minutes on the replica too'}
      </Label>

      {/* Row bands behind the cells: a row's bytes sit together. */}
      {Array.from({ length: ROWS }, (_, r) => (
        <rect
          key={r}
          x={GRID_LEFT - 10}
          y={cellY(r) - 3}
          width={GRID_W + 20}
          height={CELL_H + 6}
          rx={6}
          fill="none"
          stroke={palette.data}
          strokeWidth={1.6}
          opacity={0.75}
        />
      ))}
      <Grid wantedOnly={false} bandColour={palette.queue} />
      <Label
        x={GRID_LEFT - 20}
        y={cellY(ROWS - 1) + CELL_H + 30}
        size={15}
        color={palette.data}
        anchor="start"
      >
        {'each outline is one row — its sixty columns stored together'}
      </Label>
      <Label
        x={GRID_LEFT + GRID_W}
        y={GRID_TOP - 20}
        size={14}
        color={palette.textMuted}
        anchor="end"
        opacity={narrow}
      >
        {'60 columns · the query names 2'}
      </Label>

      <ReadStat
        x={CONTENT.left}
        value="100%"
        note="of every page read"
        tone={palette.danger}
        opacity={waste}
      />
      <ReadStat
        x={CONTENT.left + 382}
        value="3%"
        note="of it actually wanted"
        tone={palette.textMuted}
        opacity={waste}
      />
      <ReadStat
        x={CONTENT.left + 764}
        value="97%"
        note="read and discarded"
        tone={palette.danger}
        opacity={waste}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */
function ColumnLayoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const compress = heldEmphasis(frame, 7 * FPS, 0.42, 16);
  const skip = heldEmphasis(frame, 14 * FPS, 0.42, 14);
  const trade = heldEmphasis(frame, 20 * FPS, 0.4, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Store each column together and the same query touches two'}
      </Label>

      {/* Column bands: like sits beside like. */}
      {Array.from({ length: COLS }, (_, c) => (
        <rect
          key={c}
          x={cellX(c) - 3}
          y={GRID_TOP - 8}
          width={CELL_W + 6}
          height={ROWS * (CELL_H + CELL_GAP) - CELL_GAP + 16}
          rx={6}
          fill="none"
          stroke={WANTED.includes(c) ? palette.queue : palette.border}
          strokeWidth={WANTED.includes(c) ? 2 : 1.2}
          opacity={WANTED.includes(c) ? 1 : 0.6}
        />
      ))}
      <Grid wantedOnly bandColour={palette.queue} />
      <Label
        x={GRID_LEFT}
        y={cellY(ROWS - 1) + CELL_H + 34}
        size={15}
        color={palette.queue}
        anchor="start"
      >
        {'each outline is one column chunk, with its own minimum and maximum'}
      </Label>

      {(
        [
          {
            value: '2 of 60',
            note: 'columns read',
            tone: palette.ok,
            opacity: 1,
          },
          {
            value: '5–20×',
            note: 'compression, because like sits beside like',
            tone: palette.ok,
            opacity: compress,
          },
          {
            value: 'skipped',
            note: 'whole files, from the chunk statistics',
            tone: palette.ok,
            opacity: skip,
          },
        ] as const
      ).map((stat, i) => (
        <ReadStat
          key={stat.note}
          x={CONTENT.left + i * 382}
          value={stat.value}
          note={stat.note}
          tone={stat.tone}
          opacity={stat.opacity}
        />
      ))}

      <g opacity={trade}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 44}
          width={CONTENT.right - CONTENT.left}
          height={40}
          rx={8}
          fill={withAlpha(palette.warn, 0.12)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 24}
          size={17}
          weight={600}
          color={palette.text}
        >
          {
            'And the mirror image: one whole row is now sixty reads, and one update rewrites a block'
          }
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */
const BUCKET_PROBLEMS = [
  { head: 'Listing is the index', body: 'a reader must list the prefix to know what exists' },
  { head: 'Two writers collide', body: 'both append, and the result is a set neither intended' },
  { head: 'Half a commit', body: 'a reader listing mid-write sees part of someone’s output' },
  { head: 'Schema change', body: 'rewrite everything, and hope nobody read it meanwhile' },
];

function BucketScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowH = 82;
  const top = stackTop(BUCKET_PROBLEMS.length, rowH, 14) + 16;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Parquet files in a bucket are a directory, not a table'}
      </Label>
      {BUCKET_PROBLEMS.map((row, i) => {
        const y = top + i * (rowH + 14);
        return (
          <g key={row.head} opacity={heldEmphasis(frame, (2 + i * 3) * FPS, 0.5, 14)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={11}
              fill={withAlpha(palette.danger, 0.07)}
              stroke={palette.danger}
              strokeWidth={1.8}
            />
            <rect
              x={CONTENT.left}
              y={y + 20}
              width={4}
              height={rowH - 40}
              rx={2}
              fill={palette.danger}
            />
            <Label
              x={CONTENT.left + 32}
              y={y + 32}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {row.head}
            </Label>
            <Label
              x={CONTENT.left + 32}
              y={y + 60}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {row.body}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={CONTENT.bottom - 20} size={17} color={palette.textMuted}>
        {'“We use Parquet” usually means this'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
const BUYS = [
  'Atomic commits — all of a write, or none',
  'Snapshot isolation, and the table as of last Tuesday',
  'Schema evolution by column id, not by position',
  'Row-level deletes without rewriting the table',
  'Hidden partitioning — pruning the analyst never asked for',
];

function TableFormatScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const buys = heldEmphasis(frame, 7 * FPS, 0.42, 16);

  const diagramW = 480;
  const top = CONTENT.top + 56;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A pointer, swapped atomically'}
      </Label>

      {/* The metadata chain. */}
      <rect
        x={CONTENT.left}
        y={top}
        width={diagramW}
        height={388}
        rx={12}
        fill={withAlpha(palette.route, 0.07)}
        stroke={palette.route}
        strokeWidth={2}
      />
      {(
        [
          { head: 'Catalog pointer', note: 'table → metadata v7', colour: palette.route },
          { head: 'Metadata v7', note: 'which files are the table now', colour: palette.route },
          { head: 'Manifests', note: 'per-file statistics and partitions', colour: palette.queue },
          { head: 'Parquet files', note: 'the bytes, unchanged by a commit', colour: palette.data },
        ] as const
      ).map((box, i) => (
        <g key={box.head}>
          <rect
            x={CONTENT.left + 28}
            y={top + 30 + i * 88}
            width={diagramW - 56}
            height={68}
            rx={9}
            fill={withAlpha(box.colour, 0.16)}
            stroke={box.colour}
            strokeWidth={1.6}
          />
          <Label
            x={CONTENT.left + 50}
            y={top + 56 + i * 88}
            size={18}
            weight={700}
            color={palette.text}
            anchor="start"
          >
            {box.head}
          </Label>
          <Label
            x={CONTENT.left + 50}
            y={top + 80 + i * 88}
            size={14}
            color={palette.textMuted}
            anchor="start"
          >
            {box.note}
          </Label>
          {i < 3 ? (
            <line
              x1={CONTENT.left + diagramW / 2}
              y1={top + 98 + i * 88}
              x2={CONTENT.left + diagramW / 2}
              y2={top + 118 + i * 88}
              stroke={palette.border}
              strokeWidth={1.6}
            />
          ) : null}
        </g>
      ))}

      <g opacity={buys}>
        <rect
          x={CONTENT.left + diagramW + 48}
          y={top}
          width={CONTENT.right - (CONTENT.left + diagramW + 48)}
          height={388}
          rx={12}
          fill={withAlpha(palette.ok, 0.06)}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.left + diagramW + 76}
          y={top + 38}
          size={21}
          weight={700}
          color={palette.ok}
          anchor="start"
        >
          {'What that one mechanism buys'}
        </Label>
        {BUYS.map((line, i) => (
          <g key={line}>
            <circle
              cx={CONTENT.left + diagramW + 86}
              cy={top + 86 + i * 62}
              r={4}
              fill={palette.ok}
            />
            <Label
              x={CONTENT.left + diagramW + 104}
              y={top + 86 + i * 62}
              size={17}
              color={palette.text}
              anchor="start"
            >
              {line}
            </Label>
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
const ENGINES = ['Spark', 'Trino', 'DuckDB', 'Warehouse'];

function CatalogScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const engines = heldEmphasis(frame, 7 * FPS, 0.42, 16);
  const risk = heldEmphasis(frame, 13 * FPS, 0.4, 14);

  const engineW = 252;
  const engineGap = 48;
  const engineLeft =
    CONTENT.left + (CONTENT.right - CONTENT.left - (4 * engineW + 3 * engineGap)) / 2;
  const engineY = CONTENT.top + 86;
  const catalogY = CONTENT.top + 252;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One copy of the data, several engines'}
      </Label>

      {ENGINES.map((engine, i) => (
        <g key={engine} opacity={i === 0 ? 1 : engines}>
          <rect
            x={engineLeft + i * (engineW + engineGap)}
            y={engineY}
            width={engineW}
            height={76}
            rx={10}
            fill={withAlpha(palette.compute, 0.14)}
            stroke={palette.compute}
            strokeWidth={1.8}
          />
          <Label
            x={engineLeft + i * (engineW + engineGap) + engineW / 2}
            y={engineY + 42}
            size={21}
            weight={700}
            color={palette.text}
          >
            {engine}
          </Label>
          <line
            x1={engineLeft + i * (engineW + engineGap) + engineW / 2}
            y1={engineY + 80}
            x2={engineLeft + i * (engineW + engineGap) + engineW / 2}
            y2={catalogY - 4}
            stroke={palette.border}
            strokeWidth={1.6}
          />
        </g>
      ))}

      <rect
        x={CONTENT.left}
        y={catalogY}
        width={CONTENT.right - CONTENT.left}
        height={92}
        rx={11}
        fill={withAlpha(palette.route, 0.16)}
        stroke={palette.route}
        strokeWidth={2.2}
      />
      <Label
        x={CONTENT.left + 28}
        y={catalogY + 36}
        size={22}
        weight={700}
        color={palette.route}
        anchor="start"
      >
        {'Catalog'}
      </Label>
      <Label x={CONTENT.left + 28} y={catalogY + 66} size={16} color={palette.text} anchor="start">
        {'where the current metadata pointer is, and who may read the table'}
      </Label>
      <Label
        x={CONTENT.right - 28}
        y={catalogY + 50}
        size={15}
        color={palette.textMuted}
        anchor="end"
      >
        {'metastore · REST catalog · Glue · Unity'}
      </Label>

      <rect
        x={CONTENT.left}
        y={catalogY + 124}
        width={CONTENT.right - CONTENT.left}
        height={80}
        rx={11}
        fill={withAlpha(palette.data, 0.12)}
        stroke={palette.data}
        strokeWidth={1.8}
      />
      <Label x={CONTENT.centreX} y={catalogY + 166} size={20} weight={600} color={palette.text}>
        {'One set of Parquet files in object storage — no export step, no second copy'}
      </Label>

      <Label
        x={CONTENT.centreX}
        y={CONTENT.bottom - 22}
        size={17}
        weight={700}
        color={palette.warn}
        opacity={risk}
      >
        {'The data files are portable. A proprietary catalog is not.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function BoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={CONTENT.top + 60} size={FONT.heading} color={palette.accent}>
          {'Keep the boundary honest'}
        </Label>
        {(
          [
            {
              head: 'No analytical query on the operational store',
              body: 'a replica fixes the blast radius, not the nine minutes',
            },
            {
              head: 'No lakehouse query on the request path',
              body: 'precompute the aggregate back into rows instead',
            },
          ] as const
        ).map((rule, i) => (
          <g key={rule.head}>
            <rect
              x={CONTENT.left + i * 592}
              y={CONTENT.top + 120}
              width={560}
              height={190}
              rx={12}
              fill={withAlpha(palette.accent, 0.08)}
              stroke={palette.accent}
              strokeWidth={2}
            />
            <Caption
              x={CONTENT.left + i * 592 + 280}
              y={CONTENT.top + 186}
              lines={rule.head.split(' on ').map((part, j) => (j === 0 ? `${part} on` : part))}
              size={25}
              color={palette.text}
              lineHeight={1.4}
            />
            <Label
              x={CONTENT.left + i * 592 + 280}
              y={CONTENT.top + 272}
              size={16}
              color={palette.textMuted}
            >
              {rule.body}
            </Label>
          </g>
        ))}
        <Label
          x={CONTENT.centreX}
          y={CONTENT.top + 374}
          size={24}
          weight={700}
          color={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        >
          {'Each store does what its layout makes cheap'}
        </Label>
      </g>
    </Stage>
  );
}

export default function AnalyticalStorage() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={26} name="row-layout">
        <RowLayoutScene />
      </Scene>

      <Scene from={28.4} durationInSeconds={27} name="column-layout">
        <ColumnLayoutScene />
      </Scene>

      <Scene from={55.4} durationInSeconds={14} name="files-in-a-bucket">
        <BucketScene />
      </Scene>

      <Scene from={69.4} durationInSeconds={14} name="table-format">
        <TableFormatScene />
      </Scene>

      <Scene from={83.4} durationInSeconds={14} name="the-catalog">
        <CatalogScene />
      </Scene>

      <Scene from={97.4} durationInSeconds={7.6} name="closing">
        <BoundaryScene />
      </Scene>
    </LessonVideo>
  );
}
