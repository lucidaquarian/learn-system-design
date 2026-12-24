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
  heldEmphasis,
  interpolate,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What a Server Actually Is';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/**
 * Scene 1 — the loop. A client connects, and the four steps light up in turn
 * while the request packet travels in and the response travels back. The point
 * of the scene is that the list on the right is the whole of what a server does.
 */
const LOOP_STEPS = [
  { label: 'accept a connection', at: 9.4 },
  { label: 'read the request', at: 11.0 },
  { label: 'do the work', at: 12.6 },
  { label: 'write the response', at: 15.0 },
] as const;

const CLIENT: Point = { x: 196, y: 322 };
const SERVER: Point = { x: 606, y: 322 };
const STEP_X = 830;
/** Four rows of 70 with a 28 gap, centred in the content area. */
const STEP_ROW = 70;
const STEP_GAP = 28;
const STEP_TOP = stackTop(LOOP_STEPS.length, STEP_ROW, STEP_GAP);

function LoopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const portFrom = sec(4.6);
  const leftEnd: Point = { x: CLIENT.x + 66, y: CLIENT.y };
  const rightEnd: Point = { x: SERVER.x - 90, y: SERVER.y };
  const requestPath: readonly Point[] = [leftEnd, rightEnd];
  const responsePath: readonly Point[] = [rightEnd, leftEnd];

  const request = packetTravel(frame, sec(9.2), 26, requestPath);
  const response = packetTravel(frame, sec(15.0), 26, responsePath);
  const active = LOOP_STEPS.reduce(
    (found, step, i) => (frame >= sec(step.at) ? i : found),
    -1 as number,
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={CONTENT.top + 28} size={FONT.heading} color={palette.textMuted}>
          {'A program waiting to be asked something'}
        </Label>
      </g>

      <Client
        x={CLIENT.x}
        y={CLIENT.y}
        width={124}
        height={92}
        label="client"
        opacity={fadeIn(frame, 8, 14)}
      />

      <Server
        x={SERVER.x}
        y={SERVER.y}
        width={178}
        height={110}
        label="server"
        sublabel="one process"
        opacity={fadeIn(frame, 12, 14)}
        highlight={active >= 0 ? 0.8 : 0}
      />

      {/* The port badge: the server's claim on this machine. */}
      <g opacity={fadeIn(frame, portFrom, 14)}>
        <rect
          x={SERVER.x - 46}
          y={SERVER.y - 166}
          width={92}
          height={40}
          rx={10}
          fill={palette.surface}
          stroke={palette.compute}
          strokeWidth={2}
          opacity={0.6 + 0.4 * pulse(frame, 40)}
        />
        <text
          x={SERVER.x}
          y={SERVER.y - 139}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.compute}
          style={{ fontFamily: MONO_STACK }}
        >
          {':443'}
        </text>
        <Label x={SERVER.x} y={SERVER.y - 182} size={FONT.sublabel} color={palette.textMuted}>
          {'Bind, then listen'}
        </Label>
      </g>

      <Arrow
        from={leftEnd}
        to={rightEnd}
        progress={interpolate(frame, [sec(9.2), sec(10.0)], [0, 1])}
        color={palette.client}
        width={2.2}
      />
      {request.visible ? (
        <Packet at={request.point} size={16} color={palette.client} trail={22} />
      ) : null}

      <Arrow
        from={{ x: rightEnd.x, y: rightEnd.y + 40 }}
        to={{ x: leftEnd.x, y: leftEnd.y + 40 }}
        progress={interpolate(frame, [sec(15.0), sec(15.8)], [0, 1])}
        color={palette.ok}
        width={2.2}
      />
      {response.visible ? (
        <Packet
          at={{ x: response.point.x, y: response.point.y + 40 }}
          size={16}
          color={palette.ok}
          trail={22}
          heading={180}
        />
      ) : null}

      {/* The loop, as four lines with a moving highlight. */}
      {LOOP_STEPS.map((step, i) => {
        const y = STEP_TOP + STEP_ROW / 2 + i * (STEP_ROW + STEP_GAP);
        const isActive = active === i;
        const done = active > i;
        const appear = fadeIn(frame, sec(8.4) + stagger(i, 5), 12);
        return (
          <g key={step.label} opacity={appear}>
            <rect
              x={STEP_X - 34}
              y={y - STEP_ROW / 2}
              width={410}
              height={STEP_ROW}
              rx={9}
              fill={isActive ? palette.surfaceAlt : 'none'}
              stroke={isActive ? palette.accent : palette.border}
              strokeWidth={isActive ? 2 : 1.2}
              opacity={isActive ? 1 : done ? 0.5 : 0.8}
            />
            <text
              x={STEP_X - 10}
              y={y + 6}
              textAnchor="end"
              fontSize={19}
              fontWeight={700}
              fill={isActive ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i + 1)}
            </text>
            <Label
              x={STEP_X + 2}
              y={y}
              size={21}
              anchor="start"
              color={isActive ? palette.text : palette.textMuted}
              weight={isActive ? 700 : 500}
            >
              {step.label}
            </Label>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, sec(17.4), 16)}>
        <Caption
          x={STEP_X + 171}
          y={STEP_TOP + 4 * (STEP_ROW + STEP_GAP) + 6}
          lines={['...and round again, forever']}
          size={18}
          color={palette.accent}
        />
      </g>

      {/* The one-time setup the loop runs on top of. */}
      <g opacity={fadeIn(frame, portFrom + 10, 14)}>
        <rect
          x={126}
          y={452}
          width={596}
          height={104}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <text x={152} y={482} fontSize={FONT.sublabel} fontWeight={700} fill={palette.textMuted}>
          {'Once, before the loop'}
        </text>
        <text
          x={152}
          y={518}
          fontSize={21}
          fill={palette.compute}
          style={{ fontFamily: MONO_STACK }}
        >
          {'bind("0.0.0.0", 443)'}
        </text>
        <text
          x={152}
          y={546}
          fontSize={21}
          fill={palette.compute}
          style={{ fontFamily: MONO_STACK }}
        >
          {'listen()'}
        </text>
      </g>
    </Stage>
  );
}

/**
 * Scene 2 — one machine, three servers, three ports. The semantic colours do
 * the teaching: the same machine holds a compute node, a data node and a cache
 * node, and only the port tells them apart.
 */
const PORTS = [
  { y: 215, port: ':3000', label: 'web app', kind: 'compute' as const },
  { y: 365, port: ':5432', label: 'PostgreSQL', kind: 'data' as const },
  { y: 510, port: ':6379', label: 'Redis', kind: 'cache' as const },
];

function PortsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const clash = sec(11.0);

  const NODE_X = 880;
  const TARGET_X = 797;
  const from: Point = { x: 256, y: 300 };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={62} size={FONT.heading} color={palette.textMuted}>
          {'One machine, three servers'}
        </Label>
      </g>

      <Region
        x={560}
        y={130}
        width={640}
        height={470}
        label="one machine - one address"
        color={palette.border}
        solid
        opacity={fadeIn(frame, 6, 14)}
      />

      <Client
        x={200}
        y={300}
        width={112}
        height={82}
        label="client"
        opacity={fadeIn(frame, 4, 12)}
      />

      {PORTS.map((row, i) => {
        const appear = fadeIn(frame, 14 + stagger(i, 8), 14);
        const progress = interpolate(
          frame,
          [sec(2.0) + stagger(i, 10), sec(2.8) + stagger(i, 10)],
          [0, 1],
        );
        const colour = palette[row.kind];
        const common = {
          x: NODE_X,
          y: row.y,
          width: 150,
          label: row.label,
          sublabel: row.port,
          opacity: appear,
        };
        return (
          <g key={row.port}>
            <Arrow
              from={from}
              to={{ x: TARGET_X, y: row.y }}
              progress={progress}
              color={colour}
              width={2}
              opacity={0.85}
              label={row.port}
              labelOffset={-10}
            />
            {row.kind === 'compute' ? <Server {...common} height={84} /> : null}
            {row.kind === 'data' ? <Database {...common} height={92} /> : null}
            {row.kind === 'cache' ? <Cache {...common} height={72} /> : null}
          </g>
        );
      })}

      {/* A second program tries to claim a port that is already taken. */}
      <g opacity={fadeIn(frame, clash, 16)}>
        <rect
          x={60}
          y={452}
          width={452}
          height={108}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={286}
          y={492}
          textAnchor="middle"
          fontSize={24}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'another program: bind :3000'}
        </text>
        <text
          x={286}
          y={532}
          textAnchor="middle"
          fontSize={25}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'address already in use'}
        </text>
      </g>
    </Stage>
  );
}

/** Scene 3 — and the other way round: one endpoint served by many machines. */
const FLEET = Array.from({ length: 12 }, (_, i) => ({
  x: 706 + (i % 4) * 130,
  y: 258 + Math.floor(i / 4) * 112,
}));

function FleetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const lb: Point = { x: 420, y: 390 };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={60} size={FONT.heading} color={palette.textMuted}>
          {'From outside: one server'}
        </Label>
        <Label
          x={WIDTH / 2}
          y={96}
          size={FONT.heading}
          color={palette.accent}
          opacity={fadeIn(frame, sec(5.0), 16)}
        >
          {'From inside: one of dozens'}
        </Label>
      </g>

      <Client
        x={158}
        y={390}
        width={116}
        height={86}
        label="client"
        opacity={fadeIn(frame, 4, 12)}
      />

      <LoadBalancer
        x={lb.x}
        y={lb.y}
        width={150}
        height={96}
        label="api.example.com"
        opacity={fadeIn(frame, 10, 14)}
      />

      <Arrow
        from={{ x: 220, y: 390 }}
        to={{ x: lb.x - 84, y: lb.y }}
        progress={interpolate(frame, [14, 34], [0, 1])}
        color={palette.client}
        width={2.2}
      />

      <Region
        x={618}
        y={200}
        width={596}
        height={340}
        label="many machines, same program"
        color={palette.compute}
        opacity={fadeIn(frame, sec(1.6), 16)}
      />

      {FLEET.map((node, i) => (
        <Server
          key={`${node.x}-${node.y}`}
          x={node.x}
          y={node.y}
          width={104}
          height={52}
          opacity={fadeIn(frame, sec(2.2) + stagger(i, 3), 12)}
        />
      ))}

      {[0, 4, 8].map((i, n) => {
        const node = FLEET[i] as { x: number; y: number };
        return (
          <Arrow
            key={i}
            from={{ x: lb.x + 84, y: lb.y }}
            to={{ x: node.x - 58, y: node.y }}
            progress={interpolate(
              frame,
              [sec(6.0) + stagger(n, 16), sec(6.7) + stagger(n, 16)],
              [0, 1],
            )}
            color={palette.route}
            width={2}
            opacity={0.9}
          />
        );
      })}

      <g opacity={fadeIn(frame, sec(11.5), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 22}
          lines={['Any of them can answer. The single server the client believes in is a fiction.']}
          size={19}
        />
      </g>
    </Stage>
  );
}

/**
 * Scene 4 — the four things "the server is down" can mean, and the signal that
 * separates them. Rows reveal one per narration cue.
 */
const STATES = [
  {
    name: 'the process exited',
    seen: 'refused, immediately',
    at: 0.8,
    tone: 'danger' as const,
    serverStatus: 'danger' as const,
    dimmed: true,
    reach: 1,
    broken: false,
  },
  {
    name: 'listening, but saturated',
    seen: 'accepted, then silence - times out',
    at: 6.0,
    tone: 'warn' as const,
    serverStatus: 'warn' as const,
    dimmed: false,
    reach: 1,
    broken: false,
  },
  {
    name: 'the machine is gone',
    seen: 'no answer at all - times out',
    at: 12.0,
    tone: 'danger' as const,
    serverStatus: undefined,
    dimmed: true,
    reach: 0.55,
    broken: false,
  },
  {
    name: 'you cannot reach it',
    seen: 'fine for everybody else',
    at: 15.4,
    tone: 'warn' as const,
    serverStatus: 'ok' as const,
    dimmed: false,
    reach: 0.45,
    broken: true,
  },
];

function DownScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ROW_Y = [238, 336, 434, 532];
  const CLIENT_X = 446;
  const SERVER_X = 696;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={104} size={30} color={palette.text} weight={700}>
          {'"The server is down"'}
        </Label>
        <Label x={WIDTH / 2} y={146} size={FONT.heading} color={palette.textMuted}>
          {'four different problems, four different fixes'}
        </Label>
      </g>

      {/*
        All four rows are on screen from the first frame, because the heading
        promises four. Revealed one cue at a time, this scene spent twelve of
        its twenty-two seconds showing a single row under a line that said
        "four different problems" — three-quarters of the frame empty and the
        claim unmet. The cue now moves the emphasis across a complete set.
      */}
      {STATES.map((state, i) => {
        const y = ROW_Y[i] as number;
        const start = sec(state.at);
        const appear = heldEmphasis(frame, start);
        const tone = palette[state.tone];
        const entrance = stagger(i, 5);
        const drawn = interpolate(frame, [entrance, entrance + 22], [0, 1]) * state.reach;
        const xBreak = CLIENT_X + 38 + (SERVER_X - 54 - CLIENT_X - 38) * 0.52;

        return (
          <g key={state.name} opacity={appear}>
            <Label x={376} y={y} size={21} anchor="end" color={palette.text} weight={700}>
              {state.name}
            </Label>

            <Client x={CLIENT_X} y={y} width={64} height={48} />

            <Arrow
              from={{ x: CLIENT_X + 38, y }}
              to={{ x: SERVER_X - 54, y }}
              progress={drawn}
              color={tone}
              width={2.2}
              dashed={state.reach < 1}
            />

            {state.broken ? (
              <g opacity={fadeIn(frame, entrance + 20, 10)}>
                <line
                  x1={xBreak - 11}
                  y1={y - 11}
                  x2={xBreak + 11}
                  y2={y + 11}
                  stroke={palette.danger}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
                <line
                  x1={xBreak + 11}
                  y1={y - 11}
                  x2={xBreak - 11}
                  y2={y + 11}
                  stroke={palette.danger}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            <Server
              x={SERVER_X}
              y={y}
              width={96}
              height={58}
              dimmed={state.dimmed}
              {...(state.serverStatus ? { status: state.serverStatus } : {})}
            />

            <Label x={794} y={y} size={19} anchor="start" color={tone} weight={600}>
              {state.seen}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/** Scene 5 — the question to carry into every incident. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={232} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={300}
          lines={['Which program, on which machine,', 'listening on which port?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={404}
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

export default function WhatIsAServer() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-loop">
        <LoopScene />
      </Scene>

      <Scene from={22} durationInSeconds={18} name="ports">
        <PortsScene />
      </Scene>

      <Scene from={40} durationInSeconds={18} name="one-endpoint-many-machines">
        <FleetScene />
      </Scene>

      <Scene from={58} durationInSeconds={24} name="what-down-means">
        <DownScene />
      </Scene>

      <Scene from={82} durationInSeconds={8.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
