import { useCurrentFrame } from 'remotion';
import {
  Caption,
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

export const title = 'Linearizability, Sequential, Causal, Eventual';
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

/** The two currencies, and the example the whole lesson runs on. */
function SetupScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const example = beat(frame, 6.1, 0.38, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 10} size={FONT.heading} color={palette.textMuted}>
        {'Every rung removes an anomaly, and charges you twice'}
      </Label>

      {[
        {
          x: 400,
          title: 'Latency',
          lines: ['More replicas must be consulted', 'before the system can answer.'],
          tone: palette.warn,
        },
        {
          x: 880,
          title: 'Availability',
          lines: ['A system that must consult them', 'cannot answer when it cannot reach them.'],
          tone: palette.danger,
        },
      ].map((cost) => (
        <g key={cost.title}>
          <rect
            x={cost.x - 230}
            y={120}
            width={460}
            height={152}
            rx={12}
            fill={palette.surface}
            stroke={cost.tone}
            strokeWidth={1.7}
          />
          <Label x={cost.x} y={158} size={24} weight={700} color={cost.tone}>
            {cost.title}
          </Label>
          <Caption
            x={cost.x}
            y={200}
            lines={cost.lines}
            size={18}
            color={palette.text}
            lineHeight={1.55}
          />
        </g>
      ))}

      <g opacity={0.4 + 0.6 * example}>
        <rect
          x={236}
          y={312}
          width={808}
          height={212}
          rx={14}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.centreX} y={348} size={19} color={palette.textMuted}>
          {'The example the rest of this runs on'}
        </Label>
        <Server x={386} y={416} width={160} height={78} label="Alice" color={palette.client} />
        <Server x={894} y={416} width={160} height={78} label="Bob" color={palette.client} />
        <text
          x={CONTENT.centreX}
          y={412}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'counter = 10'}
        </text>
        <Label x={CONTENT.centreX} y={504} size={21} weight={600} color={palette.text}>
          {'Alice writes 11. What may Bob read?'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={556} size={20} color={palette.textMuted}>
        {'Neither end of the ladder is the right default'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface Rung {
  name: string;
  summary: string;
  bob: string;
  partition: string;
  cost: string;
}

const RUNGS: readonly Rung[] = [
  {
    name: 'Linearizable',
    summary: 'One copy, effectively. Every operation takes effect at a point in real time.',
    bob: '11, always',
    partition: 'The minority side refuses',
    cost: 'A quorum round trip per operation',
  },
  {
    name: 'Sequential',
    summary: 'One order everyone agrees on, which need not match the clock.',
    bob: '10, then 11',
    partition: 'Still needs the total order',
    cost: 'Replicas may serve reads',
  },
  {
    name: 'Causal',
    summary: 'Only the orderings that could have been caused are preserved.',
    bob: '11 if it was caused',
    partition: 'Keeps serving throughout',
    cost: 'The nearest replica answers',
  },
  {
    name: 'Eventual',
    summary: 'If writes stop, replicas converge. Nothing is promised about when.',
    bob: '10 or 11, in any order',
    partition: 'Keeps serving throughout',
    cost: 'Answer immediately, from anywhere',
  },
];

/**
 * The ladder, and what each rung does to the two-client example.
 *
 * All four rungs are drawn from the first frame and the focus ring moves; the
 * panel on the right re-reads from whichever rung is focused. Splitting this
 * into four scenes would rebuild the ladder to move one ring.
 */
const LADDER_BEATS: readonly { at: number; rung: number; field: number }[] = [
  { at: 0, rung: 0, field: 0 },
  { at: 6.5, rung: 0, field: 2 },
  { at: 13, rung: 1, field: 0 },
  { at: 19, rung: 1, field: 1 },
  { at: 25, rung: 2, field: 0 },
  { at: 31.5, rung: 2, field: 1 },
  { at: 38, rung: 2, field: 2 },
  { at: 45, rung: 3, field: 0 },
];

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(
    frame,
    LADDER_BEATS.map((b) => b.at),
  );
  const current = LADDER_BEATS[index] as (typeof LADDER_BEATS)[number];
  const rung = RUNGS[current.rung] as Rung;
  const settle = beat(frame, current.at + 0.1, 0.55, 12);

  const rowH = 92;
  const rowGap = 14;
  const rowY = (i: number) => 128 + i * (rowH + rowGap);
  const tone = (i: number) =>
    i === 0 ? palette.ok : i === 1 ? palette.accent : i === 2 ? palette.route : palette.warn;

  const panelX = 824;
  const FIELDS: readonly { label: string; value: string }[] = [
    { label: 'Bob may read', value: rung.bob },
    { label: 'During a partition', value: rung.partition },
    { label: 'What it costs', value: rung.cost },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 4} size={FONT.heading} color={palette.textMuted}>
        {'Four rungs, strongest first'}
      </Label>

      {RUNGS.map((item, i) => {
        const active = i === current.rung;
        return (
          <g key={item.name} opacity={active ? 1 : 0.46}>
            <rect
              x={72}
              y={rowY(i)}
              width={716}
              height={rowH}
              rx={11}
              fill={active ? withAlpha(tone(i), 0.12) : palette.surface}
              stroke={tone(i)}
              strokeWidth={active ? 2.2 + 0.6 * settle : 1.4}
            />
            <Label x={96} y={rowY(i) + 34} size={23} weight={700} anchor="start" color={tone(i)}>
              {item.name}
            </Label>
            <Label
              x={96}
              y={rowY(i) + 66}
              size={17}
              anchor="start"
              color={active ? palette.text : palette.textMuted}
            >
              {item.summary}
            </Label>
          </g>
        );
      })}

      <rect
        x={panelX}
        y={128}
        width={376}
        height={410}
        rx={13}
        fill={palette.surface}
        stroke={tone(current.rung)}
        strokeWidth={1.8}
      />
      {FIELDS.map((field, i) => {
        const y = 166 + i * 130;
        const lit = i === current.field;
        return (
          <g key={field.label} opacity={lit ? 1 : 0.5}>
            <Label x={panelX + 188} y={y} size={15} color={palette.textMuted}>
              {field.label}
            </Label>
            {/* 24 characters is the ceiling for a 376-wide panel at 21px. */}
            <Caption
              x={panelX + 188}
              y={y + 30}
              lines={[field.value]}
              size={21}
              color={lit ? tone(current.rung) : palette.text}
              lineHeight={1.3}
            />
            {i < FIELDS.length - 1 ? (
              <line
                x1={panelX + 28}
                y1={y + 76}
                x2={panelX + 348}
                y2={y + 76}
                stroke={palette.border}
                strokeWidth={1.2}
              />
            ) : null}
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={574} size={19} color={palette.textMuted}>
        {'Causal is the strongest rung that is still available on both sides of a partition'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const GUARANTEES: readonly { name: string; lines: readonly string[] }[] = [
  {
    name: 'Read your writes',
    lines: [
      'You always see your own write.',
      'Without it, the edit you just',
      'saved appears to vanish.',
    ],
  },
  {
    name: 'Monotonic reads',
    lines: [
      'Time never runs backwards.',
      'Without it, a comment you have',
      'seen disappears on reload.',
    ],
  },
  {
    name: 'Monotonic writes',
    lines: [
      'Your writes apply in the order',
      'you issued them, whichever',
      'replica takes each one.',
    ],
  },
  {
    name: 'Writes follow reads',
    lines: ['A write you make after a read', 'is ordered after the write', 'that read returned.'],
  },
];

const SESSION_BEATS: readonly number[] = [0, 6.5, 13, 19];

/** The four session guarantees, and why they are the cheap fix. */
function SessionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, SESSION_BEATS);
  const cardW = 282;
  const gap = 16;
  const x0 = (WIDTH - (4 * cardW + 3 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 2} size={FONT.heading} color={palette.textMuted}>
        {'Most anomalies a user notices are about that one user'}
      </Label>

      {GUARANTEES.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        // Beat 0 is the general statement, so all four are lit. Beats 1 and 2
        // name one card each; beat 3 covers the remaining pair.
        const active = index === 0 || i === index - 1 || (index === 3 && i >= 2);
        return (
          <g key={item.name} opacity={active ? 1 : 0.5}>
            <rect
              x={x}
              y={126}
              width={cardW}
              height={248}
              rx={12}
              fill={active ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={active ? palette.accent : palette.border}
              strokeWidth={active ? 2 : 1.4}
            />
            <Label x={x + cardW / 2} y={168} size={20} weight={700} color={palette.accent}>
              {item.name}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={214}
              lines={[...item.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <rect
        x={236}
        y={414}
        width={808}
        height={118}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.7}
      />
      <Caption
        x={CONTENT.centreX}
        y={452}
        lines={[
          'None of these needs a consensus round trip. Pin a session to one replica,',
          'or carry the version you last wrote and wait for a replica that has it.',
        ]}
        size={20}
        color={palette.text}
        lineHeight={1.55}
      />

      <Label x={CONTENT.centreX} y={572} size={20} color={palette.textMuted}>
        {'Eventually consistent globally, with session guarantees for the client doing the work'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const CHOICE_BEATS: readonly number[] = [0, 6.5];

/** One user or several, and what a partition does. */
function ChoiceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, CHOICE_BEATS);
  const partition = beat(frame, 6.5, 0.4, 16);

  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 4} size={FONT.heading} color={palette.textMuted}>
        {'Two questions that decide it'}
      </Label>

      {[
        {
          i: 0,
          heading: 'One user, or several?',
          lines: [
            'One user not seeing their own action:',
            'session guarantees are the whole answer.',
            '',
            'Two users who must agree on a seat,',
            'a username or a limit: no session',
            'guarantee helps, and that item needs',
            'a single point of decision.',
          ],
          tone: palette.accent,
          lit: 1,
        },
        {
          i: 1,
          heading: 'What does a partition do?',
          lines: [
            'Linearizable: the minority returns',
            'errors and the feature is down.',
            '',
            'Causal or eventual: it keeps serving',
            'and you reconcile afterwards.',
            '',
            'Both are defensible, per feature.',
          ],
          tone: palette.warn,
          lit: 0.42 + 0.58 * partition,
        },
      ].map((col) => {
        const x = x0 + col.i * (colW + gap);
        return (
          <g key={col.heading} opacity={index === 0 && col.i === 1 ? col.lit : 1}>
            <rect
              x={x}
              y={116}
              width={colW}
              height={352}
              rx={13}
              fill={palette.surface}
              stroke={col.tone}
              strokeWidth={1.8}
            />
            <Label x={x + colW / 2} y={156} size={23} weight={700} color={col.tone}>
              {col.heading}
            </Label>
            <Caption
              x={x + colW / 2}
              y={198}
              /* The blank entries are deliberate spacers between the two
                 halves of each answer. */
              lines={[...col.lines]}
              size={18}
              color={palette.text}
              lineHeight={1.7}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={512} size={21} weight={650} color={palette.ok}>
        {'Mostly eventual with session guarantees, and a small set routed through consensus'}
      </Label>
      <Label x={CONTENT.centreX} y={556} size={19} color={palette.textMuted}>
        {'Uniqueness, seat allocation, balance decrements, leader election - and little else'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.accent}>
        {'One sentence per feature'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={290}
        lines={[
          'Eventually consistent, with read-your-writes for the author,',
          'and on the minority side of a partition it keeps serving',
          'reads and queues writes.',
        ]}
        size={28}
        color={palette.text}
        lineHeight={1.5}
      />
      <Label
        x={CONTENT.centreX}
        y={450}
        size={21}
        color={palette.textMuted}
        opacity={beat(frame, 2, 0.35, 16)}
      >
        {'If you cannot write it, the decision was inherited rather than made'}
      </Label>
      <rect
        x={CONTENT.centreX - 38}
        y={500}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function ConsistencyModels() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.6} name="setup">
        <SetupScene />
      </Scene>

      <Scene from={15} durationInSeconds={53} name="ladder">
        <LadderScene />
      </Scene>

      <Scene from={68} durationInSeconds={25} name="session">
        <SessionScene />
      </Scene>

      <Scene from={93} durationInSeconds={13} name="choice">
        <ChoiceScene />
      </Scene>

      <Scene from={106} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
