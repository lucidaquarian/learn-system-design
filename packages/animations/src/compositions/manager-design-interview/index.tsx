import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'The Engineering Manager Design Interview';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const emBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const emActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A tick or a cross, drawn rather than typed. */
function EmMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 7},${y} ${x - 1},${y + 7} ${x + 8},${y - 8}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/** The band along the bottom of a scene: one readout and a two-line note. */
function EmBand({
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
      {/* The note's second baseline is at top + 49.5, so two lines need height 60 at least. */}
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
 * The same prompt, two sets of questions. Both columns are complete at frame
 * 0; the cue moves a ring down the rows.
 */
const SCORED = [
  ['Does the design work?', 'Does it get built, by whom, in what order?'],
  ['Which mechanism, and why?', 'Which boundaries, because they become teams.'],
  ['What breaks under load?', 'What happens when hiring is three months late.'],
  ['What is out of scope?', 'What you buy, defer and decline, and the cost.'],
  ['How deep can you go?', 'Where you go deep, and where you stay out.'],
] as const;

const SCORED_BEATS = [0, 6.0, 12.0] as const;
const SCORED_RING: readonly (readonly number[])[] = [[], [0, 1], [4]];

const SCORED_BAND = [
  {
    readout: 'the same prompt',
    note: ['Two engineers, twelve months, hiring up to', 'eight. Build us a payments platform.'],
  },
  {
    readout: 'does it get built',
    note: ['The design is still required. It is the', 'means here, not the thing being examined.'],
  },
  {
    readout: 'two ways to fail',
    note: ['No technical content and you cannot tell', 'when a report is wrong. Too much, and you', 'are doing their job.'],
  },
] as const;

function ScoredScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, SCORED_BEATS);
  const band = SCORED_BAND[active] as (typeof SCORED_BAND)[number];
  const lit = SCORED_RING[active] as readonly number[];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The same prompt, a different set of questions'}
      </Label>

      <Label x={CONTENT.left + 24} y={116} size={16} weight={650} color={palette.textMuted} anchor="start">
        {'The staff round asks'}
      </Label>
      <Label x={684} y={116} size={16} weight={650} color={palette.accent} anchor="start">
        {'The manager round asks'}
      </Label>

      {SCORED.map(([staff, manager], i) => {
        const top = 140 + i * 72;
        const ring = lit.includes(i) ? progress(frame, (SCORED_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={staff}>
            <rect
              x={CONTENT.left}
              y={top}
              width={572}
              height={62}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={660}
              y={top}
              width={556}
              height={62}
              rx={10}
              fill={withAlpha(palette.accent, 0.07)}
              stroke={ring > 0.3 ? palette.accent : palette.border}
              strokeWidth={ring > 0.3 ? 2 : 1.4}
            />
            {/* 532px at 18px takes about 54 characters. */}
            <Label x={CONTENT.left + 24} y={top + 31} size={18} color={palette.textMuted} anchor="start">
              {staff}
            </Label>
            <Label x={684} y={top + 31} size={18} color={palette.text} anchor="start">
              {manager}
            </Label>
          </g>
        );
      })}

      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={514} height={82} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Both splits drawn at frame 0, so the comparison is the picture. The cue
 * moves the emphasis to the one that survives a rotation.
 */
interface ServiceRow {
  name: string;
  engineers: number;
  rota: string;
  ok: boolean;
  note?: string;
}

const THREE_WAY: readonly ServiceRow[] = [
  { name: 'Gateway and adapters', engineers: 3, rota: 'one week in three', ok: false },
  { name: 'Ledger', engineers: 3, rota: 'one week in three', ok: false },
  { name: 'Payouts', engineers: 2, rota: 'not a rotation', ok: false },
];

const TWO_WAY: readonly ServiceRow[] = [
  {
    name: 'Gateway and adapters',
    engineers: 4,
    rota: 'one week in four',
    ok: true,
    note: 'The provider adapters live with the gateway.',
  },
  {
    name: 'Ledger, payouts inside',
    engineers: 4,
    rota: 'one week in four',
    ok: true,
    note: 'Split it out at twelve engineers, not before.',
  },
];

function SplitPanel({
  x,
  title: panelTitle,
  rows,
  tone,
  emphasis,
  rowTop,
  rowGap,
}: {
  x: number;
  title: string;
  rows: readonly ServiceRow[];
  tone: string;
  emphasis: number;
  rowTop: number;
  rowGap: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={emphasis}>
      <rect
        x={x}
        y={104}
        width={556}
        height={296}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + 24} y={136} size={20} weight={700} color={tone} anchor="start">
        {panelTitle}
      </Label>
      {rows.map((row, i) => {
        const top = rowTop + i * rowGap;
        return (
          <g key={row.name}>
            <rect
              x={x + 16}
              y={top}
              width={524}
              height={rowGap - 12}
              rx={9}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 320px at 18px takes about 33 characters. */}
            <Label x={x + 34} y={top + 26} size={18} weight={650} color={palette.text} anchor="start">
              {row.name}
            </Label>
            {Array.from({ length: row.engineers }).map((_, j) => (
              <circle key={j} cx={x + 42 + j * 22} cy={top + 54} r={7} fill={tone} />
            ))}
            <EmMark x={x + 376} y={top + 30} ok={row.ok} color={row.ok ? palette.ok : palette.danger} />
            <Label x={x + 396} y={top + 32} size={15} color={palette.textMuted} anchor="start">
              {row.rota}
            </Label>
            {row.note ? (
              /* 490px at 15px takes about 50 characters. */
              <Label x={x + 34} y={top + 84} size={15} color={palette.textMuted} anchor="start">
                {row.note}
              </Label>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

const SPLIT_BEATS = [0, 6.0, 12.0] as const;

const SPLIT_BAND = [
  {
    readout: 'three ways',
    note: ['Gateway, ledger, payouts. Nothing is wrong', 'with it as a technical split.'],
  },
  {
    readout: 'eight people',
    note: ['A rotation of three is one week on in every', 'three, and a rotation of two is not one.'],
  },
  {
    readout: 'two boundaries',
    note: ['Payouts lives inside the ledger service', 'until there are twelve engineers.'],
  },
] as const;

function SplitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, SPLIT_BEATS);
  const band = SPLIT_BAND[active] as (typeof SPLIT_BAND)[number];
  const twoWay = emBeat(frame, 12.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The boundaries you draw become the teams'}
      </Label>

      <SplitPanel
        x={CONTENT.left}
        title="Three services, eight engineers"
        rows={THREE_WAY}
        tone={palette.textMuted}
        emphasis={1}
        rowTop={156}
        rowGap={82}
      />
      <SplitPanel
        x={660}
        title="Two services, eight engineers"
        rows={TWO_WAY}
        tone={palette.accent}
        emphasis={twoWay}
        rowTop={168}
        rowGap={112}
      />

      <rect
        x={CONTENT.left}
        y={420}
        width={CONTENT.right - CONTENT.left}
        height={78}
        rx={12}
        fill={withAlpha(palette.accent, 0.08)}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + 28} y={450} size={19} weight={650} color={palette.accent} anchor="start">
        {'The move, in miniature'}
      </Label>
      <Label x={CONTENT.left + 28} y={478} size={17} color={palette.textMuted} anchor="start">
        {'A technically worse split, chosen for a reason that is about people, and said out loud.'}
      </Label>

      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={514} height={76} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One chart across three beats. Every bar is drawn at frame 0 — the plan is
 * the picture — and the cues move the emphasis onto the ramp and the total.
 */
const TIMELINE_X = 300;
const MONTH_W = (1180 - TIMELINE_X) / 12;
const RAMP_MONTHS = 2;

const HIRES = [
  { label: 'Hire 1, month 2', start: 2 },
  { label: 'Hire 2, month 3', start: 3 },
  { label: 'Hire 3, month 5', start: 5 },
  { label: 'Hire 4, month 6', start: 6 },
  { label: 'Hire 5, month 8', start: 8 },
  { label: 'Hire 6, month 9', start: 9 },
] as const;

const CAPACITY_BEATS = [0, 6.0, 12.0] as const;

const CAPACITY_BAND = [
  {
    readout: '8 x 12 = 96',
    note: ['The arithmetic everybody does, and the', 'number no plan has ever delivered.'],
  },
  {
    readout: 'six weeks negative',
    note: ['A new engineer consumes a mentor, a', 'reviewer and an onboarding backlog first.'],
  },
  {
    readout: 'about 42',
    note: ['And only eight of those exist before month', 'four, which decides what goes first.'],
  },
] as const;

function CapacityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, CAPACITY_BEATS);
  const band = CAPACITY_BAND[active] as (typeof CAPACITY_BAND)[number];
  const ramp = emBeat(frame, 6.0, 0.4);
  const total = emBeat(frame, 12.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'What twelve months of hiring is actually worth'}
      </Label>

      {/* month axis */}
      {Array.from({ length: 13 }).map((_, m) => (
        <g key={m}>
          <line
            x1={TIMELINE_X + m * MONTH_W}
            y1={122}
            x2={TIMELINE_X + m * MONTH_W}
            y2={420}
            stroke={palette.grid}
            strokeWidth={1}
          />
          {m < 12 ? (
            <text
              x={TIMELINE_X + m * MONTH_W + MONTH_W / 2}
              y={114}
              fontSize={13}
              textAnchor="middle"
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {m + 1}
            </text>
          ) : null}
        </g>
      ))}

      {/* the two engineers who are already here */}
      <Label x={CONTENT.left} y={147} size={15} color={palette.text} anchor="start">
        {'Already here, x2'}
      </Label>
      <rect
        x={TIMELINE_X}
        y={134}
        width={12 * MONTH_W}
        height={26}
        rx={5}
        fill={withAlpha(palette.accent, 0.42)}
        stroke={palette.accent}
        strokeWidth={1.4}
      />

      {HIRES.map((hire, i) => {
        const top = 176 + i * 40;
        const rampX = TIMELINE_X + hire.start * MONTH_W;
        const productiveX = rampX + RAMP_MONTHS * MONTH_W;
        return (
          <g key={hire.label}>
            {/* 236px at 15px takes about 29 characters. */}
            <Label x={CONTENT.left} y={top + 13} size={15} color={palette.textMuted} anchor="start">
              {hire.label}
            </Label>
            <g opacity={ramp}>
              <rect
                x={rampX}
                y={top}
                width={RAMP_MONTHS * MONTH_W}
                height={26}
                rx={5}
                fill={withAlpha(palette.danger, 0.22)}
                stroke={palette.danger}
                strokeWidth={1.2}
              />
            </g>
            <rect
              x={productiveX}
              y={top}
              width={TIMELINE_X + 12 * MONTH_W - productiveX}
              height={26}
              rx={5}
              fill={withAlpha(palette.accent, 0.42)}
              stroke={palette.accent}
              strokeWidth={1.4}
            />
          </g>
        );
      })}

      <g opacity={ramp}>
        <rect x={CONTENT.left} y={432} width={18} height={14} rx={3} fill={withAlpha(palette.danger, 0.22)} stroke={palette.danger} strokeWidth={1.2} />
        <Label x={CONTENT.left + 28} y={440} size={15} color={palette.textMuted} anchor="start">
          {'Ramp: net negative, about six to eight weeks'}
        </Label>
        <rect x={660} y={432} width={18} height={14} rx={3} fill={withAlpha(palette.accent, 0.42)} stroke={palette.accent} strokeWidth={1.4} />
        <Label x={688} y={440} size={15} color={palette.textMuted} anchor="start">
          {'Contributing, and paying for the next interview'}
        </Label>
      </g>

      <g opacity={total}>
        {[
          { label: 'Headcount arithmetic', value: '96', tone: palette.textMuted },
          { label: 'Effective engineer-months', value: '~42', tone: palette.accent },
          { label: 'Available before month four', value: '~8', tone: palette.warn },
        ].map((item, i) => (
          <g key={item.label}>
            <rect
              x={CONTENT.left + i * 388}
              y={454}
              width={376}
              height={72}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <text
              x={CONTENT.left + i * 388 + 24}
              y={500}
              fontSize={32}
              fontWeight={700}
              fill={item.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {item.value}
            </text>
            {/* 250px at 15px takes about 30 characters. */}
            <Label x={CONTENT.left + i * 388 + 110} y={492} size={15} color={palette.textMuted} anchor="start">
              {item.label}
            </Label>
          </g>
        ))}
      </g>

      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={538} height={62} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three decisions and their prices, all drawn at frame 0, ring walking.
 */
const NOT_BUILDING = [
  {
    key: 'buy',
    verb: 'Buy',
    thing: 'Card data and the vault',
    note: [
      'You are not buying software.',
      'You are buying a compliance',
      'programme removed from your',
      'twelve months.',
    ],
    cost: 'Costs: a per-transaction fee.',
  },
  {
    key: 'defer',
    verb: 'Defer',
    thing: 'The merchant dashboard',
    note: [
      'Real, valuable, and not on the',
      'path to the first live payment.',
      'Deferred is not declined, and',
      'saying which one matters.',
    ],
    cost: 'Costs: two quarters of support email.',
  },
  {
    key: 'decline',
    verb: 'Decline',
    thing: 'The fraud model',
    note: [
      'A different discipline, needing',
      'data you will not have for a',
      'year. The bought one will beat',
      'what eight people can build.',
    ],
    cost: 'Costs: a worse false-positive rate.',
  },
] as const;

const NOT_BEATS = [0, 6.0, 11.0] as const;

const NOT_BAND = [
  {
    readout: 'scope, not software',
    note: ['The clearest no in the system: card', 'storage is not what customers choose you for.'],
  },
  {
    readout: 'deferred, not declined',
    note: ['Two different decisions with two different', 'conversations. Say which one you mean.'],
  },
  {
    readout: 'say the price',
    note: ['Naming what each one costs is what', 'separates a decision from an opinion.'],
  },
] as const;

function NotBuildingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, NOT_BEATS);
  const band = NOT_BAND[active] as (typeof NOT_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'What you would not build'}
      </Label>

      {NOT_BUILDING.map((card, i) => {
        const x = CONTENT.left + i * 388;
        const ring = active === i ? progress(frame, (NOT_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={106}
              width={376}
              height={268}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={101}
              width={386}
              height={278}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 22} y={148} size={28} weight={700} color={palette.accent} anchor="start">
              {card.verb}
            </Label>
            {/* 332px at 18px takes about 33 characters. */}
            <Label x={x + 22} y={182} size={18} weight={650} color={palette.text} anchor="start">
              {card.thing}
            </Label>
            <line x1={x + 22} y1={200} x2={x + 354} y2={200} stroke={palette.border} strokeWidth={1} />
            <Caption
              x={x + 22}
              y={226}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
            />
            <Label x={x + 22} y={350} size={15} weight={650} color={palette.warn} anchor="start">
              {card.cost}
            </Label>
          </g>
        );
      })}

      <rect
        x={CONTENT.left}
        y={394}
        width={CONTENT.right - CONTENT.left}
        height={68}
        rx={12}
        fill={withAlpha(palette.accent, 0.08)}
        stroke={palette.accent}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={428} size={19} color={palette.text}>
        {'The strongest move in the round, and the one new managers use least.'}
      </Label>
      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={482} height={100} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Both columns of the depth boundary drawn at frame 0; the rule beneath them
 * takes the foreground on its own cue.
 */
const GO_DEEP = [
  ['The money invariant', 'Exactly-once capture, and the job that proves it.'],
  ['The tenancy boundary', 'A one-way door that hardens every month.'],
  ['What touches card data', 'Being wrong here has the company as its blast radius.'],
  ['The ledger consistency model', 'What a reader may see, and for how long.'],
] as const;

const STAY_OUT = [
  ['The web framework', 'The team will find out within a sprint.'],
  ['The queue vendor', 'Reversible, and not yours to decide.'],
  ['The retry library', 'A preference wearing an architecture costume.'],
  ['An internal endpoint schema', 'Your presence makes the choice unarguable.'],
] as const;

const DEPTH_BEATS = [0, 6.0, 12.0] as const;

const DEPTH_BAND = [
  {
    readout: 'two tells',
    note: ['Cannot describe the money invariant: not', 'technical enough. Chose the ORM: wrong job.'],
  },
  {
    readout: 'expensive and invisible',
    note: ['These are the decisions nobody will catch', 'for you, and they harden with time.'],
  },
  {
    readout: 'worse than wrong',
    note: ['Reviewing these removes a judgement call', 'from the person whose job it was.'],
  },
] as const;

function DepthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, DEPTH_BEATS);
  const band = DEPTH_BAND[active] as (typeof DEPTH_BAND)[number];
  const deep = emBeat(frame, 6.0, 0.5);
  const out = emBeat(frame, 12.0, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Where a manager goes deep, and where depth is a mistake'}
      </Label>

      {[
        { key: 'deep', x: CONTENT.left, title: 'Go deep', rows: GO_DEEP, tone: palette.ok, emphasis: deep, ok: true },
        { key: 'out', x: 660, title: 'Stay out', rows: STAY_OUT, tone: palette.danger, emphasis: out, ok: false },
      ].map((column) => (
        <g key={column.key} opacity={column.emphasis}>
          <rect
            x={column.x}
            y={104}
            width={556}
            height={280}
            rx={12}
            fill={palette.surface}
            stroke={column.tone}
            strokeWidth={1.8}
          />
          <Label x={column.x + 24} y={136} size={20} weight={700} color={column.tone} anchor="start">
            {column.title}
          </Label>
          {column.rows.map(([name, why], i) => (
            <g key={name}>
              <EmMark x={column.x + 32} y={174 + i * 52} ok={column.ok} color={column.tone} />
              {/* 470px at 17.5px takes about 54 characters. */}
              <Label x={column.x + 54} y={176 + i * 52} size={17.5} weight={650} color={palette.text} anchor="start">
                {name}
              </Label>
              <Label x={column.x + 54} y={196 + i * 52} size={14} color={palette.textMuted} anchor="start">
                {why}
              </Label>
            </g>
          ))}
        </g>
      ))}

      <rect
        x={CONTENT.left}
        y={404}
        width={CONTENT.right - CONTENT.left}
        height={72}
        rx={12}
        fill={withAlpha(palette.accent, 0.1)}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={432} size={21} weight={650} color={palette.text}>
        {'The test: would anyone else catch this error, and how long would it take them?'}
      </Label>
      <Label x={CONTENT.centreX} y={458} size={17} color={palette.textMuted}>
        {'Nobody, or a year from now, is yours. Someone, by Friday, is not.'}
      </Label>

      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={496} height={88} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * Three risks with their thresholds, all drawn at frame 0; the first takes the
 * foreground on its cue.
 */
const RISKS = [
  {
    key: 'hiring',
    risk: ['Hiring is late'],
    threshold: ['fewer than three offers', 'accepted by month four'],
    response: [
      'Payouts stays inside the ledger service permanently, and',
      'the twelve-month scope drops the merchant dashboard.',
    ],
  },
  {
    key: 'provider',
    risk: ['The provider integration', 'is deeper than it looks'],
    threshold: ['no end-to-end sandbox', 'charge by week six'],
    response: [
      'Stop and re-plan with the provider\u2019s own engineers',
      'rather than quietly absorbing it into the schedule.',
    ],
  },
  {
    key: 'compliance',
    risk: ['Compliance scoping', 'lands late'],
    threshold: ['no scoping call booked', 'by month two'],
    response: [
      'Escalate at once. It is the only item here that cannot',
      'be compressed by adding people, which is why it slips.',
    ],
  },
] as const;

const RISK_BEATS = [0, 6.0] as const;

const RISK_BAND = [
  {
    readout: 'three lines',
    note: ['Not a register. Three risks that would', 'actually sink this, each with a threshold.'],
  },
  {
    readout: 'decided in advance',
    note: ['"Hiring might be slow" is a worry.', 'A threshold with a cut attached is a decision.'],
  },
] as const;

function RiskScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = emActive(seconds, RISK_BEATS);
  const band = RISK_BAND[active] as (typeof RISK_BAND)[number];
  const first = emBeat(frame, 6.0, 0.55);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Three risks, each with a threshold and a cut'}
      </Label>

      <Label x={CONTENT.left + 22} y={116} size={15} weight={650} color={palette.textMuted} anchor="start">
        {'Risk'}
      </Label>
      <Label x={424} y={116} size={15} weight={650} color={palette.warn} anchor="start">
        {'Tripwire'}
      </Label>
      <Label x={724} y={116} size={15} weight={650} color={palette.accent} anchor="start">
        {'What I do when it trips'}
      </Label>

      {RISKS.map((row, i) => {
        const top = 134 + i * 118;
        const emphasis = i === 0 ? first : 1;
        return (
          <g key={row.key} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={top}
              width={CONTENT.right - CONTENT.left}
              height={104}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={CONTENT.left} y={top} width={4} height={104} rx={2} fill={palette.warn} />
            {/* 310px at 19px takes about 30 characters. */}
            <Caption
              x={CONTENT.left + 22}
              y={top + 42}
              lines={[...row.risk]}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.4}
            />
            <rect
              x={408}
              y={top + 20}
              width={290}
              height={64}
              rx={9}
              fill={withAlpha(palette.warn, 0.12)}
              stroke={palette.warn}
              strokeWidth={1.3}
            />
            {/* 258px at 15px mono takes about 27 characters. */}
            <Caption
              x={424}
              y={top + 44}
              lines={[...row.threshold]}
              size={15}
              anchor="start"
              color={palette.warn}
              lineHeight={1.5}
            />
            {/* 492px at 16px takes about 60 characters. */}
            <Caption
              x={724}
              y={top + 44}
              lines={[...row.response]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <EmBand readout={band.readout} note={band.note} tone={palette.accent} top={506} height={78} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Not "is this a good design?"'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={288}
        lines={['Who builds this, in what order, and what', 'happens when the hiring plan slips?']}
        size={34}
        color={palette.text}
        lineHeight={1.3}
      />
      <Label x={CONTENT.centreX} y={398} size={22} color={palette.textMuted}>
        {'If it only survives the first of those, you have interviewed for a different job.'}
      </Label>
      <rect
        x={CONTENT.centreX - 38}
        y={440}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ManagerDesignInterview() {
  return (
    <LessonVideo title={title} eyebrow="Staff Interview Craft" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="scored-differently">
        <ScoredScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={20} name="boundaries">
        <SplitScene />
      </Scene>

      <Scene from={40.4} durationInSeconds={20} name="capacity">
        <CapacityScene />
      </Scene>

      <Scene from={60.4} durationInSeconds={16} name="not-building">
        <NotBuildingScene />
      </Scene>

      <Scene from={76.4} durationInSeconds={18} name="depth-boundary">
        <DepthScene />
      </Scene>

      <Scene from={94.4} durationInSeconds={14} name="risk">
        <RiskScene />
      </Scene>

      <Scene from={108.4} durationInSeconds={7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
