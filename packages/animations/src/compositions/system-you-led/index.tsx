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

export const title = 'Telling the "System You Led" Story';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const ledBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const ledActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A focus ring that hands over: a later ring cancels the earlier one. */
const ledRing = (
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

/** A cross, drawn rather than typed. */
function LedCross({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/** The band along the bottom of a scene: one readout and a two-line note. */
function LedBand({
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
 * The weak answer and its four failures, all four on screen from frame 0. The
 * cues move a ring; nothing arrives.
 */
const FAILURES = [
  {
    key: 'constraint',
    title: 'No constraint',
    note: ['Nothing in it was hard,', 'so nothing had to be', 'chosen at all.'],
  },
  {
    key: 'option-b',
    title: 'No option B',
    note: ['Microservices stated as', 'the only answer, which', 'means no decision.'],
  },
  {
    key: 'we',
    title: 'The word "we"',
    note: ['Doing the deciding and', 'the building at once,', 'so neither is yours.'],
  },
  {
    key: 'base',
    title: 'Ninety percent of what',
    note: ['Forty minutes to four,', 'or four seconds to four', 'hundred milliseconds?'],
  },
] as const;

const WEAK_BEATS = [0, 6.0, 12.0, 16.0] as const;
const WEAK_RING: readonly (readonly number[])[] = [[], [0, 1], [2, 3], [0, 1, 2, 3]];

const WEAK_BAND = [
  {
    readout: 'two sentences',
    note: ['The instinct is the cleanest success,', 'and it is the least useful story you own.'],
  },
  {
    readout: 'nothing was decided',
    note: ['A project that went to plan has no', 'decision in it that could have gone otherwise.'],
  },
  {
    readout: 'nothing is yours',
    note: ['A percentage with no base, and a pronoun', 'covering the decision and the work.'],
  },
  {
    readout: 'habits, not facts',
    note: ['The same project, told properly, is a', 'strong answer. Nothing happened differently.'],
  },
] as const;

function WeakAnswerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ledActive(seconds, WEAK_BEATS);
  const band = WEAK_BAND[active] as (typeof WEAK_BAND)[number];
  const lit = WEAK_RING[active] as readonly number[];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <rect
        x={CONTENT.left}
        y={96}
        width={CONTENT.right - CONTENT.left}
        height={120}
        rx={12}
        fill={withAlpha(palette.danger, 0.07)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Caption
        x={CONTENT.centreX}
        y={140}
        lines={[
          '"I led the migration of our monolith to microservices.',
          'We cut deploy times by ninety percent."',
        ]}
        size={30}
        color={palette.text}
        lineHeight={1.4}
      />

      {FAILURES.map((card, i) => {
        const x = CONTENT.left + i * 294;
        const ring = lit.includes(i) ? progress(frame, (WEAK_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={252}
              width={270}
              height={178}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={247}
              width={280}
              height={188}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <LedCross x={x + 28} y={288} color={palette.danger} />
            {/* 200px at 18px takes about 22 characters. */}
            <Label x={x + 48} y={290} size={18} weight={650} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 20}
              y={330}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <LedBand readout={band.readout} note={band.note} tone={palette.accent} top={456} height={100} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Four parts with their share of the clock, drawn complete at frame 0; the
 * cues move the emphasis down the rows.
 */
const STORY_PARTS = [
  {
    key: 'situation',
    name: 'Situation',
    share: 15,
    note: [
      'Two sentences, one of which is the constraint that made it hard: four engineers,',
      'eleven years of code, and a retailer that trades every day.',
    ],
  },
  {
    key: 'decisions',
    name: 'The decisions',
    share: 45,
    note: [
      'Each with the option you did not take and the reason you took yours instead.',
      'This is the part being assessed. Everything else is scaffolding for it.',
    ],
  },
  {
    key: 'outcome',
    name: 'Outcome',
    share: 25,
    note: [
      'The numbers with their bases, and the cost: engineer-months, the thing that did',
      'not get built that year, the rotation you added.',
    ],
  },
  {
    key: 'change',
    name: 'What you would change',
    share: 15,
    note: [
      'Not a rehearsed humility line. The specific thing you now know, and the',
      'reason you did not know it at the time.',
    ],
  },
] as const;

const PARTS_BEATS = [0, 6.0, 12.0, 18.0] as const;
const PARTS_RING = [-1, 0, 1, 2] as const;

const PARTS_BAND = [
  {
    readout: 'ten minutes',
    note: ['The proportions are the message: the', 'decisions are the answer.'],
  },
  {
    readout: 'ninety seconds',
    note: ['Without the constraint, every decision', 'after it looks like a free choice.'],
  },
  {
    readout: 'four minutes',
    note: ['The part that gets compressed when', 'people run long on the situation.'],
  },
  {
    readout: 'both numbers',
    note: ['What it achieved, and what it cost.', 'The second one is almost never there.'],
  },
] as const;

function PartsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ledActive(seconds, PARTS_BEATS);
  const band = PARTS_BAND[active] as (typeof PARTS_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Four parts, and where the time goes'}
      </Label>

      {STORY_PARTS.map((part, i) => {
        const top = 108 + i * 100;
        const ring = PARTS_RING[active] === i ? progress(frame, (PARTS_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={part.key}>
            <rect
              x={CONTENT.left}
              y={top}
              width={CONTENT.right - CONTENT.left}
              height={88}
              rx={12}
              fill={palette.surface}
              stroke={ring > 0.3 ? palette.accent : palette.border}
              strokeWidth={ring > 0.3 ? 2 : 1.4}
            />
            {/* 'What you would change' is the longest name and ends near x=320. */}
            <Label x={CONTENT.left + 22} y={top + 32} size={20} weight={650} color={palette.accent} anchor="start">
              {part.name}
            </Label>
            <rect x={CONTENT.left + 22} y={top + 50} width={200} height={14} rx={7} fill={palette.surfaceAlt} />
            <rect
              x={CONTENT.left + 22}
              y={top + 50}
              width={(200 * part.share) / 45}
              height={14}
              rx={7}
              fill={palette.accent}
            />
            <text
              x={CONTENT.left + 234}
              y={top + 62}
              fontSize={15}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${part.share}%`}
            </text>
            {/* 816px at 16px takes about 99 characters. */}
            <Caption
              x={400}
              y={top + 32}
              lines={[...part.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <LedBand readout={band.readout} note={band.note} tone={palette.accent} top={520} height={74} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The ownership boundary as two columns, both complete at frame 0, and the
 * probe that tests which side a claim came from.
 */
const TEAM_DID = [
  'Built the extraction tooling and the facade.',
  'Ran the dual-write backfill, twice.',
  'Found the ordering bug in the cutover window',
  '— that was Priya, and I had missed it.',
] as const;

const I_DECIDED = [
  'Orders first, not the catalogue, because it',
  'was the slice that writes.',
  'Dual write rather than reading across, and',
  'two stores for longer than I had planned.',
  'Deferred the search index. That was wrong.',
] as const;

const OWNER_BEATS = [0, 6.0, 12.0] as const;

const OWNER_BAND = [
  {
    readout: 'we / I',
    note: ['If you cannot name a decision you made,', 'you were on the project rather than leading it.'],
  },
  {
    readout: 'one level down',
    note: ['Interviewers rarely challenge a claim.', 'They ask about the layer underneath it.'],
  },
  {
    readout: 'reasons or description',
    note: ['A decision leaves traces: the rejected', 'option, the number, the person who argued.'],
  },
] as const;

function OwnershipScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ledActive(seconds, OWNER_BEATS);
  const band = OWNER_BAND[active] as (typeof OWNER_BAND)[number];
  const probe = ledBeat(frame, 6.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Where the line goes, and how it is tested'}
      </Label>

      {[
        { title: 'What the team built', lines: TEAM_DID, x: CONTENT.left, tone: 'muted' as const },
        { title: 'What I decided', lines: I_DECIDED, x: 660, tone: 'accent' as const },
      ].map((panel) => (
        <g key={panel.title}>
          <rect
            x={panel.x}
            y={104}
            width={556}
            height={212}
            rx={12}
            fill={palette.surface}
            stroke={panel.tone === 'accent' ? palette.accent : palette.border}
            strokeWidth={panel.tone === 'accent' ? 1.8 : 1.4}
          />
          <Label
            x={panel.x + 24}
            y={136}
            size={20}
            weight={700}
            color={panel.tone === 'accent' ? palette.accent : palette.textMuted}
            anchor="start"
          >
            {panel.title}
          </Label>
          {/* 508px at 16px takes about 62 characters. */}
          <Caption
            x={panel.x + 24}
            y={174}
            lines={[...panel.lines]}
            size={16}
            anchor="start"
            color={palette.text}
            lineHeight={1.65}
          />
        </g>
      ))}

      <g opacity={probe}>
        <rect
          x={CONTENT.left}
          y={336}
          width={CONTENT.right - CONTENT.left}
          height={64}
          rx={12}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={368} size={24} weight={650} color={palette.text}>
          {'"How did you choose the partition key?"'}
        </Label>

        {[
          {
            key: 'decided',
            title: 'Whoever decided',
            note: 'has reasons, a number, and an option they rejected.',
            x: CONTENT.left,
            tone: 'ok' as const,
          },
          {
            key: 'inherited',
            title: 'Whoever inherited it',
            note: 'has a description, and it runs out one question later.',
            x: 660,
            tone: 'danger' as const,
          },
        ].map((card) => (
          <g key={card.key}>
            <rect
              x={card.x}
              y={418}
              width={556}
              height={86}
              rx={12}
              fill={palette.surface}
              stroke={card.tone === 'ok' ? palette.ok : palette.danger}
              strokeWidth={1.6}
            />
            <Label
              x={card.x + 24}
              y={448}
              size={19}
              weight={650}
              color={card.tone === 'ok' ? palette.ok : palette.danger}
              anchor="start"
            >
              {card.title}
            </Label>
            {/* 508px at 15.5px takes about 60 characters. */}
            <Label x={card.x + 24} y={478} size={15.5} color={palette.textMuted} anchor="start">
              {card.note}
            </Label>
          </g>
        ))}
      </g>

      <LedBand readout={band.readout} note={band.note} tone={palette.accent} top={524} height={70} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three claims and their deflated versions, all six on screen from frame 0,
 * with the cost panel taking the foreground last.
 */
const CLAIMS = [
  {
    key: 'deploys',
    inflated: ['"Eighty-five percent', 'faster deploys"'],
    deflated: [
      '"Forty minutes to six, on a pipeline we run twice a day."',
      'Both ends stated, so there is nothing left to inflate.',
    ],
  },
  {
    key: 'cost',
    inflated: ['"We cut cost', 'by forty percent"'],
    deflated: [
      '"Thirty-eight thousand a month to twenty-three, and nine of',
      'that was switching off a service nobody was using."',
    ],
  },
  {
    key: 'users',
    inflated: ['"Millions', 'of users"'],
    deflated: [
      '"Four hundred thousand a day, with one afternoon in November',
      'above a million." A peak is not a norm.',
    ],
  },
] as const;

const NUMBER_BEATS = [0, 6.0, 12.0] as const;
const NUMBER_RING = [0, 1, -1] as const;

const NUMBER_BAND = [
  {
    readout: 'give the base',
    note: ['Two ends of a range cannot be stretched.', 'A percentage on its own always can.'],
  },
  {
    readout: 'give the denominator',
    note: ['Which share of traffic moved, and which', 'share did not move at all.'],
  },
  {
    readout: 'the fourth number',
    note: ['Volunteering the cost is the cheapest', 'credibility available in this answer.'],
  },
] as const;

function NumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ledActive(seconds, NUMBER_BEATS);
  const band = NUMBER_BAND[active] as (typeof NUMBER_BAND)[number];
  const cost = ledBeat(frame, 12.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The same achievement, stated two ways'}
      </Label>

      {CLAIMS.map((claim, i) => {
        const top = 104 + i * 104;
        const ring = NUMBER_RING[active] === i ? progress(frame, (NUMBER_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={claim.key}>
            <rect
              x={CONTENT.left}
              y={top}
              width={400}
              height={88}
              rx={12}
              fill={withAlpha(palette.danger, 0.07)}
              stroke={palette.danger}
              strokeWidth={1.5}
            />
            <LedCross x={CONTENT.left + 28} y={top + 44} color={palette.danger} />
            {/* 320px at 19px takes about 33 characters. */}
            <Caption
              x={CONTENT.left + 50}
              y={top + 34}
              lines={[...claim.inflated]}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
            <polygon
              points={`${492},${top + 44} ${476},${top + 36} ${476},${top + 52}`}
              fill={palette.textMuted}
            />
            <rect
              x={508}
              y={top}
              width={CONTENT.right - 508}
              height={88}
              rx={12}
              fill={palette.surface}
              stroke={ring > 0.3 ? palette.accent : palette.border}
              strokeWidth={ring > 0.3 ? 2 : 1.4}
            />
            {/* 660px at 17px takes about 71 characters. */}
            <Caption
              x={532}
              y={top + 34}
              lines={[...claim.deflated]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={cost}>
        <rect
          x={CONTENT.left}
          y={420}
          width={CONTENT.right - CONTENT.left}
          height={94}
          rx={12}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 28} y={452} size={20} weight={650} color={palette.warn} anchor="start">
          {'The number nobody volunteers'}
        </Label>
        <Caption
          x={CONTENT.left + 28}
          y={480}
          lines={[
            'What it cost: engineer-months, the thing that did not get built that year, the on-call',
            'rotation you added, the second system the team now carries.',
          ]}
          size={16.5}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <LedBand readout={band.readout} note={band.note} tone={palette.accent} top={532} height={64} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The five parts of a failure answer, complete at frame 0, with the worked
 * example underneath and the three that do not work beside it.
 */
const FAILURE_PARTS = [
  ['The failure', 'specific, and yours'],
  ['Its cost', 'money, time, or trust'],
  ['How you found out', 'the revealing one'],
  ['What changed', 'in how you work'],
  ['What is still true', 'the part you kept'],
] as const;

const WRONG_ANSWERS = [
  'The disguised strength',
  "Somebody else's failure",
  'A failure that cost nothing',
] as const;

const FAILURE_BEATS = [0, 6.0] as const;

const FAILURE_BAND = [
  {
    readout: 'the highest density',
    note: ['Success is overdetermined. Failure is', 'specific, and usually has one owner.'],
  },
  {
    readout: 'how you found out',
    note: ['A customer, an alert, or a quarterly', 'review: each is a different feedback loop.'],
  },
] as const;

function FailureScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ledActive(seconds, FAILURE_BEATS);
  const band = FAILURE_BAND[active] as (typeof FAILURE_BAND)[number];
  const worked = ledBeat(frame, 6.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'"What went wrong" has five parts'}
      </Label>

      {FAILURE_PARTS.map(([name, hint], i) => {
        const x = CONTENT.left + i * 235;
        const ring = ledRing(seconds, frame, [-1, 6.0], i === 2 ? 1 : 0);
        return (
          <g key={name}>
            <rect
              x={x}
              y={100}
              width={212}
              height={76}
              rx={10}
              fill={palette.surface}
              stroke={i === 2 && ring > 0.3 ? palette.accent : palette.border}
              strokeWidth={i === 2 && ring > 0.3 ? 2 : 1.4}
            />
            <text
              x={x + 16}
              y={128}
              fontSize={13}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`0${i + 1}`}
            </text>
            {/* 180px at 16px takes about 22 characters. */}
            <Label x={x + 44} y={127} size={16} weight={650} color={palette.text} anchor="start">
              {name}
            </Label>
            <Label x={x + 16} y={156} size={13.5} color={palette.textMuted} anchor="start">
              {hint}
            </Label>
          </g>
        );
      })}

      <g opacity={worked}>
        <rect
          x={CONTENT.left}
          y={196}
          width={CONTENT.right - CONTENT.left}
          height={198}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        {/* 1104px at 19px takes about 110 characters. */}
        <Caption
          x={CONTENT.left + 28}
          y={232}
          lines={[
            '"We ran dual writes for five months instead of six weeks, because I never set a date for moving',
            'the read path over. It cost about an engineer-month of reconciliation and one incident where the',
            'two stores disagreed on twelve hundred orders. I found out when support escalated a customer',
            'complaint, which is later than I should have. Every migration plan I write now has a cutover date',
            'and an owner. And I am still slower to force a cutover than I should be."',
          ]}
          size={19}
          anchor="start"
          color={palette.text}
          lineHeight={1.6}
        />
      </g>

      <Label x={CONTENT.left} y={426} size={16} color={palette.textMuted} anchor="start">
        {'Three that do not work'}
      </Label>
      {WRONG_ANSWERS.map((text, i) => {
        const x = CONTENT.left + i * 388;
        return (
          <g key={text}>
            <rect
              x={x}
              y={444}
              width={376}
              height={54}
              rx={10}
              fill={withAlpha(palette.danger, 0.07)}
              stroke={palette.danger}
              strokeWidth={1.4}
            />
            <LedCross x={x + 26} y={471} color={palette.danger} />
            {/* 318px at 17px takes about 37 characters. */}
            <Label x={x + 48} y={473} size={17} color={palette.text} anchor="start">
              {text}
            </Label>
          </g>
        );
      })}

      <LedBand readout={band.readout} note={band.note} tone={palette.accent} top={518} height={72} />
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
        {'Check the story against one sentence'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={290}
        lines={['What did I decide that a reasonable person', 'would have decided differently?']}
        size={34}
        color={palette.text}
        lineHeight={1.3}
      />
      <Label x={CONTENT.centreX} y={400} size={22} color={palette.textMuted}>
        {'If the answer is nothing, pick a different project — not a better adjective.'}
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

export default function SystemYouLed() {
  return (
    <LessonVideo title={title} eyebrow="Staff Interview Craft" cues={cues}>
      <Scene from={2.4} durationInSeconds={20} name="weak-answer">
        <WeakAnswerScene />
      </Scene>

      <Scene from={22.4} durationInSeconds={22} name="four-parts">
        <PartsScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={18} name="ownership">
        <OwnershipScene />
      </Scene>

      <Scene from={62.4} durationInSeconds={20} name="numbers">
        <NumbersScene />
      </Scene>

      <Scene from={82.4} durationInSeconds={14} name="what-went-wrong">
        <FailureScene />
      </Scene>

      <Scene from={96.4} durationInSeconds={7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
