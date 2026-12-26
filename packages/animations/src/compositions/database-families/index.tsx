import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Relational, Document, Wide-Column, Key-Value';
export const durationInFrames = narrationDuration(cues);
export { cues };

/**
 * Four cards spanning the full content width: 4 x 264 plus 3 x 32 of gap is
 * exactly CONTENT.right - CONTENT.left, so the row needs no hardcoded x.
 */
const CARD_W = 264;
const CARD_GAP = 32;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

/** Every family is a data store, so every one of them is data purple (the
 *  palette rule); the miniature inside the card is what tells them apart. */
interface Family {
  name: string;
  /** Kept under 26 characters — the card is 264 wide and SVG does not wrap. */
  goodAt: string;
  example: string;
  /** Seconds into the families scene at which this card takes the foreground. */
  cue: number;
}

const FAMILIES: readonly Family[] = [
  { name: 'Relational', goodAt: 'Unplanned questions', example: 'Postgres', cue: 6.0 },
  { name: 'Document', goodAt: 'Whole-record reads', example: 'MongoDB', cue: 12.4 },
  { name: 'Wide-column', goodAt: 'Ordered writes at volume', example: 'Cassandra', cue: 18.4 },
  /* Memcached, not Redis: the narration over this card says the store never
     looks inside the value, which is true of Memcached and not of Redis's
     sorted sets and hashes. Nine characters, the same as Cassandra above, so
     the centred mono label cannot overflow the 264-wide card. */
  { name: 'Key-value', goodAt: 'Point lookups', example: 'Memcached', cue: 24.9 },
];

/** The miniature data layout drawn inside each card, in card-local coordinates
 *  with (0,0) at the card's top-left. */
function Miniature({ index, colour, muted }: { index: number; colour: string; muted: string }) {
  const cx = CARD_W / 2;
  if (index === 0) {
    // Two tables joined: the only family where the link is resolved at query time.
    return (
      <g>
        {[0, 1].map((t) => (
          <g key={t}>
            <rect
              x={cx - 112 + t * 128}
              y={0}
              width={96}
              height={70}
              rx={5}
              fill="none"
              stroke={colour}
              strokeWidth={1.6}
            />
            {[0, 1, 2].map((r) => (
              <line
                key={r}
                x1={cx - 112 + t * 128}
                y1={17.5 + r * 17.5}
                x2={cx - 16 + t * 128}
                y2={17.5 + r * 17.5}
                stroke={colour}
                strokeWidth={1}
                opacity={0.5}
              />
            ))}
            <line
              x1={cx - 80 + t * 128}
              y1={0}
              x2={cx - 80 + t * 128}
              y2={70}
              stroke={colour}
              strokeWidth={1}
              opacity={0.5}
            />
          </g>
        ))}
        <path
          d={`M ${cx - 16} 35 L ${cx + 16} 35`}
          stroke={colour}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle cx={cx - 16} cy={35} r={3.4} fill={colour} />
        <circle cx={cx + 16} cy={35} r={3.4} fill={colour} />
        <text x={cx} y={62} textAnchor="middle" fontSize={11} fill={muted}>
          join
        </text>
      </g>
    );
  }
  if (index === 1) {
    // One nested record, its fields indented. No two documents need match.
    return (
      <g>
        <rect
          x={cx - 92}
          y={0}
          width={184}
          height={70}
          rx={5}
          fill="none"
          stroke={colour}
          strokeWidth={1.6}
        />
        {[
          [0, 128],
          [1, 92],
          [1, 104],
          [2, 72],
          [0, 112],
        ].map(([depth, w], r) => (
          <rect
            key={r}
            x={cx - 78 + (depth as number) * 14}
            y={10 + r * 12}
            width={w as number}
            height={5}
            rx={2.5}
            fill={colour}
            opacity={0.38 + (depth === 0 ? 0.32 : 0)}
          />
        ))}
      </g>
    );
  }
  if (index === 2) {
    // A partition key down the left, rows in clustering order beside it.
    return (
      <g>
        <rect
          x={cx - 96}
          y={0}
          width={54}
          height={70}
          rx={5}
          fill={withAlpha(colour, 0.22)}
          stroke={colour}
          strokeWidth={1.4}
        />
        <text x={cx - 69} y={39} textAnchor="middle" fontSize={10.5} fill={muted}>
          key
        </text>
        {[112, 92, 128, 76, 104].map((w, r) => (
          <rect
            key={r}
            x={cx - 32}
            y={4 + r * 13}
            width={w}
            height={7}
            rx={3.5}
            fill={colour}
            opacity={0.72 - r * 0.09}
          />
        ))}
      </g>
    );
  }
  // Key to opaque value: the store never looks inside.
  return (
    <g>
      <rect
        x={cx - 104}
        y={22}
        width={74}
        height={28}
        rx={14}
        fill={withAlpha(colour, 0.22)}
        stroke={colour}
        strokeWidth={1.4}
      />
      <text
        x={cx - 67}
        y={40}
        textAnchor="middle"
        fontSize={12}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        key
      </text>
      <path
        d={`M ${cx - 24} 36 L ${cx + 4} 36`}
        stroke={colour}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <polygon points={`${cx + 10},36 ${cx + 1},32 ${cx + 1},40`} fill={colour} />
      <rect
        x={cx + 16}
        y={22}
        width={88}
        height={28}
        rx={5}
        fill="none"
        stroke={colour}
        strokeWidth={1.4}
        strokeDasharray="5 4"
      />
      <text x={cx + 60} y={40} textAnchor="middle" fontSize={11} fill={muted}>
        opaque bytes
      </text>
    </g>
  );
}

/**
 * Scene 1 — the three requirements, and the question the team reaches for.
 *
 * All three cards and the question are on screen from frame 0; the cue moves
 * the emphasis onto the question rather than introducing it, so no part of the
 * frame is blank while the narration describes it.
 */
const REQUIREMENTS = [
  { what: 'Product catalogue', how: 'every category, different attributes' },
  { what: 'Activity feed', how: 'append only, read newest first' },
  { what: 'Session store', how: 'one key, read on every request' },
];

function QuestionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const QUESTION = 4.6 * FPS;

  const boxW = 340;
  const boxGap = 46;
  const rowX = (i: number) => CONTENT.centreX - (3 * boxW + 2 * boxGap) / 2 + i * (boxW + boxGap);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 26} size={FONT.heading} color={palette.textMuted}>
        {'Three requirements, one week'}
      </Label>

      {REQUIREMENTS.map((req, i) => (
        <g key={req.what} opacity={heldEmphasis(frame, 4 + i * 10, 0.5, 16)}>
          <rect
            x={rowX(i)}
            y={160}
            width={boxW}
            height={128}
            rx={10}
            fill={palette.surface}
            stroke={palette.data}
            strokeWidth={1.8}
          />
          <Label x={rowX(i) + boxW / 2} y={204} size={25} weight={600} color={palette.text}>
            {req.what}
          </Label>
          <Caption x={rowX(i) + boxW / 2} y={242} lines={[req.how]} size={16} />
        </g>
      ))}

      <g opacity={heldEmphasis(frame, QUESTION, 0.42, 18)}>
        <rect
          x={CONTENT.centreX - 268}
          y={372}
          width={536}
          height={82}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={413} size={38} weight={700} color={palette.danger}>
          {'SQL or NoSQL?'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={492}
          lines={[
            'A question about product categories, not about data.',
            'None of the three requirements above is answered by it.',
          ]}
          size={19}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/**
 * Scenes 3-8 of the script are one scene: four cards, drawn complete from the
 * first frame, with the cue moving the focus ring between them. Splitting this
 * per family would rebuild the row four times and leave three-quarters of the
 * frame empty for the first six seconds.
 */
function FamiliesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const MAPPING = 30.9; // "write down your three highest-volume queries"
  const CARD_TOP = 150;
  const CARD_H = 252;

  const mapping = heldEmphasis(frame, MAPPING * FPS, 0, 20);

  /** Each label sits directly under the card it names, so the arrow is a
   *  vertical rise rather than a diagonal that has to be traced. */
  const MAP: readonly { from: string; to: number }[] = [
    { from: 'ad-hoc report', to: 0 },
    { from: 'catalogue', to: 1 },
    { from: 'activity feed', to: 2 },
    { from: 'session', to: 3 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'A family is a data model, plus the queries that model allows'}
      </Label>

      {FAMILIES.map((family, i) => {
        const focused =
          seconds >= family.cue && (i === 3 || seconds < (FAMILIES[i + 1] as Family).cue);
        const emphasis = heldEmphasis(frame, family.cue * FPS, 0.46, 16);
        const x = cardX(i);
        return (
          <g key={family.name} opacity={emphasis}>
            <rect
              x={x}
              y={CARD_TOP}
              width={CARD_W}
              height={CARD_H}
              rx={12}
              fill={palette.surface}
              stroke={focused ? palette.data : palette.border}
              strokeWidth={focused ? 2.4 : 1.6}
            />
            <Label x={x + CARD_W / 2} y={CARD_TOP + 34} size={24} weight={650} color={palette.text}>
              {family.name}
            </Label>
            <g transform={`translate(${x} ${CARD_TOP + 60})`}>
              <Miniature index={i} colour={palette.data} muted={palette.textMuted} />
            </g>
            <line
              x1={x + 18}
              y1={CARD_TOP + 150}
              x2={x + CARD_W - 18}
              y2={CARD_TOP + 150}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption
              x={x + CARD_W / 2}
              y={CARD_TOP + 176}
              lines={['Good at']}
              size={13}
              color={palette.textMuted}
            />
            <Label
              x={x + CARD_W / 2}
              y={CARD_TOP + 200}
              size={17}
              weight={600}
              color={palette.data}
            >
              {family.goodAt}
            </Label>
            <text
              x={x + CARD_W / 2}
              y={CARD_TOP + 230}
              textAnchor="middle"
              fontSize={15}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {family.example}
            </text>
          </g>
        );
      })}

      {/* The mapping strip is outlined from the first frame so the reveal fills
          a slot the viewer is already looking at, rather than arriving into
          empty space. */}
      <g>
        <rect
          x={CONTENT.left}
          y={462}
          width={CONTENT.right - CONTENT.left}
          height={96}
          rx={10}
          fill={mapping > 0.02 ? palette.surface : 'none'}
          stroke={palette.border}
          strokeWidth={1.4}
          strokeDasharray={mapping > 0.9 ? undefined : '8 7'}
        />
        <Caption
          x={CONTENT.centreX}
          y={506}
          lines={['Each access pattern already names its family']}
          size={15}
          opacity={0.35 + 0.65 * mapping}
        />
        {MAP.map((entry) => {
          const cx = cardX(entry.to) + CARD_W / 2;
          const from: Point = { x: cx, y: 466 };
          return (
            <g key={entry.from} opacity={mapping}>
              <Arrow
                from={from}
                to={{ x: cx, y: 412 }}
                color={palette.data}
                width={1.8}
                opacity={0.85}
              />
              <text
                x={cx}
                y={542}
                textAnchor="middle"
                fontSize={16}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {entry.from}
              </text>
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/** Scene 3 — the three things that go when you leave relational. */
const LOSSES = [
  {
    heading: 'Joins',
    detail: 'Store it pre-combined instead, and own every copy on every write',
    cue: 6.0,
  },
  {
    heading: 'Constraints',
    /* Not "uniqueness moves into your code" flat: a document store with a
       unique index still enforces it. 59 characters, under the 68 the widest
       row beside it already holds. */
    detail: 'What the store will not enforce becomes a race in your code',
    cue: 11.5,
  },
  {
    heading: 'Ad-hoc queries',
    detail: 'Query shapes are fixed at schema time; a new question is a new table',
    cue: 17.0,
  },
];

function LossesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ROW_H = 92;
  const GAP = 26;
  const top = 212;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 30} size={28} weight={650} color={palette.text}>
        {'What you give up when you leave relational'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.top + 64}
        lines={['Three things, and they go together']}
        size={17}
      />

      {LOSSES.map((loss, i) => {
        const y = top + i * (ROW_H + GAP);
        const emphasis = heldEmphasis(frame, loss.cue * FPS, 0.44, 16);
        return (
          <g key={loss.heading} opacity={emphasis}>
            <rect
              x={CONTENT.left + 40}
              y={y}
              width={CONTENT.right - CONTENT.left - 80}
              height={ROW_H}
              rx={10}
              fill={palette.surface}
              stroke={palette.danger}
              strokeWidth={1.8}
            />
            <line
              x1={CONTENT.left + 40}
              y1={y}
              x2={CONTENT.left + 40}
              y2={y + ROW_H}
              stroke={palette.danger}
              strokeWidth={5}
            />
            <Label
              x={CONTENT.left + 72}
              y={y + 34}
              size={24}
              weight={650}
              anchor="start"
              color={palette.danger}
            >
              {loss.heading}
            </Label>
            <Caption
              x={CONTENT.left + 72}
              y={y + 66}
              lines={[loss.detail]}
              size={18}
              anchor="start"
              color={palette.textMuted}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={580}
        lines={['The database stops enforcing your invariants; your application starts.']}
        size={17}
      />
    </Stage>
  );
}

/**
 * Scene 4 — why "NoSQL scales better" has the arrow of causation backwards.
 * Both queries are drawn from the first frame; the cue moves the emphasis.
 */
function ShardsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const JOIN = 7.0 * FPS;
  const shardY = 412;
  const shardX = (i: number) => 236 + i * 272;

  const keyEmphasis = heldEmphasis(frame, 0, 0.55, 14);
  const joinEmphasis = heldEmphasis(frame, JOIN, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 24} size={FONT.heading} color={palette.textMuted}>
        {'Four shards, two queries'}
      </Label>

      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Database
            x={shardX(i)}
            y={shardY}
            width={104}
            height={86}
            highlight={i === 1 ? keyEmphasis : joinEmphasis * 0.9}
          />
          {/* Drawn here rather than passed as `label`, which would sit inside
              the focus ring at this cylinder height. */}
          <Label x={shardX(i)} y={shardY + 76} size={16} weight={600} color={palette.text}>
            {`shard ${i + 1}`}
          </Label>
        </g>
      ))}

      {/* A point lookup: one partition answers it. */}
      <g opacity={keyEmphasis}>
        <rect
          x={120}
          y={116}
          width={420}
          height={74}
          rx={10}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <text
          x={330}
          y={150}
          textAnchor="middle"
          fontSize={19}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'get(user:4821)'}
        </text>
        <Caption x={330} y={176} lines={['one partition can answer it']} size={15} />
        <Arrow
          from={{ x: 330, y: 194 }}
          to={{ x: shardX(1), y: shardY - 50 }}
          color={palette.ok}
          width={2.6}
        />
      </g>

      {/* A join: every shard has to be asked, and the slowest one sets the latency. */}
      <g opacity={joinEmphasis}>
        <rect
          x={700}
          y={116}
          width={460}
          height={74}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={930}
          y={150}
          textAnchor="middle"
          fontSize={19}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'orders JOIN refunds'}
        </text>
        <Caption x={930} y={176} lines={['every shard, and the slowest one decides']} size={15} />
        {[0, 1, 2, 3].map((i) => (
          <Arrow
            key={i}
            from={{ x: 930, y: 194 }}
            to={{ x: shardX(i), y: shardY - 50 }}
            color={palette.danger}
            width={1.8}
            opacity={0.85}
          />
        ))}
      </g>

      <Caption
        x={CONTENT.centreX}
        y={548}
        lines={[
          'A store that forbids joins is easy to shard because it already refused',
          'the operations that are hard to shard. The limit came first.',
        ]}
        size={19}
        lineHeight={1.5}
        color={palette.text}
      />
    </Stage>
  );
}

/** Scene 5 — the question to carry out of the lesson. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={[
          'Which of my queries must be answered',
          'from a single partition — and what will',
          'I give up to keep it that way?',
        ]}
        size={36}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={462}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={heldEmphasis(frame, 14, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DatabaseFamilies() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.2} name="the-question">
        <QuestionScene />
      </Scene>

      <Scene from={12.6} durationInSeconds={36.9} name="families">
        <FamiliesScene />
      </Scene>

      <Scene from={49.5} durationInSeconds={22.5} name="what-you-give-up">
        <LossesScene />
      </Scene>

      <Scene from={72} durationInSeconds={13.5} name="shards">
        <ShardsScene />
      </Scene>

      <Scene from={85.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
