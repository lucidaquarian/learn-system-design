import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Zero-Downtime Data Migrations';
export const durationInFrames = narrationDuration(cues);
export { cues };

const zdmBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const zdmActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

const zdmRinged = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);

function ZdmBand({
  readout,
  note,
  tone,
  top = 524,
  height = 72,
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
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 26}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

function ZdmCross({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={2.6} strokeLinecap="round">
      <line x1={x - 7} y1={y - 7} x2={x + 7} y2={y + 7} />
      <line x1={x + 7} y1={y - 7} x2={x - 7} y2={y + 7} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One fleet and one table across four beats. The six instances, the four
 * columns and both rules are drawn at frame 0; the beats change which build
 * each instance runs and which of them is failing.
 */
const SKEW_BEATS = [0, 6.0, 12.0, 18.0] as const;

/** Per beat: which instances run the new build, and which are failing. */
const FLEET = [
  {
    newBuild: [false, false, false, false, false, false],
    failing: [] as number[],
    column: 'absent',
  },
  { newBuild: [false, false, false, true, true, true], failing: [3, 4, 5], column: 'absent' },
  { newBuild: [false, false, false, true, true, true], failing: [0, 1, 2], column: 'dropped' },
  { newBuild: [true, true, true, true, true, true], failing: [], column: 'present' },
] as const;

const SKEW_READOUT = [
  {
    readout: 'one database',
    note: [
      'A rolling deploy replaces instances a few at a time.',
      'For its whole duration, both builds are serving.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: 'column missing',
    note: [
      'The new build reads currency, which is not there yet,',
      'so every request to those three instances fails.',
    ],
    tone: 'danger' as const,
  },
  {
    readout: 'column dropped',
    note: [
      'The column went first this time. Now the instances',
      'still running the old build fail every write.',
    ],
    tone: 'danger' as const,
  },
  {
    readout: 'in first, out last',
    note: ['The database leads on the way in', 'and follows on the way out.'],
    tone: 'ok' as const,
  },
] as const;

const COLUMNS = ['id', 'customer_id', 'total_pence', 'currency'] as const;

function VersionSkewScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = zdmActive(seconds, SKEW_BEATS);
  const state = FLEET[active] as (typeof FLEET)[number];
  const band = SKEW_READOUT[active] as (typeof SKEW_READOUT)[number];
  const tone =
    band.tone === 'ok' ? palette.ok : band.tone === 'danger' ? palette.danger : palette.accent;
  const rules = zdmBeat(frame, 18.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Both builds, against one table'}
      </Label>

      {FLEET[0].newBuild.map((_, i) => {
        const x = 150 + i * 196;
        const isNew = state.newBuild[i] === true;
        const failed = (state.failing as readonly number[]).includes(i);
        return (
          <g key={i}>
            <Server
              x={x}
              y={176}
              width={128}
              height={70}
              label={isNew ? 'v9' : 'v8'}
              status={failed ? 'danger' : undefined}
              color={failed ? palette.danger : palette.compute}
            />
            {failed ? <ZdmCross x={x + 48} y={150} color={palette.danger} /> : null}
          </g>
        );
      })}

      {/* the table every one of them is talking to */}
      <rect
        x={CONTENT.left}
        y={286}
        width={CONTENT.right - CONTENT.left}
        height={104}
        rx={12}
        fill={palette.surface}
        stroke={palette.data}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + 24} y={310} size={16} color={palette.data} anchor="start">
        {'orders'}
      </Label>
      {COLUMNS.map((col, i) => {
        const last = i === COLUMNS.length - 1;
        const absent = last && state.column === 'absent';
        const dropped = last && state.column === 'dropped';
        return (
          <g key={col}>
            <rect
              x={120 + i * 258}
              y={326}
              width={238}
              height={44}
              rx={8}
              fill={absent ? 'none' : withAlpha(dropped ? palette.danger : palette.data, 0.22)}
              stroke={absent ? palette.border : dropped ? palette.danger : palette.data}
              strokeWidth={1.5}
              strokeDasharray={absent ? '7 7' : undefined}
            />
            <Label
              x={239 + i * 258}
              y={350}
              size={16}
              mono
              color={absent ? palette.textMuted : palette.text}
              opacity={absent ? 0.45 : 1}
            >
              {col}
            </Label>
            {dropped ? <ZdmCross x={330 + i * 258} y={348} color={palette.danger} /> : null}
          </g>
        );
      })}

      <g opacity={rules}>
        <rect
          x={64}
          y={408}
          width={552}
          height={96}
          rx={12}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={92} y={442} size={19} weight={650} color={palette.ok} anchor="start">
          {'Adding: the database first'}
        </Label>
        <Label x={92} y={474} size={16} color={palette.text} anchor="start">
          {'Ship the column, then the code that reads it.'}
        </Label>

        <rect
          x={664}
          y={408}
          width={552}
          height={96}
          rx={12}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={692} y={442} size={19} weight={650} color={palette.ok} anchor="start">
          {'Removing: the code first'}
        </Label>
        <Label x={692} y={474} size={16} color={palette.text} anchor="start">
          {'Stop writing it everywhere, then drop it.'}
        </Label>
      </g>

      <ZdmBand readout={band.readout} note={band.note} tone={tone} top={518} height={66} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The lock queue, complete at frame 0. The beats walk from the holder to the
 * alter to everything stuck behind it, and the mitigation is on screen
 * throughout at reduced emphasis.
 */
const QUEUE = [
  { key: 'q4', label: 'SELECT', sub: 'queued', kind: 'wait' as const },
  { key: 'q3', label: 'INSERT', sub: 'queued', kind: 'wait' as const },
  { key: 'q2', label: 'SELECT', sub: 'queued', kind: 'wait' as const },
  { key: 'q1', label: 'UPDATE', sub: 'queued', kind: 'wait' as const },
  { key: 'alter', label: 'ALTER TABLE', sub: '2 ms of work', kind: 'alter' as const },
  { key: 'scan', label: 'Reporting scan', sub: 'holding, 40 min', kind: 'hold' as const },
] as const;

function LockQueueScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const alterBeat = zdmBeat(frame, 6.0, 0.5);
  const frozen = zdmBeat(frame, 12.0, 0.4);
  const fix = zdmBeat(frame, 18.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The statement is fast. The queue is not.'}
      </Label>

      <Database x={1136} y={204} width={104} height={86} label="orders" />

      <line x1={96} y1={204} x2={1070} y2={204} stroke={palette.border} strokeWidth={1.6} />

      {QUEUE.map((item, i) => {
        const x = 150 + i * 160;
        const tone =
          item.kind === 'hold'
            ? palette.warn
            : item.kind === 'alter'
              ? palette.danger
              : palette.textMuted;
        const opacity = item.kind === 'alter' ? alterBeat : item.kind === 'wait' ? frozen : 1;
        return (
          <g key={item.key} opacity={opacity}>
            <rect
              x={x - 67}
              y={172}
              width={134}
              height={64}
              rx={8}
              fill={withAlpha(tone, 0.18)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x} y={196} size={item.label.length > 10 ? 15 : 17} color={palette.text}>
              {item.label}
            </Label>
            <Label x={x} y={218} size={13} color={tone}>
              {item.sub}
            </Label>
          </g>
        );
      })}

      <g opacity={frozen}>
        <line x1={84} y1={264} x2={716} y2={264} stroke={palette.danger} strokeWidth={2} />
        <line x1={84} y1={264} x2={84} y2={252} stroke={palette.danger} strokeWidth={2} />
        <line x1={716} y1={264} x2={716} y2={252} stroke={palette.danger} strokeWidth={2} />
        <Label x={400} y={290} size={18} weight={650} color={palette.danger}>
          {'every ordinary query on the table, frozen'}
        </Label>
      </g>

      <g opacity={fix}>
        <rect
          x={CONTENT.left}
          y={330}
          width={CONTENT.right - CONTENT.left}
          height={164}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 28}
          y={370}
          size={20}
          weight={700}
          color={palette.ok}
          anchor="start"
        >
          {'Make waiting impossible'}
        </Label>
        <Label x={CONTENT.left + 28} y={412} size={17} mono color={palette.text} anchor="start">
          {"SET lock_timeout = '1s';  -- then retry with backoff"}
        </Label>
        <Caption
          x={CONTENT.left + 28}
          y={450}
          lines={[
            'An attempt that cannot take the lock at once fails harmlessly and tries again,',
            'instead of stopping every query on the table while it waits its turn.',
          ]}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <ZdmBand
        readout="check for long transactions"
        note={[
          'A fast migration behind a slow query is an outage,',
          'and the table it froze was never the one being altered.',
        ]}
        tone={palette.warn}
        top={510}
        height={70}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Copy-and-swap on the left, batched backfill on the right, both complete at
 * frame 0.
 */
const BATCHES = 12;
const DONE = 7;

function OnlineChangeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const cost = zdmBeat(frame, 6.0, 0.45);
  const backfill = zdmBeat(frame, 12.0, 0.5);

  const barLeft = 692;
  const barWidth = 496;
  const segW = barWidth / BATCHES;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'When the table really has to be rewritten'}
      </Label>

      {/* ---- copy and swap ---- */}
      <rect
        x={64}
        y={110}
        width={552}
        height={386}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={92} y={148} size={21} weight={700} color={palette.text} anchor="start">
        {'Copy, follow, swap'}
      </Label>

      <Database x={192} y={240} width={104} height={84} label="orders" />
      <Database x={488} y={240} width={104} height={84} label="orders_new" />
      <Arrow
        from={{ x: 250, y: 222 }}
        to={{ x: 430, y: 222 }}
        progress={1}
        color={palette.data}
        width={2.2}
      />
      <Label x={340} y={204} size={14} color={palette.data}>
        {'rows, in batches'}
      </Label>
      <Arrow
        from={{ x: 250, y: 276 }}
        to={{ x: 430, y: 276 }}
        progress={1}
        color={palette.queue}
        width={2.2}
      />
      <Label x={340} y={298} size={14} color={palette.queue}>
        {'changes, as they happen'}
      </Label>
      <Label x={340} y={338} size={16} weight={650} color={palette.warn}>
        {'then one rename, under a brief lock'}
      </Label>

      <g opacity={cost}>
        <line x1={92} y1={372} x2={588} y2={372} stroke={palette.border} strokeWidth={1} />
        <Caption
          x={92}
          y={400}
          lines={[
            'Double the disk while it runs, double the writes,',
            'hours during which a deploy must not interfere,',
            'and a copy rate taken from live latency, not a schedule.',
          ]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.55}
        />
      </g>

      {/* ---- the batched backfill ---- */}
      <g opacity={backfill}>
        <rect
          x={664}
          y={110}
          width={552}
          height={386}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={692} y={148} size={21} weight={700} color={palette.text} anchor="start">
          {'One batch at a time'}
        </Label>

        {Array.from({ length: BATCHES }, (_, i) => (
          <rect
            key={i}
            x={barLeft + i * segW + 2}
            y={188}
            width={segW - 4}
            height={44}
            rx={5}
            fill={
              i < DONE
                ? withAlpha(palette.ok, 0.4)
                : i === DONE
                  ? withAlpha(palette.accent, 0.5)
                  : 'none'
            }
            stroke={i <= DONE ? (i === DONE ? palette.accent : palette.ok) : palette.border}
            strokeWidth={1.4}
          />
        ))}
        <Label x={barLeft} y={258} size={14} color={palette.textMuted} anchor="start">
          {'id 0'}
        </Label>
        <Label x={barLeft + (DONE + 0.5) * segW} y={258} size={14} color={palette.accent}>
          {'cursor'}
        </Label>
        <Label x={barLeft + barWidth} y={258} size={14} color={palette.textMuted} anchor="end">
          {'id 412 M'}
        </Label>

        <rect
          x={692}
          y={288}
          width={496}
          height={76}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.2}
        />
        {/* 46 characters at 14px mono is the ceiling inside this box. */}
        <Label x={708} y={312} size={14} mono color={palette.text} anchor="start">
          {"UPDATE orders SET currency = 'GBP'"}
        </Label>
        <Label x={708} y={340} size={14} mono color={palette.accent} anchor="start">
          {'WHERE id BETWEEN :lo AND :hi AND currency IS NULL'}
        </Label>

        <Caption
          x={692}
          y={400}
          lines={[
            'The lock is bounded by the batch, not the table.',
            'IS NULL makes a re-run a no-op, so a killed job resumes.',
            'The pause between batches is where the throttle lives.',
          ]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.55}
        />
      </g>

      <ZdmBand
        readout="days is a normal answer"
        note={[
          'A correct backfill of a large table takes days,',
          'and that is the cheapest part of the whole migration.',
        ]}
        tone={palette.accent}
        top={514}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three steps, three different meanings of rollback. All three are drawn at
 * frame 0 and ringed in turn.
 */
const ROLLBACKS = [
  {
    key: 'additive',
    title: 'Additive DDL',
    verdict: 'reverse it',
    note: [
      'Drop the column you added.',
      'Roll the code back first, or',
      'the new build fails the moment',
      'the column disappears.',
    ],
    cost: ['One more deploy,', 'in the right order.'],
    tone: 'ok' as const,
  },
  {
    key: 'backfill',
    title: 'The backfill',
    verdict: 'abandon or resume',
    note: [
      'The rows it wrote are correct,',
      'in a column nobody reads yet.',
      'A down migration that un-backfills',
      'is untested code in an incident.',
    ],
    cost: ['Nothing. The cursor', 'is the whole rollback.'],
    tone: 'accent' as const,
  },
  {
    key: 'contract',
    title: 'The contract step',
    verdict: 'a one-way door',
    note: [
      'Its own change, nothing else in it.',
      'A soak between the last read',
      'and the removal. Rename it out of',
      'the way rather than dropping it.',
    ],
    cost: ['A restore, and whatever', 'its recovery point costs.'],
    tone: 'danger' as const,
  },
] as const;

function RollbackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const ringed = zdmRinged(frame / FPS, [0, 6.0, 12.0]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Rollback means three different things'}
      </Label>

      {ROLLBACKS.map((item, i) => {
        const x = CONTENT.left + i * 393;
        const tone =
          item.tone === 'ok'
            ? palette.ok
            : item.tone === 'danger'
              ? palette.danger
              : palette.accent;
        const ring = i === ringed ? progress(frame, i * 6 * FPS, 14, easeInOut) : 0;
        return (
          <g key={item.key}>
            <rect
              x={x}
              y={110}
              width={365}
              height={388}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 4}
              y={106}
              width={373}
              height={396}
              rx={15}
              fill="none"
              stroke={tone}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <rect x={x} y={110} width={365} height={4} rx={2} fill={tone} />
            <Label x={x + 24} y={154} size={22} weight={700} color={palette.text} anchor="start">
              {item.title}
            </Label>

            <rect
              x={x + 24}
              y={180}
              width={317}
              height={52}
              rx={8}
              fill={withAlpha(tone, 0.14)}
              stroke={tone}
              strokeWidth={1.3}
            />
            <Label x={x + 40} y={206} size={17} mono color={tone} anchor="start">
              {item.verdict}
            </Label>

            <Caption
              x={x + 24}
              y={272}
              lines={[...item.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
            />

            <line
              x1={x + 24}
              y1={392}
              x2={x + 341}
              y2={392}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 24} y={420} size={15} mono color={palette.textMuted} anchor="start">
              {'cost of undo'}
            </Label>
            <Caption
              x={x + 24}
              y={452}
              lines={[...item.cost]}
              size={17}
              anchor="start"
              color={tone}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <ZdmBand
        readout="one step, on its own"
        note={[
          'The destructive change goes in a release with nothing',
          'else in it, after a soak, with the old data still there.',
        ]}
        tone={palette.danger}
        top={516}
        height={66}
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
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.textMuted}>
        {'Before the first statement runs'}
      </Label>
      <Label x={CONTENT.centreX} y={304} size={38} weight={650} color={palette.text}>
        {'Kill it at any moment. Still correct?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={364}
        lines={[
          'A migration that only works if nothing interrupts it',
          'is a scheduled outage that has not been scheduled.',
        ]}
        size={25}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ZeroDowntimeMigrations() {
  return (
    <LessonVideo title={title} eyebrow="Designing for Change" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="version-skew">
        <VersionSkewScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={23} name="lock-queue">
        <LockQueueScene />
      </Scene>

      <Scene from={49.4} durationInSeconds={19} name="online-change">
        <OnlineChangeScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={19} name="rollback">
        <RollbackScene />
      </Scene>

      <Scene from={87.4} durationInSeconds={7.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
