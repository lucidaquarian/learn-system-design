import type { ComponentType } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Region,
  Server,
  Stage,
  fadeIn,
  interpolate,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
  type NodeProps,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Tracing a Request Through a Diagram';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const SCENE = { hops: 2.4, budget: 24, chain: 40, fanout: 57, close: 74 } as const;

/**
 * The same six hops, in the same order and with the same figures, as the
 * RequestLifecycle widget embedded in the lesson. Keeping one list means the
 * video and the page can never quote different numbers at the learner.
 */
interface Hop {
  id: string;
  label: string;
  ms: number;
  Shape: ComponentType<NodeProps>;
  kind: 'route' | 'compute' | 'cache' | 'data';
  /** Absolute second of the narration line that names this hop. */
  cue: number;
  /** True for the hops that are on nobody's architecture diagram. */
  invisible?: boolean;
  /** Skipped on a cache hit. */
  onMissOnly?: boolean;
}

const HOPS: Hop[] = [
  {
    id: 'dns',
    label: 'DNS',
    ms: 20,
    Shape: LoadBalancer,
    kind: 'route',
    cue: 6.5,
    invisible: true,
  },
  {
    id: 'tls',
    label: 'TCP + TLS',
    ms: 60,
    Shape: LoadBalancer,
    kind: 'route',
    cue: 9.5,
    invisible: true,
  },
  { id: 'lb', label: 'load balancer', ms: 2, Shape: LoadBalancer, kind: 'route', cue: 12.5 },
  { id: 'app', label: 'application', ms: 8, Shape: Server, kind: 'compute', cue: 15.0 },
  { id: 'cache', label: 'cache', ms: 1, Shape: Cache, kind: 'cache', cue: 17.5 },
  {
    id: 'db',
    label: 'database',
    ms: 30,
    Shape: Database,
    kind: 'data',
    cue: 20.0,
    onMissOnly: true,
  },
];

const MISS_TOTAL = HOPS.reduce((sum, hop) => sum + hop.ms, 0);
const HIT_TOTAL = HOPS.filter((hop) => !hop.onMissOnly).reduce((sum, hop) => sum + hop.ms, 0);

/** Scene 1 — the chain, named one hop per narration line. */
function HopsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const stops: Point[] = [
    { x: 118, y: 292 },
    ...HOPS.map((_, i) => ({ x: 294 + i * 176, y: 292 })),
  ];
  const entry = (i: number) => at(HOPS[i]!.cue - SCENE.hops) - 14;

  // The packet sits at the last hop it reached, so the request is always
  // somewhere on the chain rather than blinking out between beats.
  let point = stops[0] as Point;
  for (let i = 0; i < HOPS.length; i += 1) {
    const start = entry(i);
    if (frame >= start) {
      point = packetTravel(frame, start, 16, [stops[i] as Point, stops[i + 1] as Point]).point;
    }
  }

  const revealHidden = at(20.0 - SCENE.hops);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={104}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'NAME EVERY HOP'}
      </Label>

      <Region
        x={212}
        y={198}
        width={340}
        height={190}
        label="not on your diagram"
        color={palette.warn}
        opacity={fadeIn(frame, revealHidden, 16)}
      />

      <Client x={stops[0]!.x} y={stops[0]!.y} label="client" opacity={fadeIn(frame, 0, 12)} />

      {HOPS.map((hop, i) => {
        const start = entry(i);
        const next = HOPS[i + 1];
        const speaking = frame >= start && (next ? frame < entry(i + 1) : true);
        const stop = stops[i + 1] as Point;
        const { Shape } = hop;
        return (
          <g key={hop.id}>
            <Shape
              x={stop.x}
              y={stop.y}
              width={104}
              height={64}
              label={hop.label}
              color={palette[hop.kind]}
              opacity={fadeIn(frame, start, 12)}
              highlight={speaking ? 0.5 + 0.5 * pulse(frame, 34) : 0}
            />
            <Arrow
              from={{ x: (stops[i] as Point).x + 56, y: 292 }}
              to={{ x: stop.x - 58, y: 292 }}
              progress={fadeIn(frame, start - 10, 12)}
              color={palette.border}
              width={2}
              head={false}
            />
          </g>
        );
      })}

      <Packet at={point} size={17} color={palette.packet} trail={20} />

      <Caption
        x={WIDTH / 2}
        y={470}
        lines={['Name resolution and the handshake are on nobody’s architecture page.']}
        size={24}
        color={palette.warn}
        opacity={fadeIn(frame, revealHidden + 10, 14)}
      />
    </Stage>
  );
}

/** Scene 2 — the same hops as a budget, then what a cache hit removes. */
function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const EMPHASISE = at(29.5 - SCENE.budget);
  const HIT = at(35.0 - SCENE.budget);
  const hit = frame >= HIT;
  const total = interpolate(frame, [HIT, HIT + 18], [MISS_TOTAL, hit ? HIT_TOTAL : MISS_TOTAL]);

  const rowY = (i: number) => 176 + i * 52;
  const BAR_X = 300;
  const perMs = 420 / 60;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={104}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WHERE THE TIME GOES'}
      </Label>

      {HOPS.map((hop, i) => {
        const dropped = hit && hop.onMissOnly;
        const emphasised = !hit && hop.ms === 60 && frame >= EMPHASISE;
        return (
          <g key={hop.id} opacity={fadeIn(frame, 4 + stagger(i, 5), 12) * (dropped ? 0.25 : 1)}>
            <Label x={BAR_X - 22} y={rowY(i)} size={24} anchor="end" color={palette.text}>
              {hop.label}
            </Label>
            <rect
              x={BAR_X}
              y={rowY(i) - 14}
              width={Math.max(4, hop.ms * perMs)}
              height={28}
              rx={5}
              fill={palette[hop.kind]}
              opacity={emphasised ? 0.55 + 0.45 * pulse(frame, 30) : 0.85}
            />
            <text
              x={BAR_X + hop.ms * perMs + 16}
              y={rowY(i) + 8}
              fontSize={23}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${hop.ms} ms`}
            </text>
            {dropped ? (
              <line
                x1={BAR_X - 200}
                y1={rowY(i)}
                x2={BAR_X + hop.ms * perMs + 100}
                y2={rowY(i)}
                stroke={palette.ok}
                strokeWidth={3}
                opacity={fadeIn(frame, HIT, 10)}
              />
            ) : null}
          </g>
        );
      })}

      <line
        x1={BAR_X - 200}
        y1={492}
        x2={BAR_X + 470}
        y2={492}
        stroke={palette.border}
        strokeWidth={1.5}
        opacity={fadeIn(frame, 40, 12)}
      />
      <text
        x={BAR_X - 22}
        y={540}
        textAnchor="end"
        fontSize={38}
        fontWeight={700}
        fill={hit ? palette.ok : palette.text}
        style={{ fontFamily: MONO_STACK }}
        opacity={fadeIn(frame, 44, 12)}
      >
        {`${Math.round(total)} ms`}
      </text>
      <Label
        x={BAR_X}
        y={538}
        size={24}
        anchor="start"
        color={hit ? palette.ok : palette.textMuted}
        opacity={fadeIn(frame, 44, 12)}
      >
        {hit ? 'cache hit: the database hop is gone' : 'first request, cache miss'}
      </Label>
    </Stage>
  );
}

/** A boxed statement. Two of these carry scene 3. */
function Panel({
  x,
  y,
  width,
  title: heading,
  formula,
  note,
  accent,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  title: string;
  formula: string;
  note: string;
  accent: string;
  opacity: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={width}
        height={236}
        rx={14}
        fill={withAlpha(accent, 0.08)}
        stroke={accent}
        strokeWidth={2}
      />
      <Label x={x + width / 2} y={y + 44} size={FONT.heading} color={accent}>
        {heading}
      </Label>
      <text
        x={x + width / 2}
        y={y + 122}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {formula}
      </text>
      <Caption x={x + width / 2} y={y + 182} lines={[note]} size={23} />
    </g>
  );
}

/** Scene 3 — what a synchronous chain does to time and to uptime. */
function ChainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={116}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'THE CALLER WAITS AT EVERY HOP'}
      </Label>

      <Panel
        x={92}
        y={196}
        width={500}
        title="LATENCY ADDS"
        formula="6 x 10 ms = 60 ms"
        note="six hops, sixty milliseconds"
        accent={palette.accent}
        opacity={fadeIn(frame, at(45.5 - SCENE.chain) - 20, 16)}
      />
      <Panel
        x={688}
        y={196}
        width={500}
        title="AVAILABILITY MULTIPLIES"
        formula="0.999 ^ 6 = 0.994"
        note="43 minutes a month becomes 4 hours 19"
        accent={palette.danger}
        opacity={fadeIn(frame, at(51.0 - SCENE.chain) - 20, 16)}
      />

      <Caption
        x={WIDTH / 2}
        y={506}
        lines={['A chain is less available than any link in it.']}
        size={27}
        color={palette.text}
        opacity={fadeIn(frame, at(51.0 - SCENE.chain) + 20, 16)}
      />
    </Stage>
  );
}

const FANOUT = ['profiles', 'ranking', 'counts', 'ads', 'friends'];

/** Scene 4 — one request in, five out, and what that does to the tail. */
function FanOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SLOW = at(62.0 - SCENE.fanout);
  const NUMBER = at(68.0 - SCENE.fanout);
  const slowIndex = 3;
  const from: Point = { x: 332, y: 300 };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={96}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'ONE REQUEST IN, FIVE OUT'}
      </Label>

      <Server x={270} y={300} label="feed service" opacity={fadeIn(frame, 0, 12)} />

      {FANOUT.map((name, i) => {
        const y = 138 + i * 88;
        const slow = frame >= SLOW && i === slowIndex;
        return (
          <g key={name}>
            <Arrow
              from={from}
              to={{ x: 716, y }}
              progress={fadeIn(frame, 10 + stagger(i, 5), 16)}
              color={slow ? palette.danger : palette.border}
              width={slow ? 3 : 2}
            />
            <Server
              x={790}
              y={y}
              width={148}
              height={52}
              label={name}
              opacity={fadeIn(frame, 14 + stagger(i, 5), 12)}
              color={slow ? palette.danger : palette.compute}
              status={slow ? 'danger' : 'ok'}
              highlight={slow ? 0.4 + 0.6 * pulse(frame, 30) : 0}
            />
            {slow ? (
              <Label
                x={912}
                y={y}
                size={22}
                anchor="start"
                color={palette.danger}
                opacity={fadeIn(frame, SLOW, 12)}
              >
                {'slow today'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <g opacity={fadeIn(frame, NUMBER, 16)}>
        <rect
          x={84}
          y={412}
          width={448}
          height={140}
          rx={14}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={308}
          y={470}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1 - 0.99 ^ 10 = 0.10'}
        </text>
        <Caption
          x={308}
          y={512}
          lines={['ten calls, each slow 1 in 100:', 'one request in ten is slow']}
          size={22}
          color={palette.danger}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — the procedure, which is the thing to remember. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={238} size={FONT.heading} color={palette.accent}>
          {'FOUR MOVES, EVERY TIME'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={308}
          lines={['Name the hops. Add them up.', 'Mark what waits. Find the fans.']}
          size={42}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={412}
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

export default function ReadingARequestPath() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE.hops} durationInSeconds={21.6} name="hops">
        <HopsScene />
      </Scene>
      <Scene from={SCENE.budget} durationInSeconds={16} name="budget">
        <BudgetScene />
      </Scene>
      <Scene from={SCENE.chain} durationInSeconds={17} name="synchronous-chain">
        <ChainScene />
      </Scene>
      <Scene from={SCENE.fanout} durationInSeconds={17} name="fan-out">
        <FanOutScene />
      </Scene>
      <Scene from={SCENE.close} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
