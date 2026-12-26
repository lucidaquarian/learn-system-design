import { useCurrentFrame } from 'remotion';
import {
  Arrow,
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

export const title = 'When Not to Scale';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element on screen from frame 0 that takes the foreground at
 *  `at` seconds into its own scene. Never an entrance fade (D-029). */
const wntsBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** What crossing a process boundary turns each thing into. The fourth row is
 *  the one the lesson argues actually dominates. */
const SPLIT_COSTS: readonly { was: string; now: string; beat: number }[] = [
  { was: 'A function call', now: 'A network call that can time out, or answer too late', beat: 6.2 },
  { was: 'A transaction', now: 'A saga, plus a reconciliation job to clean up after it', beat: 12.6 },
  { was: 'A stack trace', now: 'A distributed trace, if you propagated the context', beat: 12.6 },
  { was: 'One release', now: 'Four pipelines, four dashboards, four on-call rotas', beat: 18.6 },
];

const SPLIT_ROW = 54;
const SPLIT_GAP = 8;
const SPLIT_STRIP = 66;

function SplitCostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const diagramY = 162;
  const rowsTop = 246;
  const stripY = rowsTop + SPLIT_COSTS.length * SPLIT_ROW + (SPLIT_COSTS.length - 1) * SPLIT_GAP + 16;

  const strip = wntsBeat(frame, 18.6, 0.4);
  const splitProgress = Math.min(1, Math.max(0, (frame - 1.2 * FPS) / (0.9 * FPS)));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What the split changes, on every call that crosses it'}
      </Label>

      <Label x={CONTENT.left + 160} y={110} size={FONT.sublabel} color={palette.textMuted}>
        {'one process'}
      </Label>
      <Server x={CONTENT.left + 160} y={diagramY} width={200} height={76} />

      <Arrow
        from={{ x: CONTENT.left + 276, y: diagramY }}
        to={{ x: 686, y: diagramY }}
        color={palette.route}
        label="the split"
        progress={Math.max(0.08, splitProgress)}
      />

      <Label x={940} y={110} size={FONT.sublabel} color={palette.textMuted}>
        {'four services'}
      </Label>
      {[700, 825, 950, 1075].map((x, i) => (
        <g key={x}>
          <Server x={x + 50} y={diagramY} width={100} height={60} />
          {i > 0 ? (
            <Arrow
              from={{ x: x - 25, y: diagramY }}
              to={{ x: x, y: diagramY }}
              color={palette.route}
              width={1.6}
              head={false}
            />
          ) : null}
        </g>
      ))}

      {SPLIT_COSTS.map((row, i) => {
        const y = rowsTop + i * (SPLIT_ROW + SPLIT_GAP);
        const emphasis = wntsBeat(frame, row.beat, 0.5);
        return (
          <g key={row.was} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={SPLIT_ROW}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            {/* 16 characters at 21px is the ceiling before the arrow column. */}
            <Label x={CONTENT.left + 24} y={y + SPLIT_ROW / 2} size={21} color={palette.ok} anchor="start">
              {row.was}
            </Label>
            <Label x={CONTENT.left + 232} y={y + SPLIT_ROW / 2} size={21} color={palette.textMuted}>
              {'becomes'}
            </Label>
            <Label x={CONTENT.left + 310} y={y + SPLIT_ROW / 2} size={21} color={palette.text} anchor="start">
              {row.now}
            </Label>
          </g>
        );
      })}

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={SPLIT_STRIP}
          rx={9}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 25} size={22} color={palette.text}>
          {'And the one that compounds: a feature that touched one codebase now touches four'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 48} size={18} color={palette.textMuted}>
          {'Too little capacity is loud and fixable. Lost velocity is silent and never given back'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const MACHINE_STATS: readonly { figure: string; note: string }[] = [
  { figure: '64 - 192', note: 'cores on one commodity server' },
  { figure: '0.5 - 2 TB', note: 'of memory, addressable in process' },
  { figure: 'tens of \u00b5s', note: 'for a random read from NVMe' },
];

/** The worked example the lesson uses: current load against the ceiling, with
 *  the review booked at half of it. */
const CEILING_LOAD = 600;
const CEILING_MAX = 5000;
const CEILING_TRIPWIRE = 0.5;

function CeilingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const cardsTop = 112;
  const cardHeight = 150;
  const cardGap = 24;
  const cardWidth = (width - cardGap * 2) / 3;
  const trackY = 336;
  const trackHeight = 48;
  const stripY = 452;

  const cards = wntsBeat(frame, 6.2, 0.55);
  const bar = wntsBeat(frame, 12.8, 0.5);
  const strip = wntsBeat(frame, 17.8, 0.4);

  const fillWidth = (CEILING_LOAD / CEILING_MAX) * width;
  const tripwireX = CONTENT.left + CEILING_TRIPWIRE * width;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'How far one machine goes, before you design around it'}
      </Label>

      <g opacity={cards}>
        {MACHINE_STATS.map((stat, i) => {
          const x = CONTENT.left + i * (cardWidth + cardGap);
          return (
            <g key={stat.figure}>
              <rect
                x={x}
                y={cardsTop}
                width={cardWidth}
                height={cardHeight}
                rx={12}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              {/* 11 characters at 40px mono is the ceiling for a card. */}
              <text
                x={x + cardWidth / 2}
                y={cardsTop + 74}
                textAnchor="middle"
                fontSize={40}
                fontWeight={700}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {stat.figure}
              </text>
              <Label x={x + cardWidth / 2} y={cardsTop + 112} size={19} color={palette.textMuted}>
                {stat.note}
              </Label>
            </g>
          );
        })}
      </g>

      <g opacity={bar}>
        <Label x={CONTENT.left} y={300} size={21} color={palette.text} anchor="start">
          {'A relational database on one of these: thousands to tens of thousands of simple transactions a second'}
        </Label>

        {/* The track is drawn full width from frame 0, so the bar is never an
            empty strip while the fill is still being read. */}
        <rect
          x={CONTENT.left}
          y={trackY}
          width={width}
          height={trackHeight}
          rx={8}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect
          x={CONTENT.left}
          y={trackY}
          width={fillWidth}
          height={trackHeight}
          rx={8}
          fill={withAlpha(palette.ok, 0.85)}
        />
        <line
          x1={tripwireX}
          y1={trackY - 8}
          x2={tripwireX}
          y2={trackY + trackHeight + 8}
          stroke={palette.warn}
          strokeWidth={2.4}
        />
        <Label x={CONTENT.left + fillWidth + 16} y={trackY + trackHeight / 2} size={20} color={palette.ok} anchor="start">
          {'600 req/s today'}
        </Label>
        <Label x={tripwireX} y={trackY + trackHeight + 24} size={18} color={palette.warn}>
          {'review booked here'}
        </Label>
        {/* The ceiling label sits under the right end of the track rather than
            above it, where it floated free of anything. */}
        <Label
          x={CONTENT.right}
          y={trackY + trackHeight + 24}
          size={19}
          color={palette.textMuted}
          anchor="end"
        >
          {'the ceiling, about 5,000 req/s'}
        </Label>
      </g>

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={82}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 31} size={23} color={palette.text}>
          {'Twelve percent of the ceiling, and fourteen months before half of it'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 58} size={18} color={palette.textMuted}>
          {'A single machine is still a single failure domain - that is a separate decision'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** A request budget in which one line is four fifths of the total. Illustrative,
 *  but the shape is the common one. */
const BUDGET: readonly { label: string; ms: number; tone: 'bad' | 'fine' }[] = [
  { label: 'One query without an index', ms: 340, tone: 'bad' },
  { label: 'Application', ms: 40, tone: 'fine' },
  { label: 'Serialisation', ms: 25, tone: 'fine' },
  { label: 'Everything else', ms: 15, tone: 'fine' },
];
const BUDGET_TOTAL = BUDGET.reduce((sum, part) => sum + part.ms, 0);

/** Each paired with the symptom it produces, because all four get read as
 *  "we have outgrown this" and none of them is a throughput problem. */
const CULPRITS: readonly [string, string][] = [
  ['One query without an index', 'latency climbs under load'],
  ['An N+1 loop: 400 queries a page', 'the database looks saturated'],
  ['A third-party call inside the handler', 'every thread blocked, waiting'],
  ['A connection pool sized at ten', 'a queue that is not in your code'],
];

const CULPRIT_ROW = 46;
const CULPRIT_GAP = 10;

function ConstraintScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const barY = 126;
  const barHeight = 66;
  const legendY = 218;
  const culpritsTop = 248;
  const stripY = culpritsTop + CULPRITS.length * CULPRIT_ROW + (CULPRITS.length - 1) * CULPRIT_GAP + 18;

  const culprits = wntsBeat(frame, 6.4, 0.5);
  const strip = wntsBeat(frame, 13.0, 0.4);

  let runningX = CONTENT.left;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Where the 420 milliseconds actually went'}
      </Label>

      {BUDGET.map((part) => {
        const segmentWidth = (part.ms / BUDGET_TOTAL) * width;
        const x = runningX;
        runningX += segmentWidth;
        const tone = part.tone === 'bad' ? palette.danger : palette.compute;
        return (
          <g key={part.label}>
            <rect
              x={x}
              y={barY}
              width={segmentWidth - 3}
              height={barHeight}
              rx={6}
              fill={withAlpha(tone, part.tone === 'bad' ? 0.82 : 0.5)}
            />
            {part.tone === 'bad' ? (
              <Label x={x + segmentWidth / 2} y={barY + barHeight / 2} size={23} color={palette.bg}>
                {`${part.label} - ${part.ms} ms`}
              </Label>
            ) : null}
          </g>
        );
      })}

      <Label x={CONTENT.left} y={legendY} size={18} color={palette.textMuted} anchor="start">
        {'The rest, in order: application 40 ms, serialisation 25 ms, everything else 15 ms'}
      </Label>
      <Label x={CONTENT.right} y={legendY} size={18} color={palette.textMuted} anchor="end">
        {'Distributing this moves the query, it does not fix it'}
      </Label>

      <g opacity={culprits}>
        {CULPRITS.map(([culprit, symptom], i) => {
          const y = culpritsTop + i * (CULPRIT_ROW + CULPRIT_GAP);
          return (
            <g key={culprit}>
              <rect
                x={CONTENT.left}
                y={y}
                width={width}
                height={CULPRIT_ROW}
                rx={8}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.3}
              />
              <circle cx={CONTENT.left + 26} cy={y + CULPRIT_ROW / 2} r={5} fill={palette.danger} />
              <Label x={CONTENT.left + 48} y={y + CULPRIT_ROW / 2} size={21} color={palette.text} anchor="start">
                {culprit}
              </Label>
              {/* 32 characters at 18px is the ceiling before the margin. */}
              <Label x={CONTENT.right - 24} y={y + CULPRIT_ROW / 2} size={18} color={palette.textMuted} anchor="end">
                {symptom}
              </Label>
            </g>
          );
        })}
      </g>

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={82}
          rx={9}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 31} size={23} color={palette.text}>
          {'And sometimes the constraint is six engineers already running four services'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 58} size={18} color={palette.textMuted}>
          {'Adding services there is adding to the only resource already exhausted'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const GOOD_NO: readonly { part: string; line: string }[] = [
  { part: 'The number', line: 'We are at 12% of this machine. Half the ceiling in fourteen months.' },
  { part: 'The tripwire', line: 'An alert at 50% sustained for a week, and a review when we cross it.' },
  { part: 'The plan', line: 'First a bigger instance, about a year of runway. Then split the reads.' },
  { part: 'The alternative', line: 'Three weeks on the slow checkout query and the deploy pipeline.' },
];

const NO_ROW = 80;
const NO_GAP = 14;

function SayingNoScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const top = 100;
  const stripY = top + GOOD_NO.length * NO_ROW + (GOOD_NO.length - 1) * NO_GAP + 22;

  const rows = wntsBeat(frame, 1.4, 0.55);
  const trade = wntsBeat(frame, 6.4, 0.5, 20);
  const strip = wntsBeat(frame, 11.4, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A no that does not sound complacent, in four parts'}
      </Label>

      {GOOD_NO.map((row, i) => {
        const y = top + i * (NO_ROW + NO_GAP);
        const isAlternative = i === GOOD_NO.length - 1;
        return (
          <g key={row.part} opacity={rows}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={NO_ROW}
              rx={10}
              fill={palette.surface}
              stroke={isAlternative ? palette.accent : palette.border}
              strokeWidth={isAlternative ? 1.4 + trade : 1.4}
            />
            {/* 15 characters at 22px is the ceiling before the sentence. */}
            <Label
              x={CONTENT.left + 24}
              y={y + NO_ROW / 2}
              size={22}
              color={isAlternative ? palette.accent : palette.ok}
              anchor="start"
            >
              {row.part}
            </Label>
            {/* 71 characters at 21px is the ceiling before the right margin. */}
            <Label x={CONTENT.left + 250} y={y + NO_ROW / 2} size={21} color={palette.text} anchor="start">
              {row.line}
            </Label>
          </g>
        );
      })}

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={70}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 27} size={23} color={palette.text}>
          {'A no that frees capacity for something visible is a trade, not a refusal'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 51} size={18} color={palette.textMuted}>
          {'Write it down where the decision will be reopened, which it will be'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const underline = wntsBeat(frame, 1.4, 0.2, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Scale once, on evidence'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Not on a topology', 'somebody else needed.']}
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

export default function WhenNotToScale() {
  return (
    <LessonVideo title={title} eyebrow="Trade-off Reasoning" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.8} name="what-the-split-costs">
        <SplitCostScene />
      </Scene>

      <Scene from={27.2} durationInSeconds={24} name="one-machine">
        <CeilingScene />
      </Scene>

      <Scene from={51.2} durationInSeconds={19.8} name="the-real-constraint">
        <ConstraintScene />
      </Scene>

      <Scene from={71} durationInSeconds={17} name="a-good-no">
        <SayingNoScene />
      </Scene>

      <Scene from={88} durationInSeconds={6.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
