import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  AutoscalerSim,
  Caption,
  Label,
  MONO_STACK,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type LoadPattern,
  type ScalingStrategy,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Scaling Up vs Scaling Out';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  fork: 2.4,
  ceiling: 16,
  admission: 34,
  simulation: 50,
  curves: 68,
  closing: 82,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/** Scene 1 — the fork, with both branches drawn from the first frame. */
function ForkScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const UP = local(SCENE.fork, 7.0);
  const COMPARE = local(SCENE.fork, 11.5);

  const SOURCE = { x: 230, y: CONTENT.centreY };
  const UP_Y = 216;
  const OUT_Y = 450;
  const BRANCH_X = 720;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Two directions out'}
      </Label>

      <Server
        x={SOURCE.x}
        y={SOURCE.y}
        width={160}
        height={118}
        label="one server"
        sublabel="over capacity"
        status="danger"
      />

      <Arrow
        from={{ x: SOURCE.x + 88, y: SOURCE.y - 20 }}
        to={{ x: BRANCH_X - 150, y: UP_Y + 20 }}
        curve={-26}
        color={palette.compute}
        width={3}
      />
      <Arrow
        from={{ x: SOURCE.x + 88, y: SOURCE.y + 20 }}
        to={{ x: BRANCH_X - 190, y: OUT_Y }}
        curve={26}
        color={palette.route}
        width={3}
      />

      {/* Scale up. */}
      <g opacity={heldEmphasis(frame, UP, 0.55)}>
        <Server x={BRANCH_X - 40} y={UP_Y} width={210} height={150} label="one bigger server" />
        <Label x={BRANCH_X + 160} y={UP_Y - 38} size={30} anchor="start" color={palette.compute}>
          {'scale up'}
        </Label>
        <Caption
          x={BRANCH_X + 160}
          y={UP_Y + 6}
          lines={['a dropdown and a restart', 'no code changes at all']}
          size={22}
          color={palette.textMuted}
          anchor="start"
          lineHeight={1.5}
        />
      </g>

      {/* Scale out. */}
      <g opacity={heldEmphasis(frame, UP + 10, 0.55)}>
        {[0, 1, 2, 3].map((i) => (
          <Server
            key={i}
            x={BRANCH_X - 150 + i * 116}
            y={OUT_Y}
            width={104}
            height={86}
            label="server"
          />
        ))}
        <Label x={BRANCH_X + 330} y={OUT_Y - 44} size={30} anchor="start" color={palette.route}>
          {'scale out'}
        </Label>
        <Caption
          x={BRANCH_X + 330}
          y={OUT_Y}
          lines={['a change to how', 'the system is built']}
          size={22}
          color={palette.textMuted}
          anchor="start"
          lineHeight={1.5}
        />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['One of these gets unmade on a Tuesday. The other does not get unmade.']}
        size={27}
        color={palette.text}
        opacity={heldEmphasis(frame, COMPARE, 0.35)}
      />
    </Stage>
  );
}

/** Machine size against what it actually delivers. */
const SIZES = [
  { size: '1x', ideal: 1, actual: 1 },
  { size: '2x', ideal: 2, actual: 1.8 },
  { size: '4x', ideal: 4, actual: 3.1 },
  { size: '8x', ideal: 8, actual: 4.4 },
  { size: '16x', ideal: 16, actual: 5.2 },
];

/**
 * Scene 2 — the two things that end vertical scaling, in one chart.
 *
 * Both lines are drawn complete from the first frame: the gap between them is
 * the argument, and showing it assemble would hide it for most of the scene.
 */
function CeilingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SUBLINEAR = local(SCENE.ceiling, 21.5);
  const WALL = local(SCENE.ceiling, 27.5);

  const X0 = 178;
  const X1 = 860;
  const Y0 = 494;
  const Y1 = 158;
  const Y_MAX = 6;
  const step = (X1 - X0) / (SIZES.length - 1);
  const px = (i: number) => X0 + i * step;
  const py = (value: number) => Y0 - (Math.min(value, Y_MAX) / Y_MAX) * (Y0 - Y1);

  /**
   * The ideal line leaves the top of the chart rather than flattening against
   * it: a clamped path reads as the ideal plateauing too, which is the exact
   * opposite of the point.
   */
  const lastUnder = SIZES.reduce((acc, s, i) => (s.ideal <= Y_MAX ? i : acc), 0);
  const nextOver = SIZES[lastUnder + 1];
  const under = SIZES[lastUnder]!;
  const crossFraction = nextOver ? (Y_MAX - under.ideal) / (nextOver.ideal - under.ideal) : 0;
  const crossX = px(lastUnder) + crossFraction * step;
  const idealPath = `${SIZES.slice(0, lastUnder + 1)
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${px(i)} ${py(s.ideal)}`)
    .join(' ')} L ${crossX} ${py(Y_MAX)}`;
  const actualPath = SIZES.map((s, i) => `${i === 0 ? 'M' : 'L'} ${px(i)} ${py(s.actual)}`).join(
    ' ',
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'What the bigger machine actually delivers'}
      </Label>

      {[1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <line
            x1={X0}
            y1={py(v)}
            x2={X1}
            y2={py(v)}
            stroke={palette.grid}
            strokeWidth={1}
            opacity={0.5}
          />
          <text
            x={X0 - 14}
            y={py(v) + 7}
            textAnchor="end"
            fontSize={19}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${v}x`}
          </text>
        </g>
      ))}
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={palette.border} strokeWidth={2} />
      <Label x={X0 - 14} y={Y0 + 7} size={19} anchor="end" color={palette.textMuted}>
        {'0'}
      </Label>

      {SIZES.map((s, i) => (
        <text
          key={s.size}
          x={px(i)}
          y={Y0 + 34}
          textAnchor="middle"
          fontSize={21}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {s.size}
        </text>
      ))}
      {/* Dashed here is de-emphasis only: this is the line reality does not
          follow, and the label says so. */}
      <path
        d={idealPath}
        fill="none"
        stroke={palette.textMuted}
        strokeWidth={2.5}
        strokeDasharray="10 8"
      />
      <Label x={crossX - 16} y={py(Y_MAX) + 22} size={21} anchor="end" color={palette.textMuted}>
        {'what you paid for, still climbing'}
      </Label>

      <path d={actualPath} fill="none" stroke={palette.compute} strokeWidth={4} />
      {SIZES.map((s, i) => (
        <circle key={s.size} cx={px(i)} cy={py(s.actual)} r={6} fill={palette.compute} />
      ))}
      <Label
        x={px(3) + 14}
        y={py(4.4) + 44}
        size={22}
        anchor="start"
        color={palette.compute}
        opacity={heldEmphasis(frame, SUBLINEAR, 0.4)}
      >
        {'what you got'}
      </Label>

      {/* The wall at the end of the range. */}
      <g opacity={fadeIn(frame, WALL, 16)}>
        <line
          x1={X1 + 22}
          y1={Y1 - 20}
          x2={X1 + 22}
          y2={Y0}
          stroke={palette.danger}
          strokeWidth={4}
        />
        <Label x={X1 + 40} y={Y1 + 8} size={24} anchor="start" color={palette.danger}>
          {'the largest'}
        </Label>
        <Label x={X1 + 40} y={Y1 + 40} size={24} anchor="start" color={palette.danger}>
          {'machine on offer'}
        </Label>
        <Caption
          x={X1 + 40}
          y={Y1 + 100}
          lines={['After this there is', 'nowhere further to go,', 'at any price.']}
          size={21}
          color={palette.textMuted}
          anchor="start"
          lineHeight={1.5}
        />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={[
          'Shared memory bandwidth, lock contention, and the work that will not parallelise.',
        ]}
        size={25}
        color={palette.textMuted}
        opacity={heldEmphasis(frame, SUBLINEAR, 0.35)}
      />
    </Stage>
  );
}

const DEMANDS = [
  {
    id: 'stateless',
    title: 'Statelessness',
    note: ['sessions, uploads,', 'in-memory caches,', 'and the job that assumed', 'it ran alone'],
    footer: 'or every request sticks to one',
    cue: 39.5,
  },
  {
    id: 'partitioning',
    title: 'Partitioning',
    note: [
      'a key to split the data',
      'by, which decides which',
      'queries stay cheap and',
      'which scatter',
    ],
    footer: 'compute is easy to add; data is not',
    cue: 44.5,
  },
  {
    id: 'coordination',
    title: 'Coordination',
    note: [
      'who exists, who is',
      'healthy, who owns what,',
      'who leads \u2014 each a',
      'component that can fail',
    ],
    footer: 'and the whole fleet shares them',
    cue: 47.2,
  },
];

/** Scene 3 — the admission price, as three cards that are never empty. */
function AdmissionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CARD_W = 358;
  const GAP = 36;
  const CARD_H = 350;
  const firstX = CONTENT.centreX - (3 * CARD_W + 2 * GAP) / 2;
  const cardY = stackTop(1, CARD_H) + 8;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'No ceiling, but there is an admission price'}
      </Label>

      {DEMANDS.map((demand, i) => {
        const x = firstX + i * (CARD_W + GAP);
        const spoken = local(SCENE.admission, demand.cue);
        const next = DEMANDS[i + 1];
        const speaking =
          frame >= spoken && (next ? frame < local(SCENE.admission, next.cue) : true);
        return (
          <g key={demand.id} opacity={heldEmphasis(frame, spoken, 0.85)}>
            <rect
              x={x}
              y={cardY}
              width={CARD_W}
              height={CARD_H}
              rx={14}
              fill={speaking ? withAlpha(palette.route, 0.12) : palette.surface}
              stroke={speaking ? palette.route : palette.border}
              strokeWidth={speaking ? 3 : 1.5}
            />
            <Label
              x={x + CARD_W / 2}
              y={cardY + 62}
              size={32}
              color={speaking ? palette.route : palette.text}
            >
              {demand.title}
            </Label>
            <line
              x1={x + 40}
              y1={cardY + 92}
              x2={x + CARD_W - 40}
              y2={cardY + 92}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            {/* 24 characters at size 22 is the ceiling in a 358px card. */}
            <Caption
              x={x + CARD_W / 2}
              y={cardY + 146}
              lines={demand.note}
              size={22}
              color={palette.textMuted}
              lineHeight={1.6}
            />
            {/* 36 characters at size 20 is the ceiling in a 358px card. */}
            <Label
              x={x + CARD_W / 2}
              y={cardY + CARD_H - 34}
              size={20}
              color={speaking ? palette.warn : palette.textMuted}
            >
              {demand.footer}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['The complexity is permanent. The load that justified it may not be.']}
        size={27}
        color={palette.warn}
        opacity={heldEmphasis(frame, local(SCENE.admission, 44.5), 0.35)}
      />
    </Stage>
  );
}

interface SimBeat {
  /** Seconds from the start of the simulation scene. */
  at: number;
  pattern: LoadPattern;
  strategy: ScalingStrategy;
  warmupMinutes: number;
}

const SIM_BEATS: readonly SimBeat[] = [
  { at: 0, pattern: 'ramp', strategy: 'up', warmupMinutes: 3 },
  { at: 6, pattern: 'ramp', strategy: 'both', warmupMinutes: 3 },
  { at: 12, pattern: 'spike', strategy: 'both', warmupMinutes: 8 },
];

function SimulationScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let beat = SIM_BEATS[0] as SimBeat;
  for (const candidate of SIM_BEATS) if (seconds >= candidate.at) beat = candidate;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 30,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1160, height: 556 }}>
        <AutoscalerSim
          presentation
          staticFrame={frame}
          pattern={beat.pattern}
          strategy={beat.strategy}
          warmupMinutes={beat.warmupMinutes}
        />
      </div>
    </AbsoluteFill>
  );
}

/** Scene 5 — the two cost curves, and where they cross. */
function CurvesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CROSS = local(SCENE.curves, 74.0);

  const X0 = 200;
  const X1 = 1030;
  const Y0 = 480;
  const Y1 = 152;
  const span = X1 - X0;

  /** Vertical: gentle, then nearly straight up at the end of the range. */
  const upCost = (t: number) => 0.06 + 5 * t ** 4;
  /** Horizontal: a large fixed step, then nearly flat. */
  const outCost = (t: number) => 0.45 + 0.18 * t;
  const py = (c: number) => Y0 - Math.min(c, 1) * (Y0 - Y1);

  const samples = Array.from({ length: 241 }, (_, i) => i / 240);
  /**
   * The vertical curve is cut where it leaves the top of the chart rather than
   * clamped along it: a flat run against the ceiling reads as cost levelling
   * off, which is the opposite of what happens.
   */
  const line = (f: (t: number) => number) =>
    samples
      .filter((t) => f(t) <= 1)
      .map((t, i) => `${i === 0 ? 'M' : 'L'} ${X0 + t * span} ${py(f(t))}`)
      .join(' ');

  /** Where the curves meet, found by sampling rather than asserted. */
  let crossT = samples[samples.length - 1] as number;
  for (const t of samples) {
    if (upCost(t) >= outCost(t)) {
      crossT = t;
      break;
    }
  }
  const crossX = X0 + crossT * span;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Two cost curves, and the point where they cross'}
      </Label>

      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={palette.border} strokeWidth={2} />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 12} stroke={palette.border} strokeWidth={2} />
      <Label x={(X0 + X1) / 2} y={Y0 + 40} size={22} color={palette.textMuted}>
        {'load'}
      </Label>
      <Label x={X0 - 18} y={Y1 - 20} size={22} anchor="end" color={palette.textMuted}>
        {'cost'}
      </Label>

      <path d={line(upCost)} fill="none" stroke={palette.compute} strokeWidth={4} />
      <Label x={X0 + 24} y={py(upCost(0.1)) - 22} size={23} anchor="start" color={palette.compute}>
        {'scale up'}
      </Label>

      <path d={line(outCost)} fill="none" stroke={palette.route} strokeWidth={4} />
      <Label x={X1 - 24} y={py(outCost(1)) - 24} size={23} anchor="end" color={palette.route}>
        {'scale out'}
      </Label>

      <g opacity={heldEmphasis(frame, CROSS, 0.4)}>
        <line
          x1={crossX}
          y1={Y1 - 12}
          x2={crossX}
          y2={Y0}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <circle cx={crossX} cy={py(outCost(crossT))} r={8} fill={palette.accent} />
        <Label x={crossX} y={Y1 - 26} size={23} color={palette.accent}>
          {'the crossing'}
        </Label>
      </g>

      {/* Both read outward from the crossing, so neither can collide with it
          or with the other wherever the crossing lands. */}
      <Label x={crossX - 24} y={Y0 + 86} size={23} anchor="end" color={palette.compute}>
        {'below it: up is cheaper'}
      </Label>
      <Label
        x={crossX + 24}
        y={Y0 + 86}
        size={23}
        anchor="start"
        color={palette.danger}
        opacity={heldEmphasis(frame, CROSS, 0.4)}
      >
        {'above it: up is impossible at any price'}
      </Label>

      {/* The fixed step is the whole shape of the horizontal curve, and it is
          invisible unless the gap it starts from is marked. */}
      <g opacity={heldEmphasis(frame, 10, 0.5)}>
        <path
          d={`M ${X0 + 26} ${Y0} L ${X0 + 14} ${Y0} L ${X0 + 14} ${py(outCost(0))} L ${X0 + 26} ${py(
            outCost(0),
          )}`}
          fill="none"
          stroke={palette.route}
          strokeWidth={2}
        />
        {/* Two lines, not one. On one line at size 21 this runs to x=748 and
            the scale-up curve crosses it at x=610, through the glyphs. 26
            characters is the ceiling here: it ends left of the curve at both
            baselines. */}
        <Caption
          x={X0 + 36}
          y={py(outCost(0)) + 30}
          lines={['the work you pay before', 'the second instance helps']}
          size={21}
          color={palette.route}
          anchor="start"
        />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Cheaper work first, then a bigger machine, then plural machines.']}
        size={27}
        color={palette.text}
        opacity={fadeIn(frame, CROSS + 24, 16)}
      />
    </Stage>
  );
}

/** Scene 6 — the question that precedes both answers. */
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
          lines={['Is this load real work,', 'or work the system is doing to itself?']}
          size={42}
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

export default function VerticalVsHorizontal() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.fork} durationInSeconds={13.6} name="two-directions">
        <ForkScene />
      </Scene>
      <Scene from={SCENE.ceiling} durationInSeconds={18} name="the-ceiling">
        <CeilingScene />
      </Scene>
      <Scene from={SCENE.admission} durationInSeconds={16} name="admission-price">
        <AdmissionScene />
      </Scene>
      <Scene from={SCENE.simulation} durationInSeconds={18} name="simulation">
        <SimulationScene />
      </Scene>
      <Scene from={SCENE.curves} durationInSeconds={14} name="cost-curves">
        <CurvesScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
