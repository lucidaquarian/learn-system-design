import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  progress,
  easeOutCubic,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'A Framework for Any Design Question';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element that is on screen from frame 0 and takes the
 *  foreground on its cue. Seconds are scene-local. */
const frameworkBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

interface FrameworkPhase {
  name: string;
  share: number;
  produces: string;
}

/** Shares are the lesson's table, so the bars and the script cannot disagree. */
const FRAMEWORK_PHASES: readonly FrameworkPhase[] = [
  { name: 'Requirements', share: 15, produces: 'A scope you both agreed to' },
  { name: 'Estimation', share: 10, produces: 'Two or three deciding numbers' },
  { name: 'High-level design', share: 25, produces: 'Boxes, arrows, a data model' },
  { name: 'Deep dives', share: 30, produces: 'Two or three mechanisms in detail' },
  { name: 'Bottlenecks', share: 15, produces: 'What breaks first, and the fix' },
  { name: 'Evolution', share: 5, produces: 'What changes at ten times the scale' },
];

const PHASE_ROW_H = 70;
const PHASE_GAP = 11;
/** 30% is the widest share, so the track is sized for it and nothing overflows. */
const BAR_W = 300;
const BAR_X = CONTENT.left + 328;
const PRODUCES_X = CONTENT.left + 700;

/**
 * Scene 1 — the six phases, all six drawn from the first frame.
 *
 * Revealing one phase per cue would spend the first twelve seconds on a heading
 * that says "six" above one row. The complete ladder is there immediately; the
 * cues move the emphasis, fill the time bars and light the dependency chain.
 */
function PhasesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene-local seconds. Absolute cue times minus the 2.4s scene start.
  const names = frameworkBeat(frame, 4.8, 0.5);
  const chain = frameworkBeat(frame, 10.1, 0.3);
  const bars = progress(frame, 21.6 * FPS, 22, easeOutCubic);

  const top = stackTop(FRAMEWORK_PHASES.length, PHASE_ROW_H, PHASE_GAP);
  const rowY = (i: number) => top + i * (PHASE_ROW_H + PHASE_GAP);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 8} size={FONT.heading} color={palette.textMuted}>
        {'Six phases, and the order is the method'}
      </Label>

      {/* The chain down the left edge: every phase consumes the one above it. */}
      <line
        x1={CONTENT.left + 18}
        y1={rowY(0) + PHASE_ROW_H / 2}
        x2={CONTENT.left + 18}
        y2={rowY(FRAMEWORK_PHASES.length - 1) + PHASE_ROW_H / 2}
        stroke={palette.accent}
        strokeWidth={2.4}
        opacity={chain}
      />

      {FRAMEWORK_PHASES.map((phase, i) => {
        const y = rowY(i);
        const tone = i === 3 ? palette.accent : palette.text;
        return (
          <g key={phase.name}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={PHASE_ROW_H}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <circle cx={CONTENT.left + 18} cy={y + PHASE_ROW_H / 2} r={13} fill={palette.accent} />
            <text
              x={CONTENT.left + 18}
              y={y + PHASE_ROW_H / 2 + 6}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill={palette.bg}
              style={{ fontFamily: MONO_STACK }}
            >
              {i + 1}
            </text>

            <Label
              x={CONTENT.left + 46}
              y={y + PHASE_ROW_H / 2}
              size={23}
              weight={650}
              anchor="start"
              color={tone}
              opacity={names}
            >
              {phase.name}
            </Label>

            {/* Outlined track from the first frame, so the bar fills a slot the
                viewer is already looking at rather than arriving from nothing. */}
            <rect
              x={BAR_X}
              y={y + PHASE_ROW_H / 2 - 11}
              width={BAR_W}
              height={22}
              rx={5}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={BAR_X}
              y={y + PHASE_ROW_H / 2 - 11}
              width={(BAR_W * phase.share * bars) / 30}
              height={22}
              rx={5}
              fill={withAlpha(palette.accent, 0.55)}
            />
            <text
              x={BAR_X + BAR_W + 16}
              y={y + PHASE_ROW_H / 2 + 6}
              textAnchor="start"
              fontSize={18}
              fontWeight={600}
              fill={palette.textMuted}
              opacity={bars}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${phase.share}%`}
            </text>

            <Label
              x={PRODUCES_X}
              y={y + PHASE_ROW_H / 2}
              size={17}
              anchor="start"
              color={palette.textMuted}
            >
              {phase.produces}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const FUNCTIONAL = ['A user posts a message', 'A follower sees it', 'A post can be deleted'];
const NON_FUNCTIONAL = [
  'Scale, and the read-write ratio',
  'Latency, write path and read path apart',
  'Consistency: how stale may a read be',
  'Availability and durability',
  'Retention, and where old data lives',
];

const REQ_COL_W = 540;
const REQ_GAP = 48;
const REQ_X0 = (WIDTH - (2 * REQ_COL_W + REQ_GAP)) / 2;

/** Scene 2 — the two kinds of requirement, both columns complete from frame 0. */
function RequirementsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 30s absolute.
  const doesIt = frameworkBeat(frame, 6, 0.5);
  const howIt = frameworkBeat(frame, 12, 0.5);
  const propose = frameworkBeat(frame, 18.5, 0.42);

  const column = (
    i: number,
    heading: string,
    items: readonly string[],
    footer: string,
    tone: string,
    emphasis: number,
  ) => {
    const x = REQ_X0 + i * (REQ_COL_W + REQ_GAP);
    return (
      <g opacity={emphasis}>
        <rect
          x={x}
          y={124}
          width={REQ_COL_W}
          height={326}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + REQ_COL_W / 2} y={162} size={23} weight={700} color={tone}>
          {heading}
        </Label>
        {items.map((item, r) => (
          <g key={item}>
            <rect x={x + 30} y={200 + r * 40} width={9} height={9} rx={2} fill={tone} />
            <Label
              x={x + 54}
              y={205 + r * 40}
              size={18}
              anchor="start"
              color={palette.text}
              weight={500}
            >
              {item}
            </Label>
          </g>
        ))}
        <Label x={x + REQ_COL_W / 2} y={420} size={17} color={palette.textMuted}>
          {footer}
        </Label>
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Two kinds of requirement'}
      </Label>

      {column(
        0,
        'What it does',
        FUNCTIONAL,
        'Every one of these fits on one machine',
        palette.textMuted,
        doesIt,
      )}
      {column(
        1,
        'How it does it',
        NON_FUNCTIONAL,
        'These decide the architecture',
        palette.accent,
        howIt,
      )}

      {/* The exchange is on screen from frame 0 at reduced emphasis, so the
          bottom third of the frame is never blank. */}
      <g opacity={propose}>
        <rect
          x={REQ_X0}
          y={474}
          width={2 * REQ_COL_W + REQ_GAP}
          height={102}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label
          x={REQ_X0 + 28}
          y={506}
          size={19}
          anchor="start"
          color={palette.danger}
          weight={600}
        >
          {'Ask "how many users?" and you get a shrug.'}
        </Label>
        <Label x={REQ_X0 + 28} y={546} size={19} anchor="start" color={palette.ok} weight={600}>
          {'Say "I will assume a hundred million" and you get a correction.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

interface EstimateCard {
  figure: string;
  what: string;
  consequence: readonly string[];
}

/**
 * Illustrative figures, derived in the script from 100 million daily users
 * posting twice and reading twenty times a day, at a peak of three times mean.
 */
const ESTIMATE_CARDS: readonly EstimateCard[] = [
  {
    figure: '7 k/s',
    what: 'Writes per second at peak',
    consequence: ['Past one node, so', 'something is sharded'],
  },
  {
    figure: '70 k/s',
    what: 'Reads per second at peak',
    consequence: ['Ten reads per write, so', 'a cache earns its keep'],
  },
  {
    figure: '29 TB/yr',
    what: 'Storage after retention',
    consequence: ['Does not fit one disk,', 'so plan the split now'],
  },
];

const EST_CARD_W = 360;
const EST_GAP = 32;
const EST_X0 = (WIDTH - (3 * EST_CARD_W + 2 * EST_GAP)) / 2;

/** Scene 3 — three numbers, each with its consequence attached. */
function EstimationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 55s absolute; the "consequence attached" cue is 61s.
  const consequences = frameworkBeat(frame, 6, 0.4);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 6} size={FONT.heading} color={palette.textMuted}>
        {'Three figures, four minutes'}
      </Label>

      {ESTIMATE_CARDS.map((card, i) => {
        const x = EST_X0 + i * (EST_CARD_W + EST_GAP);
        return (
          <g key={card.what}>
            <rect
              x={x}
              y={136}
              width={EST_CARD_W}
              height={330}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + EST_CARD_W / 2} y={178} size={18} color={palette.textMuted}>
              {card.what}
            </Label>
            <text
              x={x + EST_CARD_W / 2}
              y={254}
              textAnchor="middle"
              fontSize={52}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {card.figure}
            </text>
            <line
              x1={x + 40}
              y1={292}
              x2={x + EST_CARD_W - 40}
              y2={292}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <g opacity={consequences}>
              <Caption
                x={x + EST_CARD_W / 2}
                y={330}
                lines={[...card.consequence]}
                size={19}
                color={palette.text}
                lineHeight={1.5}
              />
            </g>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={514}
        lines={[
          'Illustrative: 100 million daily users, two posts and twenty feed loads each, peak at three times mean.',
        ]}
        size={17}
        color={palette.textMuted}
      />
      <Label x={CONTENT.centreX} y={562} size={22} weight={650} color={palette.text}>
        {'A figure without a consequence is arithmetic, not design'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

interface PracticeCard {
  /** Scene-local seconds this card takes the foreground. */
  at: number;
  heading: string;
  lines: readonly string[];
}

const PRACTICE_CARDS: readonly PracticeCard[] = [
  {
    at: 0,
    heading: 'Deep dive where it is won or lost',
    lines: ['Two or three mechanisms. Name the cost,', 'and the condition to choose otherwise.'],
  },
  {
    at: 6,
    heading: 'Say what you are not designing',
    lines: ['Out loud it reads as judgement.', 'Left silent it reads as an omission.'],
  },
  {
    at: 12.5,
    heading: 'Settle the criterion, not the option',
    lines: ['Turn a disagreement about a solution', 'into a question about a requirement.'],
  },
  {
    at: 19,
    heading: 'Find your own bottleneck',
    lines: ['Name what saturates, the fix, and the', 'bottleneck that the fix promotes.'],
  },
];

const PRACTICE_W = 540;
const PRACTICE_H = 180;
const PRACTICE_GAP = 36;
const PRACTICE_X0 = (WIDTH - (2 * PRACTICE_W + PRACTICE_GAP)) / 2;
const PRACTICE_Y0 = CONTENT.centreY - (2 * PRACTICE_H + PRACTICE_GAP) / 2 + 22;

/** Scene 4 — four habits, as a complete grid with the emphasis moving. */
function PracticeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 2} size={FONT.heading} color={palette.textMuted}>
        {'Four habits that carry a round'}
      </Label>

      {PRACTICE_CARDS.map((card, i) => {
        const x = PRACTICE_X0 + (i % 2) * (PRACTICE_W + PRACTICE_GAP);
        const y = PRACTICE_Y0 + Math.floor(i / 2) * (PRACTICE_H + PRACTICE_GAP);
        const emphasis = frameworkBeat(frame, card.at, 0.45);
        return (
          <g key={card.heading} opacity={emphasis}>
            <rect
              x={x}
              y={y}
              width={PRACTICE_W}
              height={PRACTICE_H}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <rect x={x} y={y} width={4} height={PRACTICE_H} rx={2} fill={palette.accent} />
            <Label x={x + 28} y={y + 48} size={22} weight={700} anchor="start" color={palette.text}>
              {card.heading}
            </Label>
            <Caption
              x={x + 28}
              y={y + 92}
              lines={[...card.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.5}
              anchor="start"
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function FrameworkClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={['Which requirement does', 'this decision come from?']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={frameworkBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function AnsweringADesignQuestion() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={27.6} name="phases">
        <PhasesScene />
      </Scene>

      <Scene from={30} durationInSeconds={25} name="requirements">
        <RequirementsScene />
      </Scene>

      <Scene from={55} durationInSeconds={12.5} name="estimation">
        <EstimationScene />
      </Scene>

      <Scene from={67.5} durationInSeconds={25.5} name="practice">
        <PracticeScene />
      </Scene>

      <Scene from={93} durationInSeconds={7.2} name="closing">
        <FrameworkClosingScene />
      </Scene>
    </LessonVideo>
  );
}
