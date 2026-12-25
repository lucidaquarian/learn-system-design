import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  AutoscalerSim,
  Caption,
  Database,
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
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Autoscaling Policies';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 24 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={24}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ----------------------------------------------------------------- scene 1 */

const SAMPLES = 40;
/** Twenty minutes of an incident, sampled every thirty seconds. */
const cpuAt = (i: number) => 43 + 3 * Math.sin(i * 0.9) + 1.5 * Math.sin(i * 2.3);
const workersAt = (i: number) => Math.min(100, 54 + i * 3.4);

const PLOT = { left: 140, right: 872, top: 148, bottom: 404 };
const plotX = (i: number) => PLOT.left + (i / (SAMPLES - 1)) * (PLOT.right - PLOT.left);
const plotY = (percent: number) => PLOT.bottom - (percent / 100) * (PLOT.bottom - PLOT.top);

const series = (value: (i: number) => number): string =>
  Array.from({ length: SAMPLES }, (_, i) => `${i === 0 ? 'M' : 'L'} ${plotX(i)} ${plotY(value(i))}`).join(' ');

/** CPU flat while the workers pin: the metric that did not fire, beside the
 *  one that would have. */
function WrongSignalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WORKERS = 5.1;
  const PINNED = 10.6;
  const TEST = 16.1;

  const phase: 'cpu' | 'workers' | 'pinned' | 'test' =
    seconds >= TEST ? 'test' : seconds >= PINNED ? 'pinned' : seconds >= WORKERS ? 'workers' : 'cpu';

  const cpuLit = phase === 'cpu' ? 1 : 0.45;
  const workersLit = phase === 'cpu' ? beat(frame, WORKERS, 0.45, 16) : 1;

  const TILES = [
    { label: 'CPU', value: '44%', tone: palette.compute, note: 'under the threshold' },
    { label: 'Workers in use', value: '100%', tone: palette.danger, note: 'all of them blocked' },
    { label: 'p99 latency', value: '2.4 s', tone: palette.danger, note: 'target is 400 ms' },
    { label: 'Instances', value: '4', tone: palette.textMuted, note: 'unchanged all morning' },
  ];

  const READOUT: Record<typeof phase, BandProps> = {
    cpu: {
      cost: 'threshold: CPU > 70%',
      note: [
        'The autoscaler is doing exactly what it was configured to do.',
        'CPU never came close, so it never added an instance.',
      ],
      tone: palette.compute,
    },
    workers: {
      cost: 'blocked, not busy',
      note: [
        'Every worker is waiting on a database call.',
        'A blocked worker burns no CPU and serves nobody.',
      ],
      tone: palette.danger,
    },
    pinned: {
      cost: 'pinned at 100%',
      note: [
        'Requests in flight per instance is the signal that ran out first.',
        'It has been at the ceiling for ten minutes.',
      ],
      tone: palette.danger,
    },
    test: {
      cost: 'the test for a signal',
      note: [
        'If this number doubled, would adding instances bring it down?',
        'If not, it is a symptom rather than a signal.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The metric that did not fire'}
      </Label>

      {[0, 25, 50, 75, 100].map((value) => (
        <g key={value}>
          <line
            x1={PLOT.left}
            y1={plotY(value)}
            x2={PLOT.right}
            y2={plotY(value)}
            stroke={palette.grid}
            strokeWidth={1}
          />
          <text
            x={PLOT.left - 12}
            y={plotY(value) + 5}
            textAnchor="end"
            fontSize={13}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${value}%`}
          </text>
        </g>
      ))}

      {/* The threshold is named rather than implied: a line style says nothing
          on its own. */}
      <line
        x1={PLOT.left}
        y1={plotY(70)}
        x2={PLOT.right}
        y2={plotY(70)}
        stroke={palette.warn}
        strokeWidth={2}
        opacity={0.85}
      />
      <Label x={PLOT.right - 6} y={plotY(70) + 20} size={14} color={palette.warn} anchor="end">
        {'scale-out threshold, 70% CPU'}
      </Label>

      {/* Both series are drawn in full from the first frame; the cue moves the
          emphasis between them. */}
      <path d={series(workersAt)} fill="none" stroke={palette.danger} strokeWidth={3.4} opacity={workersLit} />
      <path d={series(cpuAt)} fill="none" stroke={palette.compute} strokeWidth={3.4} opacity={cpuLit} />

      <g opacity={phase === 'pinned' || phase === 'test' ? beat(frame, PINNED, 0, 16) : 0}>
        <rect
          x={plotX(20)}
          y={plotY(100) - 6}
          width={PLOT.right - plotX(20)}
          height={14}
          rx={4}
          fill={withAlpha(palette.danger, 0.3)}
        />
        <Label x={plotX(20) + 10} y={plotY(100) - 22} size={15} color={palette.danger} anchor="start">
          {'ten minutes at the ceiling'}
        </Label>
      </g>

      <line
        x1={PLOT.left}
        y1={PLOT.bottom}
        x2={PLOT.right}
        y2={PLOT.bottom}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {[0, 5, 10, 15, 20].map((minute) => (
        <text
          key={minute}
          x={plotX((minute / 20) * (SAMPLES - 1))}
          y={PLOT.bottom + 22}
          textAnchor="middle"
          fontSize={13}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${minute}m`}
        </text>
      ))}

      <g>
        <rect x={PLOT.left} y={PLOT.top - 36} width={16} height={4} fill={palette.compute} />
        <Label x={PLOT.left + 24} y={PLOT.top - 34} size={14} color={palette.textMuted} anchor="start">
          {'CPU'}
        </Label>
        <rect x={PLOT.left + 86} y={PLOT.top - 36} width={16} height={4} fill={palette.danger} />
        <Label x={PLOT.left + 110} y={PLOT.top - 34} size={14} color={palette.textMuted} anchor="start">
          {'requests in flight per instance'}
        </Label>
      </g>

      {TILES.map((tile, i) => {
        const y = 140 + i * 78;
        const lit = (i === 0 && phase === 'cpu') || (i > 0 && phase !== 'cpu') ? 1 : 0.55;
        return (
          <g key={tile.label} opacity={lit}>
            <rect
              x={916}
              y={y}
              width={300}
              height={66}
              rx={9}
              fill={withAlpha(tile.tone, 0.08)}
              stroke={withAlpha(tile.tone, 0.5)}
              strokeWidth={1.4}
            />
            <Label x={932} y={y + 22} size={14} color={palette.textMuted} anchor="start">
              {tile.label}
            </Label>
            <text
              x={932}
              y={y + 52}
              fontSize={25}
              fontWeight={700}
              fill={tile.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {tile.value}
            </text>
            <Label x={1200} y={y + 48} size={14} color={palette.textMuted} anchor="end">
              {tile.note}
            </Label>
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} top={450} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

interface WarmBeat {
  at: number;
  warmup: number;
  headline: string;
  sub: string;
  tone: 'text' | 'danger' | 'accent';
}

const WARM_BEATS: readonly WarmBeat[] = [
  {
    at: 0,
    warmup: 3,
    headline: 'A new instance is not capacity yet',
    sub: 'Boot, image pull, runtime start, pool fill, health check — all before it serves a request',
    tone: 'text',
  },
  {
    at: 6,
    warmup: 3,
    headline: 'At three minutes, the fleet is short only at the start',
    sub: 'The red band is demand that arrived with nowhere to go',
    tone: 'text',
  },
  {
    at: 12,
    warmup: 8,
    headline: 'At eight minutes, the fleet arrives after the spike',
    sub: 'Same policy, same spike, a longer boot',
    tone: 'danger',
  },
  {
    at: 18,
    warmup: 8,
    headline: 'Paid for, and too late to help',
    sub: 'So scale on a leading indicator, and keep headroom to cover the warm-up',
    tone: 'accent',
  },
];

/** The warm-up gap, measured by the simulator the lesson embeds. The chart is
 *  settled from the scene's first frame; only the warm-up changes on a beat. */
function WarmUpScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  WARM_BEATS.forEach((b, i) => {
    if (seconds >= b.at) index = i;
  });
  const current = WARM_BEATS[index] as WarmBeat;
  const tone =
    current.tone === 'danger' ? palette.danger : current.tone === 'accent' ? palette.accent : palette.text;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 16 }}>
        <div style={{ textAlign: 'center', maxWidth: 1100 }}>
          <div style={{ fontSize: 27, fontWeight: 700, color: tone }}>{current.headline}</div>
          <div style={{ marginTop: 6, fontSize: 17, color: palette.textMuted }}>{current.sub}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 62,
          paddingBottom: CAPTION_BAND_HEIGHT - 8,
        }}
      >
        <div style={{ width: 1030, height: 550 }}>
          {/* Offset so the simulator's own left-to-right draw has finished by
              the scene's first frame — scenes cut, and an entrance at a cut
              reads as a dip. */}
          <AutoscalerSim
            presentation
            staticFrame={frame + 40}
            pattern="spike"
            strategy="out"
            warmupMinutes={current.warmup}
          />
        </div>
      </AbsoluteFill>

      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: 704,
            top: 514,
            width: 436,
            height: 89,
            borderRadius: 9,
            border: `1.5px solid ${palette.border}`,
            background: palette.surface,
            padding: '10px 16px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ fontSize: 15, color: palette.textMuted }}>Warm-up</div>
          <div
            style={{
              fontFamily: MONO_STACK,
              fontSize: 19,
              fontWeight: 700,
              color: current.warmup >= 8 ? palette.danger : palette.text,
            }}
          >
            {`${current.warmup} minutes`}
          </div>
          <div style={{ fontFamily: MONO_STACK, fontSize: 15, color: palette.text, marginTop: 2 }}>
            {current.warmup >= 8 ? 'ordered 24m, serving 32m' : 'ordered 24m, serving 27m'}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ----------------------------------------------------------------- scene 3 */

const CARD_W = 360;
const CARD_GAP = 36;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

const MINI = { top: 186, bottom: 322, inset: 26 };
const miniX = (card: number, t: number) => cardX(card) + MINI.inset + t * (CARD_W - 2 * MINI.inset);
const miniY = (v: number) => MINI.bottom - v * (MINI.bottom - MINI.top);

/** Demand: flat overnight, a step at opening, a plateau, a fall. */
const demandAt = (t: number): number => {
  if (t < 0.3) return 0.18;
  if (t < 0.38) return 0.18 + ((t - 0.3) / 0.08) * 0.62;
  if (t < 0.78) return 0.8;
  return Math.max(0.18, 0.8 - ((t - 0.78) / 0.22) * 0.62);
};

const POLICIES = [
  {
    name: 'Reactive',
    tone: 'client' as const,
    verdict: ['Handles anything,', 'a warm-up late'],
    figure: 'always on',
    capacity: (t: number) => Math.max(0.22, demandAt(Math.max(0, t - 0.07)) + 0.06),
  },
  {
    name: 'Scheduled',
    tone: 'ok' as const,
    verdict: ['In place before', 'the doors open'],
    figure: 'one line',
    capacity: (t: number) => (t >= 0.26 && t < 0.86 ? 0.9 : 0.26),
  },
  {
    name: 'Predictive',
    tone: 'route' as const,
    verdict: ['Right until the', 'day that is not'],
    figure: 'on top, not instead',
    capacity: (t: number) => Math.max(0.24, demandAt(t + 0.04) + 0.05),
  },
];

function PoliciesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SCHEDULED = 6;
  const PREDICTIVE = 12;
  const RULE = 16;

  const phase: 'reactive' | 'scheduled' | 'predictive' | 'rule' =
    seconds >= RULE
      ? 'rule'
      : seconds >= PREDICTIVE
        ? 'predictive'
        : seconds >= SCHEDULED
          ? 'scheduled'
          : 'reactive';

  const focus = phase === 'reactive' ? 0 : phase === 'scheduled' ? 1 : phase === 'predictive' ? 2 : -1;

  const READOUT: Record<typeof phase, BandProps> = {
    reactive: {
      cost: 'late, but never wrong',
      note: [
        'Reactive scaling is the only one of the three that handles a surprise.',
        'It is the default, and it should never be switched off.',
      ],
      tone: palette.client,
    },
    scheduled: {
      cost: 'arrives on time',
      note: [
        'Most load is a working day in a few time zones.',
        'A business that opens at nine does not need a loop to discover that.',
      ],
      tone: palette.ok,
    },
    predictive: {
      cost: 'wrong on launch day',
      note: [
        'A forecast is right while the week looks like last week.',
        'It belongs on top of reactive scaling, never in place of it.',
      ],
      tone: palette.route,
    },
    rule: {
      cost: 'schedule, then react',
      note: [
        'Schedule the predictable part, react to the rest, and leave the reaction',
        'enough headroom to cover its own warm-up.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to decide, over one day'}
      </Label>

      {POLICIES.map((policy, i) => {
        const tone = palette[policy.tone];
        const lit = focus === -1 ? 0.9 : focus === i ? 1 : 0.48;
        const samples = Array.from({ length: 49 }, (_, s) => s / 48);
        const path = (value: (t: number) => number) =>
          samples.map((t, s) => `${s === 0 ? 'M' : 'L'} ${miniX(i, t)} ${miniY(value(t))}`).join(' ');
        return (
          <g key={policy.name} opacity={lit}>
            <rect
              x={cardX(i)}
              y={118}
              width={CARD_W}
              height={322}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <rect
              x={cardX(i) - 7}
              y={111}
              width={CARD_W + 14}
              height={336}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={
                focus !== i ? 0 : i === 0 ? 1 : beat(frame, i === 1 ? SCHEDULED : PREDICTIVE, 0, 14)
              }
            />
            <Label x={cardX(i) + CARD_W / 2} y={152} size={23} weight={650} color={tone}>
              {policy.name}
            </Label>

            <line
              x1={miniX(i, 0)}
              y1={MINI.bottom}
              x2={miniX(i, 1)}
              y2={MINI.bottom}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <path d={path(demandAt)} fill="none" stroke={palette.textMuted} strokeWidth={2.4} />
            <path d={path(policy.capacity)} fill="none" stroke={tone} strokeWidth={3.2} />
            <Label x={cardX(i) + CARD_W / 2} y={348} size={14} color={palette.textMuted}>
              {'grey is demand, coloured is capacity'}
            </Label>

            <text
              x={cardX(i) + CARD_W / 2}
              y={384}
              textAnchor="middle"
              fontSize={19}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {policy.figure}
            </text>
            <Caption x={cardX(i) + CARD_W / 2} y={408} lines={policy.verdict} size={15} />
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} top={462} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const FLAP = { left: 136, right: 836, top: 150, bottom: 408 };
const flapX = (t: number) => FLAP.left + t * (FLAP.right - FLAP.left);
const flapY = (n: number) => FLAP.bottom - (n / 14) * (FLAP.bottom - FLAP.top);

/** A loop with a delay in it, with and without damping. */
const sawtoothAt = (t: number): number => {
  const cycle = (t * 5) % 1;
  return 4 + (cycle < 0.5 ? 8 * cycle * 2 : 8 * (1 - cycle) * 2);
};
const dampedAt = (t: number): number => Math.min(10, 4 + 7 * Math.min(1, t * 2.6));

const CONTROLS = [
  { name: 'Cooldown', note: ['wait and observe', 'before acting again'] },
  { name: 'Evaluation window', note: ['require the breach', 'to persist'] },
  { name: 'Asymmetry', note: ['out fast,', 'in slowly'] },
];

function FlappingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const DAMP = 6;
  const ASYMMETRY = 12;

  const phase: 'saw' | 'damp' | 'asymmetry' =
    seconds >= ASYMMETRY ? 'asymmetry' : seconds >= DAMP ? 'damp' : 'saw';

  const samples = Array.from({ length: 61 }, (_, i) => i / 60);
  const path = (value: (t: number) => number) =>
    samples.map((t, i) => `${i === 0 ? 'M' : 'L'} ${flapX(t)} ${flapY(value(t))}`).join(' ');

  const controlLit = (i: number): number => {
    if (phase === 'saw') return 0.45;
    if (phase === 'asymmetry') return i === 2 ? 1 : 0.5;
    return i < 2 ? 1 : 0.5;
  };

  const READOUT: Record<typeof phase, BandProps> = {
    saw: {
      cost: '5 warm-ups an hour',
      note: [
        'Every cycle pays a full warm-up for capacity thrown away minutes later,',
        'and drops the connections that instance was holding.',
      ],
      tone: palette.danger,
    },
    damp: {
      cost: 'converges instead',
      note: [
        'A cooldown lets the loop see the effect of what it just did,',
        'and an evaluation window ignores a thirty-second burst.',
      ],
      tone: palette.ok,
    },
    asymmetry: {
      cost: 'minutes against an outage',
      note: [
        'Scaling out too eagerly costs a few instance-minutes.',
        'Scaling in too eagerly costs an outage, plus a warm-up before recovery.',
      ],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'A loop with a delay in it'}
      </Label>

      {[0, 4, 8, 12].map((n) => (
        <g key={n}>
          <line
            x1={FLAP.left}
            y1={flapY(n)}
            x2={FLAP.right}
            y2={flapY(n)}
            stroke={palette.grid}
            strokeWidth={1}
          />
          <text
            x={FLAP.left - 12}
            y={flapY(n) + 5}
            textAnchor="end"
            fontSize={13}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {n}
          </text>
        </g>
      ))}
      <Label x={FLAP.left - 12} y={FLAP.top - 24} size={14} color={palette.textMuted} anchor="end">
        {'instances'}
      </Label>

      {/* Both traces are present from the first frame — the beat decides which
          one the eye is on, not which one exists. */}
      <path
        d={path(dampedAt)}
        fill="none"
        stroke={palette.ok}
        strokeWidth={3.2}
        opacity={phase === 'saw' ? 0.35 : 1}
      />
      <path
        d={path(sawtoothAt)}
        fill="none"
        stroke={palette.danger}
        strokeWidth={3.2}
        opacity={phase === 'saw' ? 1 : 0.4}
      />
      <Label x={flapX(0.5)} y={flapY(13.2)} size={15} color={palette.danger}>
        {'no cooldown'}
      </Label>
      <Label x={flapX(0.78)} y={flapY(10.9)} size={15} color={palette.ok}>
        {'damped'}
      </Label>

      <line
        x1={FLAP.left}
        y1={FLAP.bottom}
        x2={FLAP.right}
        y2={FLAP.bottom}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {[0, 15, 30, 45, 60].map((minute) => (
        <text
          key={minute}
          x={flapX(minute / 60)}
          y={FLAP.bottom + 22}
          textAnchor="middle"
          fontSize={13}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${minute}m`}
        </text>
      ))}

      {CONTROLS.map((control, i) => {
        const y = 150 + i * 90;
        return (
          <g key={control.name} opacity={controlLit(i)}>
            <rect
              x={880}
              y={y}
              width={336}
              height={78}
              rx={9}
              fill={withAlpha(i === 2 ? palette.warn : palette.ok, 0.08)}
              stroke={withAlpha(i === 2 ? palette.warn : palette.ok, 0.5)}
              strokeWidth={1.4}
            />
            <Label
              x={898}
              y={y + 26}
              size={19}
              weight={650}
              color={i === 2 ? palette.warn : palette.ok}
              anchor="start"
            >
              {control.name}
            </Label>
            <Caption x={898} y={y + 48} lines={control.note} size={15} anchor="start" />
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} top={450} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

function CeilingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const fleetLit = seconds >= QUESTION ? 0.55 : 1;

  const FLEET = 10;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What the autoscaler does not move'}
      </Label>

      <g opacity={fleetLit}>
        {Array.from({ length: FLEET }, (_, i) => {
          const x = 150 + i * 109;
          return (
            <g key={i}>
              {/* Height 62 is the floor for Server — see the note in
                  stateless-services. */}
              <Server x={x} y={152} width={82} height={62} />
              <Arrow
                from={{ x, y: 184 }}
                to={{ x: CONTENT.centreX, y: 232 }}
                color={palette.data}
                width={1.4}
                opacity={0.7}
                head={false}
              />
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={104} size={17} color={palette.compute}>
          {'30 instances x 25 connections each'}
        </Label>

        <Database x={CONTENT.centreX} y={290} width={150} height={104} label="one database" />
        <rect
          x={CONTENT.centreX + 120}
          y={260}
          width={248}
          height={62}
          rx={9}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <text
          x={CONTENT.centreX + 244}
          y={286}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'750 wanted'}
        </text>
        <Label x={CONTENT.centreX + 244} y={308} size={15} color={palette.danger}>
          {'limit is 200'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={398}
          lines={['The tier that failed is not the tier that scaled']}
          size={19}
          color={palette.text}
        />
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={432} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={484}
          lines={['When this fleet doubles,', 'what downstream of it does not?']}
          size={34}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect x={CONTENT.centreX - 38} y={570} width={76} height={3} rx={2} fill={palette.accent} />
      </g>
    </Stage>
  );
}

export default function Autoscaling() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={21.6} name="wrong-signal">
        <WrongSignalScene />
      </Scene>

      <Scene from={24} durationInSeconds={24} name="warm-up">
        <WarmUpScene />
      </Scene>

      <Scene from={48} durationInSeconds={20} name="policies">
        <PoliciesScene />
      </Scene>

      <Scene from={68} durationInSeconds={18} name="flapping">
        <FlappingScene />
      </Scene>

      <Scene from={86} durationInSeconds={12.7} name="ceiling">
        <CeilingScene />
      </Scene>
    </LessonVideo>
  );
}
