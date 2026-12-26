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
  easeInOut,
  heldEmphasis,
  packetTravel,
  progress,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What a Server Actually Is';
export const durationInFrames = narrationDuration(cues);
export { cues };

/*
 * Layout spine, shared by every scene so the four diagrams sit on one grid and
 * no scene leaves a band of the frame dark. Everything is measured off CONTENT
 * rather than hardcoded, because the content area already excludes the caption
 * band and the margins.
 *
 *   HEAD_Y      one heading line
 *   COLUMN_Y    column headers, which also put ink in the top row of the frame
 *   BODY_TOP..BODY_BOTTOM   the diagram
 *   BAND_TOP..CONTENT.bottom   a full-width band whose readout changes per beat
 */
const HEAD_Y = CONTENT.top + 18;
const COLUMN_Y = CONTENT.top + 48;
const BODY_TOP = CONTENT.top + 64;
const BAND_H = 92;
const BAND_TOP = CONTENT.bottom - BAND_H;
const BODY_BOTTOM = BAND_TOP - 16;
const FULL_W = CONTENT.right - CONTENT.left;

/**
 * Emphasis for an element that is on screen from the scene's first frame and
 * takes the foreground on its cue. Cues are scene-local seconds, because a
 * <Scene> re-bases the frame. Gating these on their own cue instead is what
 * left this lesson's opening nearly blank for its first five seconds.
 */
const beat = (frame: number, at: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** The index of the latest beat that has started. */
const beatIndex = (frame: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (frame / FPS >= at ? i : best), 0);

/** The course focus ring: drawn over a complete set, never used to reveal one. */
const ring = (frame: number, at: number, on: boolean): number =>
  on ? progress(frame, at * FPS, 14, easeInOut) * 0.9 : 0;

type Tone = 'accent' | 'ok' | 'warn' | 'danger';

interface BandCopy {
  readout: string;
  /** Pre-split: SVG does not wrap. 50 characters is the ceiling at 17px here. */
  note: readonly [string, string];
  tone: Tone;
}

/**
 * The bottom band. It carries the beat's verdict, so the lower fifth of the
 * frame is never empty and the claim on screen always matches what is being
 * said over it.
 */
function ServerBand({ copy }: { copy: BandCopy }) {
  const palette = usePalette();
  const tone =
    copy.tone === 'danger'
      ? palette.danger
      : copy.tone === 'warn'
        ? palette.warn
        : copy.tone === 'ok'
          ? palette.ok
          : palette.accent;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={FULL_W}
        height={BAND_H}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={CONTENT.left} y={BAND_TOP} width={4} height={BAND_H} rx={2} fill={tone} />
      {/* 26 characters at 22px is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={BAND_TOP + 54}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {copy.readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={BAND_TOP + 34}
        lines={[...copy.note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The loop. One picture across four beats: the setup calls that claim the
 * port, the client and the process, and the four-call loop that follows. Every
 * part of it is drawn at frame 0 and the cues move the emphasis, so the frame
 * is composed at 3s as well as at 19s.
 */
const SETUP_CALLS = [
  { call: 'socket()', note: 'make an endpoint' },
  { call: 'bind("0.0.0.0", 443)', note: 'claim port 443 on this machine' },
  { call: 'listen(128)', note: 'hold connections while you work' },
] as const;

const LOOP_STEPS = [
  {
    label: 'accept a connection',
    call: 'accept()',
    note: 'returns a second socket, for this client only',
    at: 9.8,
  },
  {
    label: 'read the request',
    call: 'read()',
    note: 'bytes in: method, path, headers, body',
    at: 11.3,
  },
  {
    label: 'do the work',
    call: 'your code',
    note: 'query, compute, call another service',
    at: 12.9,
  },
  {
    label: 'write the response',
    call: 'write()',
    note: 'status, headers, body - then round again',
    // 14.6, not 15.0: LOOP_BEATS[3] turns the band over here, and the ring
    // has to move with it. The response packet still leaves at 15.0, so the
    // emphasis lands first and the packet follows it.
    at: 14.6,
  },
] as const;

const LOOP_BEATS = [0, 4.6, 9.6, 14.6] as const;

const LOOP_BAND: readonly BandCopy[] = [
  {
    readout: 'not a kind of machine',
    note: [
      'The box in the rack is a machine. The server is',
      'the program on it that is waiting to be asked.',
    ],
    tone: 'accent',
  },
  {
    readout: 'one address, one port',
    note: [
      'bind claims port 443 on this machine. Until it',
      'succeeds, nothing is listening on that port.',
    ],
    tone: 'accent',
  },
  {
    readout: 'accept, read, work',
    note: [
      'Each connection gets a socket of its own, while',
      'the listening socket goes on listening.',
    ],
    tone: 'ok',
  },
  {
    readout: 'write, then round again',
    note: ['Four calls, repeated for as long as the process', 'runs. That loop is the entire job.'],
    tone: 'ok',
  },
];

const LOOP_LEFT_W = 636;
const STEP_X = CONTENT.left + LOOP_LEFT_W + 20;
const STEP_W = CONTENT.right - STEP_X;
const STEP_H = 80;
const STEP_GAP = 14;
const STEP_TOP = BODY_TOP + 20;

const LOOP_CLIENT: Point = { x: 150, y: 398 };
const LOOP_SERVER: Point = { x: 560, y: 398 };

function LoopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, LOOP_BEATS);
  const band = LOOP_BAND[index] as BandCopy;

  const setup = beat(frame, 4.6);
  const wire = beat(frame, 9.6, 0.24);
  const outbound: readonly Point[] = [
    { x: LOOP_CLIENT.x + 66, y: LOOP_CLIENT.y - 24 },
    { x: LOOP_SERVER.x - 106, y: LOOP_CLIENT.y - 24 },
  ];
  const inbound: readonly Point[] = [
    { x: LOOP_SERVER.x - 106, y: LOOP_CLIENT.y + 24 },
    { x: LOOP_CLIENT.x + 66, y: LOOP_CLIENT.y + 24 },
  ];
  const request = packetTravel(frame, 9.8 * FPS, 26, outbound);
  const response = packetTravel(frame, 15.0 * FPS, 26, inbound);
  const active = LOOP_STEPS.reduce((found, step, i) => (frame >= step.at * FPS ? i : found), -1);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'A server is a program waiting to be asked something'}
      </Label>

      <Label x={CONTENT.left} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'Once, when the program starts'}
      </Label>
      <Label x={STEP_X} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'Then, for every connection, forever'}
      </Label>

      {/* ---- the one-time setup ---- */}
      <g opacity={setup}>
        <rect
          x={CONTENT.left}
          y={BODY_TOP}
          width={LOOP_LEFT_W}
          height={132}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        {SETUP_CALLS.map((row, i) => (
          <g key={row.call}>
            {/* 21 characters at 19px clears the note's column at x 700. */}
            <text
              x={CONTENT.left + 24}
              y={BODY_TOP + 38 + i * 34}
              fontSize={19}
              fill={palette.compute}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.call}
            </text>
            <Label
              x={CONTENT.left + LOOP_LEFT_W - 24}
              y={BODY_TOP + 32 + i * 34}
              size={14}
              color={palette.textMuted}
              anchor="end"
            >
              {row.note}
            </Label>
          </g>
        ))}
      </g>

      {/* ---- the process, and the connection it answers ---- */}
      <g opacity={setup}>
        <rect
          x={LOOP_SERVER.x - 52}
          y={286}
          width={104}
          height={40}
          rx={10}
          fill={palette.surface}
          stroke={palette.compute}
          strokeWidth={2}
        />
        <text
          x={LOOP_SERVER.x}
          y={313}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.compute}
          style={{ fontFamily: MONO_STACK }}
        >
          {':443'}
        </text>
        <Label x={LOOP_SERVER.x} y={270} size={14} color={palette.textMuted}>
          {'bound, then listening'}
        </Label>
      </g>

      <Client x={LOOP_CLIENT.x} y={LOOP_CLIENT.y} width={120} height={86} label="client" />
      <Server
        x={LOOP_SERVER.x}
        y={LOOP_SERVER.y}
        width={200}
        height={110}
        label="server"
        sublabel="one process, one machine"
        highlight={active >= 0 ? 0.8 : 0}
      />

      <g opacity={wire}>
        <Arrow
          from={outbound[0] as Point}
          to={outbound[1] as Point}
          color={palette.client}
          width={2.2}
        />
        <Label x={360} y={LOOP_CLIENT.y - 44} size={14} color={palette.textMuted}>
          {'request'}
        </Label>
        <Arrow from={inbound[0] as Point} to={inbound[1] as Point} color={palette.ok} width={2.2} />
        <Label x={360} y={LOOP_CLIENT.y + 46} size={14} color={palette.textMuted}>
          {'response'}
        </Label>
      </g>
      {request.visible ? (
        <Packet at={request.point} size={16} color={palette.client} trail={22} />
      ) : null}
      {response.visible ? (
        <Packet at={response.point} size={16} color={palette.ok} trail={22} heading={180} />
      ) : null}

      {/* ---- the loop: a complete set, with the emphasis moving across it ---- */}
      {LOOP_STEPS.map((step, i) => {
        const top = STEP_TOP + i * (STEP_H + STEP_GAP);
        const on = active === i;
        return (
          <g key={step.label} opacity={beat(frame, step.at, 0.42)}>
            <rect
              x={STEP_X}
              y={top}
              width={STEP_W}
              height={STEP_H}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={STEP_X - 5}
              y={top - 5}
              width={STEP_W + 10}
              height={STEP_H + 10}
              rx={14}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring(frame, step.at, on)}
            />
            <text
              x={STEP_X + 22}
              y={top + 36}
              fontSize={19}
              fontWeight={700}
              fill={on ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i + 1)}
            </text>
            {/* 22 characters at 20px clears the call column at x 1040. */}
            <Label
              x={STEP_X + 46}
              y={top + 30}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {step.label}
            </Label>
            <text
              x={CONTENT.right - 22}
              y={top + 36}
              textAnchor="end"
              fontSize={17}
              fill={palette.compute}
              style={{ fontFamily: MONO_STACK }}
            >
              {step.call}
            </text>
            <Label x={STEP_X + 46} y={top + 58} size={14} color={palette.textMuted} anchor="start">
              {step.note}
            </Label>
          </g>
        );
      })}

      <ServerBand copy={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One machine, one address, three listeners — and what happens when a fourth
 * program wants a port that is already taken. The socket table and the clash
 * block are both drawn at frame 0, the clash as an outline that fills in.
 */
const PORTS = [
  {
    y: 180,
    port: ':3000',
    name: 'web app',
    kind: 'compute' as const,
    height: 84,
    // Clear of its own line and of the line below it; Arrow's built-in label
    // offsets in y only, which on this slope sits the text across the line.
    labelAt: { x: 233, y: 243 },
  },
  {
    y: 300,
    port: ':5432',
    name: 'PostgreSQL',
    kind: 'data' as const,
    height: 92,
    labelAt: { x: 246, y: 297 },
  },
  {
    y: 420,
    port: ':6379',
    name: 'Redis',
    kind: 'cache' as const,
    height: 76,
    labelAt: { x: 238, y: 390 },
  },
] as const;

const PORT_BEATS = [0, 5.5, 11.0] as const;

const PORT_BAND: readonly BandCopy[] = [
  {
    readout: 'address, then port',
    note: [
      'The machine has one address. A connection is',
      'addressed to a port on it, not to the box.',
    ],
    tone: 'accent',
  },
  {
    readout: 'the port is the name',
    note: [
      '5432 means Postgres only because Postgres bound',
      'it. Nothing else tells the three apart.',
    ],
    tone: 'ok',
  },
  {
    readout: 'address already in use',
    note: [
      'By default the port is already taken, so the',
      'second program fails at bind and exits.',
    ],
    tone: 'danger',
  },
];

const MACHINE_X = 290;
const MACHINE_W = 350;
const PORT_NODE_X = MACHINE_X + 100;
const TABLE_X = CONTENT.left + 600;
const TABLE_W = CONTENT.right - TABLE_X;

function PortsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, PORT_BEATS);
  const band = PORT_BAND[index] as BandCopy;
  const clash = beat(frame, 11.0, 0.3);
  const filled = progress(frame, 11.0 * FPS, 16, easeInOut);
  const clashTop = BODY_TOP + 140;
  const clashH = BODY_BOTTOM - clashTop;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'One machine, one address, many ports'}
      </Label>

      <Label x={CONTENT.left} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'One connection per port'}
      </Label>
      <Label x={TABLE_X} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'What is listening on this machine'}
      </Label>

      <Region
        x={MACHINE_X}
        y={BODY_TOP}
        width={MACHINE_W}
        height={BODY_BOTTOM - BODY_TOP}
        color={palette.border}
        solid
      />
      {/* Drawn rather than passed to Region, whose label is set in capitals.
          It sits under the three nodes: at the top of the region it ran
          straight through the web-app box. */}
      <Label
        x={MACHINE_X + 18}
        y={BODY_BOTTOM - 18}
        size={14}
        color={palette.textMuted}
        anchor="start"
      >
        {'one machine at 203.0.113.7'}
      </Label>

      <Client x={130} y={330} width={112} height={82} label="client" />

      {PORTS.map((row) => {
        const colour = palette[row.kind];
        const common = {
          x: PORT_NODE_X,
          y: row.y,
          width: 150,
          height: row.height,
          opacity: beat(frame, 5.5, 0.55),
        };
        return (
          <g key={row.port}>
            <g opacity={beat(frame, 5.5, 0.55)}>
              <Arrow
                from={{ x: 192, y: 330 }}
                to={{ x: PORT_NODE_X - 83, y: row.y }}
                color={colour}
                width={2}
                opacity={0.85}
              />
              <Label x={row.labelAt.x} y={row.labelAt.y} size={13} color={colour} mono>
                {row.port}
              </Label>
              <Label
                x={PORT_NODE_X + 90}
                y={row.y - 10}
                size={18}
                weight={650}
                color={palette.text}
                anchor="start"
              >
                {row.name}
              </Label>
              <Label
                x={PORT_NODE_X + 90}
                y={row.y + 14}
                size={16}
                color={colour}
                anchor="start"
                mono
              >
                {row.port}
              </Label>
            </g>
            {row.kind === 'compute' ? <Server {...common} /> : null}
            {row.kind === 'data' ? <Database {...common} /> : null}
            {row.kind === 'cache' ? <Cache {...common} /> : null}
          </g>
        );
      })}

      {/* ---- the socket table ---- */}
      {PORTS.map((row, i) => {
        const top = BODY_TOP + i * 42;
        const colour = palette[row.kind];
        return (
          <g key={`row-${row.port}`} opacity={beat(frame, 5.5, 0.55)}>
            <rect
              x={TABLE_X}
              y={top}
              width={TABLE_W}
              height={34}
              rx={7}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <text
              x={TABLE_X + 18}
              y={top + 23}
              fontSize={17}
              fontWeight={700}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.port}
            </text>
            <Label x={TABLE_X + 110} y={top + 17} size={15} color={palette.text} anchor="start">
              {row.name}
            </Label>
            <Label
              x={CONTENT.right - 18}
              y={top + 17}
              size={14}
              color={palette.textMuted}
              anchor="end"
            >
              {'listening'}
            </Label>
          </g>
        );
      })}

      {/* ---- the clash: an outline from frame 0 that fills in on its cue ---- */}
      <g opacity={clash}>
        <rect
          x={TABLE_X}
          y={clashTop}
          width={TABLE_W}
          height={clashH}
          rx={10}
          fill={withAlpha(palette.danger, 0.06 * filled)}
          stroke={palette.danger}
          strokeWidth={1.6 + filled * 0.6}
          strokeDasharray={filled > 0.95 ? undefined : '8 7'}
        />
        <Label
          x={TABLE_X + 22}
          y={clashTop + 32}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'A second program tries the same port'}
        </Label>
        <text
          x={TABLE_X + 22}
          y={clashTop + 86}
          fontSize={19}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'$ ./web-app --port 3000'}
        </text>
        {/* 28 characters at 21px mono fits this block with room to spare. */}
        <text
          x={TABLE_X + 22}
          y={clashTop + 134}
          fontSize={21}
          fontWeight={700}
          fill={palette.danger}
          opacity={0.35 + 0.65 * filled}
          style={{ fontFamily: MONO_STACK }}
        >
          {'bind: address already in use'}
        </text>
        <Caption
          x={TABLE_X + 22}
          y={clashTop + 174}
          lines={['The first program still holds it.', 'The second one exits.']}
          size={15}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      <ServerBand copy={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * And the other way round: one name in front of many machines. The fleet is
 * complete at frame 0 — the cue brings the routing forward, it does not build
 * the grid one machine at a time.
 *
 * Six across, four down. The narration says "dozens" three times over this
 * scene and the band beside the grid says it too, so a four-by-three grid had
 * the picture asserting twelve underneath all of it. Two dozen boxes is the
 * drawing carrying the claim rather than contradicting it, and the region is
 * wide enough for them at 88 units with a 21-unit gutter.
 */
const FLEET_X = CONTENT.left + 480;
const FLEET_W = CONTENT.right - FLEET_X;
const FLEET_NODE_W = 88;
const FLEET_NODE_H = 58;
const FLEET_ROW_Y = [188, 272, 356, 440] as const;
const FLEET_COLS = 6;
const FLEET_ROWS = FLEET_ROW_Y.length;

const fleetCentre = (col: number): number =>
  FLEET_X + 20 + FLEET_NODE_W / 2 + col * ((FLEET_W - 40 - FLEET_NODE_W) / (FLEET_COLS - 1));

const FLEET_BEATS = [0, 6.0, 12.0] as const;

const FLEET_BAND: readonly BandCopy[] = [
  {
    readout: 'one server, many boxes',
    note: [
      'Server names the program, not the hardware.',
      'Dozens of copies of one program are one server.',
    ],
    tone: 'accent',
  },
  {
    readout: 'one name, one front door',
    note: ['DNS hands out one address. The load balancer', 'picks a machine for each connection.'],
    tone: 'ok',
  },
  {
    readout: 'outside one, inside many',
    note: ['Any copy can answer. The single server the', 'client believes in is a fiction.'],
    tone: 'ok',
  },
];

const LB_POINT: Point = { x: 400, y: 336 };

function FleetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, FLEET_BEATS);
  const band = FLEET_BAND[index] as BandCopy;
  const routed = beat(frame, 6.0, 0.28);
  const anyOfThem = beat(frame, 12.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'One server, spread across many machines'}
      </Label>

      <Label x={CONTENT.left} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'What the client sees'}
      </Label>
      <Label x={FLEET_X} y={COLUMN_Y} size={14} color={palette.textMuted} anchor="start">
        {'What is actually running'}
      </Label>

      {/* ---- what the client knows ---- */}
      <g>
        <rect
          x={CONTENT.left}
          y={BODY_TOP}
          width={440}
          height={126}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text
          x={CONTENT.left + 24}
          y={BODY_TOP + 44}
          fontSize={22}
          fontWeight={700}
          fill={palette.route}
          style={{ fontFamily: MONO_STACK }}
        >
          {'api.example.com'}
        </text>
        <Label
          x={CONTENT.left + 24}
          y={BODY_TOP + 72}
          size={15}
          color={palette.text}
          anchor="start"
        >
          {'resolves to 203.0.113.10, port 443'}
        </Label>
        <Label
          x={CONTENT.left + 24}
          y={BODY_TOP + 98}
          size={14}
          color={palette.textMuted}
          anchor="start"
        >
          {'one name, one address, one port'}
        </Label>
      </g>

      <Client x={140} y={LB_POINT.y} width={116} height={84} label="client" />
      <LoadBalancer
        x={LB_POINT.x}
        y={LB_POINT.y}
        width={150}
        height={100}
        label="api.example.com"
        sublabel="one front door"
      />
      <Arrow
        from={{ x: 202, y: LB_POINT.y }}
        to={{ x: LB_POINT.x - 82, y: LB_POINT.y }}
        color={palette.client}
        width={2.2}
      />

      <Caption
        x={CONTENT.left}
        y={BODY_BOTTOM - 44}
        lines={[
          'The client opens one connection to one address.',
          'It never learns which machine answered.',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
        opacity={anyOfThem}
      />

      {/* ---- the fleet, complete from the first frame ---- */}
      <Region
        x={FLEET_X}
        y={BODY_TOP}
        width={FLEET_W}
        height={BODY_BOTTOM - BODY_TOP}
        color={palette.compute}
      />
      <Label x={FLEET_X + 20} y={BODY_TOP + 26} size={14} color={palette.compute} anchor="start">
        {'twenty-four machines here, the same program, the same port'}
      </Label>

      {Array.from({ length: FLEET_COLS * FLEET_ROWS }, (_, i) => {
        const col = i % FLEET_COLS;
        const row = Math.floor(i / FLEET_COLS);
        const x = fleetCentre(col);
        const y = FLEET_ROW_Y[row] as number;
        return (
          <g key={`node-${i}`}>
            <Server x={x} y={y} width={FLEET_NODE_W} height={FLEET_NODE_H} />
            {/* Baseline 44 below centre: 15 under this box, 11 above the next one. */}
            <text
              x={x}
              y={y + 44}
              textAnchor="middle"
              fontSize={13}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`web-${String(i + 1).padStart(2, '0')}`}
            </text>
          </g>
        );
      })}

      <g opacity={routed}>
        {FLEET_ROW_Y.map((y) => (
          <Arrow
            key={y}
            from={{ x: LB_POINT.x + 82, y: LB_POINT.y }}
            to={{ x: fleetCentre(0) - 52, y }}
            color={palette.route}
            width={2}
          />
        ))}
      </g>

      <ServerBand copy={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The four things "the server is down" can mean. All four rows are on screen
 * from the first frame, because the heading promises four: revealed one cue at
 * a time, this scene spent twelve of its twenty-four seconds showing a single
 * row under a line that said four, with three-quarters of the frame empty.
 */
const STATES = [
  {
    name: 'the process exited',
    cause: 'nothing holds the port',
    seen: 'refused, immediately',
    detail: 'the kernel refuses; no program runs',
    look: 'is the process running?',
    at: 6.0,
    tone: 'danger' as const,
    status: 'danger' as const,
    dimmed: true,
    reach: 1,
    broken: false,
  },
  {
    name: 'listening, but saturated',
    cause: 'every worker is busy',
    seen: 'accepted, then silence',
    detail: 'the port is held, the work is not',
    look: 'queue depth, worker count',
    at: 12.0,
    tone: 'warn' as const,
    status: 'warn' as const,
    dimmed: false,
    reach: 1,
    broken: false,
  },
  {
    name: 'the machine is gone',
    cause: 'no host at that address',
    seen: 'no answer at all',
    detail: 'nothing answers at that address',
    look: 'the host, not the program',
    at: 18.0,
    tone: 'danger' as const,
    status: undefined,
    dimmed: true,
    reach: 0.6,
    broken: false,
  },
  {
    name: 'you cannot reach it',
    cause: 'your name lookup or your route',
    seen: 'fine for everybody else',
    detail: 'it serves; the path to it is broken',
    look: 'your DNS, route, firewall',
    at: 20.4,
    tone: 'warn' as const,
    status: 'ok' as const,
    dimmed: false,
    reach: 0.34,
    broken: true,
  },
] as const;

const DOWN_BEATS = [0, 6.0, 12.0, 18.0] as const;

const DOWN_BAND: readonly BandCopy[] = [
  {
    readout: 'which one is it?',
    note: [
      'All four are reported in the same sentence.',
      'They share nothing else: not cause, not fix.',
    ],
    tone: 'accent',
  },
  {
    readout: 'refused, at once',
    note: [
      'A refusal is fast and certain. Nothing holds the',
      'port, so the kernel refuses the connection for it.',
    ],
    tone: 'danger',
  },
  {
    readout: 'accepted, then silence',
    note: [
      'The port is held and the connection is taken.',
      'The work never comes back, so the client waits.',
    ],
    tone: 'warn',
  },
  {
    readout: 'gone, or unreachable',
    note: [
      'From one client these two look identical. Try it',
      'from a second network before blaming the server.',
    ],
    tone: 'warn',
  },
];

const ROW_H = 84;
const ROW_GAP = 10;
const ROW_TOP = BODY_TOP;
const DOWN_CLIENT_X = 392;
const DOWN_SERVER_X = 570;

function DownScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame, DOWN_BEATS);
  const band = DOWN_BAND[index] as BandCopy;
  // The last row whose cue has arrived. Beat four shares a band entry with
  // beat three, so the ring cannot be driven off the band index.
  const activeRow = STATES.reduce((found, s, i) => (frame >= s.at * FPS ? i : found), -1);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'"The server is down" - four problems, four fixes'}
      </Label>

      <Label x={CONTENT.left + 24} y={COLUMN_Y} size={13} color={palette.textMuted} anchor="start">
        {'what is actually wrong'}
      </Label>
      <Label
        x={(DOWN_CLIENT_X + DOWN_SERVER_X) / 2}
        y={COLUMN_Y}
        size={13}
        color={palette.textMuted}
      >
        {'the connection'}
      </Label>
      <Label x={700} y={COLUMN_Y} size={13} color={palette.textMuted} anchor="start">
        {'what the client sees'}
      </Label>
      <Label x={CONTENT.right - 22} y={COLUMN_Y} size={13} color={palette.textMuted} anchor="end">
        {'where to look'}
      </Label>

      {STATES.map((state, i) => {
        const top = ROW_TOP + i * (ROW_H + ROW_GAP);
        const mid = top + ROW_H / 2;
        const tone = state.tone === 'danger' ? palette.danger : palette.warn;
        const on = activeRow === i;
        const start = DOWN_CLIENT_X + 32;
        const end = DOWN_SERVER_X - 42;
        /*
         * The break mark has to sit where the line actually stops. `reach`
         * truncates the arrow, so anchoring the cross to any other fraction
         * of the client-to-server span leaves it floating in clean
         * background past the arrowhead — which is what a hardcoded 0.58
         * did to row four, whose line is only drawn to 0.34.
         */
        const xBreak = start + (end - start) * state.reach;

        return (
          <g key={state.name} opacity={beat(frame, state.at)}>
            <rect
              x={CONTENT.left}
              y={top}
              width={FULL_W}
              height={ROW_H}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <rect x={CONTENT.left} y={top} width={4} height={ROW_H} rx={2} fill={tone} />
            <rect
              x={CONTENT.left - 5}
              y={top - 5}
              width={FULL_W + 10}
              height={ROW_H + 10}
              rx={14}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring(frame, state.at, on)}
            />

            {/* 26 characters at 20px clears the diagram column at x 364. */}
            <Label
              x={CONTENT.left + 24}
              y={top + 32}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {state.name}
            </Label>
            <Label
              x={CONTENT.left + 24}
              y={top + 58}
              size={14}
              color={palette.textMuted}
              anchor="start"
            >
              {state.cause}
            </Label>

            <Client x={DOWN_CLIENT_X} y={mid} width={56} height={40} />
            <Arrow
              from={{ x: start, y: mid }}
              to={{ x: end, y: mid }}
              progress={state.reach}
              color={tone}
              width={2.2}
              head={!state.broken}
            />
            {state.broken ? (
              <g>
                <line
                  x1={xBreak - 11}
                  y1={mid - 11}
                  x2={xBreak + 11}
                  y2={mid + 11}
                  stroke={palette.danger}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
                <line
                  x1={xBreak + 11}
                  y1={mid - 11}
                  x2={xBreak - 11}
                  y2={mid + 11}
                  stroke={palette.danger}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
              </g>
            ) : null}
            <Server
              x={DOWN_SERVER_X}
              y={mid}
              width={76}
              height={46}
              dimmed={state.dimmed}
              {...(state.status ? { status: state.status } : {})}
            />

            {/* 24 characters at 17px, and 36 at 14px, clear the last column. */}
            <Label x={700} y={top + 34} size={17} weight={650} color={tone} anchor="start">
              {state.seen}
            </Label>
            <Label x={700} y={top + 58} size={14} color={palette.textMuted} anchor="start">
              {state.detail}
            </Label>
            <Label
              x={CONTENT.right - 22}
              y={top + 44}
              size={15}
              weight={650}
              color={palette.accent}
              anchor="end"
            >
              {state.look}
            </Label>
          </g>
        );
      })}

      <ServerBand copy={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The question to carry into every incident, with the four blanks it asks you
 * to fill. Sparse by design: it is the closing card.
 */
const BLANKS = [
  { label: 'which program', value: 'web-app' },
  { label: 'which machine', value: 'web-07' },
  { label: 'which port', value: ':443' },
  { label: 'what happened', value: 'refused' },
] as const;

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const chips = progress(frame, 0.5 * FPS, 20, easeInOut);
  const chipW = 240;
  const chipGap = 24;
  const chipLeft = CONTENT.centreX - (BLANKS.length * chipW + (BLANKS.length - 1) * chipGap) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={216} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={276}
        lines={['Which program, on which machine,', 'listening on which port?']}
        size={38}
        color={palette.text}
        lineHeight={1.35}
      />
      <Label x={CONTENT.centreX} y={382} size={21} color={palette.textMuted}>
        {'And what happened when something tried to connect?'}
      </Label>

      <g opacity={chips}>
        {BLANKS.map((blank, i) => {
          const x = chipLeft + i * (chipW + chipGap);
          return (
            <g key={blank.label}>
              <rect
                x={x}
                y={418}
                width={chipW}
                height={72}
                rx={10}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              <Label x={x + chipW / 2} y={442} size={14} color={palette.textMuted}>
                {blank.label}
              </Label>
              <Label x={x + chipW / 2} y={468} size={19} color={palette.accent} mono weight={700}>
                {blank.value}
              </Label>
            </g>
          );
        })}
      </g>

      <rect
        x={CONTENT.centreX - 38}
        y={524}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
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
