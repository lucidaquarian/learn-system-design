import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Queue,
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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'How the Design Round Changes at Staff Level';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const staffBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const staffActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A focus ring that hands over: a later ring cancels the earlier one. */
const staffRing = (seconds: number, frame: number, beats: readonly number[], index: number) => {
  const own = seconds >= (beats[index] as number) ? progress(frame, (beats[index] as number) * FPS, 14, easeInOut) : 0;
  const next = beats[index + 1];
  const later = next !== undefined && seconds >= next ? progress(frame, next * FPS, 14, easeInOut) : 0;
  return own * (1 - later);
};

/**
 * The band along the bottom of a scene: one short readout and a two-line note.
 * Shared by four of the five scenes so the eye knows where the running
 * commentary lives.
 */
function StaffBand({
  readout,
  note,
  tone,
  top = 532,
  height = 64,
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
      {/* 26 characters at 22px mono is the ceiling before the note's column. */}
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
        y={top + 24}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A tick or a cross, drawn rather than typed. */
function StaffMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 7},${y} ${x - 1},${y + 7} ${x + 8},${y - 8}`}
      fill="none"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.6} strokeLinecap="round">
      <line x1={x - 7} y1={y - 7} x2={x + 7} y2={y + 7} />
      <line x1={x + 7} y1={y - 7} x2={x - 7} y2={y + 7} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The six phases with both budgets drawn at frame 0 — they are data, not a
 * reveal — and a focus ring that walks to the two rows that actually move.
 */
interface PhaseRow {
  name: string;
  senior: number;
  staff: number;
  note: readonly string[];
}

const PHASES: readonly PhaseRow[] = [
  {
    name: 'Requirements',
    senior: 15,
    staff: 25,
    note: ['The ambiguity is the exercise,', 'not the preamble.'],
  },
  {
    name: 'Estimation',
    senior: 10,
    staff: 8,
    note: ['Still two numbers, and they', 'still decide things.'],
  },
  {
    name: 'High-level design',
    senior: 25,
    staff: 20,
    note: ['Assumed. Drawn quickly', 'and not admired.'],
  },
  {
    name: 'Deep dives',
    senior: 30,
    staff: 22,
    note: ['Fewer, deeper, and chosen', 'by consequence.'],
  },
  {
    name: 'Bottlenecks',
    senior: 15,
    staff: 10,
    note: ['Still unprompted. Still', 'yours to find.'],
  },
  {
    name: 'Consequences',
    senior: 5,
    staff: 15,
    note: ['Migration, ownership, operations.', 'This is the answer.'],
  },
];

const ROW_H = 54;
const ROW_GAP = 10;
const ROWS_TOP = stackTop(PHASES.length, ROW_H, ROW_GAP);
const BAR_X = 300;
const PX_PER_PCT = 14;

const BUDGET_BEATS = [0, 5.6, 11.6, 18.0] as const;
/** Which row the ring sits on for each beat; -1 is no ring. */
const BUDGET_RING_ROW = [-1, -1, 0, 5] as const;

const BUDGET_BAND = [
  {
    readout: 'same six phases',
    note: ['The order is the order. Nothing about the', 'method is different at this level.'],
  },
  {
    readout: 'the budget moves',
    note: ['Two of the six move a long way, and the', 'other four shrink to pay for them.'],
  },
  {
    readout: '15% -> 25%',
    note: ['An unscoped prompt is the exercise, so', 'scoping it out loud is the first answer.'],
  },
  {
    readout: '5% -> 15%',
    note: ['Who operates it, what happens to the six', 'systems it replaces, who owns the date.'],
  },
] as const;

function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = staffActive(seconds, BUDGET_BEATS);
  const band = BUDGET_BAND[active] as (typeof BUDGET_BAND)[number];
  const deltas = staffBeat(frame, 5.6, 0.4);
  const ringRow = BUDGET_RING_ROW[active] as number;
  const ringOpacity = active >= 2 ? progress(frame, (BUDGET_BEATS[active] as number) * FPS, 14, easeInOut) : 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the forty-five minutes go'}
      </Label>

      {/* Legend, so the two bars never need a per-row key. */}
      <rect x={BAR_X} y={108} width={16} height={14} rx={3} fill={withAlpha(palette.textMuted, 0.75)} />
      <Label x={BAR_X + 24} y={116} size={15} color={palette.textMuted} anchor="start">
        {'Senior round'}
      </Label>
      <rect x={BAR_X + 148} y={108} width={16} height={14} rx={3} fill={palette.accent} />
      <Label x={BAR_X + 172} y={116} size={15} color={palette.accent} anchor="start">
        {'Staff round'}
      </Label>
      <Label x={820} y={116} size={15} color={palette.textMuted} anchor="start">
        {'Why it moves'}
      </Label>

      {PHASES.map((phase, i) => {
        const top = ROWS_TOP + i * (ROW_H + ROW_GAP);
        const grew = phase.staff > phase.senior;
        const seniorEnd = BAR_X + phase.senior * PX_PER_PCT;
        const staffEnd = BAR_X + phase.staff * PX_PER_PCT;
        const lit = i === ringRow ? ringOpacity : 0;
        return (
          <g key={phase.name}>
            <rect
              x={CONTENT.left - 8}
              y={top - 5}
              width={CONTENT.right - CONTENT.left + 16}
              height={ROW_H + 10}
              rx={10}
              fill={lit > 0 ? withAlpha(palette.accent, 0.1 * lit) : 'none'}
              stroke={palette.accent}
              strokeWidth={2}
              opacity={lit * 0.9}
            />
            {/* 'High-level design' is the longest name and ends near x=230. */}
            <Label x={CONTENT.left} y={top + ROW_H / 2} size={18} color={palette.text} anchor="start">
              {phase.name}
            </Label>

            <rect x={BAR_X} y={top + 8} width={phase.senior * PX_PER_PCT} height={15} rx={4} fill={withAlpha(palette.textMuted, 0.75)} />
            <text x={seniorEnd + 9} y={top + 20} fontSize={14} fill={palette.textMuted} style={{ fontFamily: MONO_STACK }}>
              {`${phase.senior}%`}
            </text>

            <rect x={BAR_X} y={top + 31} width={phase.staff * PX_PER_PCT} height={15} rx={4} fill={palette.accent} />
            <text x={staffEnd + 9} y={top + 43} fontSize={14} fontWeight={700} fill={palette.accent} style={{ fontFamily: MONO_STACK }}>
              {`${phase.staff}%`}
            </text>

            <g opacity={deltas}>
              <polygon
                points={
                  grew
                    ? `776,${top + 34} 786,${top + 20} 796,${top + 34}`
                    : `776,${top + 22} 786,${top + 36} 796,${top + 22}`
                }
                fill={grew ? palette.accent : palette.textMuted}
              />
            </g>

            <Caption
              x={820}
              y={top + 18}
              lines={[...phase.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <StaffBand readout={band.readout} note={band.note} tone={palette.accent} top={530} height={66} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One box, opened three levels. All three cards are on screen from frame 0 at
 * reduced emphasis; the cues take each to the foreground in turn. The weak
 * answer sits in the band the whole time, which is the point being made.
 */
const DEPTH_CARDS = [
  {
    level: '1',
    top: 132,
    height: 104,
    at: 6.0,
    title: 'It reads a queue and calls the provider',
    note: ['Failures go to a dead letter queue and the send is retried.'],
  },
  {
    level: '2',
    top: 250,
    height: 112,
    at: 11.6,
    title: 'The token bucket is keyed per tenant',
    note: [
      'Per worker, one noisy sender consumes the shared quota.',
      'The retry needs jitter, for the usual reason.',
    ],
  },
  {
    level: '3',
    top: 376,
    height: 132,
    at: 17.2,
    title: 'A 429 is throttling or a spend cap',
    note: [
      'Back off and retry, or stop and page someone: the retry budget',
      'is per provider per error class. And a retried SMS may already',
      'have sent, so the deduplication key is made before attempt one.',
    ],
  },
] as const;

function DepthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const weak = staffBeat(frame, 24.0, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three levels down on the box they pick'}
      </Label>

      <Queue x={164} y={190} width={168} height={54} filled={3} label="Send queue" />
      <Arrow from={{ x: 164, y: 248 }} to={{ x: 164, y: 292 }} progress={1} color={palette.queue} width={2.2} />
      <Server
        x={164}
        y={348}
        width={196}
        height={88}
        label="Delivery worker"
        sublabel="one box on the board"
        highlight={0.8}
      />

      {DEPTH_CARDS.map((card) => {
        const emphasis = staffBeat(frame, card.at, 0.42);
        const cy = card.top + card.height / 2;
        return (
          <g key={card.level}>
            <Arrow
              from={{ x: 266, y: 348 }}
              to={{ x: 386, y: cy }}
              curve={cy < 348 ? -10 : 10}
              progress={1}
              color={palette.border}
              width={1.6}
              opacity={emphasis}
            />
            <g opacity={emphasis}>
              <rect
                x={392}
                y={card.top}
                width={CONTENT.right - 392}
                height={card.height}
                rx={12}
                fill={palette.surface}
                stroke={seconds >= card.at ? palette.accent : palette.border}
                strokeWidth={seconds >= card.at ? 2 : 1.4}
              />
              <circle cx={428} cy={card.top + 36} r={18} fill={withAlpha(palette.accent, 0.22)} stroke={palette.accent} strokeWidth={1.6} />
              <text
                x={428}
                y={card.top + 42}
                fontSize={19}
                fontWeight={700}
                textAnchor="middle"
                fill={palette.accent}
                style={{ fontFamily: MONO_STACK }}
              >
                {card.level}
              </text>
              {/* 752px of card at 20px takes about 68 characters. */}
              <Label x={466} y={card.top + 38} size={20} weight={650} color={palette.text} anchor="start">
                {card.title}
              </Label>
              <Caption
                x={466}
                y={card.top + 68}
                lines={[...card.note]}
                size={15.5}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          </g>
        );
      })}

      <g opacity={weak}>
        <StaffBand
          readout="same at all three"
          note={['"We would add retries with exponential backoff"', 'is true at level one and at level three.']}
          tone={palette.danger}
          top={524}
          height={72}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three moves and the failure they prevent. Every card is complete at frame 0;
 * the ring walks and the verdict panel takes the foreground last.
 */
const DRIVE_CARDS = [
  {
    key: 'agenda',
    title: ['Declare the agenda'],
    quote: [
      '"I have the shape. The two',
      'things worth the remaining',
      'time are the preference store',
      'and what happens to the six',
      'senders that exist today. I am',
      'going to start with preferences."',
    ],
  },
  {
    key: 'detour',
    title: ['Price the detour'],
    quote: [
      '"I can do the templating',
      'pipeline. It is about five',
      'minutes of this, and it costs',
      'us the migration discussion,',
      'which I think is the more',
      'interesting half. Your call."',
    ],
  },
  {
    key: 'exit',
    title: ['Close each phase'],
    quote: [
      '"That is the data model. It is',
      'wrong if a user can have',
      'per-channel preferences per',
      'product, which I have assumed',
      'they cannot. Say so now and I',
      'will redo the partition key."',
    ],
  },
] as const;

const DRIVE_BEATS = [0, 5.6, 11.6] as const;

const DRIVE_BAND = [
  {
    readout: 'you set the agenda',
    note: ['At every moment you have said what the', 'next stretch of the round is for.'],
  },
  {
    readout: 'three sentences',
    note: ['None of them is longer than one breath,', 'and each one costs you nothing to say.'],
  },
  {
    readout: 'the quiet failure',
    note: ['Good answers, in order, accurately — and', 'not one decision that was yours.'],
  },
] as const;

function DrivingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = staffActive(seconds, DRIVE_BEATS);
  const band = DRIVE_BAND[active] as (typeof DRIVE_BAND)[number];
  const verdict = staffBeat(frame, 11.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Driving the round rather than answering it'}
      </Label>

      {DRIVE_CARDS.map((card, i) => {
        const x = CONTENT.left + i * 388;
        const lit = staffRing(seconds, frame, [0.6, 5.6, 8.6], i);
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={118}
              width={376}
              height={220}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={113}
              width={386}
              height={230}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={lit * 0.9}
            />
            <rect x={x} y={118} width={376} height={4} rx={2} fill={palette.route} />
            {/* 332px of card at 21px takes about 29 characters. */}
            <Caption
              x={x + 22}
              y={158}
              lines={[...card.title]}
              size={21}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
            <Caption
              x={x + 22}
              y={196}
              lines={[...card.quote]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={358}
          width={CONTENT.right - CONTENT.left}
          height={138}
          rx={12}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <StaffMark x={110} y={400} ok={false} color={palette.danger} />
        <Label x={146} y={402} size={25} weight={650} color={palette.text} anchor="start">
          {'Answered everything. Decided nothing.'}
        </Label>
        <Caption
          x={146}
          y={440}
          lines={[
            'The interviewer leaves with good answers and no evidence of judgement,',
            'because every decision in the round was theirs to make.',
          ]}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <StaffBand readout={band.readout} note={band.note} tone={palette.accent} top={522} height={74} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The three consequences, all drawn at frame 0, and the four words that stand
 * in for the hardest of them.
 */
const CONSEQUENCES = [
  {
    key: 'pager',
    title: ['Who carries the pager'],
    note: [
      'Six teams using one platform',
      'means one rotation. Say whose,',
      'what wakes them, and that',
      '"delivered" and "accepted for',
      'delivery" need different numbers.',
    ],
  },
  {
    key: 'six',
    title: ['What happens to the six'],
    note: [
      'Which team goes first, what the',
      'facade is, which number says the',
      'migration is moving, and who',
      'owns the decommission date.',
    ],
  },
  {
    key: 'decline',
    title: ['What you are declining'],
    note: [
      'Not the in-app inbox, and not',
      "marketing's campaign tool: a",
      'different product with its own',
      'compliance surface, and merging',
      'them is a two-year project.',
    ],
  },
] as const;

const CONSEQUENCE_BEATS = [0, 6.0, 12.0] as const;

const CONSEQUENCE_BAND = [
  {
    readout: 'unprompted',
    note: ['Nobody asks for these. Bringing them up', 'is most of the difference between rounds.'],
  },
  {
    readout: 'four words',
    note: ['"And then teams migrate to it" is the', 'whole problem, stated as if it were done.'],
  },
  {
    readout: 'a seventh sender',
    note: ['A platform that does not retire the six', 'is worse than the six you started with.'],
  },
] as const;

function ConsequenceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = staffActive(seconds, CONSEQUENCE_BEATS);
  const band = CONSEQUENCE_BAND[active] as (typeof CONSEQUENCE_BAND)[number];
  const quote = staffBeat(frame, 6.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The consequences nobody asked about'}
      </Label>

      {CONSEQUENCES.map((card, i) => {
        const x = CONTENT.left + i * 388;
        const lit = staffRing(seconds, frame, [0.6, 6.0, 12.0], i);
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={112}
              width={376}
              height={226}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={107}
              width={386}
              height={236}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={lit * 0.9}
            />
            {/* 332px at 21px is about 29 characters; these titles are 21-23. */}
            <Caption
              x={x + 22}
              y={152}
              lines={[...card.title]}
              size={21}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
            <Caption
              x={x + 22}
              y={190}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <g opacity={quote}>
        <rect
          x={CONTENT.left}
          y={360}
          width={CONTENT.right - CONTENT.left}
          height={110}
          rx={12}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <StaffMark x={110} y={402} ok={false} color={palette.danger} />
        <Label x={146} y={404} size={27} weight={650} color={palette.text} anchor="start">
          {'"And then teams migrate to it."'}
        </Label>
        <Label x={146} y={440} size={17} color={palette.textMuted} anchor="start">
          {'The whole problem, in four words, stated as if it had already happened.'}
        </Label>
      </g>

      <StaffBand readout={band.readout} note={band.note} tone={palette.accent} top={500} height={82} />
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
        {'About every box on the board'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'What did I decide, and who lives with it?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Assume the design works. Everyone in this room can produce one that does.',
          'The round is spent on what it cost and who has to operate it.',
        ]}
        size={23}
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

export default function StaffDesignRound() {
  return (
    <LessonVideo title={title} eyebrow="Staff Interview Craft" cues={cues}>
      <Scene from={2.4} durationInSeconds={26} name="budget">
        <BudgetScene />
      </Scene>

      <Scene from={28.4} durationInSeconds={29.2} name="depth">
        <DepthScene />
      </Scene>

      <Scene from={57.6} durationInSeconds={17.6} name="driving">
        <DrivingScene />
      </Scene>

      <Scene from={75.2} durationInSeconds={18} name="consequences">
        <ConsequenceScene />
      </Scene>

      <Scene from={93.2} durationInSeconds={6.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
