import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  BackpressureSim,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type BackpressurePolicy,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Backpressure and Flow Control';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The arithmetic, and the three options as outlines the next scene fills in.
 * The cards are dashed placeholders from frame 0, so when the widget arrives
 * it occupies a slot the viewer is already looking at.
 */
const OPTIONS = [
  { title: 'Hold it', note: 'a buffer with no limit' },
  { title: 'Slow the producer', note: 'a bounded queue that blocks' },
  { title: 'Refuse some of it', note: 'a bounded queue that sheds' },
] as const;

const OPT_W = 368;
const OPT_GAP = 24;
const OPT_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (3 * OPT_W + 2 * OPT_GAP)) / 2;
const OPT_TOP = CONTENT.top + 288;

function ArithmeticScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const gap = heldEmphasis(frame, 5 * FPS, 0.4, 14);
  const options = heldEmphasis(frame, 10 * FPS, 0.45, 16);

  const sumY = CONTENT.top + 132;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A producer faster than its consumer'}
      </Label>

      {/* The arithmetic, as three terms on one line. */}
      {(
        [
          { value: '100 /s', note: 'arriving', colour: palette.compute, x: -364 },
          { value: '60 /s', note: 'draining', colour: palette.compute, x: -16 },
          { value: '40 /s', note: 'accumulating', colour: palette.danger, x: 332 },
        ] as const
      ).map((term, i) => (
        <g key={term.note} opacity={i === 2 ? gap : 1}>
          <rect
            x={CONTENT.centreX + term.x - 140}
            y={sumY - 56}
            width={280}
            height={112}
            rx={12}
            fill={withAlpha(term.colour, 0.1)}
            stroke={term.colour}
            strokeWidth={i === 2 ? 2.4 : 1.8}
          />
          <text
            x={CONTENT.centreX + term.x}
            y={sumY + 2}
            textAnchor="middle"
            fontSize={44}
            fontWeight={700}
            fill={term.colour}
            style={{ fontFamily: MONO_STACK }}
          >
            {term.value}
          </text>
          <Label x={CONTENT.centreX + term.x} y={sumY + 34} size={16} color={palette.textMuted}>
            {term.note}
          </Label>
        </g>
      ))}
      <Label x={CONTENT.centreX - 190} y={sumY} size={40} weight={700} color={palette.textMuted}>
        {'−'}
      </Label>
      <Label x={CONTENT.centreX + 158} y={sumY} size={40} weight={700} color={palette.textMuted}>
        {'='}
      </Label>

      <Label
        x={CONTENT.centreX}
        y={CONTENT.top + 240}
        size={22}
        weight={700}
        color={palette.text}
        opacity={options}
      >
        {'Three things a system can do about it, and no fourth'}
      </Label>

      {OPTIONS.map((option, i) => {
        const x = OPT_LEFT + i * (OPT_W + OPT_GAP);
        return (
          <g key={option.title} opacity={options}>
            <rect
              x={x}
              y={OPT_TOP}
              width={OPT_W}
              height={128}
              rx={12}
              fill={withAlpha(palette.queue, 0.05)}
              stroke={palette.queue}
              strokeWidth={1.8}
              strokeDasharray="9 8"
            />
            <Label
              x={x + 26}
              y={OPT_TOP + 48}
              size={24}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {option.title}
            </Label>
            <Label x={x + 26} y={OPT_TOP + 82} size={16} color={palette.textMuted} anchor="start">
              {option.note}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One widget, three beats. The strip and the chart are the same picture under
 * each policy, so the policies are props rather than three scenes: the viewer
 * watches the same line flatten or not.
 */
interface PolicyBeat {
  /** Seconds from the start of this scene. */
  at: number;
  policy: BackpressurePolicy;
}

const POLICY_BEATS: readonly PolicyBeat[] = [
  { at: 0, policy: 'buffer' },
  { at: 18, policy: 'block' },
  { at: 24, policy: 'drop' },
];

/** One pass of the widget's twelve simulated seconds, in frames. */
const RUN = 120;

function PolicyScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < POLICY_BEATS.length; i += 1) {
    if (seconds >= (POLICY_BEATS[i] as PolicyBeat).at) index = i;
  }
  const beat = POLICY_BEATS[index] as PolicyBeat;
  const since = frame - Math.round(beat.at * FPS);
  // The first beat outlasts one pass; it holds its finished chart rather than
  // restarting, because the point of that beat is where the line ends up.
  const local = Math.min(since, RUN);

  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: CAPTION_BAND_HEIGHT }}
    >
      <div style={{ width: 1110, height: 543 }}>
        <BackpressureSim presentation staticFrame={local} policy={beat.policy} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * How far the signal travels. The whole chain is drawn at frame 0; the cue
 * moves the emphasis to the hop where it stops.
 */
const CHAIN = [
  { title: 'Browser', note: 'will not wait', colour: 'client' as const },
  { title: 'API', note: 'serves the request', colour: 'compute' as const },
  { title: 'Queue', note: 'bounded, blocks when full', colour: 'queue' as const },
  { title: 'Worker', note: 'drains at its own rate', colour: 'compute' as const },
];

const HOP_W = 252;
const HOP_GAP = 48;
const HOP_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (4 * HOP_W + 3 * HOP_GAP)) / 2;
const HOP_Y = CONTENT.top + 176;
const hopX = (i: number) => HOP_LEFT + i * (HOP_W + HOP_GAP);

function ReachScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const stops = heldEmphasis(frame, 6 * FPS, 0.4, 16);
  const remedy = heldEmphasis(frame, 12 * FPS, 0.4, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Backpressure reaches as far as somebody is willing to wait'}
      </Label>

      {CHAIN.map((hop, i) => (
        <g key={hop.title}>
          <rect
            x={hopX(i)}
            y={HOP_Y - 48}
            width={HOP_W}
            height={96}
            rx={11}
            fill={withAlpha(palette[hop.colour], 0.14)}
            stroke={palette[hop.colour]}
            strokeWidth={1.8}
          />
          <Label
            x={hopX(i) + 22}
            y={HOP_Y - 14}
            size={21}
            weight={700}
            color={palette.text}
            anchor="start"
          >
            {hop.title}
          </Label>
          <Label x={hopX(i) + 22} y={HOP_Y + 16} size={14} color={palette.textMuted} anchor="start">
            {hop.note}
          </Label>
          {i < CHAIN.length - 1 ? (
            <Arrow
              from={{ x: hopX(i) + HOP_W + 6, y: HOP_Y - 18 }}
              to={{ x: hopX(i + 1) - 6, y: HOP_Y - 18 }}
              progress={1}
              color={palette.textMuted}
              width={2}
            />
          ) : null}
        </g>
      ))}

      {/* The signal, travelling backwards — until it cannot. */}
      {[2, 1].map((i) => (
        <Arrow
          key={i}
          from={{ x: hopX(i + 1) - 6, y: HOP_Y + 22 }}
          to={{ x: hopX(i) + HOP_W + 6, y: HOP_Y + 22 }}
          progress={1}
          color={palette.ok}
          width={2.4}
          label="waits"
          labelOffset={22}
        />
      ))}
      <g opacity={stops}>
        <Arrow
          from={{ x: hopX(1) - 6, y: HOP_Y + 22 }}
          to={{ x: hopX(0) + HOP_W + 6, y: HOP_Y + 22 }}
          progress={0.45}
          color={palette.danger}
          width={2.4}
        />
        <Label
          x={(hopX(0) + HOP_W + hopX(1)) / 2}
          y={HOP_Y + 68}
          size={15}
          weight={700}
          color={palette.danger}
        >
          {'times out, and retries'}
        </Label>
        <Arrow
          from={{ x: hopX(0) + HOP_W / 2, y: HOP_Y - 54 }}
          to={{ x: hopX(1) + HOP_W / 2, y: HOP_Y - 54 }}
          via={[
            { x: hopX(0) + HOP_W / 2, y: HOP_Y - 98 },
            { x: hopX(1) + HOP_W / 2, y: HOP_Y - 98 },
          ]}
          progress={1}
          color={palette.danger}
          width={2.2}
        />
        <Label
          x={hopX(0) + HOP_W + HOP_GAP / 2}
          y={HOP_Y - 114}
          size={15}
          weight={700}
          color={palette.danger}
        >
          {'the retry is more load'}
        </Label>
      </g>

      <g opacity={remedy}>
        <rect
          x={CONTENT.left}
          y={CONTENT.top + 330}
          width={CONTENT.right - CONTENT.left}
          height={200}
          rx={12}
          fill={withAlpha(palette.accent, 0.07)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.left + 32}
          y={CONTENT.top + 378}
          size={22}
          weight={700}
          color={palette.accent}
          anchor="start"
        >
          {'So at that boundary, waiting becomes refusing'}
        </Label>
        <Caption
          x={CONTENT.left + 32}
          y={CONTENT.top + 424}
          lines={[
            '503 with a Retry-After, returned immediately — not after a long wait that fires the client’s own timeout',
            'A queue in front of a user-facing request hides the constraint; it does not remove it',
          ]}
          size={18}
          color={palette.text}
          anchor="start"
          lineHeight={1.7}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * What to shed, as an ordered list that is complete at frame 0.
 */
const SHED = [
  {
    rank: 'Never',
    what: 'Health checks, heartbeats, control plane',
    why: 'dropping these looks like death',
    tone: 'ok' as const,
  },
  {
    rank: 'Last',
    what: 'Anything a customer is waiting on, or money',
    why: 'the work the system exists for',
    tone: 'ok' as const,
  },
  {
    rank: 'Then',
    what: 'Prefetches and speculative work',
    why: 'paid for, not yet wanted',
    tone: 'warn' as const,
  },
  {
    rank: 'First',
    what: 'Background recomputation, analytics events',
    why: 'reconstructible later',
    tone: 'danger' as const,
  },
];

const SHED_TOP = CONTENT.top + 86;
const SHED_H = 94;

function ShedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const first = heldEmphasis(frame, 6 * FPS, 0.45, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'If you are shedding, shed on purpose'}
      </Label>

      {SHED.map((row, i) => {
        const colour =
          row.tone === 'ok' ? palette.ok : row.tone === 'warn' ? palette.warn : palette.danger;
        const y = SHED_TOP + i * (SHED_H + 12);
        return (
          <g key={row.what} opacity={i === 3 ? first : 1}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={SHED_H}
              rx={11}
              fill={withAlpha(colour, 0.08)}
              stroke={colour}
              strokeWidth={1.8}
            />
            <rect x={CONTENT.left} y={y + 20} width={4} height={SHED_H - 40} rx={2} fill={colour} />
            <Label
              x={CONTENT.left + 32}
              y={y + SHED_H / 2}
              size={24}
              weight={700}
              color={colour}
              anchor="start"
            >
              {row.rank}
            </Label>
            <Label
              x={CONTENT.left + 190}
              y={y + SHED_H / 2}
              size={21}
              color={palette.text}
              anchor="start"
            >
              {row.what}
            </Label>
            <Label
              x={CONTENT.right - 32}
              y={y + SHED_H / 2}
              size={16}
              color={palette.textMuted}
              anchor="end"
            >
              {row.why}
            </Label>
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
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'The question a queue depth answers'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['How late is the work', 'I am about to do?']}
          size={42}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function Backpressure() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={15} name="the-arithmetic">
        <ArithmeticScene />
      </Scene>

      <Scene from={17.4} durationInSeconds={32} name="three-policies">
        <PolicyScene />
      </Scene>

      <Scene from={49.4} durationInSeconds={18} name="how-far-it-reaches">
        <ReachScene />
      </Scene>

      <Scene from={67.4} durationInSeconds={12} name="what-to-shed">
        <ShedScene />
      </Scene>

      <Scene from={79.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
