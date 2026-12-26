import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Consistency as a Business Decision';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element on screen from frame 0 that takes the foreground at
 *  `at` seconds into its own scene. Never an entrance fade (D-029). */
const cbdBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Each rung of the ladder, restated as the thing a person could observe. The
 *  second line of each is what a product manager is able to have an opinion
 *  about; the first is a sentence about replication. */
const SENTENCES: readonly { model: string; lines: string[]; beat: number }[] = [
  {
    model: 'linearizable',
    lines: ['You never see a balance that is not', 'the current balance.'],
    beat: 5.6,
  },
  {
    model: 'read-your-writes',
    lines: ['You see your own edit at once.', "Someone else's may take four seconds."],
    beat: 9.0,
  },
  {
    model: 'eventual',
    lines: ['Two people may see different counts', 'for up to ten seconds. They converge.'],
    beat: 11.8,
  },
];

const SENTENCE_HEIGHT = 108;
const SENTENCE_GAP = 18;
const SENTENCE_STRIP = 76;

/**
 * Scene 1 — the translation, with all three rows on screen from frame 0.
 *
 * The rows are the content of the scene, not a reveal: each is drawn at
 * reduced emphasis from the first frame and comes to full on its own cue, so
 * no third of the frame is ever a heading over nothing.
 */
function SentenceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const rowsHeight =
    SENTENCES.length * SENTENCE_HEIGHT + (SENTENCES.length - 1) * SENTENCE_GAP;
  const top = CONTENT.centreY - (rowsHeight + 26 + SENTENCE_STRIP) / 2;
  const stripY = top + rowsHeight + 26;
  const sentenceX = CONTENT.left + 340;

  const verdict = cbdBeat(frame, 18.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What the model means to the person reading the screen'}
      </Label>

      {SENTENCES.map((row, i) => {
        const y = top + i * (SENTENCE_HEIGHT + SENTENCE_GAP);
        const emphasis = cbdBeat(frame, row.beat, 0.5);
        return (
          <g key={row.model} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={SENTENCE_HEIGHT}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 16 characters at 24px mono is the ceiling before the sentence. */}
            <text
              x={CONTENT.left + 26}
              y={y + SENTENCE_HEIGHT / 2 + 8}
              fontSize={24}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.model}
            </text>
            <Caption
              x={sentenceX}
              y={y + SENTENCE_HEIGHT / 2 - 14}
              lines={[...row.lines]}
              size={25}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={SENTENCE_STRIP}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 30} size={23} color={palette.text}>
          {'Name the window and you have a staleness budget you can measure'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 56} size={19} color={palette.textMuted}>
          {'"Eventually" is not a number, so nobody outside engineering can price it'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Data classes placed by what being stale actually costs. The positions are a
 *  judgement, not a measurement, and the consequence column says so in words. */
const STALENESS_ROWS: readonly { name: string; at: number; cost: string }[] = [
  { name: 'View and like counts', at: 0.03, cost: 'Nobody can tell' },
  { name: 'Recommendations', at: 0.09, cost: 'Nobody can tell' },
  { name: 'Search index freshness', at: 0.2, cost: 'A slightly worse result' },
  { name: 'Profile and cart', at: 0.32, cost: 'A confused user' },
  { name: 'A revoked permission', at: 0.72, cost: 'A security incident' },
  { name: 'The last seat or unit', at: 0.85, cost: 'A refund and an apology' },
  { name: 'Account balance', at: 0.97, cost: 'Money, and the work to reverse it' },
];

const STALE_ROW_HEIGHT = 42;
const STALE_ROW_GAP = 9;
const STALE_STRIP = 70;
/** Rows above this index are the expensive half of the plot. */
const STALE_SPLIT = 4;

function StalenessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowsHeight =
    STALENESS_ROWS.length * STALE_ROW_HEIGHT + (STALENESS_ROWS.length - 1) * STALE_ROW_GAP;
  const top = CONTENT.centreY - (rowsHeight + 24 + STALE_STRIP) / 2 + 10;
  const stripY = top + rowsHeight + 24;

  const trackLeft = CONTENT.left + 250;
  const trackRight = CONTENT.right - 330;
  const trackWidth = trackRight - trackLeft;

  const cheapEmphasis = cbdBeat(frame, 6.2, 0.5);
  const dearEmphasis = cbdBeat(frame, 12.8, 0.5);
  const verdict = cbdBeat(frame, 19.6, 0.4);

  const toneFor = (at: number) =>
    at < 0.25 ? palette.ok : at < 0.6 ? palette.warn : palette.danger;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Sorted by what being stale actually costs'}
      </Label>

      <Label x={trackLeft} y={top - 22} size={FONT.sublabel} color={palette.ok} anchor="start">
        {'nobody notices'}
      </Label>
      <Label x={trackRight} y={top - 22} size={FONT.sublabel} color={palette.danger} anchor="end">
        {'money or trust moves'}
      </Label>

      {STALENESS_ROWS.map((row, i) => {
        const y = top + i * (STALE_ROW_HEIGHT + STALE_ROW_GAP) + STALE_ROW_HEIGHT / 2;
        const tone = toneFor(row.at);
        const emphasis = i < STALE_SPLIT ? cheapEmphasis : dearEmphasis;
        const dotX = trackLeft + row.at * trackWidth;
        return (
          <g key={row.name} opacity={emphasis}>
            {/* 24 characters at 21px is the ceiling before the track. */}
            <Label
              x={trackLeft - 24}
              y={y}
              size={21}
              color={palette.text}
              anchor="end"
            >
              {row.name}
            </Label>
            {/* The track is drawn whole, so a row is never an empty strip. */}
            <line
              x1={trackLeft}
              y1={y}
              x2={trackRight}
              y2={y}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <line
              x1={trackLeft}
              y1={y}
              x2={dotX}
              y2={y}
              stroke={tone}
              strokeWidth={2.4}
              strokeOpacity={0.75}
            />
            <circle cx={dotX} cy={y} r={9} fill={withAlpha(tone, 0.9)} />
            {/* 33 characters at 19px is the ceiling before the right margin. */}
            <Label
              x={trackRight + 26}
              y={y}
              size={19}
              color={palette.textMuted}
              anchor="start"
            >
              {row.cost}
            </Label>
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={CONTENT.right - CONTENT.left}
          height={STALE_STRIP}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 28} size={23} color={palette.text}>
          {'Stale reads are cheap. Stale commitments that cannot be undone are not.'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 52} size={19} color={palette.textMuted}>
          {'That set is usually far smaller than people assume'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const STALE_SIDE: readonly [string, string][] = [
  ['Reads a day', '2,900,000'],
  ['Landing inside a 4 s window', '0.02%  =  580'],
  ['Of those, a wrong decision', '1 in 50'],
  ['Cost to undo one', '$30'],
];

const STRICT_SIDE: readonly [string, string][] = [
  ['Extra round trips per read', '2'],
  ['Added latency per read', '90 ms'],
  ['Refuses to answer, per year', '26 min'],
  ['To build, then to operate', '3 eng-months'],
];

const ARITH_ROW = 54;

/**
 * Scene 3 — the two columns of the trade, side by side and complete from
 * frame 0. The second cue brings the two totals forward; the third brings the
 * line underneath, which says whose question this is.
 */
function ArithmeticScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const gap = 36;
  const panelWidth = (CONTENT.right - CONTENT.left - gap) / 2;
  const panelHeight = 352;
  const stripHeight = 76;
  const top = CONTENT.centreY - (panelHeight + 24 + stripHeight) / 2;
  const stripY = top + panelHeight + 24;

  const totalsEmphasis = cbdBeat(frame, 6.4, 0.45);
  const verdict = cbdBeat(frame, 13.4, 0.4);

  const panel = (
    x: number,
    tone: string,
    heading: string,
    rows: readonly [string, string][],
    total: string,
    totalNote: string,
  ) => (
    <g>
      <rect
        x={x}
        y={top}
        width={panelWidth}
        height={panelHeight}
        rx={12}
        fill={palette.surface}
        stroke={withAlpha(tone, 0.6)}
        strokeWidth={1.6}
      />
      <Label x={x + 24} y={top + 36} size={23} color={tone} anchor="start">
        {heading}
      </Label>
      {rows.map(([name, value], i) => {
        const y = top + 76 + i * ARITH_ROW;
        return (
          <g key={name}>
            {/* 28 characters at 19px is the ceiling before the value column. */}
            <Label x={x + 24} y={y + 18} size={19} color={palette.textMuted} anchor="start">
              {name}
            </Label>
            <text
              x={x + panelWidth - 24}
              y={y + 25}
              textAnchor="end"
              fontSize={22}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {value}
            </text>
            <line
              x1={x + 24}
              y1={y + 38}
              x2={x + panelWidth - 24}
              y2={y + 38}
              stroke={palette.border}
              strokeWidth={1}
            />
          </g>
        );
      })}
      {/* The note sits under the total rather than beside it: on one line the
          two ran together as soon as the total got longer. */}
      <g opacity={totalsEmphasis}>
        <text
          x={x + 24}
          y={top + panelHeight - 44}
          fontSize={34}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {total}
        </text>
        <Label
          x={x + 24}
          y={top + panelHeight - 20}
          size={FONT.sublabel}
          color={palette.textMuted}
          anchor="start"
        >
          {totalNote}
        </Label>
      </g>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Put a number on both sides'}
      </Label>

      {panel(
        CONTENT.left,
        palette.warn,
        'Cost of being stale',
        STALE_SIDE,
        '$350 / day',
        'and it grows with the read rate',
      )}
      {panel(
        CONTENT.left + panelWidth + gap,
        palette.accent,
        'Cost of being strict',
        STRICT_SIDE,
        '+90 ms / read',
        'paid on every read, whether it mattered or not',
      )}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={CONTENT.right - CONTENT.left}
          height={stripHeight}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 30} size={23} color={palette.text}>
          {'Which of those two they would rather have is not an engineering question'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 56} size={19} color={palette.textMuted}>
          {'Ask what already happens when it goes wrong: somebody is probably absorbing it'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const REGISTER: readonly {
  data: string;
  tier: string;
  budget: string;
  cost: string;
  agreed: string;
}[] = [
  {
    data: 'Account balance',
    tier: 'linearizable',
    budget: '0',
    cost: 'The money, plus reversing it',
    agreed: 'Finance, Mar',
  },
  {
    data: 'Access and roles',
    tier: 'strong + cache',
    budget: '30 s',
    cost: 'A security incident',
    agreed: 'Security, Mar',
  },
  {
    data: 'Profile and cart',
    tier: 'read-your-writes',
    budget: '4 s',
    cost: 'A confused user',
    agreed: 'Product, Feb',
  },
  {
    data: 'Counts and feeds',
    tier: 'eventual',
    budget: '10 s',
    cost: '$350 / day, accepted',
    agreed: 'Product, Feb',
  },
];

const REGISTER_ROW = 92;
const REGISTER_GAP = 16;

/** Scene 4 — the register, which is the artefact the lesson is asking for.
 *  Every row is on screen from frame 0; the second cue lifts the three columns
 *  that make it a record rather than a note. */
function RegisterScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const top = stackTop(REGISTER.length, REGISTER_ROW, REGISTER_GAP) + 6;
  const width = CONTENT.right - CONTENT.left;
  const tierX = CONTENT.left + 290;
  const budgetX = CONTENT.left + 540;
  const costX = CONTENT.left + 650;

  const recordEmphasis = cbdBeat(frame, 6.6, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One product, four guarantees, written down once'}
      </Label>

      <Label x={CONTENT.left + 24} y={top - 20} size={FONT.sublabel} color={palette.textMuted} anchor="start">
        {'data'}
      </Label>
      <Label x={tierX} y={top - 20} size={FONT.sublabel} color={palette.textMuted} anchor="start">
        {'tier'}
      </Label>
      <g opacity={recordEmphasis}>
        <Label x={budgetX} y={top - 20} size={FONT.sublabel} color={palette.accent} anchor="start">
          {'budget'}
        </Label>
        <Label x={costX} y={top - 20} size={FONT.sublabel} color={palette.accent} anchor="start">
          {'what being wrong costs'}
        </Label>
        <Label
          x={CONTENT.right - 24}
          y={top - 20}
          size={FONT.sublabel}
          color={palette.accent}
          anchor="end"
        >
          {'agreed by'}
        </Label>
      </g>

      {REGISTER.map((row, i) => {
        const y = top + i * (REGISTER_ROW + REGISTER_GAP);
        const centre = y + REGISTER_ROW / 2;
        return (
          <g key={row.data}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={REGISTER_ROW}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 23 characters at 22px is the ceiling before the tier column. */}
            <Label x={CONTENT.left + 24} y={centre} size={22} color={palette.text} anchor="start">
              {row.data}
            </Label>
            {/* 19 characters at 20px mono is the ceiling before the budget. */}
            <text
              x={tierX}
              y={centre + 7}
              fontSize={20}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.tier}
            </text>
            <g opacity={recordEmphasis}>
              <text
                x={budgetX}
                y={centre + 7}
                fontSize={20}
                fontWeight={700}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.budget}
              </text>
              {/* 29 characters at 20px is the ceiling before the agreed column. */}
              <Label x={costX} y={centre} size={20} color={palette.text} anchor="start">
                {row.cost}
              </Label>
              <Label
                x={CONTENT.right - 24}
                y={centre}
                size={19}
                color={palette.textMuted}
                anchor="end"
              >
                {row.agreed}
              </Label>
            </g>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const underline = cbdBeat(frame, 1.4, 0.2, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Decided once, by the people who could price it'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Not re-derived every quarter', 'by whoever is in the room.']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={underline}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- assembled */

export default function ConsistencyAsBusinessDecision() {
  return (
    <LessonVideo title={title} eyebrow="Trade-off Reasoning" cues={cues}>
      <Scene from={2.4} durationInSeconds={25} name="the-sentence">
        <SentenceScene />
      </Scene>

      <Scene from={27.4} durationInSeconds={26.2} name="what-staleness-costs">
        <StalenessScene />
      </Scene>

      <Scene from={53.6} durationInSeconds={19.8} name="the-arithmetic">
        <ArithmeticScene />
      </Scene>

      <Scene from={73.4} durationInSeconds={13.6} name="the-register">
        <RegisterScene />
      </Scene>

      <Scene from={87} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
