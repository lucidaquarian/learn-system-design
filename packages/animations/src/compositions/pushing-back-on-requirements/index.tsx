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

export const title = 'Pushing Back on Requirements';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const pushBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const pushActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A focus ring that hands over: a later ring cancels the earlier one. */
const pushRing = (
  seconds: number,
  frame: number,
  beats: readonly number[],
  index: number,
): number => {
  const at = beats[index];
  if (at === undefined) return 0;
  const own = seconds >= at ? progress(frame, at * FPS, 14, easeInOut) : 0;
  const next = beats[index + 1];
  const later =
    next !== undefined && seconds >= next ? progress(frame, next * FPS, 14, easeInOut) : 0;
  return own * (1 - later);
};

/** The band along the bottom of a scene: one readout and a two-line note. */
function PushBand({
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
 * Three requirements, all on screen from frame 0, with the test applied to
 * each. The cues move a ring; nothing arrives.
 */
const KINDS = [
  {
    key: 'expensive',
    kind: 'Expensive',
    quote: ['"The platform must be', 'available 99.99% of', 'the time. It is in the', 'enterprise contract."'],
    breaks: [
      'A contract, a customer or a',
      'regulator. The answer is real.',
      'So is the bill, and nobody has',
      'written that down yet.',
    ],
  },
  {
    key: 'contradictory',
    kind: 'Contradictory',
    quote: ['"Every event strictly', 'ordered, and writes', 'acknowledged in three', 'regions under 100 ms."'],
    breaks: [
      'Another requirement on the',
      'same list. Not a budget',
      'problem: these two do not',
      'coexist at any price.',
    ],
  },
  {
    key: 'unnecessary',
    kind: 'Unnecessary',
    quote: ['"The revenue dashboard', 'must be real time, with', 'sub-second updates on', 'the executive screen."'],
    breaks: [
      'Nothing, once you ask. The',
      'need is confidence that a',
      'figure is final, which is real',
      'and is a different problem.',
    ],
  },
] as const;

const KIND_BEATS = [0, 6.0, 12.0, 18.0] as const;
const KIND_RING = [-1, 0, 1, 2] as const;

const KIND_BAND = [
  {
    readout: 'what breaks if not?',
    note: ['One question, asked of yourself before you', 'say anything, sorts all three.'],
  },
  {
    readout: 'price it',
    note: ['Nothing is wrong with it. Whoever asked may', 'not know what it costs to hold.'],
  },
  {
    readout: 'show the collision',
    note: ['There is nothing to price. Name the half', 'that has to give, and offer both systems.'],
  },
  {
    readout: 'find the need',
    note: ['A requirement is a solution somebody chose.', 'Ask what they chose it for.'],
  },
] as const;

function KindsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = pushActive(seconds, KIND_BEATS);
  const band = KIND_BAND[active] as (typeof KIND_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Three things wearing the same word'}
      </Label>

      {KINDS.map((card, i) => {
        const x = CONTENT.left + i * 388;
        const ring = KIND_RING[active] === i ? progress(frame, (KIND_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={104}
              width={376}
              height={330}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={99}
              width={386}
              height={340}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <rect x={x} y={104} width={376} height={4} rx={2} fill={palette.accent} />
            <Label x={x + 22} y={142} size={21} weight={700} color={palette.accent} anchor="start">
              {card.kind}
            </Label>
            <rect
              x={x + 16}
              y={162}
              width={344}
              height={118}
              rx={8}
              fill={withAlpha(palette.accent, 0.08)}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 312px at 16.5px takes about 38 characters. */}
            <Caption
              x={x + 32}
              y={190}
              lines={[...card.quote]}
              size={16.5}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
            <Label x={x + 22} y={308} size={13.5} color={palette.textMuted} anchor="start">
              {'What breaks if it is missed'}
            </Label>
            <Caption
              x={x + 22}
              y={334}
              lines={[...card.breaks]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <PushBand readout={band.readout} note={band.note} tone={palette.accent} top={462} height={94} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Both budgets drawn in full at frame 0 — the comparison is the picture, not a
 * reveal — with the velocity tax arriving as the third beat's emphasis.
 */
const NINES = [
  {
    key: 'three',
    x: CONTENT.left,
    title: 'Three nines',
    figure: '99.9%',
    downtime: '8.8 hours a year',
    minutes: 528,
    buys: [
      'One region, one primary.',
      'A restore you have actually practised.',
      'Deploys inside the budget, no ceremony.',
      'One on-call rotation.',
    ],
  },
  {
    key: 'four',
    x: 660,
    title: 'Four nines',
    figure: '99.99%',
    downtime: '52 minutes a year',
    minutes: 52,
    buys: [
      'Two zones active, both taking writes.',
      'Every stateful component duplicated.',
      'A failover tested monthly, not written up.',
      'About double the bill, and a second rota.',
    ],
  },
] as const;

const NINES_BEATS = [0, 6.0, 12.0] as const;

const NINES_BAND = [
  {
    readout: '52 minutes',
    note: ['The budget absorbs deploys, a dependency', 'outage and the provider\u2019s own bad day.'],
  },
  {
    readout: 'ten times the room',
    note: ['Eight point eight hours is a different', 'system, not a rounding adjustment.'],
  },
  {
    readout: 'hand the choice back',
    note: ['"Which are we buying?" is a contribution.', '"That is overkill" is a position.'],
  },
] as const;

function PriceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = pushActive(seconds, NINES_BEATS);
  const band = NINES_BAND[active] as (typeof NINES_BAND)[number];
  const tax = pushBeat(frame, 12.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Price it before you argue with it'}
      </Label>

      {NINES.map((panel, i) => {
        const ring = pushRing(seconds, frame, [6.0, 0.6], i === 0 ? 0 : 1);
        const tone = i === 0 ? palette.textMuted : palette.accent;
        return (
          <g key={panel.key}>
            <rect
              x={panel.x}
              y={104}
              width={556}
              height={296}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={panel.x - 5}
              y={99}
              width={566}
              height={306}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.85}
            />
            <Label x={panel.x + 24} y={136} size={19} weight={650} color={tone} anchor="start">
              {panel.title}
            </Label>
            <text
              x={panel.x + 24}
              y={190}
              fontSize={42}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {panel.figure}
            </text>
            <Label x={panel.x + 532} y={182} size={22} color={palette.text} anchor="end">
              {panel.downtime}
            </Label>
            {/* 528 minutes is the full 508px track; 52 minutes is a tenth of it. */}
            <rect x={panel.x + 24} y={210} width={508} height={18} rx={9} fill={palette.surfaceAlt} />
            <rect
              x={panel.x + 24}
              y={210}
              width={(508 * panel.minutes) / 528}
              height={18}
              rx={9}
              fill={tone}
            />
            <Label x={panel.x + 24} y={256} size={13.5} color={palette.textMuted} anchor="start">
              {'What that buys'}
            </Label>
            {panel.buys.map((line, j) => (
              <g key={line}>
                <circle cx={panel.x + 30} cy={282 + j * 26} r={3} fill={palette.textMuted} />
                {/* 490px at 15.5px takes about 59 characters. */}
                <Label x={panel.x + 46} y={282 + j * 26} size={15.5} color={palette.textMuted} anchor="start">
                  {line}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={tax}>
        <rect
          x={CONTENT.left}
          y={420}
          width={CONTENT.right - CONTENT.left}
          height={86}
          rx={12}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 28} y={452} size={20} weight={650} color={palette.warn} anchor="start">
          {'The second price tag'}
        </Label>
        <Label x={CONTENT.left + 28} y={480} size={17} color={palette.textMuted} anchor="start">
          {'Distribution is paid in velocity, by everyone, every day, whether the headroom was needed or not.'}
        </Label>
      </g>

      <PushBand readout={band.readout} note={band.note} tone={palette.accent} top={524} height={70} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One latency budget across three beats: the requirement pair, the write path
 * that overruns it, and the per-account path that does not. Both bars are
 * drawn from frame 0; the second is held at reduced emphasis.
 */
const TRACK_X = 180;
const MS = 8;

interface Segment {
  label: string;
  ms: number;
  tone: 'muted' | 'accent' | 'danger';
}

const GLOBAL_PATH: readonly Segment[] = [
  { label: 'Client to region', ms: 15, tone: 'muted' },
  { label: 'Cross-region quorum round trip', ms: 72, tone: 'danger' },
  { label: 'Storage and application', ms: 23, tone: 'muted' },
];

const LOCAL_PATH: readonly Segment[] = [
  { label: 'Client to region', ms: 15, tone: 'muted' },
  { label: 'Local quorum', ms: 8, tone: 'accent' },
  { label: 'Storage and application', ms: 23, tone: 'muted' },
];

function BudgetBar({
  y,
  segments,
  emphasis,
}: {
  y: number;
  segments: readonly Segment[];
  emphasis: number;
}) {
  const palette = usePalette();
  const colourFor = (tone: Segment['tone']) =>
    tone === 'danger' ? palette.danger : tone === 'accent' ? palette.accent : palette.textMuted;
  let cursor = TRACK_X;
  return (
    <g opacity={emphasis}>
      {segments.map((segment) => {
        const x = cursor;
        cursor += segment.ms * MS;
        return (
          <g key={segment.label}>
            <rect
              x={x}
              y={y}
              width={segment.ms * MS - 2}
              height={30}
              rx={5}
              fill={withAlpha(colourFor(segment.tone), 0.3)}
              stroke={colourFor(segment.tone)}
              strokeWidth={1.6}
            />
            {/* Labels sit under the bar: a 72 ms segment is only 576px wide. */}
            <text
              x={x + (segment.ms * MS) / 2}
              y={y + 20}
              fontSize={14}
              textAnchor="middle"
              fill={colourFor(segment.tone)}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${segment.ms} ms`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const CONTRA_BEATS = [0, 6.0, 12.0] as const;

const CONTRA_BAND = [
  {
    readout: 'nothing to price',
    note: ['The round trip is set by the distance,', 'so no budget buys both halves of this.'],
  },
  {
    readout: '110 ms of 100',
    note: ['The agreement round trip alone is most of', 'the budget, before anyone computes anything.'],
  },
  {
    readout: 'which half?',
    note: ['Per account is what almost every system', 'that says "ordered" actually means.'],
  },
] as const;

function ContradictionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = pushActive(seconds, CONTRA_BEATS);
  const band = CONTRA_BAND[active] as (typeof CONTRA_BAND)[number];
  const globalEmphasis = pushBeat(frame, 6.0, 0.5);
  const localEmphasis = pushBeat(frame, 12.0, 0.4);
  const budgetEnd = TRACK_X + 100 * MS;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Two requirements, one budget'}
      </Label>

      {['"Every event strictly ordered, globally."', '"Writes acknowledged in under 100 ms."'].map(
        (line, i) => (
          <g key={line}>
            <rect
              x={i === 0 ? CONTENT.left : 660}
              y={98}
              width={556}
              height={58}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 508px at 19px takes about 46 characters. */}
            <Label x={(i === 0 ? CONTENT.left : 660) + 24} y={127} size={19} color={palette.text} anchor="start">
              {line}
            </Label>
          </g>
        ),
      )}

      <Label x={CONTENT.left} y={224} size={18} weight={650} color={palette.text} anchor="start">
        {'Ordered globally'}
      </Label>
      <BudgetBar y={246} segments={GLOBAL_PATH} emphasis={globalEmphasis} />
      <g opacity={globalEmphasis}>
        <Label x={CONTENT.right} y={300} size={15} weight={650} color={palette.danger} anchor="end">
          {'over the budget by 10 ms'}
        </Label>
        <Label x={CONTENT.left} y={300} size={14.5} color={palette.textMuted} anchor="start">
          {'Client to region, a cross-region quorum round trip, then storage and application.'}
        </Label>
      </g>

      <Label x={CONTENT.left} y={348} size={18} weight={650} color={palette.text} anchor="start">
        {'Ordered per account'}
      </Label>
      <BudgetBar y={370} segments={LOCAL_PATH} emphasis={localEmphasis} />
      <g opacity={localEmphasis}>
        <Label x={TRACK_X + 46 * MS + 16} y={385} size={15} weight={650} color={palette.ok} anchor="start">
          {'54 ms to spare'}
        </Label>
        <Label x={CONTENT.left} y={424} size={14.5} color={palette.textMuted} anchor="start">
          {'The quorum stays inside one region, because only writes to one account have to agree.'}
        </Label>
      </g>

      {/* The 100 ms budget, drawn last so it reads across both bars. */}
      <line x1={budgetEnd} y1={196} x2={budgetEnd} y2={440} stroke={palette.warn} strokeWidth={2} />
      <Label x={budgetEnd - 12} y={208} size={16} weight={650} color={palette.warn} anchor="end">
        {'100 ms budget'}
      </Label>

      <PushBand readout={band.readout} note={band.note} tone={palette.accent} top={462} height={94} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Requirement, question, need, substitute — all four drawn at frame 0 with a
 * ring that walks, and the artefact that turns out to be the whole answer.
 */
const NEED_STEPS = [
  {
    key: 'requirement',
    label: 'The requirement',
    lines: ['"The revenue', 'dashboard must be', 'real time, with', 'sub-second updates."'],
  },
  {
    key: 'question',
    label: 'The question',
    lines: ['"What would you do', 'differently if this', 'number were five', 'minutes newer?"'],
  },
  {
    key: 'need',
    label: 'The need',
    lines: ['Nothing moves. They', 'need a figure that', 'will not change after', 'they have used it.'],
  },
  {
    key: 'substitute',
    label: 'The cheaper thing',
    lines: ['An hourly batch with', 'a visible as-of time', 'and a marker saying', 'the figure is final.'],
  },
] as const;

const NEED_BEATS = [0, 6.0, 12.0] as const;
const NEED_RING: readonly (readonly number[])[] = [[0], [1, 2], [3]];

const NEED_BAND = [
  {
    readout: 'already a solution',
    note: ['Somebody chose this before the meeting.', 'The outcome they chose it for is elsewhere.'],
  },
  {
    readout: 'usually nothing',
    note: ['If no action changes, the need is', 'confidence rather than freshness.'],
  },
  {
    readout: 'confirm, then offer',
    note: ['A substitute that misses the need is not', 'cheaper. It is a different, worse system.'],
  },
] as const;

function NeedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = pushActive(seconds, NEED_BEATS);
  const band = NEED_BAND[active] as (typeof NEED_BAND)[number];
  const lit = NEED_RING[active] as readonly number[];
  const tile = pushBeat(frame, 12.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The need under the requirement'}
      </Label>

      {NEED_STEPS.map((step, i) => {
        const x = CONTENT.left + i * 294;
        const ring = lit.includes(i) ? progress(frame, (NEED_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={step.key}>
            <rect
              x={x}
              y={110}
              width={270}
              height={170}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={105}
              width={280}
              height={180}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 20} y={142} size={17} weight={700} color={palette.accent} anchor="start">
              {step.label}
            </Label>
            {/* 230px at 15.5px takes about 28 characters. */}
            <Caption
              x={x + 20}
              y={178}
              lines={[...step.lines]}
              size={15.5}
              anchor="start"
              color={palette.text}
              lineHeight={1.6}
            />
            {i < NEED_STEPS.length - 1 ? (
              <polygon
                points={`${x + 288},195 ${x + 276},188 ${x + 276},202`}
                fill={palette.textMuted}
              />
            ) : null}
          </g>
        );
      })}

      <g opacity={tile}>
        <rect
          x={CONTENT.left}
          y={306}
          width={380}
          height={148}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={338} size={15} color={palette.textMuted} anchor="start">
          {'Revenue, yesterday'}
        </Label>
        <text
          x={CONTENT.left + 24}
          y={388}
          fontSize={38}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1,284,310'}
        </text>
        <text
          x={CONTENT.left + 24}
          y={426}
          fontSize={17}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'as of 09:00 - final'}
        </text>
        <Caption
          x={492}
          y={340}
          lines={[
            'The marker was the answer, not the freshness.',
            'The complaint was never latency: it was not',
            'knowing whether the number had finished moving.',
            'An hourly batch and one honest timestamp buy',
            'that for a fraction of a streaming pipeline.',
          ]}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <PushBand readout={band.readout} note={band.note} tone={palette.accent} top={482} height={100} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * When to take it, and the three lines that make taking it honest. Both halves
 * are drawn at frame 0; the record takes the foreground on its cue.
 */
const ACCEPT_CASES = [
  'It is a constraint, not a choice: a regulator, a signed contract.',
  'The cost is bounded and you have already stated it out loud.',
  'The clock is worth more to the business than the difference.',
  'You are not confident enough to be the one who stops it.',
] as const;

/* SVG collapses leading spaces, so the record is drawn as two columns rather
 * than as one padded string. 40 characters at 17px mono is the value ceiling. */
const RECORD_LINES: readonly (readonly [string, string])[] = [
  ['decision:', 'we are taking 99.99%.'],
  ['cost:', 'about 2x the infrastructure, and'],
  ['', 'a second on-call rotation.'],
  ['revisit:', 'if the enterprise contract that'],
  ['', 'requires it lapses in March.'],
];

const ACCEPT_BEATS = [0, 6.0] as const;

const ACCEPT_BAND = [
  {
    readout: 'take it, sometimes',
    note: ['Knowing when to accept is as much of the', 'skill as knowing when to push.'],
  },
  {
    readout: 'three lines',
    note: ['Revisited on evidence in a year, instead of', 'relitigated from memory.'],
  },
] as const;

function AcceptScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = pushActive(seconds, ACCEPT_BEATS);
  const band = ACCEPT_BAND[active] as (typeof ACCEPT_BAND)[number];
  const record = pushBeat(frame, 6.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Accepting one you disagree with'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={556}
        height={266}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 24} y={138} size={20} weight={700} color={palette.text} anchor="start">
        {'When to take it'}
      </Label>
      {ACCEPT_CASES.map((line, i) => (
        <g key={line}>
          <circle cx={CONTENT.left + 32} cy={180 + i * 48} r={3.5} fill={palette.accent} />
          {/* 490px at 16px takes about 62 characters. */}
          <Label x={CONTENT.left + 50} y={180 + i * 48} size={16} color={palette.textMuted} anchor="start">
            {line}
          </Label>
        </g>
      ))}

      <g opacity={record}>
        <rect
          x={660}
          y={104}
          width={556}
          height={266}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={684} y={138} size={20} weight={700} color={palette.accent} anchor="start">
          {'And what you write down'}
        </Label>
        {RECORD_LINES.map(([key, value], i) => (
          <g key={`${key}-${value}`}>
            <text
              x={684}
              y={186 + i * 34}
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {key}
            </text>
            <text
              x={784}
              y={186 + i * 34}
              fontSize={17}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {value}
            </text>
          </g>
        ))}
      </g>

      <rect
        x={CONTENT.left}
        y={392}
        width={CONTENT.right - CONTENT.left}
        height={76}
        rx={12}
        fill={withAlpha(palette.danger, 0.08)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + 28} y={420} size={19} weight={650} color={palette.danger} anchor="start">
        {'The one thing not to do'}
      </Label>
      <Label x={CONTENT.left + 28} y={448} size={17} color={palette.textMuted} anchor="start">
        {'Accept it in the room and reopen it in the document. That is a second argument, not a record.'}
      </Label>

      <PushBand readout={band.readout} note={band.note} tone={palette.accent} top={490} height={80} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={228} size={FONT.heading} color={palette.textMuted}>
        {'Not whether it is right'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={290}
        lines={['What does this cost, and what is the', 'cheapest thing that meets the need behind it?']}
        size={34}
        color={palette.text}
        lineHeight={1.3}
      />
      <Label x={CONTENT.centreX} y={400} size={22} color={palette.textMuted}>
        {'Bring the answer to both and most of these never become an argument.'}
      </Label>
      <rect
        x={CONTENT.centreX - 38}
        y={442}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function PushingBackOnRequirements() {
  return (
    <LessonVideo title={title} eyebrow="Staff Interview Craft" cues={cues}>
      <Scene from={2.4} durationInSeconds={22} name="three-kinds">
        <KindsScene />
      </Scene>

      <Scene from={24.4} durationInSeconds={20} name="price-it">
        <PriceScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={16} name="contradiction">
        <ContradictionScene />
      </Scene>

      <Scene from={60.4} durationInSeconds={18} name="underlying-need">
        <NeedScene />
      </Scene>

      <Scene from={78.4} durationInSeconds={14} name="accept-and-record">
        <AcceptScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
