import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  OutboxPattern,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type OutboxMode,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Change Data Capture';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One pipeline, four beats. The dual write is shown working, then interrupted,
 * then replaced — all on the same picture, because that is the comparison.
 */
interface ModeBeat {
  /** Seconds from the start of this scene. */
  at: number;
  mode: OutboxMode;
  crashed: boolean;
}

const MODE_BEATS: readonly ModeBeat[] = [
  { at: 0, mode: 'dual-write', crashed: false },
  { at: 6, mode: 'dual-write', crashed: true },
  { at: 12, mode: 'outbox', crashed: true },
  { at: 18, mode: 'cdc', crashed: true },
];

function DualWriteScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < MODE_BEATS.length; i += 1) {
    if (seconds >= (MODE_BEATS[i] as ModeBeat).at) index = i;
  }
  const beat = MODE_BEATS[index] as ModeBeat;
  const since = frame - Math.round(beat.at * FPS);
  // The widget settles after about two seconds; hold it there rather than
  // looping, so a long beat is not a repeating animation.
  const local = Math.min(since, 72);

  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: CAPTION_BAND_HEIGHT }}
    >
      <div style={{ width: 1110, height: 543 }}>
        <OutboxPattern presentation staticFrame={local} mode={beat.mode} crashed={beat.crashed} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Where the events come from. Drawn complete at frame 0; the cue moves the
 * emphasis along the path.
 */
const WAL_CELLS = 10;
const WAL_GAP = 8;
const WAL_W = (CONTENT.right - CONTENT.left - (WAL_CELLS - 1) * WAL_GAP) / WAL_CELLS;

function LogPathScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const connector = heldEmphasis(frame, 7 * FPS, 0.45, 16);

  const dbX = CONTENT.left + 16;
  const dbW = 320;
  const dbY = CONTENT.top + 96;
  const dbH = 276;
  const walLeft = dbX + 28;
  const walY = dbY + 186;

  const connX = dbX + dbW + 72;
  const connW = 300;
  const brokerX = connX + connW + 72;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The log the database already keeps'}
      </Label>

      <rect
        x={dbX}
        y={dbY}
        width={dbW}
        height={dbH}
        rx={12}
        fill={withAlpha(palette.data, 0.1)}
        stroke={palette.data}
        strokeWidth={2}
      />
      <Label x={dbX + 24} y={dbY + 36} size={21} weight={700} color={palette.data} anchor="start">
        {'Postgres'}
      </Label>
      <Label x={dbX + 24} y={dbY + 64} size={15} color={palette.textMuted} anchor="start">
        {'one write — the row'}
      </Label>
      <rect
        x={dbX + 24}
        y={dbY + 84}
        width={dbW - 48}
        height={56}
        rx={8}
        fill={withAlpha(palette.data, 0.16)}
        stroke={palette.data}
        strokeWidth={1.4}
      />
      <text
        x={dbX + 44}
        y={dbY + 118}
        fontSize={15}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'customers — 10.4 M rows'}
      </text>
      <Label x={dbX + 24} y={walY - 32} size={15} weight={700} color={palette.queue} anchor="start">
        {'Write-ahead log'}
      </Label>
      {Array.from({ length: 3 }, (_, i) => (
        <rect
          key={i}
          x={walLeft + i * 92}
          y={walY}
          width={84}
          height={44}
          rx={6}
          fill={withAlpha(palette.queue, 0.24)}
          stroke={palette.queue}
          strokeWidth={1.4}
        />
      ))}
      <Label x={dbX + 24} y={dbY + dbH - 18} size={14} color={palette.textMuted} anchor="start">
        {'kept for recovery and replicas anyway'}
      </Label>

      <g opacity={connector}>
        <rect
          x={connX}
          y={dbY + 60}
          width={connW}
          height={136}
          rx={12}
          fill={withAlpha(palette.compute, 0.12)}
          stroke={palette.compute}
          strokeWidth={2}
        />
        <Label
          x={connX + 24}
          y={dbY + 96}
          size={21}
          weight={700}
          color={palette.compute}
          anchor="start"
        >
          {'CDC connector'}
        </Label>
        <Label x={connX + 24} y={dbY + 124} size={15} color={palette.text} anchor="start">
          {'connects as a replica'}
        </Label>
        <text
          x={connX + 24}
          y={dbY + 160}
          fontSize={15}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'committed LSN 0/3A1F08'}
        </text>
        <Arrow
          from={{ x: dbX + dbW + 6, y: dbY + 128 }}
          to={{ x: connX - 6, y: dbY + 128 }}
          progress={1}
          color={palette.queue}
          width={2.4}
        />
        <Label x={connX + connW / 2} y={dbY + 214} size={15} color={palette.textMuted}>
          {'every committed change, in commit order'}
        </Label>

        <rect
          x={brokerX}
          y={dbY + 60}
          width={CONTENT.right - brokerX}
          height={136}
          rx={12}
          fill={withAlpha(palette.queue, 0.12)}
          stroke={palette.queue}
          strokeWidth={2}
        />
        <Label
          x={brokerX + 24}
          y={dbY + 96}
          size={21}
          weight={700}
          color={palette.queue}
          anchor="start"
        >
          {'Change stream'}
        </Label>
        <Label x={brokerX + 24} y={dbY + 124} size={15} color={palette.text} anchor="start">
          {'warehouse · search index · cache'}
        </Label>
        <Label
          x={brokerX + 24}
          y={dbY + 154}
          size={15}
          weight={600}
          color={palette.warn}
          anchor="start"
        >
          {'at-least-once — key on the LSN'}
        </Label>
        <Arrow
          from={{ x: connX + connW + 6, y: dbY + 128 }}
          to={{ x: brokerX - 6, y: dbY + 128 }}
          progress={1}
          color={palette.queue}
          width={2.4}
        />
      </g>

      {/* The stream of changes, as a filled row along the bottom. */}
      <g>
        {Array.from({ length: WAL_CELLS }, (_, i) => (
          <g key={i} opacity={connector}>
            <rect
              x={CONTENT.left + i * (WAL_W + WAL_GAP)}
              y={CONTENT.bottom - 150}
              width={WAL_W}
              height={52}
              rx={6}
              fill={withAlpha(palette.queue, 0.2)}
              stroke={palette.queue}
              strokeWidth={1.3}
            />
          </g>
        ))}
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 70}
          size={18}
          weight={700}
          color={palette.ok}
          opacity={connector}
        >
          {'No publish to forget, and no application code at all'}
        </Label>
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 40}
          size={16}
          color={palette.textMuted}
          opacity={connector}
        >
          {'But no choice about what the event says, either'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * What polling misses. The table is complete at frame 0 and the cue walks it.
 */
const MISSES = [
  {
    what: 'Deletes',
    why: 'a removed row matches no WHERE clause',
    unless: 'unless you soft-delete for the sync',
  },
  {
    what: 'Intermediate states',
    why: 'three updates between polls arrive as one',
    unless: 'the transitions are simply gone',
  },
  {
    what: 'Writes that skipped the column',
    why: 'a migration or bulk fix that never set updated_at',
    unless: 'silently invisible, forever',
  },
  {
    what: 'Commit order',
    why: 'the timestamp is set when the statement runs, not when it commits',
    unless: 'a slow transaction commits behind a poll already taken',
  },
];

function PollingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowH = 86;
  const top = stackTop(MISSES.length, rowH, 14) + 20;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What polling a timestamp misses'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 56}
        textAnchor="middle"
        fontSize={17}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'SELECT * FROM customers WHERE updated_at > ? ORDER BY updated_at'}
      </text>

      {MISSES.map((row, i) => {
        // Each row holds at reduced emphasis from the first frame and comes up
        // on its own cue, so no part of the table is ever blank.
        const emphasis = heldEmphasis(frame, (7 + i * 5) * FPS, 0.42, 14);
        const y = top + i * (rowH + 14);
        return (
          <g key={row.what} opacity={emphasis}>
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
              y={y + 18}
              width={4}
              height={rowH - 36}
              rx={2}
              fill={palette.danger}
            />
            <Label
              x={CONTENT.left + 32}
              y={y + 34}
              size={21}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {row.what}
            </Label>
            <Label
              x={CONTENT.left + 32}
              y={y + 64}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {row.why}
            </Label>
            <Label
              x={CONTENT.right - 32}
              y={y + rowH / 2}
              size={15}
              color={palette.danger}
              anchor="end"
            >
              {row.unless}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={CONTENT.bottom - 18} size={16} color={palette.ok}>
        {'The log has none of these, because the log is the commit record itself'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * What you take on, and the choice. One picture, three cues.
 */
const OBLIGATIONS = [
  { head: 'Backfill', body: 'The log starts now; ten million existing rows are not in it' },
  { head: 'Schema', body: 'A rename arrives as a new column and a vanished one' },
  { head: 'Ordering', body: 'One row keeps its order; two tables usually do not' },
];

function ObligationsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const schema = heldEmphasis(frame, 7 * FPS, 0.45, 16);
  const choice = heldEmphasis(frame, 14 * FPS, 0.4, 16);

  const leftW = 560;
  const top = CONTENT.top + 54;
  const panelH = 392;
  const rightX = CONTENT.left + leftW + 48;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What you take on, and which one to take'}
      </Label>

      <rect
        x={CONTENT.left}
        y={top}
        width={leftW}
        height={panelH}
        rx={12}
        fill={withAlpha(palette.warn, 0.06)}
        stroke={palette.warn}
        strokeWidth={2}
      />
      <Label
        x={CONTENT.left + 26}
        y={top + 38}
        size={21}
        weight={700}
        color={palette.warn}
        anchor="start"
      >
        {'Three standing obligations'}
      </Label>
      {OBLIGATIONS.map((o, i) => (
        <g key={o.head} opacity={i === 0 ? 1 : schema}>
          <rect
            x={CONTENT.left + 26}
            y={top + 68 + i * 106}
            width={leftW - 52}
            height={92}
            rx={9}
            fill={withAlpha(palette.warn, 0.1)}
            stroke={palette.warn}
            strokeWidth={1.5}
          />
          <Label
            x={CONTENT.left + 50}
            y={top + 102 + i * 106}
            size={19}
            weight={700}
            color={palette.text}
            anchor="start"
          >
            {o.head}
          </Label>
          <Label
            x={CONTENT.left + 50}
            y={top + 132 + i * 106}
            size={15}
            color={palette.textMuted}
            anchor="start"
          >
            {o.body}
          </Label>
        </g>
      ))}

      <g opacity={choice}>
        <rect
          x={rightX}
          y={top}
          width={CONTENT.right - rightX}
          height={panelH}
          rx={12}
          fill={withAlpha(palette.accent, 0.06)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={rightX + 26}
          y={top + 38}
          size={21}
          weight={700}
          color={palette.accent}
          anchor="start"
        >
          {'Which one, and when'}
        </Label>
        {(
          [
            {
              want: 'They want your data',
              pick: 'Change data capture',
              note: 'warehouses, search, caches — reproducing rows is the job',
              colour: palette.queue,
            },
            {
              want: 'They want to know what happened',
              pick: 'Transactional outbox',
              note: 'only the application knows what a change means',
              colour: palette.ok,
            },
          ] as const
        ).map((row, i) => (
          <g key={row.pick}>
            <rect
              x={rightX + 26}
              y={top + 68 + i * 150}
              width={CONTENT.right - rightX - 52}
              height={134}
              rx={9}
              fill={withAlpha(row.colour, 0.1)}
              stroke={row.colour}
              strokeWidth={1.6}
            />
            <Label
              x={rightX + 50}
              y={top + 100 + i * 150}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {row.want}
            </Label>
            <Label
              x={rightX + 50}
              y={top + 132 + i * 150}
              size={22}
              weight={700}
              color={row.colour}
              anchor="start"
            >
              {row.pick}
            </Label>
            <Label
              x={rightX + 50}
              y={top + 164 + i * 150}
              size={15}
              color={palette.text}
              anchor="start"
            >
              {row.note}
            </Label>
          </g>
        ))}
        <Label
          x={rightX + 26}
          y={top + panelH - 26}
          size={16}
          weight={600}
          color={palette.text}
          anchor="start"
        >
          {'Many systems run both'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Once you capture a table, it is an interface'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['So give it the review process', 'an interface would get.']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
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

export default function ChangeDataCapture() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="the-dual-write">
        <DualWriteScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={14} name="reading-the-log">
        <LogPathScene />
      </Scene>

      <Scene from={40.4} durationInSeconds={28} name="what-polling-misses">
        <PollingScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={20} name="obligations-and-choice">
        <ObligationsScene />
      </Scene>

      <Scene from={88.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
