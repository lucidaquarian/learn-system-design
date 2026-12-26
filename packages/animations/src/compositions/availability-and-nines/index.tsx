import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Label,
  MONO_STACK,
  Server,
  SloBudget,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Availability, Nines, and What They Cost';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  unconverted: 2.4,
  budget: 16,
  composition: 38,
  cost: 62,
  closing: 82,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/** Ordinary events, and what each spends from a four-nines year. */
const CLAIMS = [
  { id: 'deploy', label: 'one bad deploy', minutes: 32, cue: 7.5 },
  { id: 'failover', label: 'one database failover', minutes: 25, cue: 10.0 },
  { id: 'window', label: 'a quarterly maintenance window', minutes: 60, cue: 12.0 },
];

/**
 * Scene 1 — the adjective, and the number nobody converted it to.
 *
 * The budget bar and all three claim slots are drawn from the first frame;
 * only the spent lengths wait for their cue, so the lower half of the frame is
 * never the empty band it was in the first cut.
 */
function UnconvertedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BUDGET_MINUTES = 52;
  const BAR_X = 262;
  const BAR_W = 760;
  const PER_MINUTE = BAR_W / BUDGET_MINUTES;
  const BUDGET_Y = 300;
  const ROW_TOP = 372;
  const ROW_STEP = 68;
  const BAR_H = 40;

  const spent = CLAIMS.filter((c) => frame >= local(SCENE.unconverted, c.cue)).reduce(
    (sum, c) => sum + c.minutes,
    0,
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'An adjective, and the number it hides'}
      </Label>

      <text
        x={CONTENT.centreX}
        y={158}
        textAnchor="middle"
        fontSize={56}
        fontWeight={700}
        fill={palette.text}
      >
        {'\u201cIt needs four nines.\u201d'}
      </text>
      <Label x={CONTENT.centreX} y={204} size={25} color={palette.textMuted}>
        {'99.99% of 525,600 minutes'}
      </Label>

      {/* The year's whole budget. */}
      <Label x={BAR_X - 18} y={BUDGET_Y + 8} size={25} anchor="end" color={palette.ok}>
        {'52 minutes'}
      </Label>
      <rect
        x={BAR_X}
        y={BUDGET_Y - 23}
        width={BAR_W}
        height={46}
        rx={8}
        fill={withAlpha(palette.ok, 0.16)}
        stroke={palette.ok}
        strokeWidth={2}
      />
      <Label
        x={BAR_X + BAR_W + 18}
        y={BUDGET_Y + 8}
        size={23}
        anchor="start"
        color={palette.textMuted}
      >
        {'the whole year'}
      </Label>

      {CLAIMS.map((claim, i) => {
        const y = ROW_TOP + i * ROW_STEP;
        const landed = frame >= local(SCENE.unconverted, claim.cue);
        const width = Math.min(claim.minutes, BUDGET_MINUTES) * PER_MINUTE;
        const over = claim.minutes > BUDGET_MINUTES;
        return (
          <g key={claim.id}>
            <Label x={BAR_X - 18} y={y + 7} size={23} anchor="end" color={palette.text}>
              {`${claim.minutes} min`}
            </Label>
            <rect
              x={BAR_X}
              y={y - BAR_H / 2}
              width={BAR_W}
              height={BAR_H}
              rx={7}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.5}
              strokeDasharray="9 7"
            />
            <rect
              x={BAR_X}
              y={y - BAR_H / 2}
              width={width}
              height={BAR_H}
              rx={7}
              fill={palette.danger}
              fillOpacity={0.8}
              opacity={fadeIn(frame, local(SCENE.unconverted, claim.cue), 14)}
            />
            <Label
              x={BAR_X + 16}
              y={y + 7}
              size={22}
              anchor="start"
              color={landed ? palette.text : palette.textMuted}
            >
              {claim.label}
            </Label>
            {over ? (
              <Label
                x={BAR_X + BAR_W + 18}
                y={y + 7}
                size={22}
                anchor="start"
                color={palette.danger}
                opacity={fadeIn(frame, local(SCENE.unconverted, claim.cue) + 8, 14)}
              >
                {'past the end'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <text
        x={CONTENT.centreX}
        y={CONTENT.bottom - 48}
        textAnchor="middle"
        fontSize={30}
        fontWeight={700}
        fill={spent > BUDGET_MINUTES ? palette.danger : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${spent} minutes claimed, out of 52`}
      </text>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Nines are a budget, not a specification.']}
        size={28}
        color={palette.accent}
        opacity={heldEmphasis(frame, local(SCENE.unconverted, 12.0), 0.4)}
      />
    </Stage>
  );
}

interface TargetBeat {
  /** Seconds from the start of the budget scene. */
  at: number;
  target: string;
}

const TARGET_BEATS: readonly TargetBeat[] = [
  { at: 0, target: 'two' },
  { at: 5.5, target: 'three' },
  { at: 11, target: 'four' },
  { at: 16.5, target: 'five' },
];

/**
 * Scene 2 — one widget, four targets. The same three cards are on screen
 * throughout and only their figures move, which is the comparison.
 */
function BudgetScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let beat = TARGET_BEATS[0] as TargetBeat;
  for (const candidate of TARGET_BEATS) if (seconds >= candidate.at) beat = candidate;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 30,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1150, height: 552 }}>
        <SloBudget presentation staticFrame={frame} target={beat.target} series={5} />
      </div>
    </AbsoluteFill>
  );
}

/** Things two "redundant" copies quietly have in common. */
const SHARED = ['the same rack', 'the same zone', 'the same build', 'the same balancer'];

/**
 * Scene 3 — the two ways availability composes, in one picture.
 *
 * Both arrangements are drawn from the first frame; the results and the caveat
 * land on their cues into slots that are already outlined. The inversion from
 * multiplying to complementing is the point, so the two have to be on screen
 * together rather than cut between.
 */
function CompositionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SERIES = local(SCENE.composition, 44.0);
  const PARALLEL = local(SCENE.composition, 50.0);
  const CAVEAT = local(SCENE.composition, 56.0);

  const NODE_W = 110;
  const NODE_H = 60;
  const GAP = 22;
  const SERIES_Y = 200;
  const PARALLEL_TOP = 406;
  const PARALLEL_STEP = 92;
  const RESULT_X = 940;
  const RESULT_W = 276;
  const seriesFirst = 84 + NODE_W / 2;

  const result = (y: number, value: string, downtime: string, colour: string, landed: number) => (
    <g>
      <rect
        x={RESULT_X}
        y={y - 56}
        width={RESULT_W}
        height={112}
        rx={12}
        fill={frame >= landed ? withAlpha(colour, 0.12) : 'none'}
        stroke={colour}
        strokeWidth={2}
        strokeDasharray={frame >= landed ? undefined : '10 8'}
      />
      <text
        x={RESULT_X + RESULT_W / 2}
        y={y - 6}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
        opacity={fadeIn(frame, landed, 14)}
      >
        {value}
      </text>
      <Label
        x={RESULT_X + RESULT_W / 2}
        y={y + 32}
        size={21}
        color={palette.textMuted}
        opacity={fadeIn(frame, landed + 8, 14)}
      >
        {downtime}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'The same 99.9%, arranged two ways'}
      </Label>

      {/* In series: every one has to be up. */}
      <Label x={84} y={140} size={23} anchor="start" color={palette.textMuted}>
        {'five in series \u2014 the request needs all of them'}
      </Label>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = seriesFirst + i * (NODE_W + GAP);
        return (
          <g key={`series-${i}`}>
            {i < 4 ? (
              <Arrow
                from={{ x: x + NODE_W / 2 - 4, y: SERIES_Y }}
                to={{ x: x + NODE_W / 2 + GAP + 4, y: SERIES_Y }}
                color={palette.border}
                width={2}
                head={false}
              />
            ) : null}
            <Server x={x} y={SERIES_Y} width={NODE_W} height={NODE_H} label="99.9%" />
          </g>
        );
      })}
      <text
        x={seriesFirst + (4 * (NODE_W + GAP)) / 2}
        y={286}
        textAnchor="middle"
        fontSize={25}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
        opacity={heldEmphasis(frame, SERIES, 0.4)}
      >
        {'0.999 ^ 5'}
      </text>
      {result(SERIES_Y, '99.5%', '44 hours a year', palette.warn, SERIES)}

      <line
        x1={CONTENT.left}
        y1={322}
        x2={CONTENT.right}
        y2={322}
        stroke={palette.border}
        strokeWidth={1.5}
      />

      {/* In parallel: either will do. */}
      <Label x={84} y={352} size={23} anchor="start" color={palette.textMuted}>
        {'two in parallel \u2014 either one will do'}
      </Label>
      {[0, 1].map((i) => (
        <Server
          key={`parallel-${i}`}
          x={seriesFirst + NODE_W / 2}
          y={PARALLEL_TOP + i * PARALLEL_STEP}
          width={NODE_W}
          height={NODE_H}
          label="99.9%"
        />
      ))}
      <text
        x={430}
        y={PARALLEL_TOP + PARALLEL_STEP / 2 + 8}
        textAnchor="middle"
        fontSize={25}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
        opacity={heldEmphasis(frame, PARALLEL, 0.4)}
      >
        {'1 - 0.001 ^ 2'}
      </text>
      {result(
        PARALLEL_TOP + PARALLEL_STEP / 2,
        '99.9999%',
        '32 seconds a year',
        palette.ok,
        PARALLEL,
      )}

      {/* The caveat sits in an outlined slot from the first frame, because the
          six-nines figure is what people walk away with otherwise. */}
      <rect
        x={566}
        y={PARALLEL_TOP - 38}
        width={340}
        height={168}
        rx={10}
        fill={frame >= CAVEAT ? withAlpha(palette.danger, 0.1) : 'none'}
        stroke={frame >= CAVEAT ? palette.danger : palette.border}
        strokeWidth={1.5}
        strokeDasharray={frame >= CAVEAT ? undefined : '9 7'}
      />
      <Label
        x={586}
        y={PARALLEL_TOP - 4}
        size={22}
        anchor="start"
        color={frame >= CAVEAT ? palette.danger : palette.textMuted}
      >
        {'only if they share nothing'}
      </Label>
      {SHARED.map((item, i) => (
        <Label
          key={item}
          x={586}
          y={PARALLEL_TOP + 32 + i * 28}
          size={20}
          anchor="start"
          color={palette.textMuted}
          opacity={fadeIn(frame, CAVEAT + 8 + i * 5, 12)}
        >
          {item}
        </Label>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Availability multiplies along a path and compounds against you.']}
        size={27}
        color={palette.text}
        opacity={heldEmphasis(frame, SERIES, 0.35)}
      />
    </Stage>
  );
}

/** What each successive nine removes, and what it costs to remove it. */
const STEPS = [
  {
    id: 'two',
    target: '99%',
    minutes: 5256,
    downtime: '3.6 days',
    buys: ['restart on failure', 'someone on call'],
  },
  {
    id: 'three',
    target: '99.9%',
    minutes: 526,
    downtime: '8.8 hours',
    buys: ['no single database', 'deploys without downtime'],
  },
  {
    id: 'four',
    target: '99.99%',
    minutes: 52.6,
    downtime: '52 minutes',
    buys: ['automatic failover', 'health checks that work'],
  },
  {
    id: 'five',
    target: '99.999%',
    minutes: 5.3,
    downtime: '5.3 minutes',
    buys: ['unattended recovery', 'more than one region'],
  },
];

/** Scene 4 — the staircase, drawn complete, with the emphasis walking down it. */
function CostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COL_W = 258;
  const GAP = 38;
  const firstX = CONTENT.centreX - (STEPS.length * COL_W + (STEPS.length - 1) * GAP) / 2;
  const BASE = 342;
  /** Log scale: a linear one would draw the last three bars as a smear. */
  const barHeight = (minutes: number) => Math.log10(minutes) * 46;

  const walk = (i: number) => local(SCENE.cost, 62.0) + i * at(2.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Each nine removes ninety per cent of what is left'}
      </Label>

      {STEPS.map((step, i) => {
        const x = firstX + i * (COL_W + GAP);
        const h = barHeight(step.minutes);
        const spoken = walk(i);
        const next = STEPS[i + 1];
        const speaking = frame >= spoken && (next ? frame < walk(i + 1) : true);
        const colour = speaking ? palette.accent : palette.route;
        return (
          <g key={step.id} opacity={heldEmphasis(frame, spoken, 0.62)}>
            <rect
              x={x + 42}
              y={BASE - h}
              width={COL_W - 84}
              height={h}
              rx={6}
              fill={colour}
              fillOpacity={speaking ? 0.9 : 0.6}
            />
            <text
              x={x + COL_W / 2}
              y={BASE - h - 16}
              textAnchor="middle"
              fontSize={24}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {step.downtime}
            </text>
            <line
              x1={x + 8}
              y1={BASE}
              x2={x + COL_W - 8}
              y2={BASE}
              stroke={palette.border}
              strokeWidth={2}
            />
            <text
              x={x + COL_W / 2}
              y={BASE + 42}
              textAnchor="middle"
              fontSize={30}
              fontWeight={700}
              fill={speaking ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {step.target}
            </text>
            {/* 26 characters at size 21 is the ceiling in a 258px column. */}
            <Caption
              x={x + COL_W / 2}
              y={BASE + 96}
              lines={step.buys}
              size={21}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      {/* The step between columns, said once per gap: without it the band
          under the captions carried nothing for the whole scene. */}
      {[0, 1, 2].map((i) => {
        const left = firstX + i * (COL_W + GAP) + COL_W / 2;
        const right = firstX + (i + 1) * (COL_W + GAP) + COL_W / 2;
        return (
          <g key={`step-${i}`} opacity={heldEmphasis(frame, walk(i + 1), 0.45)}>
            <Arrow
              from={{ x: left + 54, y: 528 }}
              to={{ x: right - 54, y: 528 }}
              color={palette.route}
              width={2}
            />
            <Label x={(left + right) / 2} y={504} size={21} color={palette.textMuted}>
              {'ten times less'}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 4}
        lines={['The remaining downtime is always the part that was hard to remove.']}
        size={27}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.cost, 75.0), 0.35)}
      />
    </Stage>
  );
}

/** Scene 5 — the question that replaces the adjective. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['How many minutes a month,', 'and what happens in the minute after that?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function AvailabilityAndNines() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.unconverted} durationInSeconds={13.6} name="unconverted">
        <UnconvertedScene />
      </Scene>
      <Scene from={SCENE.budget} durationInSeconds={22} name="the-budget">
        <BudgetScene />
      </Scene>
      <Scene from={SCENE.composition} durationInSeconds={24} name="series-and-parallel">
        <CompositionScene />
      </Scene>
      <Scene from={SCENE.cost} durationInSeconds={20} name="cost-of-a-nine">
        <CostScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
