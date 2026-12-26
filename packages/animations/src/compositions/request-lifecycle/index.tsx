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
  Server,
  Stage,
  countUp,
  fadeIn,
  heldEmphasis,
  packetTravel,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'The Life of a Request';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  question: 2.4,
  path: 16,
  caches: 44,
  critical: 62,
  closing: 82,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/** Guesses offered in the meeting, none of them measured. */
const GUESSES = ['the database?', 'the network?', 'the front end?'];

/** Scene 1 — a number with no breakdown, which is the problem. */
function QuestionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const VERDICT = local(SCENE.question, 12.0);
  const CARD_W = 320;
  const GAP = 36;
  const firstX = CONTENT.centreX - (3 * CARD_W + 2 * GAP) / 2;
  const cardY = 318;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'One number, no breakdown'}
      </Label>

      <text
        x={CONTENT.centreX}
        y={212}
        textAnchor="middle"
        fontSize={108}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {'900 ms'}
      </text>
      <Label x={CONTENT.centreX} y={256} size={27} color={palette.textMuted}>
        {'and nobody can say which part of it'}
      </Label>

      {GUESSES.map((guess, i) => (
        <g key={guess} opacity={heldEmphasis(frame, local(SCENE.question, 7.5) + i * 12, 0.5)}>
          <rect
            x={firstX + i * (CARD_W + GAP)}
            y={cardY}
            width={CARD_W}
            height={92}
            rx={14}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
            strokeDasharray="10 8"
          />
          <Label
            x={firstX + i * (CARD_W + GAP) + CARD_W / 2}
            y={cardY + 56}
            size={30}
            color={palette.textMuted}
          >
            {guess}
          </Label>
        </g>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 58}
        lines={['Latency is not a property of a system.']}
        size={30}
        color={palette.textMuted}
        opacity={fadeIn(frame, VERDICT, 14)}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 10}
        lines={['It is a sum over a path, and you need the terms.']}
        size={30}
        color={palette.accent}
        opacity={fadeIn(frame, VERDICT + 14, 14)}
      />
    </Stage>
  );
}

interface Hop {
  id: string;
  label: string;
  ms: number;
  kind: 'client' | 'route' | 'compute' | 'cache' | 'data';
  /** Skipped once the connection is warm. */
  setupOnly?: boolean;
  cue: number;
}

/**
 * Representative figures for a warm service one region away: the relative
 * sizes are the content, not the absolute numbers, and the lesson says so.
 */
const HOPS: Hop[] = [
  { id: 'browser', label: 'browser', ms: 0, kind: 'client', cue: 16 },
  { id: 'dns', label: 'DNS', ms: 20, kind: 'route', setupOnly: true, cue: 16 },
  { id: 'tls', label: 'TCP + TLS', ms: 60, kind: 'route', setupOnly: true, cue: 18.6 },
  { id: 'lb', label: 'balancer', ms: 2, kind: 'route', cue: 21.5 },
  { id: 'app', label: 'app', ms: 8, kind: 'compute', cue: 24 },
  { id: 'cache', label: 'cache', ms: 1, kind: 'cache', cue: 27 },
  { id: 'db', label: 'database', ms: 30, kind: 'data', cue: 30 },
];

const NODE_FOR = {
  client: Client,
  route: LoadBalancer,
  compute: Server,
  cache: Cache,
  data: Database,
} as const;

const NODE_W = 118;
const NODE_GAP = 54;
const BAR_BASE = 486;
/** 60 ms, the tallest bar, becomes 150px. */
const MS_TO_PX = 2.5;

/**
 * Scene 2 — the whole path, and then the same path on a warm connection.
 *
 * Every node and every bar is drawn from the first frame; the cue moves the
 * emphasis and the travelling packet. At 39s the two setup hops are paid off
 * and the skyline redraws, which is a change you watch rather than a new
 * diagram you are cut to — hence one scene, not two.
 */
function PathScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WARM = local(SCENE.path, 39.0);
  const warm = frame >= WARM;

  const firstX = CONTENT.centreX - (HOPS.length * NODE_W + (HOPS.length - 1) * NODE_GAP) / 2;
  const nodeX = (i: number) => firstX + i * (NODE_W + NODE_GAP) + NODE_W / 2;
  const NODE_Y = 192;

  const path: Point[] = HOPS.map((_, i) => ({ x: nodeX(i), y: NODE_Y }));
  const travel = packetTravel(frame % at(9), at(1), at(5), path);

  const total = HOPS.filter((h) => !(warm && h.setupOnly)).reduce((sum, h) => sum + h.ms, 0);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {warm
          ? 'The same path, on a connection already open'
          : 'Every hop, and what each one costs'}
      </Label>

      {HOPS.map((hop, i) => {
        const next = HOPS[i + 1];
        return next ? (
          <Arrow
            key={`edge-${hop.id}`}
            from={{ x: nodeX(i) + NODE_W / 2 - 6, y: NODE_Y }}
            to={{ x: nodeX(i + 1) - NODE_W / 2 + 6, y: NODE_Y }}
            color={palette.border}
            width={2}
            head={false}
          />
        ) : null;
      })}

      {HOPS.map((hop, i) => {
        const Node = NODE_FOR[hop.kind];
        const spent = warm && hop.setupOnly;
        const next = HOPS[i + 1];
        const speaking =
          !warm &&
          frame >= local(SCENE.path, hop.cue) &&
          (next ? frame < local(SCENE.path, next.cue) : frame < WARM);
        return (
          <Node
            key={hop.id}
            x={nodeX(i)}
            y={NODE_Y}
            width={NODE_W}
            height={74}
            label={hop.label}
            dimmed={spent}
            highlight={speaking ? 1 : 0}
          />
        );
      })}

      {travel.visible ? (
        <Packet at={travel.point} size={15} color={palette.packet} trail={18} />
      ) : null}

      {/* The skyline: one bar per hop, present from the first frame. */}
      {HOPS.map((hop, i) => {
        const spent = warm && hop.setupOnly;
        const ms = spent ? 0 : hop.ms;
        const height = Math.max(ms > 0 ? 6 : 0, ms * MS_TO_PX);
        const colour = palette[hop.kind];
        return (
          <g key={`bar-${hop.id}`}>
            {hop.ms > 0 ? (
              <rect
                x={nodeX(i) - 34}
                y={BAR_BASE - hop.ms * MS_TO_PX}
                width={68}
                height={hop.ms * MS_TO_PX}
                rx={5}
                fill="none"
                stroke={withAlpha(colour, 0.35)}
                strokeWidth={1.5}
                strokeDasharray="7 6"
              />
            ) : null}
            <rect
              x={nodeX(i) - 34}
              y={BAR_BASE - height}
              width={68}
              height={height}
              rx={5}
              fill={colour}
              fillOpacity={0.8}
            />
            <text
              x={nodeX(i)}
              y={BAR_BASE + 30}
              textAnchor="middle"
              fontSize={23}
              fontWeight={700}
              fill={spent ? palette.textMuted : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {spent ? '0 ms' : hop.ms === 0 ? '\u2014' : `${hop.ms} ms`}
            </text>
          </g>
        );
      })}

      <line
        x1={firstX - 20}
        y1={BAR_BASE}
        x2={CONTENT.right - 20}
        y2={BAR_BASE}
        stroke={palette.border}
        strokeWidth={1.5}
      />

      <text
        x={CONTENT.centreX}
        y={CONTENT.bottom - 6}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={warm ? palette.ok : palette.warn}
        style={{ fontFamily: MONO_STACK }}
      >
        {warm
          ? `${Math.round(countUp(frame, WARM, 18, total))} ms, with setup already paid`
          : `${total} ms on a new connection`}
      </text>
    </Stage>
  );
}

/** Where an answer can be kept, from nearest the user to nearest the truth. */
const CACHE_STOPS = [
  { id: 'browser', label: 'browser', note: 'zero hops', cue: 49.5 },
  { id: 'resolver', label: 'DNS resolver', note: 'the address', cue: 50.8 },
  { id: 'edge', label: 'edge cache', note: 'whole responses', cue: 52.1 },
  { id: 'proxy', label: 'reverse proxy', note: 'inside your perimeter', cue: 53.4 },
  { id: 'app', label: 'application', note: 'computed results', cue: 54.7 },
  { id: 'pages', label: 'database pages', note: 'always current', cue: 56.0 },
];

/** Scene 3 — the same path read as a line of places to keep an answer. */
function CacheLayersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const AXIS_Y = CONTENT.centreY - 6;
  const X0 = 130;
  const X1 = 1150;
  const step = (X1 - X0) / (CACHE_STOPS.length - 1);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Six places to keep the same answer'}
      </Label>

      <line x1={X0} y1={AXIS_Y} x2={X1} y2={AXIS_Y} stroke={palette.border} strokeWidth={3} />

      {CACHE_STOPS.map((stop, i) => {
        const x = X0 + i * step;
        const next = CACHE_STOPS[i + 1];
        const spoken = local(SCENE.caches, stop.cue);
        const speaking = frame >= spoken && (next ? frame < local(SCENE.caches, next.cue) : true);
        const above = i % 2 === 0;
        const colour = speaking ? palette.accent : palette.textMuted;
        return (
          <g key={stop.id} opacity={heldEmphasis(frame, spoken, 0.6)}>
            <circle
              cx={x}
              cy={AXIS_Y}
              r={speaking ? 14 : 10}
              fill={speaking ? palette.accent : palette.surfaceAlt}
              stroke={speaking ? palette.accent : palette.border}
              strokeWidth={2}
            />
            <line
              x1={x}
              y1={AXIS_Y + (above ? -18 : 18)}
              x2={x}
              y2={AXIS_Y + (above ? -52 : 52)}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            {/* 16 characters at size 23 is the ceiling in a 170px column. */}
            <Label
              x={x}
              y={AXIS_Y + (above ? -62 : 84)}
              size={23}
              color={speaking ? palette.text : colour}
            >
              {stop.label}
            </Label>
            <Label x={x} y={AXIS_Y + (above ? -92 : 114)} size={19} color={palette.textMuted}>
              {stop.note}
            </Label>
          </g>
        );
      })}

      <Label x={X0 - 56} y={AXIS_Y - 128} size={22} anchor="start" color={palette.ok}>
        {'nearest the user'}
      </Label>
      <Label x={X1 + 56} y={AXIS_Y - 128} size={22} anchor="end" color={palette.data}>
        {'nearest the truth'}
      </Label>

      {/* The trade the line encodes, spelled out under it: without this the
          lower third of the frame held nothing for the whole scene. */}
      <rect
        x={X0}
        y={AXIS_Y + 150}
        width={X1 - X0}
        height={54}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={X0 + 24} y={AXIS_Y + 184} size={22} anchor="start" color={palette.ok}>
        {'zero hops, and you cannot recall it'}
      </Label>
      <Label x={X1 - 24} y={AXIS_Y + 184} size={22} anchor="end" color={palette.data}>
        {'every hop paid, and always current'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Cache as close to the user as correctness allows.']}
        size={30}
        color={palette.accent}
        opacity={heldEmphasis(frame, local(SCENE.caches, 55.5), 0.35)}
      />
    </Stage>
  );
}

/** The order request, split into what the caller waits for and what it does not. */
const CRITICAL = [{ label: 'write the order', ms: 40 }];
/**
 * Labels are short because each one has to fit above its own segment, and the
 * 40 ms segment is only about fifty pixels wide. The full names are in the
 * lesson text.
 */
const DEFERRABLE = [
  { label: 'email', ms: 180 },
  { label: 'search index', ms: 120 },
  { label: 'stats', ms: 40 },
  { label: 'recommender', ms: 140 },
  { label: 'warehouse', ms: 80 },
];

/** Scene 4 — the critical path, and the five things that are not on it. */
function CriticalPathScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const QUEUED = local(SCENE.critical, 74.5);
  const queued = frame >= QUEUED;

  const SCALE = 1.3;
  const X = 300;
  const BAR_H = 70;
  const ROW_GAP = 96;
  const top = stackTop(2, BAR_H, ROW_GAP) - 26;
  const inlineTotal = CRITICAL[0]!.ms + DEFERRABLE.reduce((sum, item) => sum + item.ms, 0);

  const segment = (x: number, y: number, ms: number, colour: string, filled: number) => (
    <rect
      x={x}
      y={y - BAR_H / 2}
      width={ms * SCALE}
      height={BAR_H}
      rx={6}
      fill={colour}
      fillOpacity={0.85 * filled}
      stroke={colour}
      strokeWidth={2}
      strokeOpacity={0.35 + 0.5 * (1 - filled)}
      strokeDasharray={filled > 0.97 ? undefined : '10 8'}
    />
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'What the caller actually waits for'}
      </Label>

      <g opacity={fadeIn(frame, 0, 1)}>
        <rect x={X} y={top - 74} width={30} height={16} rx={4} fill={palette.compute} />
        <Label x={X + 42} y={top - 66} size={21} anchor="start" color={palette.textMuted}>
          {'on the critical path'}
        </Label>
        <rect x={X + 254} y={top - 74} width={30} height={16} rx={4} fill={palette.queue} />
        <Label x={X + 296} y={top - 66} size={21} anchor="start" color={palette.textMuted}>
          {'work the caller never sees'}
        </Label>
      </g>

      {/* Row 1 — everything inline. */}
      <g>
        <Label x={X - 26} y={top + BAR_H / 2} size={23} anchor="end" color={palette.text}>
          {'all inline'}
        </Label>
        {segment(X, top + BAR_H / 2, CRITICAL[0]!.ms, palette.compute, 1)}
        <Label x={X + (CRITICAL[0]!.ms * SCALE) / 2} y={top - 14} size={16} color={palette.compute}>
          {'write'}
        </Label>
        {DEFERRABLE.map((item, i) => {
          const offset = CRITICAL[0]!.ms + DEFERRABLE.slice(0, i).reduce((sum, d) => sum + d.ms, 0);
          return (
            <g key={item.label}>
              {segment(X + offset * SCALE, top + BAR_H / 2, item.ms, palette.queue, 1)}
              <Label
                x={X + (offset + item.ms / 2) * SCALE}
                y={top - 14}
                size={16}
                color={palette.textMuted}
              >
                {item.label}
              </Label>
            </g>
          );
        })}
        <text
          x={X + inlineTotal * SCALE + 16}
          y={top + BAR_H / 2 + 10}
          fontSize={30}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${inlineTotal} ms`}
        </text>
      </g>

      {/* Row 2 — outlined from the first frame, filled when the queue arrives. */}
      <g>
        <Label
          x={X - 26}
          y={top + BAR_H + ROW_GAP + BAR_H / 2}
          size={23}
          anchor="end"
          color={queued ? palette.text : palette.textMuted}
        >
          {'queued'}
        </Label>
        {segment(
          X,
          top + BAR_H + ROW_GAP + BAR_H / 2,
          CRITICAL[0]!.ms,
          palette.compute,
          queued ? 1 : 0.2,
        )}
        <rect
          x={X + CRITICAL[0]!.ms * SCALE + 18}
          y={top + BAR_H + ROW_GAP}
          width={300}
          height={BAR_H}
          rx={6}
          fill={queued ? withAlpha(palette.queue, 0.18) : 'none'}
          stroke={palette.queue}
          strokeWidth={2}
          strokeDasharray={queued ? undefined : '10 8'}
        />
        <Label
          x={X + CRITICAL[0]!.ms * SCALE + 168}
          y={top + BAR_H + ROW_GAP + BAR_H / 2 + 8}
          size={22}
          color={queued ? palette.queue : palette.textMuted}
        >
          {'five jobs on a queue'}
        </Label>
        <text
          x={X + CRITICAL[0]!.ms * SCALE + 338}
          y={top + BAR_H + ROW_GAP + BAR_H / 2 + 10}
          fontSize={30}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, QUEUED, 14)}
        >
          {`${CRITICAL[0]!.ms} ms`}
        </text>
      </g>

      <g opacity={heldEmphasis(frame, QUEUED, 0.4)}>
        <line
          x1={X + CRITICAL[0]!.ms * SCALE}
          y1={top + BAR_H + ROW_GAP + BAR_H + 22}
          x2={X + inlineTotal * SCALE}
          y2={top + BAR_H + ROW_GAP + BAR_H + 22}
          stroke={palette.ok}
          strokeWidth={2.5}
        />
        <Label
          x={X + ((CRITICAL[0]!.ms + inlineTotal) * SCALE) / 2}
          y={top + BAR_H + ROW_GAP + BAR_H + 56}
          size={25}
          color={palette.ok}
        >
          {'560 ms the caller no longer waits for'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={[
          queued
            ? 'The email is now sent after the response rather than before it.'
            : 'Would the user notice if this step finished one second later?',
        ]}
        size={27}
        color={queued ? palette.ok : palette.text}
        opacity={fadeIn(frame, queued ? QUEUED + 14 : local(SCENE.critical, 68.0), 14)}
      />
    </Stage>
  );
}

/** Scene 5 — the question to ask of a slow page. */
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
          lines={['Which term in this sum is the big one,', 'and is it even on the critical path?']}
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

export default function RequestLifecycleLesson() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.question} durationInSeconds={13.6} name="the-question">
        <QuestionScene />
      </Scene>
      <Scene from={SCENE.path} durationInSeconds={28} name="the-path">
        <PathScene />
      </Scene>
      <Scene from={SCENE.caches} durationInSeconds={18} name="cache-layers">
        <CacheLayersScene />
      </Scene>
      <Scene from={SCENE.critical} durationInSeconds={20} name="critical-path">
        <CriticalPathScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
