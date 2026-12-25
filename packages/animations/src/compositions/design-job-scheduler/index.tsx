import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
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

export const title = 'Design a Distributed Job Scheduler';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const jobBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const JOB_KINDS: readonly {
  at: number;
  title: string;
  example: string;
  lines: readonly string[];
}[] = [
  {
    at: 0,
    title: 'One-off',
    example: 'run at 18:30 today',
    lines: ['One occurrence. The whole', 'problem is making sure it', 'runs at all.'],
  },
  {
    at: 5.1,
    title: 'Recurring',
    example: '0 6 * * 1-5',
    lines: ['An unbounded series, so', '"did it run" has to be asked', 'about each occurrence, not', 'about the job.'],
  },
  {
    at: 10.1,
    title: 'Delayed',
    example: 'run in 30 days',
    lines: ['Nothing for a month, then an', 'exact moment. No queue and no', 'process lives that long, so it', 'has to be in storage.'],
  },
];

/** The three kinds of job, drawn complete with the cue moving the emphasis. */
function KindsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const tones = [palette.compute, palette.route, palette.cache] as const;
  const tileW = 368;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Three kinds of job, and one of them is hard'}
      </Label>

      {JOB_KINDS.map((kind, i) => {
        const x = CONTENT.left + i * (tileW + 24);
        const tone = tones[i] as string;
        return (
          <g key={kind.title} opacity={jobBeat(frame, kind.at, 0.5, 14)}>
            <rect
              x={x}
              y={132}
              width={tileW}
              height={262}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + tileW / 2} y={172} size={23} weight={700} color={tone}>
              {kind.title}
            </Label>
            <text
              x={x + tileW / 2}
              y={210}
              textAnchor="middle"
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {kind.example}
            </text>
            <line x1={x + 28} y1={234} x2={x + tileW - 28} y2={234} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + tileW / 2}
              y={266}
              lines={[...kind.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      {/* The thirty-day gap under the third tile, which is the scene's point. */}
      <g opacity={jobBeat(frame, 10.1, 0.35, 16)}>
        <line
          x1={CONTENT.left + 2 * (tileW + 24)}
          y1={440}
          x2={CONTENT.right}
          y2={440}
          stroke={palette.cache}
          strokeWidth={2.4}
        />
        <circle cx={CONTENT.left + 2 * (tileW + 24)} cy={440} r={7} fill={palette.cache} />
        <circle cx={CONTENT.right} cy={440} r={7} fill={palette.cache} />
        <Label x={CONTENT.left + 2 * (tileW + 24) + 6} y={418} size={15} anchor="start" color={palette.textMuted}>
          {'created'}
        </Label>
        <Label x={CONTENT.right - 6} y={418} size={15} anchor="end" color={palette.cache}>
          {'fires, once'}
        </Label>
        <Label x={CONTENT.left + 2 * (tileW + 24) + tileW / 2} y={468} size={16} color={palette.textMuted}>
          {'30 days of doing nothing'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={538} size={23} weight={650} color={palette.accent}>
        {'All three become rows in one store, indexed by when they are due'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Starts per second across one hour, unjittered and jittered. */
const JOB_SPIKE = [100, 4, 3, 5, 4, 3, 6, 4, 3, 5, 4, 3] as const;
const JOB_FLAT = [12, 10, 13, 11, 12, 9, 13, 11, 10, 12, 11, 12] as const;

/** Finding what is due: a partitioned index, a timer wheel, and minute zero. */
function DueScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const partition = jobBeat(frame, 5.5, 0.5, 16);
  const wheel = jobBeat(frame, 11, 0.45, 16);
  const spike = jobBeat(frame, 16, 0.45, 16);

  const shardX = (i: number) => 140 + i * 164;
  const wheelCentre = { x: 940, y: 244 };
  const wheelR = 88;
  // The pointer sweeps once across the scene, so the wheel is never static.
  const pointerDeg = ((frame / FPS) * 24) % 360;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'What is due, without every instance asking the same question'}
      </Label>

      <g opacity={partition}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect
              x={shardX(i) - 65}
              y={132}
              width={130}
              height={56}
              rx={9}
              fill={withAlpha(palette.compute, 0.16)}
              stroke={palette.compute}
              strokeWidth={1.8}
            />
            <Label x={shardX(i)} y={160} size={15} weight={650} color={palette.compute}>
              {`instance ${i}`}
            </Label>
            <Arrow
              from={{ x: shardX(i), y: 192 }}
              to={{ x: shardX(i), y: 226 }}
              color={palette.textMuted}
              width={1.6}
            />
            <rect
              x={shardX(i) - 65}
              y={230}
              width={130}
              height={148}
              rx={9}
              fill={withAlpha(palette.data, 0.12)}
              stroke={palette.data}
              strokeWidth={1.5}
            />
            <Label x={shardX(i)} y={252} size={15} weight={650} color={palette.data}>
              {`shard ${i}`}
            </Label>
            {[0, 1, 2, 3].map((r) => (
              <rect
                key={r}
                x={shardX(i) - 50}
                y={270 + r * 24}
                width={100}
                height={16}
                rx={4}
                fill={withAlpha(palette.data, 0.45)}
              />
            ))}
          </g>
        ))}
        <Label x={shardX(1.5)} y={400} size={16} color={palette.textMuted}>
          {'one owner per shard, so no two instances see the same row'}
        </Label>
      </g>

      <g opacity={wheel}>
        <circle
          cx={wheelCentre.x}
          cy={wheelCentre.y}
          r={wheelR}
          fill="none"
          stroke={palette.border}
          strokeWidth={3}
        />
        {Array.from({ length: 12 }, (_, i) => {
          const outer = pointOnCircle(wheelCentre.x, wheelCentre.y, wheelR, i * 30);
          const inner = pointOnCircle(wheelCentre.x, wheelCentre.y, wheelR - 16, i * 30);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={palette.queue}
              strokeWidth={2}
            />
          );
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const at = pointOnCircle(wheelCentre.x, wheelCentre.y, wheelR + 18, i * 30);
          return <circle key={i} cx={at.x} cy={at.y} r={i % 3 === 0 ? 6 : 3} fill={palette.queue} />;
        })}
        <line
          x1={wheelCentre.x}
          y1={wheelCentre.y}
          x2={pointOnCircle(wheelCentre.x, wheelCentre.y, wheelR - 10, pointerDeg).x}
          y2={pointOnCircle(wheelCentre.x, wheelCentre.y, wheelR - 10, pointerDeg).y}
          stroke={palette.accent}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <Label x={wheelCentre.x} y={wheelCentre.y + wheelR + 46} size={18} weight={650} color={palette.queue}>
          {'timer wheel: the next 60 s, in memory'}
        </Label>
        <Label x={wheelCentre.x} y={wheelCentre.y + wheelR + 72} size={16} color={palette.textMuted}>
          {'one bucket per tick, so "due now" is an array lookup'}
        </Label>
      </g>

      <g opacity={spike}>
        <line x1={CONTENT.left} y1={430} x2={CONTENT.right} y2={430} stroke={palette.border} strokeWidth={1.2} />
        {[0, 1].map((chart) => {
          const data = chart === 0 ? JOB_SPIKE : JOB_FLAT;
          const x0 = chart === 0 ? 120 : 740;
          const tone = chart === 0 ? palette.danger : palette.ok;
          return (
            <g key={chart}>
              <Label x={x0 + 210} y={462} size={17} weight={650} color={tone}>
                {chart === 0 ? 'every hour at :00' : 'jittered when the job is created'}
              </Label>
              <Label x={x0 + 210} y={486} size={15} color={palette.textMuted}>
                {chart === 0 ? 'peak 100,000 starts in one second' : 'peak 12,000, every second of the hour'}
              </Label>
              <line x1={x0} y1={566} x2={x0 + 420} y2={566} stroke={palette.border} strokeWidth={1.4} />
              {data.map((v, i) => (
                <rect
                  key={i}
                  x={x0 + 8 + i * 34}
                  y={566 - (v / 100) * 68}
                  width={24}
                  height={Math.max(2, (v / 100) * 68)}
                  rx={3}
                  fill={tone}
                  opacity={0.85}
                />
              ))}
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const JOB_READERS = ['billing', 'run history', 'staleness alerts'] as const;

/** Dispatch is a queue; the record of what fired is a log. */
function DispatchScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const log = jobBeat(frame, 6, 0.45, 16);
  const readers = jobBeat(frame, 11, 0.45, 16);

  const cellX = (i: number) => 330 + i * 98;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'One job runs once; the record of it is read by everyone'}
      </Label>

      <Label x={CONTENT.left} y={150} size={20} anchor="start" weight={700} color={palette.queue}>
        {'Dispatch queue'}
      </Label>
      <Label x={CONTENT.left} y={176} size={16} anchor="start" color={palette.textMuted}>
        {'claimed, then gone'}
      </Label>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const claimed = i < 3;
        return (
          <g key={i}>
            <rect
              x={cellX(i)}
              y={140}
              width={84}
              height={56}
              rx={7}
              fill={claimed ? 'none' : withAlpha(palette.queue, 0.25)}
              stroke={palette.queue}
              strokeWidth={1.6}
              opacity={claimed ? 0.4 : 1}
            />
            {!claimed ? (
              <Label x={cellX(i) + 42} y={168} size={15} color={palette.text} mono>
                {`job ${i + 1}`}
              </Label>
            ) : null}
          </g>
        );
      })}
      <Label x={cellX(1) + 42} y={226} size={15} color={palette.textMuted}>
        {'taken by worker A'}
      </Label>
      <Label x={cellX(4) + 42} y={226} size={15} color={palette.textMuted}>
        {'still waiting'}
      </Label>

      <line x1={CONTENT.left} y1={268} x2={CONTENT.right} y2={268} stroke={palette.border} strokeWidth={1.2} />

      <g opacity={log}>
        <Label x={CONTENT.left} y={320} size={20} anchor="start" weight={700} color={palette.data}>
          {'Firing log'}
        </Label>
        <Label x={CONTENT.left} y={346} size={16} anchor="start" color={palette.textMuted}>
          {'kept, with an offset per reader'}
        </Label>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect
              x={cellX(i)}
              y={310}
              width={84}
              height={56}
              rx={7}
              fill={withAlpha(palette.data, 0.22)}
              stroke={palette.data}
              strokeWidth={1.6}
            />
            <Label x={cellX(i) + 42} y={338} size={15} color={palette.text} mono>
              {`e${i + 1}`}
            </Label>
          </g>
        ))}
      </g>

      <g opacity={readers}>
        {JOB_READERS.map((reader, r) => {
          const y = 408 + r * 54;
          const offset = [5, 3, 1][r] as number;
          const tone = [palette.client, palette.compute, palette.edge][r] as string;
          return (
            <g key={reader}>
              <Label x={CONTENT.left} y={y} size={17} anchor="start" weight={600} color={tone}>
                {reader}
              </Label>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                  key={i}
                  x={cellX(i) + 30}
                  y={y - 8}
                  width={24}
                  height={16}
                  rx={3}
                  fill={i < offset ? tone : 'none'}
                  stroke={tone}
                  strokeWidth={1.2}
                  opacity={i < offset ? 0.9 : 0.35}
                />
              ))}
              <Label x={cellX(5) + 112} y={y} size={15} anchor="start" color={palette.textMuted}>
                {`offset ${offset}`}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={580} size={17} color={palette.textMuted}>
          {'No reader can consume an event out from under another'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const JOB_VERDICTS: readonly {
  at: number;
  title: string;
  tone: 'danger' | 'ok';
  lines: readonly string[];
}[] = [
  {
    at: 12,
    title: 'What no protocol can tell you',
    tone: 'danger',
    lines: [
      'Did worker A finish the invoice run before it died,',
      'or not start it? The two states differ only in a side',
      'effect the scheduler cannot observe. A lease bounds',
      'how long the duplicate takes to appear, not whether.',
    ],
  },
  {
    at: 18,
    title: 'What makes the duplicate harmless',
    tone: 'ok',
    lines: [
      'The occurrence key (job_id, scheduled_for) is stable',
      'across retries and unique per firing. Record it before',
      'acting, and the second attempt is a no-op. Fence the',
      'write where the store will take a lease generation.',
    ],
  },
];

/** The lease, the duplicate it permits, and the key that defuses it. */
function LeaseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const expiry = jobBeat(frame, 6, 0.35, 16);
  const t0 = 240;
  const perSecond = 9.2;
  const at = (seconds: number) => t0 + seconds * perSecond;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'A worker took the job, and then stopped answering'}
      </Label>

      {/* The axis and both workers are on screen from the first frame. */}
      <line x1={t0} y1={300} x2={at(100)} y2={300} stroke={palette.border} strokeWidth={2} />
      {[0, 25, 50, 75, 100].map((s) => (
        <g key={s}>
          <line x1={at(s)} y1={294} x2={at(s)} y2={306} stroke={palette.border} strokeWidth={2} />
          <Label x={at(s)} y={322} size={14} color={palette.textMuted} mono>
            {`${s}s`}
          </Label>
        </g>
      ))}

      <rect x={at(0)} y={150} width={at(60) - at(0)} height={32} rx={7} fill={withAlpha(palette.accent, 0.18)} stroke={palette.accent} strokeWidth={1.5} />
      <Label x={(at(0) + at(60)) / 2} y={166} size={16} weight={600} color={palette.accent}>
        {'lease held by worker A - 60 s'}
      </Label>

      <rect x={at(0)} y={196} width={at(42) - at(0)} height={32} rx={7} fill={withAlpha(palette.compute, 0.25)} />
      <Label x={(at(0) + at(42)) / 2} y={212} size={16} weight={600} color={palette.compute}>
        {'worker A running'}
      </Label>
      <line x1={at(42)} y1={190} x2={at(42)} y2={234} stroke={palette.danger} strokeWidth={3} />
      <Label x={at(42) + 10} y={212} size={16} anchor="start" weight={600} color={palette.danger}>
        {'machine dies'}
      </Label>

      <g opacity={expiry}>
        <line x1={at(60)} y1={140} x2={at(60)} y2={300} stroke={palette.warn} strokeWidth={2.4} />
        <Label x={at(60)} y={130} size={16} weight={600} color={palette.warn}>
          {'lease expires'}
        </Label>
        <rect x={at(60)} y={242} width={at(88) - at(60)} height={32} rx={7} fill={withAlpha(palette.route, 0.3)} />
        <Label x={(at(60) + at(88)) / 2} y={258} size={16} weight={600} color={palette.route}>
          {'worker B runs it'}
        </Label>
      </g>

      {JOB_VERDICTS.map((panel, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        const tone = panel.tone === 'ok' ? palette.ok : palette.danger;
        return (
          <g key={panel.title} opacity={jobBeat(frame, panel.at, 0.42, 16)}>
            <rect
              x={x}
              y={362}
              width={w}
              height={196}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={396} size={21} weight={700} color={tone}>
              {panel.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={436}
              lines={[...panel.lines]}
              size={17}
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

/** Four execution slots, under one queue and under per-tenant queues. */
function FairnessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const fixed = jobBeat(frame, 6, 0.42, 16);
  const measure = jobBeat(frame, 11, 0.4, 14);

  const slot = (x: number, y: number, tone: string, label: string) => (
    <g key={`${x}-${y}-${label}`}>
      <rect x={x} y={y} width={112} height={40} rx={7} fill={withAlpha(tone, 0.3)} stroke={tone} strokeWidth={1.4} />
      <Label x={x + 56} y={y + 20} size={15} weight={600} color={palette.text}>
        {label}
      </Label>
    </g>
  );

  const columns = [
    {
      x: CONTENT.left,
      title: 'One queue, first in first out',
      tone: palette.danger,
      slots: ['tenant A', 'tenant A', 'tenant A', 'tenant A'],
      note: ['The big tenant holds every slot until', 'their 400,000 jobs are finished.'],
      opacity: 1,
    },
    {
      x: CONTENT.left + 592,
      title: 'Per-tenant queues, with a cap',
      tone: palette.ok,
      slots: ['tenant A', 'tenant B', 'tenant A', 'tenant C'],
      note: ['Round-robin shares it out; the cap on', 'concurrent slots is what bounds latency.'],
      opacity: fixed,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'One pool, forty thousand tenants'}
      </Label>

      {columns.map((column) => (
        <g key={column.title} opacity={column.opacity}>
          <rect
            x={column.x}
            y={132}
            width={560}
            height={312}
            rx={12}
            fill={palette.surface}
            stroke={column.tone}
            strokeWidth={1.6}
          />
          <Label x={column.x + 280} y={170} size={21} weight={700} color={column.tone}>
            {column.title}
          </Label>
          {column.slots.map((name, r) => (
            <g key={r}>
              <Label x={column.x + 40} y={222 + r * 44} size={15} anchor="start" color={palette.textMuted} mono>
                {`slot ${r + 1}`}
              </Label>
              {slot(
                column.x + 120,
                206 + r * 46,
                name === 'tenant A' ? palette.danger : name === 'tenant B' ? palette.compute : palette.route,
                name,
              )}
              <rect
                x={column.x + 252}
                y={202 + r * 44}
                width={268}
                height={40}
                rx={7}
                fill="none"
                stroke={palette.border}
                strokeWidth={1.2}
              />
              <Label x={column.x + 386} y={222 + r * 44} size={14} color={palette.textMuted}>
                {name === 'tenant A' ? 'tenant A backlog: 400,000' : 'runs now'}
              </Label>
            </g>
          ))}
          <Caption
            x={column.x + 280}
            y={404}
            lines={[...column.note]}
            size={16}
            color={palette.textMuted}
            lineHeight={1.5}
          />
        </g>
      ))}

      <g opacity={measure}>
        <line x1={CONTENT.left} y1={486} x2={CONTENT.right} y2={486} stroke={palette.border} strokeWidth={1.4} />
        <Label x={CONTENT.centreX} y={524} size={23} weight={650} color={palette.accent}>
          {'Measure scheduling delay per tenant, not queue depth'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={562}
          lines={['Depth says a backlog exists. Delay says who is paying for it.']}
          size={18}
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

  const questions = [
    {
      q: 'What happens when a job',
      q2: 'runs twice?',
      a: ['If the answer is not "nothing",', 'the design is unfinished -', 'because it will run twice.'],
      tone: palette.warn,
    },
    {
      q: 'Whose jobs are late when',
      q2: 'the pool is full?',
      a: ['If the answer is "whoever was', 'unlucky", one tenant can take the', 'platform down by being successful.'],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={132} size={FONT.heading} color={palette.accent}>
        {'The two questions to ask'}
      </Label>

      {questions.map((item, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={item.q} opacity={jobBeat(frame, 0.6 + i * 0.5, 0.35, 14)}>
            <rect
              x={x}
              y={184}
              width={w}
              height={308}
              rx={14}
              fill={palette.surface}
              stroke={item.tone}
              strokeWidth={1.6}
            />
            <Caption
              x={x + w / 2}
              y={248}
              lines={[item.q, item.q2]}
              size={31}
              color={palette.text}
              lineHeight={1.35}
            />
            <line x1={x + 48} y1={348} x2={x + w - 48} y2={348} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + w / 2}
              y={386}
              lines={[...item.a]}
              size={19}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={548} size={19} color={palette.textMuted}>
        {'At-least-once firing, idempotent work, and a pool nobody can monopolise'}
      </Label>
    </Stage>
  );
}

export default function DesignJobScheduler() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.6} name="kinds">
        <KindsScene />
      </Scene>

      <Scene from={18} durationInSeconds={20} name="due">
        <DueScene />
      </Scene>

      <Scene from={38} durationInSeconds={16} name="dispatch">
        <DispatchScene />
      </Scene>

      <Scene from={54} durationInSeconds={24} name="lease">
        <LeaseScene />
      </Scene>

      <Scene from={78} durationInSeconds={18} name="fairness">
        <FairnessScene />
      </Scene>

      <Scene from={96} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
