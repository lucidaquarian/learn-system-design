import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Invalidation and Staleness';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One write, five keys. Every key and every arrow is on screen from frame 0 at
 * reduced emphasis: the point of the scene is the size of the fan-out, which a
 * frame showing one key cannot make.
 */
const KEYS = [
  { key: 'product:42', what: 'the product record' },
  { key: 'category:shoes:page:1', what: 'a listing that includes it' },
  { key: 'search:"blue trainers"', what: 'a result set quoting the price' },
  { key: 'frag:product-card:42', what: 'a rendered HTML fragment' },
  { key: 'home:featured', what: "today's featured block" },
];

const KEY_ROW_H = 68;
const KEY_TOP = stackTop(5, KEY_ROW_H, 10);
const KEY_X = 620;
const KEY_W = 564;
const DB_X = 250;

function FanOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const listed = heldEmphasis(frame, 5.6 * FPS, 0.45, 18);
  const noList = heldEmphasis(frame, 12.1 * FPS, 0.45, 18);

  const rowY = (i: number) => KEY_TOP + i * (KEY_ROW_H + 10) + KEY_ROW_H / 2;
  const source: Point = { x: DB_X + 70, y: CONTENT.centreY };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'One row changes. Which cached entries are now wrong?'}
      </Label>

      <Database x={DB_X} y={CONTENT.centreY} width={150} height={128} label="Origin" />
      <Label x={DB_X} y={CONTENT.centreY + 96} size={16} weight={600} color={palette.danger}>
        {'product 42: price changed'}
      </Label>

      {KEYS.map((entry, i) => (
        <g key={entry.key} opacity={listed}>
          <Arrow
            from={source}
            to={{ x: KEY_X - 14, y: rowY(i) }}
            color={palette.danger}
            width={1.6}
            opacity={0.55}
          />
          <rect
            x={KEY_X}
            y={rowY(i) - KEY_ROW_H / 2}
            width={KEY_W}
            height={KEY_ROW_H}
            rx={8}
            fill={withAlpha(palette.danger, 0.08)}
            stroke={palette.danger}
            strokeWidth={1.4}
          />
          <text
            x={KEY_X + 18}
            y={rowY(i) - 4}
            fontSize={20}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {entry.key}
          </text>
          <Label x={KEY_X + 18} y={rowY(i) + 20} size={14} color={palette.textMuted} anchor="start">
            {entry.what}
          </Label>
        </g>
      ))}

      <g opacity={noList}>
        <Caption
          x={DB_X}
          y={CONTENT.centreY + 150}
          lines={['Nothing in the system', 'holds this list. You', 'inferred it from code.']}
          size={18}
          color={palette.text}
          lineHeight={1.45}
        />
      </g>
      <Caption
        x={CONTENT.centreX}
        y={574}
        lines={[
          'Three different caches, five keys, and a dependency graph that exists only in the code that built it',
        ]}
        size={FONT.caption}
        opacity={noList}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The race, on one timeline. Both lanes and all four events are drawn from
 * frame 0 — the shape of the scene is "these two sequences interleave", which
 * is not visible if the events arrive one cue at a time. The cue moves a
 * playhead instead, which is also what makes the ordering legible.
 */
interface Event {
  lane: 0 | 1;
  t: number;
  title: string;
  detail: string;
  /** Seconds into the scene where the cue reaches this event. */
  at: number;
  bad?: boolean;
}

const RACE: readonly Event[] = [
  { lane: 0, t: 0, title: 'Reader misses', detail: 'reads v1 from the origin', at: 0 },
  { lane: 1, t: 1, title: 'Writer commits v2', detail: 'the origin is now correct', at: 6.5 },
  {
    lane: 1,
    t: 2,
    title: 'Writer deletes the key',
    detail: 'deletes nothing: the slot is empty',
    at: 13,
    bad: true,
  },
  {
    lane: 0,
    t: 3,
    title: 'Reader stores v1',
    detail: 'the stale value, freshly written',
    at: 19.5,
    bad: true,
  },
];

const LANE_Y = [250, 452];
const AXIS_Y = 352;
const T_LEFT = 230;
const T_STEP = 258;
const tx = (t: number) => T_LEFT + t * T_STEP;

function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'The race a delete cannot close'}
      </Label>

      <line x1={96} y1={AXIS_Y} x2={1184} y2={AXIS_Y} stroke={palette.border} strokeWidth={1.5} />
      <Label x={1184} y={AXIS_Y - 16} size={FONT.sublabel} color={palette.textMuted} anchor="end">
        {'time'}
      </Label>
      <Label x={110} y={176} size={17} weight={700} color={palette.client} anchor="start">
        {'Reader'}
      </Label>
      <Label x={110} y={524} size={17} weight={700} color={palette.data} anchor="start">
        {'Writer'}
      </Label>

      {RACE.map((event, i) => {
        const emphasis = heldEmphasis(frame, event.at * FPS, 0.42, 16);
        const colour = event.bad
          ? palette.danger
          : event.lane === 0
            ? palette.client
            : palette.data;
        const y = LANE_Y[event.lane] as number;
        return (
          <g key={event.title} opacity={emphasis}>
            <line
              x1={tx(event.t)}
              y1={event.lane === 0 ? y + 36 : y - 36}
              x2={tx(event.t)}
              y2={AXIS_Y}
              stroke={colour}
              strokeWidth={1.5}
              opacity={0.6}
            />
            <circle cx={tx(event.t)} cy={AXIS_Y} r={emphasis > 0.9 ? 9 : 6} fill={colour} />
            <rect
              x={tx(event.t) - 118}
              y={y - 36}
              width={236}
              height={72}
              rx={8}
              fill={withAlpha(colour, 0.1)}
              stroke={colour}
              strokeWidth={emphasis > 0.9 ? 2 : 1.2}
            />
            <Label x={tx(event.t)} y={y - 12} size={18} weight={700} color={palette.text}>
              {`${i + 1}. ${event.title}`}
            </Label>
            <Label x={tx(event.t)} y={y + 14} size={14} color={palette.textMuted}>
              {event.detail}
            </Label>
          </g>
        );
      })}

      <g opacity={heldEmphasis(frame, 19.5 * FPS, 0.25, 18)}>
        <rect
          x={CONTENT.centreX - 350}
          y={520}
          width={700}
          height={60}
          rx={10}
          fill={withAlpha(palette.danger, 0.14)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={550} size={20} weight={700} color={palette.danger}>
          {'The cache now holds v1, and nothing is coming to correct it'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={122}
        lines={[
          'An expiry behind the delete is what bounds this, which is why a time to live stays even when you invalidate explicitly',
        ]}
        size={FONT.caption}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three answers, complete at frame 0, emphasis moving.
 */
const ANSWERS = [
  {
    title: 'Let it expire',
    lines: [
      'A time to live bounds how wrong',
      'any entry can be. It needs no',
      'message to arrive and no process',
      'to stay alive.',
    ],
    cost: 'Costs hit rate. Same dial, other way.',
    example: 'SET product:42 ... EX 60',
    at: 0,
  },
  {
    title: 'Delete on write',
    lines: [
      'Write the origin, then delete the',
      'key. Closes the common case to a',
      'few milliseconds — and is a',
      'fire-and-forget message.',
    ],
    cost: 'Keep the expiry behind it.',
    example: 'commit; DEL product:42',
    at: 6.5,
  },
  {
    title: 'Change the key',
    lines: [
      'Put a version or a content hash',
      'in the key. A write produces a new',
      'key, so the old one is never asked',
      'for again.',
    ],
    cost: 'Pays memory for history.',
    example: 'product:42:v7 -> :v8',
    at: 13,
  },
] as const;

const ANS_W = 350;
const ANS_GAP = 30;
const ANS_LEFT = (WIDTH - (ANS_W * 3 + ANS_GAP * 2)) / 2;
const ANS_TOP = 150;
const ANS_H = 310;

function AnswerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'Three answers, and you will use two of them'}
      </Label>

      {ANSWERS.map((answer, i) => {
        const x = ANS_LEFT + i * (ANS_W + ANS_GAP);
        const emphasis = heldEmphasis(frame, answer.at * FPS, 0.45, 16);
        const accent = [palette.cache, palette.accent, palette.ok][i] as string;
        return (
          <g key={answer.title} opacity={emphasis}>
            <rect
              x={x}
              y={ANS_TOP}
              width={ANS_W}
              height={ANS_H}
              rx={12}
              fill={withAlpha(accent, 0.07)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={emphasis > 0.9 ? 2 : 1.5}
            />
            <rect x={x + 20} y={ANS_TOP + 22} width={48} height={3} rx={2} fill={accent} />
            <Label
              x={x + 20}
              y={ANS_TOP + 58}
              size={23}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {answer.title}
            </Label>
            <Caption
              x={x + 20}
              y={ANS_TOP + 100}
              lines={[...answer.lines]}
              size={16}
              anchor="start"
              lineHeight={1.5}
            />
            <rect
              x={x + 20}
              y={ANS_TOP + 206}
              width={ANS_W - 40}
              height={44}
              rx={6}
              fill={withAlpha(palette.text, 0.05)}
              stroke={palette.border}
              strokeWidth={1}
            />
            <text
              x={x + 36}
              y={ANS_TOP + 234}
              fontSize={16}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {answer.example}
            </text>
            <Label
              x={x + 20}
              y={ANS_TOP + ANS_H - 28}
              size={FONT.caption}
              weight={700}
              color={accent}
              anchor="start"
            >
              {answer.cost}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={524}
        lines={[
          'The expiry is the backstop under both of the others: it is the only one that cannot fail to be delivered',
        ]}
        size={17}
        opacity={heldEmphasis(frame, 13 * FPS)}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Staleness budgets, as a table. Complete at frame 0; the cue moves down it.
 */
const BUDGETS = [
  {
    what: 'Product description',
    budget: 'Five minutes',
    why: 'Nobody can tell, and nobody is harmed',
    at: 0,
  },
  {
    what: 'Price on a listing',
    budget: 'Seconds',
    why: 'Re-read fresh at checkout, where it binds',
    at: 6.5,
  },
  {
    what: 'Stock level',
    budget: 'Seconds, shown as "low"',
    why: 'A promise the system may have to keep',
    at: 6.5,
  },
  {
    what: 'A revoked permission',
    budget: 'Never',
    why: 'Needs a revocation path, not a shorter expiry',
    at: 6.5,
  },
  {
    what: "A user's own write",
    budget: 'Never, for that user',
    why: 'Staleness is invisible; your own edit vanishing is a bug',
    at: 13,
  },
] as const;

const B_ROW_H = 72;
const B_TOP = stackTop(5, B_ROW_H, 8) + 16;

function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'How long may this particular fact be wrong?'}
      </Label>

      {BUDGETS.map((row, i) => {
        const y = B_TOP + i * (B_ROW_H + 8);
        const emphasis = heldEmphasis(frame, row.at * FPS, 0.45, 16);
        const strict = row.budget.startsWith('Never');
        const accent = strict ? palette.danger : i === 0 ? palette.ok : palette.warn;
        return (
          <g key={row.what} opacity={emphasis}>
            <rect
              x={96}
              y={y}
              width={1088}
              height={B_ROW_H}
              rx={8}
              fill={withAlpha(accent, 0.07)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={1.4}
            />
            <rect x={96} y={y + 16} width={3} height={B_ROW_H - 32} rx={2} fill={accent} />
            <Label
              x={124}
              y={y + B_ROW_H / 2}
              size={19}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {row.what}
            </Label>
            <Label x={450} y={y + B_ROW_H / 2} size={18} weight={700} color={accent} anchor="start">
              {row.budget}
            </Label>
            <Label x={706} y={y + B_ROW_H / 2} size={16} color={palette.textMuted} anchor="start">
              {row.why}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={578}
        lines={[
          'A staleness budget is a product decision with a cost attached, so the person who owns the cost should agree to it',
        ]}
        size={FONT.caption}
        opacity={heldEmphasis(frame, 13 * FPS)}
      />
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
          {'Of every cached field, ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['How long may this be wrong,', 'who notices, and what does it cost?']}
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

export default function CacheInvalidation() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={21.6} name="fan-out">
        <FanOutScene />
      </Scene>

      <Scene from={24} durationInSeconds={24} name="the-race">
        <RaceScene />
      </Scene>

      <Scene from={48} durationInSeconds={19.5} name="three-answers">
        <AnswerScene />
      </Scene>

      <Scene from={67.5} durationInSeconds={19.5} name="budgets">
        <BudgetScene />
      </Scene>

      <Scene from={87} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
