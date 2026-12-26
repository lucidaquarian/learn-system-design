import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  clamp01,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  interpolate,
  progress,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Pagination, Filtering, and Large Result Sets';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* -------------------------------------------------------------------------
 * Scene 1 — one table, read two ways.
 *
 * The bar is the ordered table and it never moves. What changes across the
 * beats is how much of it the database had to produce to answer, which is the
 * whole lesson — so it is drawn as one shape growing and then collapsing,
 * inside one `<Scene>`, rather than as two diagrams either side of a cut.
 * ---------------------------------------------------------------------- */

const BAR_X0 = CONTENT.left;
const BAR_X1 = CONTENT.right;
const BAR_W = BAR_X1 - BAR_X0;
const BAR_Y = 214;
const BAR_H = 140;
const TOTAL_ROWS = 400_000;

/** The cost-per-page chart under the table. */
const CHART = { x0: 330, x1: 950, top: 400, bottom: 500 } as const;

interface ReadBeat {
  /** Scene-local seconds. */
  at: number;
  offset: number;
  produced: number;
  latency: string;
  mode: 'offset' | 'keyset';
  note: string;
}

const READ_BEATS: readonly ReadBeat[] = [
  { at: 0, offset: 0, produced: 20, latency: '4 ms', mode: 'offset', note: 'page 1' },
  { at: 5.6, offset: 9_980, produced: 10_000, latency: '90 ms', mode: 'offset', note: 'page 500' },
  {
    at: 12.1,
    offset: 299_980,
    produced: 300_000,
    latency: 'timeout',
    mode: 'offset',
    note: 'page 15,000',
  },
  {
    at: 18.6,
    offset: 299_980,
    produced: 300_000,
    latency: 'timeout',
    mode: 'offset',
    note: 'cost per page is linear in the offset, so walking the list is quadratic',
  },
  {
    at: 25.1,
    offset: 299_980,
    produced: 20,
    latency: '4 ms',
    mode: 'keyset',
    note: 'the same page, by seek',
  },
  {
    at: 31.6,
    offset: 299_980,
    produced: 20,
    latency: '4 ms',
    mode: 'keyset',
    note: 'page 15,000 costs what page 1 costs',
  },
];

const OFFSET_SQL = ['SELECT * FROM orders', 'ORDER BY created_at DESC', 'LIMIT 20 OFFSET 299980;'];

const KEYSET_SQL = [
  'SELECT * FROM orders',
  "WHERE (created_at, id) < ('2025-03-02...', 'ord_8831')",
  'ORDER BY created_at DESC, id DESC LIMIT 20;',
];

/** A big number with a word under it. */
function Readout({
  x,
  y,
  value,
  label,
  colour,
}: {
  x: number;
  y: number;
  value: string;
  label: string;
  colour: string;
}) {
  return (
    <g>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontSize={36}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
      <Caption x={x} y={y + 28} lines={[label]} size={15} />
    </g>
  );
}

function TableScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < READ_BEATS.length; i += 1) {
    if (seconds >= (READ_BEATS[i] as ReadBeat).at) index = i;
  }
  const beat = READ_BEATS[index] as ReadBeat;
  const previous = index > 0 ? (READ_BEATS[index - 1] as ReadBeat) : beat;
  const sweep = progress(seconds, beat.at, 0.9, easeOutCubic);

  /* The discarded band, the cursor and the chart marker all ease between
     beats, so the viewer watches the scan grow rather than finding it grown. */
  const produced = interpolate(sweep, [0, 1], [previous.produced, beat.produced]);
  const offset = interpolate(sweep, [0, 1], [previous.offset, beat.offset]);
  const cursorX = BAR_X0 + (offset / TOTAL_ROWS) * BAR_W;
  const blockX = Math.min(cursorX, BAR_X1 - 28);
  const discardedW = (produced / TOTAL_ROWS) * BAR_W;
  const keyset = beat.mode === 'keyset';
  const sql = keyset ? KEYSET_SQL : OFFSET_SQL;

  /* The chart: cost per page against page number. The offset line rises, the
     keyset line does not, and both are drawn from the scene's first frame —
     the marker is what moves. */
  const chartW = CHART.x1 - CHART.x0;
  const chartH = CHART.bottom - CHART.top;
  const pageFraction = offset / TOTAL_ROWS;
  const markerX = CHART.x0 + pageFraction * chartW;
  const offsetLineY = (t: number) => CHART.bottom - 6 - t * (chartH - 18);
  const keysetLineY = CHART.bottom - 12;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={70} size={FONT.heading} color={palette.textMuted}>
        400,000 orders, 20 at a time
      </Label>

      {/* Mono 16px centred: the longest line here is 53 characters, about
          510px, comfortably inside the frame. */}
      {sql.map((line, i) => (
        <Label
          key={line}
          x={CONTENT.centreX}
          y={102 + i * 26}
          size={16}
          color={i === 1 ? palette.accent : palette.text}
          mono
        >
          {line}
        </Label>
      ))}

      {/* The table. Row ticks give the bar a texture so it reads as rows. */}
      <rect
        x={BAR_X0}
        y={BAR_Y}
        width={BAR_W}
        height={BAR_H}
        rx={8}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={2}
      />
      {Array.from({ length: 96 }, (_, i) => (
        <line
          key={i}
          x1={BAR_X0 + ((i + 1) * BAR_W) / 97}
          y1={BAR_Y + 8}
          x2={BAR_X0 + ((i + 1) * BAR_W) / 97}
          y2={BAR_Y + BAR_H - 8}
          stroke={palette.border}
          strokeWidth={1}
          opacity={0.5}
        />
      ))}

      {/* Produced and thrown away. */}
      <rect
        x={BAR_X0}
        y={BAR_Y}
        width={Math.max(0, discardedW)}
        height={BAR_H}
        rx={8}
        fill={withAlpha(palette.danger, 0.3)}
        stroke={palette.danger}
        strokeWidth={discardedW > 4 ? 2 : 0}
      />

      {/* The twenty rows the caller asked for. */}
      <rect
        x={blockX}
        y={BAR_Y - 10}
        width={28}
        height={BAR_H + 20}
        rx={5}
        fill={palette.accent}
        opacity={0.95}
      />
      {/* Inside the bar, beside the block: below it the label lands on the
          cost chart, and above it the index-seek arrow comes through. */}
      <Label x={blockX + 40} y={BAR_Y + BAR_H - 24} size={15} color={palette.accent} anchor="start">
        20 rows
      </Label>

      {/* Above the bar, not inside it. The twenty-row block rests on the bar's
          left edge at page 1 and just inside it at page 500, and an opaque
          accent block over 13px muted text ate the start of "newest". The bar
          top is BAR_Y - 10 once the block's overhang is counted, so these clear
          it by about 7px. */}
      <Label x={BAR_X0} y={BAR_Y - 24} size={13} color={palette.textMuted} anchor="start">
        newest
      </Label>
      <Label x={BAR_X1} y={BAR_Y - 24} size={13} color={palette.textMuted} anchor="end">
        oldest
      </Label>
      {discardedW > 150 && !keyset ? (
        <Label x={BAR_X0 + discardedW / 2} y={BAR_Y + BAR_H / 2} size={17} color={palette.text}>
          produced, then discarded
        </Label>
      ) : null}

      {keyset ? (
        <g opacity={sweep}>
          <Arrow
            from={{ x: blockX - 196, y: 190 }}
            to={{ x: blockX - 6, y: BAR_Y - 6 }}
            color={palette.ok}
            width={2.6}
          />
          <Label x={blockX - 206} y={186} size={16} color={palette.ok} anchor="end">
            index seek, straight there
          </Label>
        </g>
      ) : null}

      {/* Cost per page, against page number. */}
      <rect
        x={CHART.x0 - 20}
        y={CHART.top - 18}
        width={chartW + 40}
        height={chartH + 44}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
        opacity={0.75}
      />
      <line
        x1={CHART.x0}
        y1={CHART.bottom}
        x2={CHART.x1}
        y2={CHART.bottom}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <line
        x1={CHART.x0}
        y1={CHART.top}
        x2={CHART.x0}
        y2={CHART.bottom}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <polyline
        points={`${CHART.x0},${offsetLineY(0)} ${CHART.x1},${offsetLineY(1)}`}
        fill="none"
        stroke={palette.danger}
        strokeWidth={2.6}
        opacity={keyset ? 0.35 : 1}
      />
      <polyline
        points={`${CHART.x0},${keysetLineY} ${CHART.x1},${keysetLineY}`}
        fill="none"
        stroke={palette.ok}
        strokeWidth={2.6}
        opacity={keyset ? 1 : 0.4}
      />
      <circle
        cx={markerX}
        cy={keyset ? keysetLineY : offsetLineY(pageFraction)}
        r={7}
        fill={keyset ? palette.ok : palette.danger}
      />
      <Label x={CHART.x1 - 8} y={offsetLineY(1) - 16} size={14} color={palette.danger} anchor="end">
        offset
      </Label>
      <Label x={CHART.x1 - 8} y={keysetLineY - 16} size={14} color={palette.ok} anchor="end">
        keyset
      </Label>
      <Label x={CHART.x0 + 6} y={CHART.top - 2} size={13} color={palette.textMuted} anchor="start">
        time
      </Label>
      <Label x={CHART.x1} y={CHART.bottom + 20} size={13} color={palette.textMuted} anchor="end">
        page number
      </Label>

      <Readout
        x={176}
        y={CHART.top + 44}
        value={Math.round(produced).toLocaleString('en-GB')}
        label="rows produced"
        colour={keyset ? palette.ok : palette.danger}
      />
      <Readout
        x={1104}
        y={CHART.top + 44}
        value={beat.latency}
        label="time to first byte"
        colour={beat.latency === 'timeout' ? palette.danger : palette.ok}
      />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 32}
        lines={[beat.note]}
        size={18}
        color={palette.text}
      />
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 2 — what the opaque token carries.
 * ---------------------------------------------------------------------- */

const TOKEN_PARTS: readonly { title: string; value: string; detail: string[] }[] = [
  {
    title: 'last row position',
    value: 'created_at, id',
    detail: ['where the last page', 'stopped, in the data', 'rather than a row count'],
  },
  {
    title: 'sort order',
    value: 'desc',
    detail: ['so reversing direction', 'is a new cursor, not a', 'silent reinterpretation'],
  },
  {
    title: 'filter fingerprint',
    value: 'a9c41f',
    detail: ['a cursor from other', 'filters is meaningless,', 'so answer 400'],
  },
  {
    title: 'version',
    value: '1',
    detail: ['so the encoding can', 'change and old tokens', 'are recognised, not misread'],
  },
];

const PART_W = 260;
const PART_GAP = 36;

function TokenScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const partsCue = 6 * FPS;
  const emphasis = heldEmphasis(frame, partsCue);
  const left = CONTENT.centreX - (4 * PART_W + 3 * PART_GAP) / 2;
  const top = CONTENT.centreY - 86;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={96} size={24} weight={700} color={palette.text}>
        Hand back a token, not a row id
      </Label>

      {/* Mono 18px: 48 characters is about 520px, comfortably centred. */}
      <rect
        x={CONTENT.centreX - 330}
        y={132}
        width={660}
        height={52}
        rx={10}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={2}
      />
      <Label x={CONTENT.centreX} y={158} size={17} color={palette.accent} mono>
        eyJrIjpbIjIwMjUtMDMtMDJ…Iiwib3JkXzg4MzEiXSwidiI6MX0
      </Label>

      {TOKEN_PARTS.map((part, i) => {
        const x = left + i * (PART_W + PART_GAP);
        return (
          <g key={part.title} opacity={emphasis}>
            <Arrow
              from={{ x: CONTENT.centreX, y: 192 }}
              to={{ x: x + PART_W / 2, y: top - 8 }}
              color={palette.border}
              width={1.5}
              head={false}
            />
            <rect
              x={x}
              y={top}
              width={PART_W}
              height={212}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.8}
            />
            <Label x={x + PART_W / 2} y={top + 32} size={15} color={palette.textMuted}>
              {part.title}
            </Label>
            {/* Mono 17px inside 260px: 25 characters. */}
            <Label x={x + PART_W / 2} y={top + 76} size={17} color={palette.text} mono>
              {part.value}
            </Label>
            <line
              x1={x + 40}
              y1={top + 104}
              x2={x + PART_W - 40}
              y2={top + 104}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption x={x + PART_W / 2} y={top + 134} lines={part.detail} size={15} />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 52}
        lines={[
          'Opaque, because anything the caller can see is something you can no longer change.',
          'Signed, if its contents would leak a customer id or the shape of your schema.',
        ]}
        size={17}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 3 — the set moves while it is being read.
 * ---------------------------------------------------------------------- */

const ROW_H = 44;
const ROW_GAP = 8;

interface Side {
  heading: string;
  x: number;
  accent: string;
  /** Rows of page 3 then page 4, after an insert at the top. */
  page3: string[];
  page4: string[];
  verdictBefore: string;
  verdictAfter: string;
}

const SIDES: readonly Side[] = [
  {
    heading: 'OFFSET 60',
    x: 120,
    accent: 'danger',
    page3: ['ord_41', 'ord_40', 'ord_39'],
    page4: ['ord_39', 'ord_38', 'ord_37'],
    verdictBefore: 'page 4 follows page 3',
    verdictAfter: 'ord_39 returned twice',
  },
  {
    heading: 'after (created_at, id)',
    x: 700,
    accent: 'ok',
    page3: ['ord_41', 'ord_40', 'ord_39'],
    page4: ['ord_38', 'ord_37', 'ord_36'],
    verdictBefore: 'page 4 follows page 3',
    verdictAfter: 'the cursor did not move',
  },
];

function MovingSetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const INSERT_AT = 6.5;
  const inserted = seconds >= INSERT_AT;
  const insertRamp = progress(seconds, INSERT_AT, 0.8, easeOutCubic);
  const cursorCue = 13 * FPS;

  const top = stackTop(7, ROW_H, ROW_GAP) + 20;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={74} size={24} weight={700} color={palette.text}>
        {inserted
          ? 'A row is inserted between page 3 and page 4'
          : 'The table is still being written to'}
      </Label>

      {SIDES.map((side, sideIndex) => {
        const accent = side.accent === 'danger' ? palette.danger : palette.ok;
        const emphasis =
          sideIndex === 1 ? heldEmphasis(frame, cursorCue, 0.5) : heldEmphasis(frame, 0, 0.8);
        const page4 = inserted ? side.page4 : ['ord_38', 'ord_37', 'ord_36'];
        const duplicated = inserted && sideIndex === 0;

        return (
          <g key={side.heading} opacity={emphasis}>
            <Label x={side.x} y={top - 36} size={19} weight={700} color={accent} anchor="start">
              {side.heading}
            </Label>

            {/* The newly inserted row, at the top of the set. */}
            <g opacity={insertRamp}>
              <rect
                x={side.x}
                y={top}
                width={460}
                height={ROW_H}
                rx={7}
                fill={withAlpha(palette.accent, 0.2)}
                stroke={palette.accent}
                strokeWidth={1.6}
              />
              <Label
                x={side.x + 18}
                y={top + ROW_H / 2}
                size={16}
                color={palette.accent}
                anchor="start"
                mono
              >
                ord_42 (new)
              </Label>
            </g>

            {[...side.page3, ...page4].map((row, i) => {
              const y = top + (i + 1) * (ROW_H + ROW_GAP);
              const isPage4 = i >= side.page3.length;
              const isDuplicate = duplicated && isPage4 && side.page3.includes(row);
              const tone = isDuplicate ? palette.danger : isPage4 ? palette.client : palette.border;
              return (
                <g key={`${row}-${i}`}>
                  <rect
                    x={side.x}
                    y={y}
                    width={460}
                    height={ROW_H}
                    rx={7}
                    fill={withAlpha(
                      isDuplicate ? palette.danger : palette.surface,
                      isDuplicate ? 0.24 : 1,
                    )}
                    stroke={tone}
                    strokeWidth={isDuplicate ? 2 : 1.4}
                  />
                  <Label
                    x={side.x + 18}
                    y={y + ROW_H / 2}
                    size={16}
                    color={isDuplicate ? palette.danger : palette.text}
                    anchor="start"
                    mono
                  >
                    {row}
                  </Label>
                  <Label
                    x={side.x + 442}
                    y={y + ROW_H / 2}
                    size={13}
                    color={palette.textMuted}
                    anchor="end"
                  >
                    {isPage4 ? 'page 4' : 'page 3'}
                  </Label>
                </g>
              );
            })}

            <Caption
              x={side.x}
              y={top + 8 * (ROW_H + ROW_GAP) + 8}
              anchor="start"
              size={16}
              color={inserted ? accent : palette.textMuted}
              lines={[inserted ? side.verdictAfter : side.verdictBefore]}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 4 — bound what a caller may ask for.
 * ---------------------------------------------------------------------- */

const BOUNDS: readonly { rule: string; value: string; prevents: string }[] = [
  { rule: 'page size', value: 'default 20, clamp at 100', prevents: 'a 50,000-row response' },
  { rule: 'filters', value: 'only on indexed columns', prevents: 'a full scan per request' },
  { rule: 'range', value: 'a bounded time window', prevents: '"all orders", for ever' },
  {
    rule: 'budget',
    value: 'cost per caller, not requests',
    prevents: 'one caller using the fleet',
  },
  { rule: 'over budget', value: '429 with Retry-After', prevents: 'a retry storm' },
];

const BOUND_H = 60;
const BOUND_GAP = 14;

function BoundsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const budgetCue = 6.5 * FPS;
  const top = stackTop(BOUNDS.length, BOUND_H, BOUND_GAP) + 10;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={82} size={24} weight={700} color={palette.text}>
        An unbounded query is a promise to do arbitrary work
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={118}
        lines={['and the caller who finds one is a backfill script, not an attacker']}
        size={16}
      />

      {BOUNDS.map((bound, i) => {
        const y = top + i * (BOUND_H + BOUND_GAP);
        const emphasis = i >= 3 ? heldEmphasis(frame, budgetCue) : heldEmphasis(frame, 0, 0.8);
        const accent = i >= 3 ? palette.warn : palette.ok;
        return (
          <g key={bound.rule} opacity={emphasis}>
            <rect
              x={200}
              y={y}
              width={880}
              height={BOUND_H}
              rx={9}
              fill={palette.surface}
              stroke={accent}
              strokeWidth={1.8}
            />
            {/* 17px from x=226: the label column is 200px, 22 characters. */}
            <Label x={226} y={y + BOUND_H / 2} size={17} color={accent} anchor="start">
              {bound.rule}
            </Label>
            <line
              x1={440}
              y1={y + 12}
              x2={440}
              y2={y + BOUND_H - 12}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* Mono 17px from x=468 to the next rule at 800: 32 characters. */}
            <Label x={468} y={y + BOUND_H / 2} size={17} color={palette.text} anchor="start" mono>
              {bound.value}
            </Label>
            <line
              x1={810}
              y1={y + 12}
              x2={810}
              y2={y + BOUND_H - 12}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 14px, right-aligned into 240px: 32 characters. */}
            <Label x={1056} y={y + BOUND_H / 2} size={14} color={palette.textMuted} anchor="end">
              {bound.prevents}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={top + BOUNDS.length * (BOUND_H + BOUND_GAP) + 24}
        lines={['Each one converts an outage into a rejected request, which is the whole job.']}
        size={17}
        color={palette.textMuted}
      />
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
        <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
          Ask of every list endpoint
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={304}
          lines={[
            'What does this cost on your largest account,',
            'and what stops it being asked for twice a second?',
          ]}
          size={34}
          color={palette.text}
          lineHeight={1.45}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={412}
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

export default function PaginationAndFiltering() {
  return (
    <LessonVideo title={title} eyebrow="API Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={38.1} name="one-table-two-reads">
        <TableScene />
      </Scene>

      <Scene from={40.5} durationInSeconds={13} name="token">
        <TokenScene />
      </Scene>

      <Scene from={53.5} durationInSeconds={19.5} name="moving-set">
        <MovingSetScene />
      </Scene>

      <Scene from={73} durationInSeconds={13} name="bounds">
        <BoundsScene />
      </Scene>

      <Scene from={86} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
