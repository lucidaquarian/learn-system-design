import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  interpolate,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Split One System Across Three Teams';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const teamBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const teamActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

function TeamBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 24 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 26}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Three ways to give three teams clear ownership, and the inventory that has
 * to exist before any of them. Everything is drawn at frame 0.
 */
const SHAPES = [
  {
    key: 'shared-db',
    name: 'Three services, one database',
    rows: ['Code coupling: gone', 'Schedule coupling: unchanged'],
    verdict: 'Fixes the visible half',
    tone: 'danger' as const,
  },
  {
    key: 'split-db',
    name: 'Three services, split data',
    rows: ['Code coupling: gone', 'Schedule coupling: gone'],
    verdict: 'Correct, and a rewrite',
    tone: 'warn' as const,
  },
  {
    key: 'modular',
    name: 'One deployable, enforced seams',
    rows: ['Code coupling: stays, checked', 'Schedule coupling: gone'],
    verdict: 'Cheap, rarely offered',
    tone: 'ok' as const,
  },
] as const;

const INVENTORY = [
  { table: 'job', writes: 'intake, dispatch', reads: 'all three', holds: 'status transitions' },
  { table: 'visit_slot', writes: 'dispatch', reads: 'portal, invoicing', holds: 'no double booking' },
  { table: 'rate_card', writes: 'portal, invoicing', reads: 'all three', holds: 'quote equals charge' },
  { table: 'engineer', writes: 'dispatch', reads: 'portal', holds: 'one shift per day' },
  { table: 'invoice_line', writes: 'invoicing', reads: 'invoicing', holds: 'total equals sum' },
] as const;

const SHAPE_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SHAPE_BAND = [
  {
    readout: '40 engineers, 3 teams',
    note: ['One Java application, one database,', '190 tables, and no rewrite budget.'],
    tone: 'accent' as const,
  },
  {
    readout: 'ownership, not services',
    note: ['Splitting the deployable is one way to get', 'clear ownership, and the dearest one.'],
    tone: 'accent' as const,
  },
  {
    readout: 'the invisible half',
    note: ['Waiting for another team to merge is what', 'makes three teams slower than one.'],
    tone: 'warn' as const,
  },
  {
    readout: '190 rows, two weeks',
    note: ['Produced from the code, not from memory.', 'The most useful artefact of the project.'],
    tone: 'ok' as const,
  },
] as const;

function ShapeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = teamActive(seconds, SHAPE_BEATS);
  const band = SHAPE_BAND[index] as (typeof SHAPE_BAND)[number];
  const bandTone =
    band.tone === 'warn' ? palette.warn : band.tone === 'ok' ? palette.ok : palette.accent;
  const inventory = teamBeat(frame, 17.6, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to give three teams clear ownership'}
      </Label>

      {SHAPES.map((shape, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          shape.tone === 'danger'
            ? palette.danger
            : shape.tone === 'warn'
              ? palette.warn
              : palette.ok;
        const ring =
          (index === 1 && i === 2) || (index === 2 && i === 0)
            ? progress(frame, (index === 1 ? 5.6 : 11.6) * FPS, 14, easeInOut)
            : 0;
        return (
          <g key={shape.key}>
            <rect
              x={x}
              y={104}
              width={w}
              height={166}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={99}
              width={w + 10}
              height={176}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <rect x={x} y={104} width={w} height={4} rx={2} fill={tone} />
            {/* 30 characters at 19px is the ceiling across this card. */}
            <Label x={x + 20} y={140} size={19} weight={700} color={palette.text} anchor="start">
              {shape.name}
            </Label>
            {shape.rows.map((row, r) => (
              <Label
                key={row}
                x={x + 20}
                y={172 + r * 26}
                size={15}
                color={palette.textMuted}
                anchor="start"
              >
                {row}
              </Label>
            ))}
            <Label x={x + 20} y={252} size={17} weight={650} color={tone} anchor="start">
              {shape.verdict}
            </Label>
          </g>
        );
      })}

      {/* ---- the inventory ---- */}
      <g opacity={inventory}>
        <Label x={CONTENT.left} y={316} size={18} weight={650} color={palette.text} anchor="start">
          {'One row per table, before any boundary is drawn'}
        </Label>
        {(['Table', 'Written by', 'Read by', 'Invariant a write must hold'] as const).map(
          (head, c) => (
            <Label
              key={head}
              x={CONTENT.left + 10 + c * 288}
              y={348}
              size={14}
              color={palette.textMuted}
              anchor="start"
            >
              {head}
            </Label>
          ),
        )}
        {INVENTORY.map((row, r) => {
          const y = 362 + r * 34;
          const contested = row.writes.includes(',');
          return (
            <g key={row.table}>
              <rect
                x={CONTENT.left}
                y={y}
                width={CONTENT.right - CONTENT.left}
                height={30}
                rx={6}
                fill={contested ? withAlpha(palette.warn, 0.14) : palette.surface}
              />
              {[row.table, row.writes, row.reads, row.holds].map((cell, c) => (
                <text
                  key={cell}
                  x={CONTENT.left + 10 + c * 288}
                  y={y + 21}
                  fontSize={15}
                  fill={c === 1 && contested ? palette.warn : palette.text}
                  style={{ fontFamily: c === 0 ? MONO_STACK : undefined }}
                >
                  {cell}
                </text>
              ))}
            </g>
          );
        })}
      </g>

      <TeamBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The three things a dirty seam can mean. All three panels are drawn complete
 * at frame 0 and a focus ring walks across them.
 */
const SEAM_CASES = [
  {
    key: 'misassigned',
    title: 'Mis-assigned',
    before: ['Jobs writes it', 'Scheduling writes it'],
    after: 'Move the write path, not the data',
    at: 5.6,
  },
  {
    key: 'two-tables',
    title: 'Two tables, one name',
    before: ['Dispatch columns', 'Billing columns'],
    after: 'Split the columns, one owner each',
    at: 11.6,
  },
  {
    key: 'shared',
    title: 'Genuinely shared',
    before: ['Read by the portal', 'Read by invoicing'],
    after: 'One owner, and an interface',
    at: 17.6,
  },
] as const;

const SEAM_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SEAM_BAND = [
  {
    readout: 'a clean cut',
    note: ['Nothing on the other side has to change', 'inside the same transaction.'],
    tone: 'ok' as const,
  },
  {
    readout: 'where the code sits',
    note: ['Two teams write it only because of which', 'package the handler happens to live in.'],
    tone: 'warn' as const,
  },
  {
    readout: 'one form, one screen',
    note: ['Nobody split the table because nobody', 'ever split the page it was edited on.'],
    tone: 'warn' as const,
  },
  {
    readout: 'do not share it',
    note: ['A shared concept gets one owner and a', 'published interface, never three writers.'],
    tone: 'ok' as const,
  },
] as const;

function SeamScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = teamActive(seconds, SEAM_BEATS);
  const band = SEAM_BAND[index] as (typeof SEAM_BAND)[number];
  const bandTone = band.tone === 'warn' ? palette.warn : palette.ok;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'When the seam is not clean, it means one of three things'}
      </Label>

      {SEAM_CASES.map((seam, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const ring = index - 1 === i ? progress(frame, seam.at * FPS, 14, easeInOut) : 0;
        return (
          <g key={seam.key}>
            <rect
              x={x}
              y={110}
              width={w}
              height={396}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={105}
              width={w + 10}
              height={406}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            {/* 24 characters at 21px is the ceiling across this panel. */}
            <Label x={x + 22} y={152} size={21} weight={700} color={palette.text} anchor="start">
              {seam.title}
            </Label>

            {/* two writers reaching one table */}
            {seam.before.map((who, r) => (
              <g key={who}>
                <rect
                  x={x + 22}
                  y={186 + r * 56}
                  width={150}
                  height={44}
                  rx={8}
                  fill={palette.surfaceAlt}
                  stroke={palette.border}
                  strokeWidth={1.3}
                />
                <Label x={x + 97} y={213 + r * 56} size={14} color={palette.text}>
                  {who}
                </Label>
                <Arrow
                  from={{ x: x + 176, y: 208 + r * 56 }}
                  to={{ x: x + 236, y: 236 - r * 28 + r * 56 }}
                  progress={1}
                  color={i === 2 ? palette.ok : palette.danger}
                  width={2}
                />
              </g>
            ))}
            <rect
              x={x + 240}
              y={198}
              width={112}
              height={84}
              rx={8}
              fill={withAlpha(palette.data, 0.2)}
              stroke={palette.data}
              strokeWidth={1.6}
            />
            <Label x={x + 296} y={246} size={15} color={palette.text}>
              {'one table'}
            </Label>

            <line
              x1={x + 22}
              y1={312}
              x2={x + w - 22}
              y2={312}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 22} y={348} size={15} color={palette.textMuted} anchor="start">
              {'What it actually is'}
            </Label>
            <Caption
              x={x + 22}
              y={380}
              lines={splitAt(seam.after, 30)}
              size={18}
              anchor="start"
              color={palette.accent}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <TeamBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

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

/* ------------------------------------------------------------------ scene 3
 * One picture across four beats: the seven components in four columns, the
 * calls between them, and the boundary moving. The chips slide rather than
 * reappear, so the diagram is never rebuilt under the viewer (D-028).
 */
interface Chip {
  key: string;
  name: string;
  from: [number, number];
  to: [number, number];
  state: 'ok' | 'unowned' | 'shared';
  calls: readonly string[];
}

const CHIPS: readonly Chip[] = [
  { key: 'portal', name: 'Customer portal', from: [0, 0], to: [0, 0], state: 'ok', calls: ['intake', 'avail'] },
  { key: 'intake', name: 'Job intake', from: [0, 1], to: [0, 1], state: 'ok', calls: [] },
  { key: 'rates', name: 'Rate card', from: [0, 2], to: [2, 1], state: 'shared', calls: [] },
  { key: 'dispatch', name: 'Dispatch', from: [1, 0], to: [1, 0], state: 'ok', calls: ['avail', 'intake'] },
  { key: 'routing', name: 'Routing', from: [1, 1], to: [1, 1], state: 'ok', calls: [] },
  { key: 'invoicing', name: 'Invoicing', from: [2, 0], to: [2, 0], state: 'ok', calls: ['intake'] },
  { key: 'avail', name: 'Availability', from: [3, 0], to: [1, 2], state: 'unowned', calls: [] },
];

const COLUMNS = ['Jobs', 'Scheduling', 'Billing', 'Nobody'] as const;

const MAP_BEATS = [0, 5.6, 11.6, 17.6] as const;

const MAP_READOUTS = [
  { label: 'Components nobody owns', before: '1', after: '0' },
  { label: 'Owned by two teams', before: '1', after: '0' },
  { label: 'Calls crossing, of five', before: '4', after: '3' },
  { label: 'Most on any one team', before: '3', after: '3' },
] as const;

const MAP_BAND = [
  {
    readout: 'the boundary, drawn',
    note: ['Every call leaving a column is an interface,', 'whether or not anyone wrote one down.'],
    tone: 'accent' as const,
  },
  {
    readout: 'owned by nobody',
    note: ['The scheduling engine predates all three', 'teams, and its alert pages whoever is near.'],
    tone: 'danger' as const,
  },
  {
    readout: 'owned by two',
    note: ['Jobs puts the price on the quote, Billing', 'charges it, and nothing has changed in a year.'],
    tone: 'warn' as const,
  },
  {
    readout: '4 crossings to 3',
    note: ['Zero would mean the three teams were one.', 'These three get designed on purpose.'],
    tone: 'ok' as const,
  },
] as const;

/** Every synchronous call in the system, in a stable order so each gets its own lane. */
const CALL_EDGES = CHIPS.flatMap((chip) => chip.calls.map((target) => ({ from: chip.key, to: target })));

const COL_X = (col: number) => 64 + col * 172;
const CHIP_W = 158;
const CHIP_H = 60;
const ROW_Y = (row: number) => 172 + row * 78;

function MapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = teamActive(seconds, MAP_BEATS);
  const band = MAP_BAND[index] as (typeof MAP_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const moved = progress(frame, 11.6 * FPS, 22, easeInOut);
  const place = (chip: Chip) => ({
    x: interpolate(moved, [0, 1], [COL_X(chip.from[0]), COL_X(chip.to[0])]),
    y: interpolate(moved, [0, 1], [ROW_Y(chip.from[1]), ROW_Y(chip.to[1])]),
  });
  const positions = new Map(CHIPS.map((chip) => [chip.key, place(chip)]));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Seven components, three teams, and the calls between them'}
      </Label>

      {COLUMNS.map((column, i) => {
        const unownedColumn = i === 3;
        return (
          <g key={column}>
            <rect
              x={COL_X(i)}
              y={110}
              width={CHIP_W}
              height={382}
              rx={10}
              fill={unownedColumn ? withAlpha(palette.danger, 0.08) : palette.surface}
              stroke={unownedColumn ? palette.danger : palette.border}
              strokeWidth={1.4}
              opacity={unownedColumn ? 1 - 0.7 * moved : 1}
            />
            <Label
              x={COL_X(i) + CHIP_W / 2}
              y={140}
              size={17}
              weight={650}
              color={unownedColumn ? palette.danger : palette.text}
              opacity={unownedColumn ? 1 - 0.7 * moved : 1}
            >
              {column}
            </Label>
          </g>
        );
      })}

      {/* Calls, drawn from the live chip positions so they follow the move.
          Anything that is not a short hop within a column is routed through a
          lane below the chips: a line hidden behind a card is a crossing the
          viewer cannot see, and the crossings are the point of this frame. */}
      {CALL_EDGES.map((edge, i) => {
        const a = positions.get(edge.from)!;
        const b = positions.get(edge.to)!;
        const sameColumn = Math.abs(a.x - b.x) < 8;
        const adjacent = sameColumn && Math.abs(b.y - a.y) < 90;
        if (adjacent) {
          return (
            <Arrow
              key={`${edge.from}-${edge.to}`}
              from={{ x: a.x + CHIP_W / 2, y: a.y + CHIP_H }}
              to={{ x: b.x + CHIP_W / 2, y: b.y }}
              progress={1}
              color={palette.route}
              width={1.8}
            />
          );
        }
        const lane = 398 + i * 20;
        return (
          <Arrow
            key={`${edge.from}-${edge.to}`}
            from={{ x: a.x + CHIP_W / 2, y: a.y + CHIP_H }}
            via={[
              { x: a.x + CHIP_W / 2, y: lane },
              { x: b.x + CHIP_W / 2, y: lane },
            ]}
            to={{ x: b.x + CHIP_W / 2, y: b.y + CHIP_H }}
            progress={1}
            color={palette.route}
            width={1.8}
          />
        );
      })}

      {CHIPS.map((chip) => {
        const pos = positions.get(chip.key)!;
        const resolved = chip.state === 'ok' ? 1 : moved;
        const tone =
          chip.state === 'unowned'
            ? palette.danger
            : chip.state === 'shared'
              ? palette.warn
              : palette.compute;
        const settled = chip.state === 'ok' || moved > 0.5;
        return (
          <g key={chip.key}>
            <rect
              x={pos.x}
              y={pos.y}
              width={CHIP_W}
              height={CHIP_H}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={settled ? palette.compute : tone}
              strokeWidth={settled ? 1.5 : 2.2}
            />
            {/* 16 characters at 14px is the ceiling inside a 158px chip. */}
            <Label x={pos.x + CHIP_W / 2} y={pos.y + 26} size={14} color={palette.text}>
              {chip.name}
            </Label>
            <Label
              x={pos.x + CHIP_W / 2}
              y={pos.y + 46}
              size={12}
              color={settled ? palette.compute : tone}
            >
              {chip.state === 'ok' || settled
                ? 'one owner'
                : chip.state === 'unowned'
                  ? 'no owner'
                  : 'two owners'}
            </Label>
            <rect
              x={pos.x}
              y={pos.y}
              width={4}
              height={CHIP_H}
              rx={2}
              fill={settled ? palette.compute : tone}
              opacity={chip.state === 'ok' ? 0.6 : 1 - 0.4 * resolved}
            />
          </g>
        );
      })}

      {/* the four numbers an org chart does not show */}
      <rect
        x={780}
        y={110}
        width={CONTENT.right - 780}
        height={382}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={800} y={144} size={17} weight={650} color={palette.text} anchor="start">
        {'What the org chart does not show'}
      </Label>
      <Label x={CONTENT.right - 94} y={176} size={14} color={palette.textMuted}>
        {'as built'}
      </Label>
      <Label x={CONTENT.right - 30} y={176} size={14} color={palette.accent}>
        {'moved'}
      </Label>
      {MAP_READOUTS.map((readout, i) => {
        const y = 212 + i * 68;
        return (
          <g key={readout.label}>
            <line
              x1={800}
              y1={y - 20}
              x2={CONTENT.right - 20}
              y2={y - 20}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption
              x={800}
              y={y + 4}
              lines={splitAt(readout.label, 24)}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
            <text
              x={CONTENT.right - 94}
              y={y + 14}
              fontSize={20}
              fontWeight={700}
              textAnchor="middle"
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {readout.before}
            </text>
            <text
              x={CONTENT.right - 30}
              y={y + 14}
              fontSize={20}
              fontWeight={700}
              textAnchor="middle"
              fill={palette.accent}
              opacity={0.35 + 0.65 * moved}
              style={{ fontFamily: MONO_STACK }}
            >
              {readout.after}
            </text>
          </g>
        );
      })}

      <TeamBand readout={band.readout} note={band.note} tone={bandTone} top={512} height={74} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The parts nobody wants, and what happens to everything still unassigned.
 */
const ORPHANS = [
  { key: 'pipeline', name: 'Build pipeline', owner: 'Jobs, 10% of a quarter' },
  { key: 'auth', name: 'Auth middleware', owner: 'Billing, 5% of a quarter' },
  { key: 'batch', name: 'Batch scheduler, 2013', owner: 'Scheduling, 15% of a quarter' },
  { key: 'components', name: 'Shared UI library', owner: 'Jobs, 10% of a quarter' },
] as const;

const ANSWERS = [
  {
    key: 'custodial',
    title: 'Custodial ownership',
    note: 'One team owns it with capacity stated. Others contribute under review.',
    verdict: 'Use this at forty',
    tone: 'ok' as const,
  },
  {
    key: 'steward',
    title: 'Time-boxed steward',
    note: 'One person, two quarters, rotating. Works for stable things, not for decisions.',
    verdict: 'Weaker, still real',
    tone: 'warn' as const,
  },
  {
    key: 'platform',
    title: 'A platform team',
    note: 'Right at a hundred and fifty engineers. At forty it makes a fourth team with no product.',
    verdict: 'Not yet',
    tone: 'danger' as const,
  },
] as const;

function OrphanScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const assigned = progress(frame, 5.6 * FPS, 20, easeInOut);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The parts everyone uses and nobody asked for'}
      </Label>

      {ORPHANS.map((orphan, i) => {
        const y = 110 + i * 74;
        return (
          <g key={orphan.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={496}
              height={62}
              rx={10}
              fill={palette.surface}
              stroke={assigned > 0.5 ? palette.compute : palette.danger}
              strokeWidth={assigned > 0.5 ? 1.4 : 2}
            />
            {/* 22 characters at 18px in the left half of this row. */}
            <Label x={CONTENT.left + 20} y={y + 28} size={18} weight={650} color={palette.text} anchor="start">
              {orphan.name}
            </Label>
            <Label
              x={CONTENT.left + 20}
              y={y + 50}
              size={14}
              color={assigned > 0.5 ? palette.compute : palette.danger}
              anchor="start"
            >
              {assigned > 0.5 ? orphan.owner : 'collective ownership'}
            </Label>
            <text
              x={CONTENT.left + 476}
              y={y + 38}
              fontSize={15}
              textAnchor="end"
              fill={assigned > 0.5 ? palette.compute : palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {assigned > 0.5 ? 'has a name' : 'pages nobody'}
            </text>
          </g>
        );
      })}

      {ANSWERS.map((answer, i) => {
        const x = 592;
        const w = CONTENT.right - x;
        const y = 110 + i * 100;
        const tone =
          answer.tone === 'ok'
            ? palette.ok
            : answer.tone === 'warn'
              ? palette.warn
              : palette.danger;
        return (
          <g key={answer.key} opacity={teamBeat(frame, 5.6 + i * 1.8)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={88}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={y} width={4} height={88} rx={2} fill={tone} />
            <Label x={x + 20} y={y + 32} size={19} weight={700} color={palette.text} anchor="start">
              {answer.title}
            </Label>
            <Label x={x + w - 20} y={y + 32} size={15} weight={650} color={tone} anchor="end">
              {answer.verdict}
            </Label>
            <Caption
              x={x + 20}
              y={y + 56}
              lines={splitAt(answer.note, 60)}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
          </g>
        );
      })}

      <TeamBand
        readout={seconds < 5.6 ? 'nobody is everybody' : 'name the person'}
        note={
          seconds < 5.6
            ? ['Declared collective, upgraded only during', 'incidents, and nobody is on the hook.']
            : [
                'Anything still unassigned gets an interim owner',
                'and a date. The list may only shrink.',
              ]
        }
        tone={seconds < 5.6 ? palette.danger : palette.ok}
        top={420}
        height={96}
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
      <Label x={CONTENT.centreX} y={232} size={FONT.heading} color={palette.textMuted}>
        {'Before the first boundary is drawn'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'Where does one transaction cross two owners?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Then: who owns the parts nobody asked for, with what capacity,',
          'and what is the date on which the word interim goes away?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={432}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ThreeTeamsOwnership() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="shapes">
        <ShapeScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="seams">
        <SeamScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={22} name="map">
        <MapScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="orphans">
        <OrphanScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
