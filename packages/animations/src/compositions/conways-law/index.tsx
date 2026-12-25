import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = "Conway's Law in Practice";
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from the first frame at
 *  `rest`, never faded in from nothing. */
const conwayBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const conwayActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band along the bottom of a scene: one short readout
 *  and a two-line note, in the same place in every scene. */
function ConwayBand({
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
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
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

/* ------------------------------------------------------------------ scene 1
 * One picture across five beats: the communication structure on top, the
 * architecture underneath, and the three consequences of the gap between them.
 * Everything is drawn at frame 0 — the three consequence cards at reduced
 * emphasis — so the frame is complete before any cue lands.
 */
const TEAM_COLUMNS = [
  { id: 'ledger', name: 'Ledger', place: 'London', service: 'Ledger service' },
  { id: 'gateway', name: 'Gateway', place: 'London', service: 'Authorisation API' },
  { id: 'risk', name: 'Risk', place: 'Singapore', service: 'Fraud scoring' },
] as const;

const COLUMN_X = [268, 640, 1012] as const;
const PLATE_Y = 128;
const SERVICE_Y = 268;

const GAP_CONSEQUENCES = [
  {
    key: 'contract',
    at: 11.6,
    title: 'No error contract',
    note: [
      'Which failures are retryable',
      'was never written down, so the',
      'caller retries a 400 three times.',
    ],
  },
  {
    key: 'timeout',
    at: 17.2,
    title: 'Timeout is a guess',
    note: [
      'A round number, not a value from',
      'the callee\u2019s latency. Either under',
      'its p99, or holding your threads.',
    ],
  },
  {
    key: 'objective',
    at: 23.2,
    title: 'No objective for the path',
    note: [
      'Each side owns its own number.',
      'Both can sit inside budget while',
      'the path through them does not.',
    ],
  },
] as const;

const GAP_BEATS = [0, 5.6, 11.6, 17.2, 23.2] as const;

/** What the crossing call is annotated with at each beat. The diagram changes
 *  with the argument rather than holding one caption through all five. */
const CROSSING_LABEL = [
  'every authorisation',
  '250 ms budget',
  'retried 3\u00d7 on any error',
  'timeout 1000 ms, p99 unknown',
  'no owner for this path',
] as const;

const GAP_READOUT = [
  {
    readout: 'who talks to whom',
    note: ['The top row is the communication structure.', 'The bottom row is what it produced.'],
  },
  {
    readout: '250 ms, every auth',
    note: ['One synchronous call across a boundary', 'between two teams that have never met.'],
  },
  {
    readout: 'retries a 400',
    note: ['Asking which errors are retryable would', 'have meant an introduction first.'],
  },
  {
    readout: 'timeout: 1000 ms',
    note: ['A round number chosen without the', 'latency distribution it should come from.'],
  },
  {
    readout: 'both inside budget',
    note: ['Five incidents, two quarters missed,', 'and no single owner for the path.'],
  },
] as const;

/** A relationship between two teams, drawn above the plates: a line with a
 *  literal break in it where there is no path, which the label names. */
function ConwayLink({
  fromX,
  toX,
  y,
  label,
  broken,
  tone,
  opacity = 1,
}: {
  fromX: number;
  toX: number;
  y: number;
  label: string;
  broken: boolean;
  tone: string;
  opacity?: number;
}) {
  const palette = usePalette();
  const mid = (fromX + toX) / 2;
  const half = broken ? 44 : 0;
  return (
    <g opacity={opacity}>
      <line x1={fromX} y1={y} x2={mid - half} y2={y} stroke={tone} strokeWidth={2.2} />
      <line x1={mid + half} y1={y} x2={toX} y2={y} stroke={tone} strokeWidth={2.2} />
      {broken ? (
        <g stroke={tone} strokeWidth={2.4} strokeLinecap="round">
          <line x1={mid - 9} y1={y - 9} x2={mid + 9} y2={y + 9} />
          <line x1={mid + 9} y1={y - 9} x2={mid - 9} y2={y + 9} />
        </g>
      ) : null}
      <rect
        x={mid - (broken ? 102 : 74)}
        y={y - 44}
        width={broken ? 204 : 148}
        height={26}
        rx={6}
        fill={palette.bg}
      />
      <Label x={mid} y={y - 31} size={16} color={tone} weight={600}>
        {label}
      </Label>
    </g>
  );
}

function GapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = conwayActive(seconds, GAP_BEATS);
  const band = GAP_READOUT[active] as (typeof GAP_READOUT)[number];
  const crossing = conwayBeat(frame, 5.6, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The communication structure, and what it produced'}
      </Label>

      {/* ---- the relationships, above the team plates ---- */}
      <ConwayLink
        fromX={COLUMN_X[0] + 92}
        toX={COLUMN_X[1] - 92}
        y={PLATE_Y + 2}
        label="Weekly review"
        broken={false}
        tone={palette.ok}
      />
      <ConwayLink
        fromX={COLUMN_X[1] + 92}
        toX={COLUMN_X[2] - 92}
        y={PLATE_Y + 2}
        label="Have never met"
        broken
        tone={palette.danger}
        opacity={crossing}
      />

      {/* ---- the teams ---- */}
      {TEAM_COLUMNS.map((team, i) => {
        const x = COLUMN_X[i] as number;
        return (
          <g key={team.id}>
            <rect
              x={x - 92}
              y={PLATE_Y - 26}
              width={184}
              height={56}
              rx={9}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 15 characters at this size is the ceiling on a plate. */}
            <Label x={x} y={PLATE_Y - 7} size={21} weight={700} color={palette.text}>
              {team.name}
            </Label>
            <Label x={x} y={PLATE_Y + 16} size={15} color={palette.textMuted}>
              {team.place}
            </Label>
            <Server
              x={x}
              y={SERVICE_Y}
              width={192}
              height={72}
              label={team.service}
              highlight={team.id === 'gateway' ? 0.9 : 0}
            />
          </g>
        );
      })}

      {/* ---- the calls, below the teams ---- */}
      <Arrow
        from={{ x: (COLUMN_X[1] as number) - 100, y: SERVICE_Y }}
        to={{ x: (COLUMN_X[0] as number) + 100, y: SERVICE_Y }}
        progress={1}
        color={palette.textMuted}
        width={1.6}
        opacity={0.6}
      />
      <Arrow
        from={{ x: (COLUMN_X[1] as number) + 100, y: SERVICE_Y }}
        to={{ x: (COLUMN_X[2] as number) - 100, y: SERVICE_Y }}
        progress={1}
        color={palette.route}
        width={2.6}
      />
      {/* The retries the missing error contract produces, drawn on the call
          itself once the beat reaches them. */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M ${(COLUMN_X[1] as number) + 120 + i * 48} ${SERVICE_Y - 6} q 18 -20 36 0`}
          fill="none"
          stroke={palette.danger}
          strokeWidth={2}
          opacity={active >= 2 ? 0.85 : 0}
        />
      ))}
      {/* Sits above the call, clear of both service boxes and their sublabels.
          30 characters at 16px is the ceiling in this span. */}
      <Label
        x={(COLUMN_X[1] + COLUMN_X[2]) / 2}
        y={SERVICE_Y - 56}
        size={16}
        color={active >= 2 ? palette.danger : palette.route}
      >
        {CROSSING_LABEL[active] as string}
      </Label>

      {/* ---- the three consequences, held from the first frame ---- */}
      {GAP_CONSEQUENCES.map((card, i) => {
        const x = CONTENT.left + i * 384;
        const emphasis = conwayBeat(frame, card.at, 0.42);
        return (
          <g key={card.key} opacity={emphasis}>
            <rect
              x={x}
              y={336}
              width={352}
              height={174}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={336} width={352} height={4} rx={2} fill={palette.danger} />
            {/* 24 characters at 20px is the ceiling inside this card. */}
            <Label x={x + 20} y={372} size={20} weight={650} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 20}
              y={404}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <ConwayBand readout={band.readout} note={band.note} tone={palette.route} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Five tells and the organisational fact each implies. The complete set is on
 * screen from frame 0; the cue moves a focus ring down it.
 */
const TELLS = [
  {
    key: 'mapper',
    tell: 'A mapper between two services',
    fact: 'Two teams could not converge on one model',
  },
  {
    key: 'styles',
    tell: 'Two API styles in one product',
    fact: 'Two teams and no interface forum',
  },
  {
    key: 'named',
    tell: 'A service named after a team',
    fact: 'Boundary drawn around people, not data',
  },
  {
    key: 'twice',
    tell: 'The same logic implemented twice',
    fact: 'Neither team could wait for the other',
  },
  {
    key: 'unowned',
    tell: 'Everyone touches it, nobody owns it',
    fact: 'The organisation has no answer at all',
  },
] as const;

const TELL_BEATS = [0, 6.0, 11.6] as const;
/** Which rows the ring covers at each beat: one, then the pair, then the last. */
const TELL_FOCUS: readonly (readonly number[])[] = [[0], [1, 2], [3, 4]];

function TellsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = conwayActive(seconds, TELL_BEATS);
  const focused = TELL_FOCUS[active] as readonly number[];
  const rowTop = 136;
  const rowHeight = 74;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Reading the architecture backwards'}
      </Label>

      <Label x={CONTENT.left + 24} y={112} size={16} color={palette.textMuted} anchor="start">
        {'What you find in the system'}
      </Label>
      <Label x={CONTENT.right - 24} y={112} size={16} color={palette.textMuted} anchor="end">
        {'What it says about the organisation'}
      </Label>

      {TELLS.map((row, i) => {
        const y = rowTop + i * rowHeight;
        const ring = focused.includes(i) ? 1 : 0;
        const lift = 0.5 + 0.5 * ring;
        return (
          <g key={row.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={62}
              rx={10}
              fill={ring ? palette.surfaceAlt : palette.surface}
              stroke={ring ? palette.accent : palette.border}
              strokeWidth={ring ? 2 : 1.3}
              opacity={ring ? 0.55 + 0.45 * progress(frame, 0, 10, easeInOut) : 1}
            />
            {/* 32 characters at 19px is the ceiling before the centre column. */}
            <Label
              x={CONTENT.left + 24}
              y={y + 31}
              size={19}
              weight={600}
              color={palette.text}
              anchor="start"
              opacity={lift}
            >
              {row.tell}
            </Label>
            <Arrow
              from={{ x: CONTENT.centreX - 24, y: y + 31 }}
              to={{ x: CONTENT.centreX + 44, y: y + 31 }}
              progress={1}
              color={ring ? palette.accent : palette.textMuted}
              width={1.8}
              opacity={lift}
            />
            {/* 38 characters at 18px is the ceiling in the right column. */}
            <Label
              x={CONTENT.right - 24}
              y={y + 31}
              size={18}
              color={ring ? palette.accent : palette.textMuted}
              anchor="end"
              opacity={lift}
            >
              {row.fact}
            </Label>
          </g>
        );
      })}

      <ConwayBand
        readout="evidence, not atmosphere"
        note={[
          'Nobody builds a mapper for its own sake. It is what',
          'gets built when the negotiation is not available.',
        ]}
        tone={palette.accent}
        top={514}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * What the inverse manoeuvre needs beside what it costs. Both panels are
 * complete at frame 0; the beats move the emphasis between them.
 */
const MANOEUVRE_NEEDS = [
  'A target architecture already decided',
  'The pager moves with the people',
  'The pipeline and repository move too',
] as const;

const MANOEUVRE_COSTS = [
  'A quarter at reduced pace, learning',
  'In-flight projects cross a new boundary',
  'Roughly once a year, not twice',
] as const;

function ManoeuvreScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const needs = conwayBeat(frame, 6.0, 0.5);
  const costs = conwayBeat(frame, 11.6, 0.45);

  const panel = (
    x: number,
    panelTitle: string,
    subtitle: string,
    items: readonly string[],
    tone: string,
    opacity: number,
  ) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={122}
        width={552}
        height={372}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={2}
      />
      <rect x={x} y={122} width={552} height={5} rx={2.5} fill={tone} />
      <Label x={x + 28} y={172} size={25} weight={700} color={tone} anchor="start">
        {panelTitle}
      </Label>
      <Label x={x + 28} y={202} size={16} color={palette.textMuted} anchor="start">
        {subtitle}
      </Label>
      {items.map((item, i) => (
        <g key={item}>
          <line
            x1={x + 28}
            y1={230 + i * 78}
            x2={x + 524}
            y2={230 + i * 78}
            stroke={palette.border}
            strokeWidth={1}
          />
          <rect x={x + 28} y={252 + i * 78} width={5} height={28} rx={2.5} fill={tone} />
          {/* 40 characters at 19px is the ceiling inside this panel. */}
          <Label
            x={x + 46}
            y={268 + i * 78}
            size={19}
            color={palette.text}
            anchor="start"
            weight={550}
          >
            {item}
          </Label>
        </g>
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Architecture first, then the teams that imply it'}
      </Label>

      {panel(
        64,
        'What it needs',
        'without these, only the chart changes',
        MANOEUVRE_NEEDS,
        palette.ok,
        needs,
      )}
      {panel(
        664,
        'What it costs',
        'state this to whoever approves it',
        MANOEUVRE_COSTS,
        palette.warn,
        costs,
      )}

      <ConwayBand
        readout="pick one to live in"
        note={[
          'A reorganisation without a target architecture',
          'produces a different accidental one.',
        ]}
        tone={palette.warn}
        top={514}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The five moves available without a reorganisation. All five cards are drawn
 * at frame 0; the cue moves a focus ring along them.
 */
const MOVES = [
  {
    key: 'owner',
    title: ['Give it an owner'],
    note: ['An arbitrary owner beats', 'none: the alert now pages', 'somebody who can act.'],
    limit: ['Does not fix', 'the wrong owner.'],
    cost: 'one decision',
  },
  {
    key: 'contract',
    title: ['Write the', 'contract'],
    note: ['A versioned schema, named', 'retryable errors, contract', 'tests in both pipelines.'],
    limit: ['Does not create', 'the relationship.'],
    cost: 'two sprints',
  },
  {
    key: 'mapping',
    title: ['Own the mapping'],
    note: ['An anti-corruption layer', 'is real architecture. Nine', 'unowned patches are not.'],
    limit: ['Does not merge', 'the two models.'],
    cost: 'one team',
  },
  {
    key: 'path',
    title: ['Build one path'],
    note: ['One shared rotation, or', 'one standing review where', 'interfaces get decided.'],
    limit: ['Decays the week', 'attention moves on.'],
    cost: 'one quarter',
  },
  {
    key: 'price',
    title: ['Price the gap'],
    note: ['Four of six incidents, 60%', 'of the error budget, one', 'owner for two sprints.'],
    limit: ['Buys funding,', 'not a boundary.'],
    cost: 'a case, not a complaint',
  },
] as const;

const MOVE_BEATS = [0, 6.0, 11.6] as const;
const MOVE_FOCUS: readonly (readonly number[])[] = [[0], [0, 1], [2, 3, 4]];

function MovesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = conwayActive(seconds, MOVE_BEATS);
  const focused = MOVE_FOCUS[active] as readonly number[];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When you can change the system but not the organisation'}
      </Label>

      {MOVES.map((move, i) => {
        const x = CONTENT.left + i * 227;
        const ring = focused.includes(i);
        const lift = ring ? 1 : 0.52;
        return (
          <g key={move.key}>
            <rect
              x={x}
              y={110}
              width={211}
              height={382}
              rx={11}
              fill={ring ? palette.surfaceAlt : palette.surface}
              stroke={ring ? palette.accent : palette.border}
              strokeWidth={ring ? 2 : 1.3}
            />
            <rect
              x={x}
              y={110}
              width={211}
              height={4}
              rx={2}
              fill={ring ? palette.accent : palette.border}
            />
            <text
              x={x + 18}
              y={148}
              fontSize={15}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i + 1)}
            </text>
            {/* 17 characters at 20px is the ceiling on a card this wide. */}
            <Caption
              x={x + 18}
              y={186}
              lines={[...move.title]}
              size={20}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
              opacity={lift}
            />
            <Caption
              x={x + 18}
              y={move.title.length > 1 ? 264 : 240}
              lines={[...move.note]}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
              opacity={lift}
            />
            {/* 20 characters at 14px is the ceiling on a card this wide. */}
            <Caption
              x={x + 18}
              y={move.title.length > 1 ? 352 : 328}
              lines={[...move.limit]}
              size={14}
              anchor="start"
              color={palette.warn}
              lineHeight={1.6}
              opacity={lift * 0.9}
            />
            <line
              x1={x + 18}
              y1={424}
              x2={x + 193}
              y2={424}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 23 characters at 13px mono is the ceiling for the cost line. */}
            <text
              x={x + 18}
              y={454}
              fontSize={13}
              fill={ring ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
              opacity={lift}
            >
              {move.cost}
            </text>
          </g>
        );
      })}

      <ConwayBand
        readout="cheapest first"
        note={[
          'None of these is as strong as moving the boundary.',
          'All of them are available on a Monday morning.',
        ]}
        tone={palette.accent}
        top={514}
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
      <Label x={CONTENT.centreX} y={232} size={FONT.heading} color={palette.textMuted}>
        {'In the next design review'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={286}
        lines={['Which boundary here needs two teams', 'to talk weekly?']}
        size={38}
        color={palette.text}
        lineHeight={1.3}
      />
      <Caption
        x={CONTENT.centreX}
        y={396}
        lines={[
          'And do those two teams talk weekly? If not, you have found',
          'the part of this design that will not survive the organisation.',
        ]}
        size={23}
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={462}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ConwaysLaw() {
  return (
    <LessonVideo title={title} eyebrow="Organisational Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={30} name="the-gap">
        <GapScene />
      </Scene>

      <Scene from={32.4} durationInSeconds={18} name="tells">
        <TellsScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={16} name="manoeuvre">
        <ManoeuvreScene />
      </Scene>

      <Scene from={66.4} durationInSeconds={18} name="moves">
        <MovesScene />
      </Scene>

      <Scene from={84.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
