import type { ComponentType } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Tracing a Request Through a Diagram';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;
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
  /** Skipped on a cache hit. */
  onMissOnly?: boolean;
}

const HOPS: Hop[] = [
  { id: 'dns', label: 'DNS', ms: 20, Shape: LoadBalancer, kind: 'route', cue: 6.5 },
  { id: 'tls', label: 'TCP + TLS', ms: 60, Shape: LoadBalancer, kind: 'route', cue: 9.5 },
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

  const y = CONTENT.centreY + 2;
  const stops: Point[] = [{ x: 124, y }, ...HOPS.map((_, i) => ({ x: 280 + i * 172, y }))];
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
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'NAME EVERY HOP'}
      </Label>

      <Region
        x={196}
        y={y - 86}
        width={342}
        height={172}
        label="not on your diagram"
        color={palette.warn}
        opacity={fadeIn(frame, revealHidden, 16)}
      />

      <Client
        x={stops[0]!.x}
        y={y}
        width={120}
        height={96}
        label="client"
        opacity={fadeIn(frame, 0, 12)}
      />

      {HOPS.map((hop, i) => {
        // The whole chain is drawn within the first two seconds. Gating each
        // hop on its own narration cue meant the frame held one or two boxes
        // for most of the scene; the cue now drives the focus ring, and the
        // travelling packet carries the sense of progress instead.
        const start = 6 + stagger(i, 7);
        const next = HOPS[i + 1];
        const speaking = frame >= entry(i) && (next ? frame < entry(i + 1) : true);
        const stop = stops[i + 1] as Point;
        const { Shape } = hop;
        return (
          <g key={hop.id}>
            <Shape
              x={stop.x}
              y={y}
              width={128}
              height={86}
              label={hop.label}
              color={palette[hop.kind]}
              opacity={fadeIn(frame, start, 12)}
              highlight={speaking ? 0.5 + 0.5 * pulse(frame, 34) : 0}
            />
            <Arrow
              from={{ x: (stops[i] as Point).x + (i === 0 ? 66 : 70), y }}
              to={{ x: stop.x - 70, y }}
              progress={fadeIn(frame, start - 10, 12)}
              color={palette.border}
              width={2.5}
              head={false}
            />
          </g>
        );
      })}

      <Packet at={point} size={20} color={palette.packet} trail={24} />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 64}
        lines={
          frame >= revealHidden + 10
            ? [
                'Name resolution and the handshake are on',
                'nobody’s architecture page — and they are real time.',
              ]
            : [
                'Start at the client and say every step out loud,',
                'in order, until you reach whatever answers.',
              ]
        }
        size={27}
        color={frame >= revealHidden + 10 ? palette.warn : palette.textMuted}
        opacity={fadeIn(frame, frame >= revealHidden + 10 ? revealHidden + 10 : 30, 14)}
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

  // Six bars, a rule and a total, centred as one block in the content area.
  const ROW = 62;
  const top = stackTop(1, HOPS.length * ROW + 116) + 28;
  const rowY = (i: number) => top + 28 + i * ROW;
  const ruleY = top + HOPS.length * ROW + 28;
  const BAR_X = 330;
  const perMs = 500 / 60;
  const BAR_END = BAR_X + 60 * perMs;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WHERE THE TIME GOES'}
      </Label>

      {HOPS.map((hop, i) => {
        const dropped = hit && hop.onMissOnly;
        const emphasised = !hit && hop.ms === 60 && frame >= EMPHASISE;
        const barWidth = Math.max(5, hop.ms * perMs);
        return (
          <g key={hop.id} opacity={fadeIn(frame, 4 + stagger(i, 5), 12) * (dropped ? 0.25 : 1)}>
            <Label x={BAR_X - 26} y={rowY(i)} size={26} anchor="end" color={palette.text}>
              {hop.label}
            </Label>
            <rect
              x={BAR_X}
              y={rowY(i) - 19}
              width={barWidth}
              height={38}
              rx={6}
              fill={palette[hop.kind]}
              opacity={emphasised ? 0.55 + 0.45 * pulse(frame, 30) : 0.85}
            />
            <text
              x={BAR_X + barWidth + 18}
              y={rowY(i) + 10}
              fontSize={26}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${hop.ms} ms`}
            </text>
            {dropped ? (
              <line
                x1={BAR_X - 210}
                y1={rowY(i)}
                x2={BAR_X + barWidth + 120}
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
        x1={BAR_X - 210}
        y1={ruleY}
        x2={BAR_END}
        y2={ruleY}
        stroke={palette.border}
        strokeWidth={2}
        opacity={fadeIn(frame, 40, 12)}
      />
      <text
        x={BAR_X - 26}
        y={ruleY + 54}
        textAnchor="end"
        fontSize={44}
        fontWeight={700}
        fill={hit ? palette.ok : palette.text}
        style={{ fontFamily: MONO_STACK }}
        opacity={fadeIn(frame, 44, 12)}
      >
        {`${Math.round(total)} ms`}
      </text>
      <Label
        x={BAR_X}
        y={ruleY + 40}
        size={26}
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
  height,
  title: heading,
  formula,
  note,
  accent,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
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
        height={height}
        rx={16}
        fill={withAlpha(accent, 0.08)}
        stroke={accent}
        strokeWidth={2.5}
      />
      <Label x={x + width / 2} y={y + 58} size={26} color={accent}>
        {heading}
      </Label>
      <text
        x={x + width / 2}
        y={y + height / 2 + 18}
        textAnchor="middle"
        fontSize={42}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {formula}
      </text>
      <Caption x={x + width / 2} y={y + height - 42} lines={[note]} size={25} />
    </g>
  );
}

/**
 * Holds a panel on screen from `appear`, at reduced emphasis until `spoken`.
 * Fading a panel in only on its own cue left this scene completely empty for
 * its first five seconds — the frame has to be composed at every frame, not
 * only at the ones where every element happens to be visible.
 */
const emphasis = (frame: number, appear: number, spoken: number): number =>
  fadeIn(frame, appear, 16) * (0.45 + 0.55 * fadeIn(frame, spoken - 12, 16));

/** Scene 3 — what a synchronous chain does to time and to uptime. */
function ChainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const PANEL_H = 300;
  const panelY = stackTop(1, PANEL_H) - 14;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'THE CALLER WAITS AT EVERY HOP'}
      </Label>

      <Panel
        x={80}
        y={panelY}
        width={540}
        height={PANEL_H}
        title="LATENCY ADDS"
        formula="6 x 10 ms = 60 ms"
        note="six hops, sixty milliseconds"
        accent={palette.accent}
        opacity={emphasis(frame, 8, at(45.5 - SCENE.chain))}
      />
      <Panel
        x={660}
        y={panelY}
        width={540}
        height={PANEL_H}
        title="AVAILABILITY MULTIPLIES"
        formula="0.999 ^ 6 = 0.994"
        note="43 minutes a month becomes 4 hours 19"
        accent={palette.danger}
        opacity={emphasis(frame, 16, at(51.0 - SCENE.chain))}
      />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 24}
        lines={
          frame >= at(51.0 - SCENE.chain) + 20
            ? ['A chain is less available than any link in it.']
            : ['Two different things happen as you add a hop.']
        }
        size={29}
        color={palette.text}
        opacity={fadeIn(
          frame,
          frame >= at(51.0 - SCENE.chain) + 20 ? at(51.0 - SCENE.chain) + 20 : 40,
          16,
        )}
      />
    </Stage>
  );
}

const FANOUT = ['profiles', 'ranking', 'counts', 'ads', 'friends'];
const FAN_ROW = 60;
const FAN_GAP = 32;
const fanY = (i: number) =>
  stackTop(FANOUT.length, FAN_ROW, FAN_GAP) + 32 + i * (FAN_ROW + FAN_GAP);

/** Scene 4 — one request in, five out, and what that does to the tail. */
function FanOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SLOW = at(62.0 - SCENE.fanout);
  const NUMBER = at(68.0 - SCENE.fanout);
  const slowIndex = 3;
  const from: Point = { x: 400, y: CONTENT.centreY };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'ONE REQUEST IN, FIVE OUT'}
      </Label>

      <Server
        x={280}
        y={CONTENT.centreY}
        width={224}
        height={140}
        label="feed service"
        opacity={fadeIn(frame, 0, 12)}
      />

      {FANOUT.map((name, i) => {
        const y = fanY(i);
        const slow = frame >= SLOW && i === slowIndex;
        return (
          <g key={name}>
            <Arrow
              from={from}
              to={{ x: 758, y }}
              progress={fadeIn(frame, 10 + stagger(i, 5), 16)}
              color={slow ? palette.danger : palette.border}
              width={slow ? 3.5 : 2.5}
            />
            <Server
              x={862}
              y={y}
              width={190}
              height={FAN_ROW}
              label={name}
              opacity={fadeIn(frame, 14 + stagger(i, 5), 12)}
              color={slow ? palette.danger : palette.compute}
              status={slow ? 'danger' : 'ok'}
              highlight={slow ? 0.4 + 0.6 * pulse(frame, 30) : 0}
            />
            {slow ? (
              <Label
                x={976}
                y={y}
                size={24}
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
          x={96}
          y={CONTENT.bottom - 158}
          width={470}
          height={146}
          rx={16}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={palette.danger}
          strokeWidth={2.5}
        />
        <text
          x={331}
          y={CONTENT.bottom - 104}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1 - 0.99 ^ 10 = 0.10'}
        </text>
        <Caption
          x={331}
          y={CONTENT.bottom - 62}
          lines={['ten calls, each slow 1 in 100:', 'one request in ten is slow']}
          size={23}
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
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'FOUR MOVES, EVERY TIME'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['Name the hops. Add them up.', 'Mark what waits. Find the fans.']}
          size={48}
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
