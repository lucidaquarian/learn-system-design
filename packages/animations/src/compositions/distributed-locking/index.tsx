import { useCurrentFrame } from 'remotion';
import {
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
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

export const title = 'Distributed Locks and Why They Are Hard';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

function beatIndex(frame: number, starts: readonly number[]) {
  const seconds = frame / FPS;
  let index = 0;
  for (let i = 0; i < starts.length; i += 1) {
    if (seconds >= (starts[i] as number)) index = i;
  }
  return index;
}

/* ------------------------------------------------------------------ scene 1 */

const PROMISE_BEATS: readonly number[] = [0, 5.6, 11.6, 18.1];
const PROMISE_READOUT: readonly (readonly [string, string])[] = [
  ['One line, and the job will not run twice.', 'Except that it can.'],
  [
    'A lock with a timeout is a lease, and a lease with no check',
    'at the resource is a suggestion.',
  ],
  [
    'Inside one process the kernel enforces exclusion.',
    'Across machines, nothing enforces anything at all.',
  ],
  [
    'Which splits the design into two different decisions,',
    'and conflating them is where this usually goes wrong.',
  ],
];

/** What a distributed lock can actually promise. */
function PromiseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, PROMISE_BEATS);
  const readout = PROMISE_READOUT[index] as readonly [string, string];
  const contrast = beat(frame, 11.6, 0.35, 16);
  const statement = beat(frame, 18.1, 0.3, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 4} size={FONT.heading} color={palette.textMuted}>
        {'The line everyone writes'}
      </Label>

      <rect
        x={286}
        y={112}
        width={708}
        height={62}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <text
        x={CONTENT.centreX}
        y={152}
        textAnchor="middle"
        fontSize={27}
        fontWeight={600}
        fill={palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {'SET lock:job:42 1 NX EX 30'}
      </text>

      {[
        {
          i: 0,
          heading: 'One process',
          lines: ['The kernel will not schedule two', 'threads into the same section.'],
          verdict: 'enforced',
          tone: palette.ok,
        },
        {
          i: 1,
          heading: 'Many machines',
          lines: ['A service issues a statement.', 'The holder proceeds on its strength.'],
          verdict: 'asserted',
          tone: palette.danger,
        },
      ].map((side) => {
        const x = 150 + side.i * 540;
        return (
          <g key={side.heading} opacity={0.4 + 0.6 * contrast}>
            <rect
              x={x}
              y={212}
              width={440}
              height={184}
              rx={12}
              fill={palette.surface}
              stroke={side.tone}
              strokeWidth={1.8}
            />
            <Label x={x + 220} y={250} size={23} weight={700} color={side.tone}>
              {side.heading}
            </Label>
            <Caption
              x={x + 220}
              y={290}
              lines={side.lines}
              size={18}
              color={palette.text}
              lineHeight={1.55}
            />
            <Label x={x + 220} y={368} size={20} weight={700} color={side.tone}>
              {side.verdict}
            </Label>
          </g>
        );
      })}

      <rect
        x={190}
        y={420}
        width={900}
        height={66}
        rx={11}
        fill={withAlpha(palette.accent, 0.1)}
        stroke={palette.accent}
        strokeWidth={1.7}
        opacity={0.3 + 0.7 * statement}
      />
      <Label
        x={CONTENT.centreX}
        y={453}
        size={21}
        weight={650}
        color={palette.accent}
        opacity={0.3 + 0.7 * statement}
      >
        {'At most one holder believes it holds the lock'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={524}
        lines={[...readout]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const KIND_BEATS: readonly number[] = [0, 6.5, 13];

/** Efficiency or correctness, and what each one needs. */
function KindScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, KIND_BEATS);
  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 4} size={FONT.heading} color={palette.textMuted}>
        {'Ask this before choosing anything'}
      </Label>

      {[
        {
          i: 0,
          heading: 'Efficiency',
          lines: ['Two workers run the same job.', 'You pay twice and nothing is damaged.'],
          answer: 'The simple lock is fine',
          tone: palette.ok,
          lit: index >= 1,
        },
        {
          i: 1,
          heading: 'Correctness',
          lines: ['Two workers double-ship an order,', 'or corrupt the file they both wrote.'],
          answer: 'No lock service alone is enough',
          tone: palette.danger,
          lit: index >= 2,
        },
      ].map((kind) => {
        const x = x0 + kind.i * (colW + gap);
        return (
          <g key={kind.heading} opacity={kind.lit ? 1 : 0.45}>
            <rect
              x={x}
              y={122}
              width={colW}
              height={286}
              rx={13}
              fill={kind.lit ? withAlpha(kind.tone, 0.09) : palette.surface}
              stroke={kind.tone}
              strokeWidth={kind.lit ? 2.1 : 1.4}
            />
            <Label x={x + colW / 2} y={166} size={27} weight={700} color={kind.tone}>
              {kind.heading}
            </Label>
            <Caption
              x={x + colW / 2}
              y={216}
              lines={kind.lines}
              size={19}
              color={palette.text}
              lineHeight={1.6}
            />
            <line
              x1={x + 48}
              y1={296}
              x2={x + colW - 48}
              y2={296}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <Label x={x + colW / 2} y={340} size={21} weight={650} color={kind.tone}>
              {kind.answer}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={462} size={23} weight={650} color={palette.warn}>
        {'Most locks in production are efficiency locks'}
      </Label>
      <Label x={CONTENT.centreX} y={502} size={23} weight={650} color={palette.warn}>
        {'that a team has quietly started relying on for correctness'}
      </Label>
      <Label x={CONTENT.centreX} y={566} size={19} color={palette.textMuted}>
        {'The two answers are different, and conflating them is the usual error'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const SAFE_BEATS: readonly number[] = [0, 6.5, 13];
const SAFE_READOUT: readonly (readonly [string, string])[] = [
  [
    'A single node cannot agree with itself about a grant it lost on failover.',
    'A majority can, which is what etcd, ZooKeeper and Consul are for.',
  ],
  [
    'Each grant carries a number that only goes up - etcd\u2019s revision,',
    'ZooKeeper\u2019s zxid - and the holder sends it with every write.',
  ],
  [
    'And the resource keeps the highest it has seen and refuses anything lower.',
    'Usually that is a conditional update you already have.',
  ],
];

function SafeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, SAFE_BEATS);
  const readout = SAFE_READOUT[index] as readonly [string, string];

  const rowY = 206;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top} size={FONT.heading} color={palette.textMuted}>
        {'Three properties, and you need all three'}
      </Label>

      {[
        { i: 0, label: 'quorum lock service', detail: 'a majority acknowledges' },
        { i: 1, label: 'fencing token', detail: 'a number that only goes up' },
        { i: 2, label: 'check at the resource', detail: 'rejects anything lower' },
      ].map((part) => {
        const x = 256 + part.i * 384;
        const lit = part.i <= index;
        return (
          <g key={part.label} opacity={lit ? 1 : 0.4}>
            {part.i === 0 ? (
              <Server
                x={x}
                y={rowY}
                width={182}
                height={96}
                label="etcd"
                color={palette.compute}
                highlight={index === 0 ? 1 : 0}
              />
            ) : part.i === 1 ? (
              <Server x={x} y={rowY} width={182} height={96} label="holder" />
            ) : (
              <Database
                x={x}
                y={rowY}
                width={182}
                height={96}
                label="the resource"
                highlight={index === 2 ? 1 : 0}
              />
            )}
            <Label x={x} y={rowY + 92} size={20} weight={700} color={palette.accent}>
              {part.label}
            </Label>
            <Label x={x} y={rowY + 122} size={17} color={palette.textMuted}>
              {part.detail}
            </Label>
          </g>
        );
      })}

      {[0, 1].map((i) => (
        <g key={i} opacity={i < index ? 1 : 0.3}>
          <line
            x1={256 + i * 384 + 98}
            y1={rowY}
            x2={256 + (i + 1) * 384 - 98}
            y2={rowY}
            stroke={palette.accent}
            strokeWidth={2}
          />
          <text
            x={256 + i * 384 + 192}
            y={rowY - 14}
            textAnchor="middle"
            fontSize={17}
            fontWeight={700}
            fill={palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {i === 0 ? 'token 34' : 'write + 34'}
          </text>
        </g>
      ))}

      <rect
        x={236}
        y={398}
        width={808}
        height={66}
        rx={11}
        fill={palette.surface}
        stroke={index === 2 ? palette.ok : palette.border}
        strokeWidth={1.6}
      />
      <text
        x={CONTENT.centreX}
        y={438}
        textAnchor="middle"
        fontSize={20}
        fill={index === 2 ? palette.ok : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'UPDATE jobs SET state = \u2018done\u2019 WHERE id = 42 AND version = 33'}
      </text>

      <Caption
        x={CONTENT.centreX}
        y={506}
        lines={[...readout]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const REDLOCK_BEATS: readonly number[] = [0, 6.5, 13];

/** The Redlock argument, and what actually settles it. */
function RedlockScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, REDLOCK_BEATS);
  const critique = beat(frame, 6.5, 0.35, 16);
  const settles = beat(frame, 13, 0.25, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top} size={FONT.heading} color={palette.textMuted}>
        {'Redlock, stated fairly'}
      </Label>

      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Server
            x={340 + i * 150}
            y={154}
            width={126}
            height={66}
            label={`redis ${i + 1}`}
            color={i < 3 ? palette.cache : undefined}
            dimmed={i >= 3}
          />
        </g>
      ))}
      <Label x={640} y={224} size={17} weight={650} color={palette.cache}>
        {'acquire on a majority, within a time bound'}
      </Label>

      {[
        {
          i: 0,
          heading: 'The critique',
          lines: ['Safety rests on bounded clock drift', 'and bounded pauses. Neither is bounded.'],
          tone: palette.danger,
          lit: index >= 1 ? 1 : 0.42 + 0.58 * critique,
        },
        {
          i: 1,
          heading: 'The response',
          lines: ['The same objection applies to every', 'lease, and it was never meant for this.'],
          tone: palette.route,
          lit: index >= 1 ? 1 : 0.42 + 0.58 * critique,
        },
      ].map((side) => {
        const x = 150 + side.i * 540;
        return (
          <g key={side.heading} opacity={side.lit}>
            <rect
              x={x}
              y={264}
              width={440}
              height={152}
              rx={12}
              fill={palette.surface}
              stroke={side.tone}
              strokeWidth={1.7}
            />
            <Label x={x + 220} y={300} size={22} weight={700} color={side.tone}>
              {side.heading}
            </Label>
            <Caption
              x={x + 220}
              y={340}
              lines={side.lines}
              size={18}
              color={palette.text}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <rect
        x={190}
        y={442}
        width={900}
        height={82}
        rx={12}
        fill={withAlpha(palette.ok, 0.1)}
        stroke={palette.ok}
        strokeWidth={1.8}
        opacity={0.2 + 0.8 * settles}
      />
      <Caption
        x={CONTENT.centreX}
        y={474}
        lines={[
          'What settles it is simpler than the clocks: Redlock issues no fencing token,',
          'and a lease with fencing is safe under any pause while one without it is not.',
        ]}
        size={19}
        color={palette.ok}
        lineHeight={1.5}
        opacity={0.2 + 0.8 * settles}
      />

      <Label x={CONTENT.centreX} y={566} size={19} color={palette.textMuted}>
        {'Fine for an efficiency lock. Not a correctness one, whatever the clocks are doing'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const NOLOCK: readonly { title: string; lines: readonly string[] }[] = [
  {
    title: 'Partition by key',
    lines: [
      'Hash the entity id and route every',
      'operation on it to one consumer.',
      'Exclusion becomes structural:',
      'no lock, no token, no expiry.',
    ],
  },
  {
    title: 'Make it idempotent',
    lines: [
      'If running twice leaves the same',
      'state as running once, concurrency',
      'stops being an error. Set, do not',
      'increment. Carry a key.',
    ],
  },
  {
    title: 'Let the database arbitrate',
    lines: [
      'A unique constraint, a conditional',
      'update, a row lock in one',
      'transaction. Real exclusion, from',
      'a system that holds the data.',
    ],
  },
];

const NOLOCK_BEATS: readonly number[] = [0, 6.5];

function NoLockScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, NOLOCK_BEATS);
  const cardW = 368;
  const gap = 24;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 2} size={FONT.heading} color={palette.textMuted}>
        {'Before adopting any of it: three designs that need no lock'}
      </Label>

      {NOLOCK.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        const lit = i === 0 ? index >= 0 : index >= 1;
        return (
          <g key={item.title} opacity={lit ? 1 : 0.46}>
            <rect
              x={x}
              y={128}
              width={cardW}
              height={232}
              rx={13}
              fill={i === 0 ? withAlpha(palette.ok, 0.08) : palette.surface}
              stroke={i === 0 ? palette.ok : palette.accent}
              strokeWidth={i === 0 ? 2 : 1.5}
            />
            <Label
              x={x + cardW / 2}
              y={174}
              size={22}
              weight={700}
              color={i === 0 ? palette.ok : palette.accent}
            >
              {item.title}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={222}
              lines={[...item.lines]}
              size={18}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={412} size={21} weight={650} color={palette.ok}>
        {'A distributed lock protecting one database row is a worse transaction'}
      </Label>
      <Label x={CONTENT.centreX} y={454} size={21} color={palette.textMuted}>
        {'and one around a third-party call is an idempotency key you have not written yet'}
      </Label>
      <Label x={CONTENT.centreX} y={534} size={26} weight={700} color={palette.accent}>
        {'What breaks if two of these run at once?'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'If the answer is that you double-ship'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={304}
        lines={[
          'a lock is not what you need. A check at the',
          'resource is - and the lock is only there',
          'to make that check rare.',
        ]}
        size={31}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={452}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DistributedLocking() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.6} name="promise">
        <PromiseScene />
      </Scene>

      <Scene from={27} durationInSeconds={19.5} name="kind">
        <KindScene />
      </Scene>

      <Scene from={46.5} durationInSeconds={19.5} name="safe">
        <SafeScene />
      </Scene>

      <Scene from={66} durationInSeconds={19.5} name="redlock">
        <RedlockScene />
      </Scene>

      <Scene from={85.5} durationInSeconds={19.5} name="no-lock">
        <NoLockScene />
      </Scene>

      <Scene from={105} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
