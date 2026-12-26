import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Region,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'How Machines Find Each Other';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ layout
 *
 * Every scene is laid out against `CONTENT`, never against a hardcoded y.
 * Two bands do the structural work, and both are deliberate:
 *
 *   - the body starts at `BODY_TOP`, which is high enough that its top edge is
 *     drawn across the full width in the first fifth of the frame;
 *   - `BAND_TOP` carries a readout strip that spans the content area and holds
 *     the bottom fifth, which is where this lesson used to go dark.
 *
 * Scene three is the exception and uses `stackTop()` instead: four layers
 * centred on `CONTENT.centreY` fill the frame on their own, and a readout band
 * under them would only repeat what the rows already say.
 */
const BAND_HEIGHT = 88;
const BAND_TOP = CONTENT.bottom - BAND_HEIGHT - 6;
const BODY_TOP = CONTENT.top + 48;
const BODY_BOTTOM = BAND_TOP - 36;
const BODY_WIDTH = CONTENT.right - CONTENT.left;

const sec = (seconds: number) => Math.round(seconds * FPS);

/**
 * Emphasis keyed to a scene-local cue, held from the scene's first frame.
 * Everything in this lesson is drawn at frame 0; cues move the eye, they do
 * not assemble the picture. See CLAUDE.md, "Composing a scene".
 */
const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, sec(at), rest, duration);

/** Index of the latest beat reached, for a readout that changes with the cue. */
const activeBeat = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The course's focus ring, drawn over a set that is already complete. */
const ringAt = (frame: number, at: number) => progress(frame, sec(at), 14, easeInOut);

interface BandProps {
  readout: string;
  note: readonly string[];
  tone: string;
}

/** The readout strip. Full content width, so the bottom of the frame is never dark. */
function Band({ readout, note, tone }: BandProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={BODY_WIDTH}
        height={BAND_HEIGHT}
        rx={11}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.7}
      />
      {/* 26 characters at 22px mono is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={BAND_TOP + BAND_HEIGHT / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 32}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

function Heading({ children }: { children: string }) {
  const palette = usePalette();
  return (
    <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
      {children}
    </Label>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The puzzle: the same binary on the same port, answering one caller and
 * refusing the next. Both panels are drawn at frame 0; the cue only brings the
 * refusal forward and swaps the readout.
 */
const PUZZLE_BEATS = [0, 4.6] as const;

const PUZZLE_BAND = [
  {
    readout: 'works here, not there',
    note: [
      'One machine gets an answer. Every other machine is',
      'refused by the same binary, on the same port.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: 'three causes',
    note: [
      'Every one of them is an address or a port, and each',
      'one fails in a way you can tell apart.',
    ],
    tone: 'warn' as const,
  },
] as const;

const PANEL_GAP = 16;
const PANEL_WIDTH = (BODY_WIDTH - PANEL_GAP) / 2;
const LEFT_PANEL = CONTENT.left;
const RIGHT_PANEL = CONTENT.left + PANEL_WIDTH + PANEL_GAP;

function PanelFrame({ x, title: heading, source }: { x: number; title: string; source: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x}
        y={BODY_TOP}
        width={PANEL_WIDTH}
        height={BODY_BOTTOM - BODY_TOP}
        rx={13}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.7}
      />
      <Label x={x + 26} y={136} size={19} weight={650} anchor="start" color={palette.text}>
        {heading}
      </Label>
      {/* 19 characters at 15px mono is the ceiling before the panel title. */}
      <text
        x={x + PANEL_WIDTH - 26}
        y={141}
        textAnchor="end"
        fontSize={15}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {source}
      </text>
      <line
        x1={x + 26}
        y1={158}
        x2={x + PANEL_WIDTH - 26}
        y2={158}
        stroke={palette.border}
        strokeWidth={1.4}
      />
    </g>
  );
}

function Readout({
  x,
  command,
  result,
  timing,
  tone,
}: {
  x: number;
  command: string;
  result: string;
  timing: string;
  tone: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x + 26}
        y={352}
        width={PANEL_WIDTH - 52}
        height={100}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {/* 35 characters at 16px mono is the ceiling inside this block. */}
      <text
        x={x + 48}
        y={388}
        fontSize={16}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {command}
      </text>
      <text
        x={x + 48}
        y={424}
        fontSize={16}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {result}
      </text>
      <Label
        x={x + PANEL_WIDTH - 48}
        y={424}
        size={14}
        anchor="end"
        color={palette.textMuted}
        weight={500}
      >
        {timing}
      </Label>
    </g>
  );
}

function PuzzleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = PUZZLE_BAND[activeBeat(seconds, PUZZLE_BEATS)] as (typeof PUZZLE_BAND)[number];
  const refused = beat(frame, 1.6, 0.5, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'The same service, reached from two places'}</Heading>

      {/* ---- on the machine itself ---- */}
      <PanelFrame x={LEFT_PANEL} title="On the machine itself" source="source 127.0.0.1" />
      <Server
        x={LEFT_PANEL + PANEL_WIDTH / 2}
        y={250}
        width={220}
        height={104}
        label="your service"
        sublabel=":8080"
      />
      <Arrow
        from={{ x: 238, y: 216 }}
        to={{ x: 238, y: 286 }}
        via={[
          { x: 178, y: 216 },
          { x: 178, y: 286 },
        ]}
        color={palette.ok}
        width={2.2}
      />
      <Label x={178} y={310} size={14} color={palette.ok} mono>
        {'127.0.0.1'}
      </Label>
      <Readout
        x={LEFT_PANEL}
        command="$ curl -s localhost:8080/healthz"
        result="HTTP/1.1 200 OK"
        timing="in 0.4 ms"
        tone={palette.ok}
      />

      {/* ---- from anywhere else ---- */}
      <PanelFrame x={RIGHT_PANEL} title="From any other machine" source="source 198.51.100.4" />
      <Client x={760} y={236} width={150} height={100} label="your laptop" />
      <g opacity={refused}>
        <Label x={928} y={198} size={18} weight={700} color={palette.danger}>
          {'connection refused'}
        </Label>
        <Arrow
          from={{ x: 846, y: 236 }}
          to={{ x: 1000, y: 236 }}
          color={palette.danger}
          width={2.3}
          dashed
          head={false}
        />
        <line
          x1={1004}
          y1={224}
          x2={1026}
          y2={248}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={1026}
          y1={224}
          x2={1004}
          y2={248}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      </g>
      {/* The service you were aiming at, drawn as the outline of a slot you
       *  cannot reach rather than left out of the frame. */}
      <g opacity={0.55}>
        <rect
          x={1042}
          y={188}
          width={148}
          height={96}
          rx={10}
          fill="none"
          stroke={palette.compute}
          strokeWidth={1.8}
          strokeDasharray="7 6"
        />
        <Label x={1116} y={222} size={15} weight={600} color={palette.compute}>
          {'your service'}
        </Label>
        <Label x={1116} y={250} size={14} color={palette.textMuted} mono>
          {':8080'}
        </Label>
      </g>
      <Readout
        x={RIGHT_PANEL}
        command="$ curl -s 203.0.113.15:8080/healthz"
        result="curl: (7) Connection refused"
        timing="after 0.3 ms"
        tone={palette.danger}
      />

      <Band readout={band.readout} note={band.note} tone={palette[band.tone]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Two numbers to arrive, four to name a connection. The port list and the
 * connection table are both complete from the first frame; the cues raise them
 * and walk a focus ring onto the one port this lesson cares about.
 */
const PORTS = [
  { port: ':22', program: 'sshd', note: 'remote shell', tone: 'route' as const },
  { port: ':443', program: 'nginx', note: 'HTTP over TLS', tone: 'edge' as const },
  { port: ':5432', program: 'postgres', note: 'the database', tone: 'data' as const },
  {
    port: ':8080',
    program: 'your service',
    note: 'the one you are testing',
    tone: 'compute' as const,
  },
];

const TUPLES = ['54122', '54123', '54124'];

const ADDRESS_BEATS = [0, 5.5, 10.5] as const;

const ADDRESS_BAND = [
  {
    readout: 'two numbers',
    note: [
      'One names the machine. The other names the program',
      'on it. Neither one is any use without the other.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: 'building, then desk',
    note: [
      'The address gets the packet to the building.',
      'The port gets it to the right desk inside.',
    ],
    tone: 'client' as const,
  },
  {
    readout: 'four numbers',
    note: [
      'Both addresses and both ports together name one',
      'connection, and nothing else on either machine.',
    ],
    tone: 'compute' as const,
  },
] as const;

const PORT_PANEL_WIDTH = 636;
const TUPLE_PANEL_X = CONTENT.left + PORT_PANEL_WIDTH + 16;
/* Both list panels share this height. 218 and not 204: the focus ring round
 * the last port row ends at y=469, and at 204 the panel's own bottom border
 * landed at y=470 underneath it, so ring and border merged into one thick
 * line along the bottom of the list. */
const LIST_PANEL_HEIGHT = 218;

function AddressScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = ADDRESS_BAND[activeBeat(seconds, ADDRESS_BEATS)] as (typeof ADDRESS_BAND)[number];
  const desks = beat(frame, 5.5, 0.45);
  const table = beat(frame, 10.5, 0.4);
  const ring = ringAt(frame, 5.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Two numbers to arrive, four to name a connection'}</Heading>

      {/* ---- the address itself ---- */}
      <rect
        x={CONTENT.left}
        y={BODY_TOP}
        width={BODY_WIDTH}
        height={140}
        rx={13}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.7}
      />
      <text
        x={CONTENT.centreX}
        y={176}
        textAnchor="middle"
        fontSize={46}
        fontWeight={700}
        style={{ fontFamily: MONO_STACK }}
      >
        <tspan fill={palette.client}>{'203.0.113.15'}</tspan>
        <tspan fill={palette.textMuted}>{' : '}</tspan>
        <tspan fill={palette.compute}>{'8080'}</tspan>
      </text>
      <rect x={378} y={194} width={331} height={3} rx={1.5} fill={palette.client} />
      <rect x={792} y={194} width={110} height={3} rx={1.5} fill={palette.compute} />
      <Label x={543} y={220} size={17} weight={600} color={palette.client}>
        {'which machine'}
      </Label>
      <Label x={847} y={220} size={17} weight={600} color={palette.compute}>
        {'which program'}
      </Label>
      <Label x={CONTENT.left + 24} y={220} size={14} anchor="start" color={palette.textMuted}>
        {'32 bits, four bytes'}
      </Label>
      <Label x={CONTENT.right - 24} y={220} size={14} anchor="end" color={palette.textMuted}>
        {'16 bits, 0 to 65535'}
      </Label>

      {/* ---- one machine, several programs ---- */}
      <g opacity={desks}>
        <rect
          x={CONTENT.left}
          y={266}
          width={PORT_PANEL_WIDTH}
          height={LIST_PANEL_HEIGHT}
          rx={13}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.7}
        />
        <Label x={CONTENT.left + 24} y={294} size={16} anchor="start" color={palette.textMuted}>
          {'Many programs, one machine'}
        </Label>
        {PORTS.map((row, i) => {
          const y = 310 + i * 40;
          const tone = palette[row.tone];
          return (
            <g key={row.port}>
              <rect
                x={CONTENT.left + 20}
                y={y}
                width={PORT_PANEL_WIDTH - 40}
                height={34}
                rx={8}
                fill={withAlpha(tone, 0.1)}
                stroke={withAlpha(tone, 0.55)}
                strokeWidth={1.4}
              />
              <text
                x={CONTENT.left + 40}
                y={y + 23}
                fontSize={17}
                fontWeight={700}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.port}
              </text>
              {/* 14 characters at 16px is the ceiling before the note's column. */}
              <Label x={186} y={y + 18} size={16} anchor="start" color={palette.text}>
                {row.program}
              </Label>
              <Label x={664} y={y + 18} size={13.5} anchor="end" color={palette.textMuted}>
                {row.note}
              </Label>
            </g>
          );
        })}
        <rect
          x={CONTENT.left + 15}
          y={425}
          width={PORT_PANEL_WIDTH - 30}
          height={44}
          rx={11}
          fill="none"
          stroke={palette.accent}
          strokeWidth={2}
          opacity={ring * 0.9}
        />
      </g>

      {/* ---- and one connection, four numbers ---- */}
      <g opacity={table}>
        <rect
          x={TUPLE_PANEL_X}
          y={266}
          width={CONTENT.right - TUPLE_PANEL_X}
          height={LIST_PANEL_HEIGHT}
          rx={13}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.7}
        />
        <Label x={TUPLE_PANEL_X + 24} y={294} size={16} anchor="start" color={palette.textMuted}>
          {'Four numbers name a connection'}
        </Label>
        {TUPLES.map((port, i) => (
          <text
            key={port}
            x={TUPLE_PANEL_X + 24}
            y={330 + i * 34}
            fontSize={15.5}
            style={{ fontFamily: MONO_STACK }}
          >
            <tspan fill={palette.textMuted}>{'198.51.100.4:'}</tspan>
            <tspan fill={palette.accent} fontWeight={700}>
              {port}
            </tspan>
            {/* :443, not :8080 — scene one has just said that 8080 refuses
             *  this very source, and three established rows to it would
             *  contradict the frame the viewer saw ten seconds ago. */}
            <tspan fill={palette.textMuted}>{'  ->  '}</tspan>
            <tspan fill={palette.text}>{'203.0.113.15:443'}</tspan>
          </text>
        ))}
        <Caption
          x={TUPLE_PANEL_X + 24}
          y={434}
          lines={['Same destination, same program.', 'Only the source port is different.']}
          size={14}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <Band readout={band.readout} note={band.note} tone={palette[band.tone]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Four layers, what each one adds, what it refuses to promise, and the error
 * it hands you when it cannot. The whole stack is drawn at frame 0 — a stack
 * is the clearest case for a complete set, because the point is that the
 * layers sit on each other, which you cannot see one at a time.
 */
const LAYER_HEIGHT = 100;
const LAYER_GAP = 14;
const LAYER_TOP = stackTop(4, LAYER_HEIGHT, LAYER_GAP);

/* The 'you see' column is the error the layer itself produces.
 * Both of the routing errnos are raised by the IPv4 code, not by the link
 * layer: a FIB miss becomes ENETUNREACH ("network is unreachable") in
 * ip_route_output_key_hash_rcu (net/ipv4/route.c), and an unreachable route
 * becomes EHOSTUNREACH ("no route to host") via fib_props[RTN_UNREACHABLE]
 * (net/ipv4/fib_semantics.c). Both are confirmed by `ip route get`, which
 * answers with them before a packet is sent. So both sit on the network row,
 * and the link row carries a signal that is genuinely link-layer: a carrier
 * loss, which `ip link` reports as NO-CARRIER / state LOWERLAYERDOWN.
 * Measured on the render: the longest 'adds' (the link row) ends at x=728 and
 * this column is anchored at x=1192, so ~48 characters at 17px is the ceiling. */
const STACK = [
  {
    name: 'application',
    proto: 'HTTP, gRPC, TLS',
    adds: 'Adds meaning: a request, a reply, a status code.',
    refuses: 'Promises nothing about how the bytes got here.',
    seen: '404, 500, bad certificate',
    at: 22.0,
    tone: 'edge' as const,
  },
  {
    name: 'transport',
    proto: 'TCP, UDP',
    adds: 'Adds ports, numbering, acknowledgement and resend.',
    refuses: 'Promises nothing about what any of the bytes mean.',
    seen: 'connection refused',
    at: 15.5,
    tone: 'compute' as const,
  },
  {
    name: 'network',
    proto: 'IP',
    adds: 'Adds an address, and one best effort to reach it.',
    refuses: 'Promises no arrival, no order, and no single copy.',
    seen: 'no route to host, network unreachable',
    at: 10.0,
    tone: 'route' as const,
  },
  {
    name: 'link',
    proto: 'Ethernet, Wi-Fi',
    adds: 'Adds a frame, carried to the next device on this wire.',
    refuses: 'Promises nothing at all beyond this one cable.',
    seen: 'no carrier, the link is down',
    at: 5.0,
    tone: 'queue' as const,
  },
];

function LayersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Each layer solves one problem, and trusts nothing beneath it'}</Heading>

      {STACK.map((layer, i) => {
        const y = LAYER_TOP + i * (LAYER_HEIGHT + LAYER_GAP);
        const tone = palette[layer.tone];
        const opacity = beat(frame, layer.at, 0.42, 18);
        const ring = ringAt(frame, layer.at) - ringAt(frame, layer.at + 4.6);
        return (
          <g key={layer.name} opacity={opacity}>
            <rect
              x={CONTENT.left}
              y={y}
              width={BODY_WIDTH}
              height={LAYER_HEIGHT}
              rx={12}
              fill={withAlpha(tone, 0.1)}
              stroke={tone}
              strokeWidth={1.8}
            />
            <rect x={CONTENT.left} y={y} width={7} height={LAYER_HEIGHT} rx={3.5} fill={tone} />
            <rect
              x={CONTENT.left - 5}
              y={y - 5}
              width={BODY_WIDTH + 10}
              height={LAYER_HEIGHT + 10}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={Math.max(0, ring) * 0.85}
            />
            <Label x={104} y={y + 38} size={23} anchor="start" weight={700} color={tone}>
              {layer.name}
            </Label>
            <text
              x={104}
              y={y + 70}
              fontSize={14}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {layer.proto}
            </text>
            {/* 54 characters at 17px is the ceiling before the error column. */}
            <Label x={300} y={y + 36} size={17} anchor="start" color={palette.text}>
              {layer.adds}
            </Label>
            <Label x={300} y={y + 68} size={15} anchor="start" color={palette.textMuted}>
              {layer.refuses}
            </Label>
            <Label
              x={CONTENT.right - 24}
              y={y + 34}
              size={13}
              anchor="end"
              color={palette.textMuted}
            >
              {'you see'}
            </Label>
            <Label
              x={CONTENT.right - 24}
              y={y + 64}
              size={17}
              anchor="end"
              weight={700}
              color={tone}
            >
              {layer.seen}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Private ranges, the swap on the way out, and the table that makes the swap
 * reversible — which is also what makes an unprompted inbound connection
 * unanswerable. Ranges, diagram and table are all on screen from frame 0.
 */
const PRIVATE_RANGES = [
  { range: '10.0.0.0/8', count: '16.7 million addresses' },
  { range: '172.16.0.0/12', count: '1.05 million addresses' },
  { range: '192.168.0.0/16', count: '65,536 addresses' },
];

const NAT_ROWS = [
  { inside: '192.168.1.20:54122', outside: '203.0.113.7:41001', remote: '203.0.113.15:443' },
  { inside: '192.168.1.20:54123', outside: '203.0.113.7:41002', remote: '198.51.100.9:443' },
  { inside: '192.168.1.20:54124', outside: '203.0.113.7:41003', remote: '203.0.113.15:443' },
];

const NAT_BEATS = [0, 6, 12, 18.5] as const;

const NAT_NOTES = [
  'one laptop, three connections',
  'every network reuses these',
  'the swap is remembered here',
  'nothing inbound matches',
] as const;

const CHIP_WIDTH = (BODY_WIDTH - 32) / 3;
const TABLE_TOP = 408;

function NatScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const note = NAT_NOTES[activeBeat(seconds, NAT_BEATS)] as string;

  const ranges = beat(frame, 6, 0.5);
  const swap = beat(frame, 12, 0.45);
  const dropped = beat(frame, 18.5, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Most addresses cannot be reached from outside'}</Heading>

      {/* ---- the ranges that never leave a network ---- */}
      <g opacity={ranges}>
        {PRIVATE_RANGES.map((row, i) => {
          const x = CONTENT.left + i * (CHIP_WIDTH + 16);
          return (
            <g key={row.range}>
              <rect
                x={x}
                y={BODY_TOP}
                width={CHIP_WIDTH}
                height={54}
                rx={10}
                fill={palette.surface}
                stroke={palette.route}
                strokeWidth={1.7}
              />
              <text
                x={x + 20}
                y={BODY_TOP + 34}
                fontSize={20}
                fontWeight={700}
                fill={palette.route}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.range}
              </text>
              <Label
                x={x + CHIP_WIDTH - 20}
                y={BODY_TOP + 28}
                size={14}
                anchor="end"
                color={palette.textMuted}
              >
                {row.count}
              </Label>
            </g>
          );
        })}
      </g>

      {/* ---- the swap on the way out ---- */}
      <Region
        x={CONTENT.left}
        y={178}
        width={316}
        height={212}
        label="home network"
        color={palette.route}
        solid
      />
      <Client x={222} y={272} width={140} height={96} label="laptop" sublabel="192.168.1.20" />
      <LoadBalancer
        x={600}
        y={278}
        width={156}
        height={104}
        label="router"
        sublabel="203.0.113.7"
      />
      <Region
        x={810}
        y={178}
        width={CONTENT.right - 810}
        height={212}
        label="the public internet"
        color={palette.border}
      />
      <Server x={1032} y={272} width={150} height={94} label="some server" />

      <Arrow from={{ x: 386, y: 240 }} to={{ x: 514, y: 240 }} color={palette.client} width={2.2} />
      <Label x={450} y={216} size={13} color={palette.client} mono>
        {'from 192.168.1.20'}
      </Label>
      <g opacity={swap}>
        <Arrow from={{ x: 684, y: 240 }} to={{ x: 794, y: 240 }} color={palette.ok} width={2.2} />
        <Label x={739} y={216} size={13} color={palette.ok} mono>
          {'from 203.0.113.7'}
        </Label>
      </g>

      {/* ---- and the connection nobody asked for ---- */}
      <g opacity={dropped}>
        <Arrow
          from={{ x: 1196, y: 346 }}
          to={{ x: 718, y: 346 }}
          color={palette.danger}
          width={2.3}
          dashed
          head={false}
        />
        {/* Under the dashed line, not beside it: at y=318 this label ended
         *  6px from the compute-green server box and read as its caption. */}
        <Label x={832} y={372} size={14} anchor="start" color={palette.danger}>
          {'arrives unprompted'}
        </Label>
        <line
          x1={692}
          y1={334}
          x2={714}
          y2={358}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={714}
          y1={334}
          x2={692}
          y2={358}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <Label x={703} y={382} size={15} weight={700} color={palette.danger}>
          {'dropped'}
        </Label>
      </g>

      {/* ---- the table that makes the swap reversible ---- */}
      <rect
        x={CONTENT.left}
        y={TABLE_TOP}
        width={BODY_WIDTH}
        height={CONTENT.bottom - 6 - TABLE_TOP}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.7}
      />
      <Label
        x={CONTENT.left + 24}
        y={430}
        size={15}
        weight={650}
        anchor="start"
        color={palette.text}
      >
        {'The router rewrites the source, and remembers every swap'}
      </Label>
      <Label x={CONTENT.right - 24} y={430} size={13} anchor="end" color={palette.textMuted}>
        {note}
      </Label>
      <g opacity={swap}>
        {NAT_ROWS.map((row, i) => {
          const y = 472 + i * 32;
          return (
            <g key={row.inside}>
              <text
                x={CONTENT.left + 24}
                y={y}
                fontSize={17}
                fill={palette.client}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.inside}
              </text>
              <Label x={350} y={y - 5} size={15} color={palette.textMuted} mono>
                {'->'}
              </Label>
              <text
                x={430}
                y={y}
                fontSize={17}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.outside}
              </text>
              <Label x={690} y={y - 5} size={15} color={palette.textMuted} mono>
                {'->'}
              </Label>
              <text
                x={760}
                y={y}
                fontSize={17}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.remote}
              </text>
              <Label
                x={CONTENT.right - 24}
                y={y - 5}
                size={14}
                anchor="end"
                color={palette.textMuted}
              >
                {'established'}
              </Label>
            </g>
          );
        })}
      </g>
      <g opacity={dropped}>
        <rect
          x={CONTENT.left + 20}
          y={552}
          width={BODY_WIDTH - 40}
          height={36}
          rx={8}
          fill={withAlpha(palette.danger, 0.14)}
        />
        <text
          x={CONTENT.left + 24}
          y={576}
          fontSize={17}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'inbound to 203.0.113.7:8080'}
        </text>
        <Label x={430} y={571} size={15} anchor="start" color={palette.danger}>
          {'matches no entry'}
        </Label>
        <Label x={760} y={571} size={15} anchor="start" color={palette.danger}>
          {'no inside address to send it to'}
        </Label>
        <Label
          x={CONTENT.right - 24}
          y={571}
          size={16}
          anchor="end"
          weight={700}
          color={palette.danger}
        >
          {'dropped'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The three signatures side by side. All three rows are drawn at frame 0 and
 * the cue walks the emphasis down them.
 */
/* 'seen' is the error the operating system handed curl, not a line curl
 * prints. Since curl 7.86.0 the failure line ends in curl_easy_strerror's
 * "Couldn't connect to server" for every one of these (lib/connect.c swapped
 * Curl_strerror for curl_easy_strerror there); the errno only shows up under
 * `curl -v`, as "Immediate connect fail for <ip>: Network is unreachable".
 * Verified on curl 8.5.0: all three cases were reproduced in a network
 * namespace, and the exit codes below are the ones curl actually returned.
 * Measured on the render: 'who answered' starts at x=1077 and this column at
 * x=520, so ~45 characters at 18px mono is the ceiling; 'speed' at 15px has
 * more room and tolerates ~70. */
const CAUSES = [
  {
    cause: 'bound to 127.0.0.1',
    fix: 'fix: listen on 0.0.0.0, not loopback',
    seen: 'connection refused',
    speed: 'curl exits 7, instantly - a packet came back',
    answer: ["the server's", 'TCP stack'],
    tone: 'danger' as const,
    at: 0.4,
  },
  {
    cause: 'a firewall drops the packets',
    fix: 'fix: open the port, inbound',
    seen: 'connection timed out',
    speed: 'curl exits 28, after the wait - nothing came back',
    answer: ['nobody at all,', 'so curl gave up'],
    tone: 'warn' as const,
    at: 5.0,
  },
  {
    cause: 'a private address, from outside',
    fix: 'fix: a public address, or a tunnel',
    seen: 'network is unreachable',
    speed: 'curl exits 7, instantly - nothing was sent',
    answer: ['your own', 'routing table'],
    tone: 'route' as const,
    at: 10.0,
  },
];

const CAUSE_BEATS = [0, 5, 10] as const;

const CAUSE_BAND = [
  {
    readout: 'refused, immediately',
    note: [
      'A packet came back. Something is listening on that',
      'machine - just not on the address you dialled.',
    ],
    tone: 'danger' as const,
  },
  {
    readout: 'silence, then a timeout',
    note: [
      'Nothing came back at all. The packets were dropped',
      'without a reply, so you wait for the clock instead.',
    ],
    tone: 'warn' as const,
  },
  {
    readout: 'no route at all',
    note: [
      'Your routing table had no entry for it, so nothing',
      'was sent. With a default route you get a timeout.',
    ],
    tone: 'route' as const,
  },
] as const;

const CAUSE_HEIGHT = 110;
const CAUSE_GAP = 15;

function CausesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = CAUSE_BAND[activeBeat(seconds, CAUSE_BEATS)] as (typeof CAUSE_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Same symptom. Three causes, and three different answers'}</Heading>

      <Label x={104} y={104} size={13} anchor="start" color={palette.textMuted}>
        {'the cause, and the fix'}
      </Label>
      <Label x={520} y={104} size={13} anchor="start" color={palette.textMuted}>
        {'the error underneath, and how fast'}
      </Label>
      <Label x={CONTENT.right - 24} y={104} size={13} anchor="end" color={palette.textMuted}>
        {'who answered'}
      </Label>

      {CAUSES.map((row, i) => {
        const y = 120 + i * (CAUSE_HEIGHT + CAUSE_GAP);
        const tone = palette[row.tone];
        const opacity = beat(frame, row.at, 0.42, 18);
        return (
          <g key={row.cause} opacity={opacity}>
            <rect
              x={CONTENT.left}
              y={y}
              width={BODY_WIDTH}
              height={CAUSE_HEIGHT}
              rx={13}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.8}
            />
            <rect x={CONTENT.left} y={y} width={7} height={CAUSE_HEIGHT} rx={3.5} fill={tone} />
            {/* 31 characters at 22px is the ceiling before the readout column. */}
            <Label x={104} y={y + 40} size={22} anchor="start" weight={700} color={palette.text}>
              {row.cause}
            </Label>
            <Label x={104} y={y + 74} size={15} anchor="start" color={palette.textMuted}>
              {row.fix}
            </Label>
            <text
              x={520}
              y={y + 46}
              fontSize={18}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.seen}
            </text>
            <Label x={520} y={y + 74} size={15} anchor="start" color={palette.textMuted}>
              {row.speed}
            </Label>
            <Caption
              x={CONTENT.right - 24}
              y={y + 42}
              lines={[...row.answer]}
              size={16}
              anchor="end"
              color={tone}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Band readout={band.readout} note={band.note} tone={palette[band.tone]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * The closing card: one question, held. Sparse by design.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={CONTENT.centreY - 92}
        size={FONT.heading}
        color={palette.accent}
      >
        {'What splits all three apart'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.centreY - 24}
        lines={['How fast it failed,', 'and which layer answered.']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={CONTENT.centreY + 80}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 14, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function NetworksAndAddresses() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.6} name="the-puzzle">
        <PuzzleScene />
      </Scene>

      <Scene from={13} durationInSeconds={17} name="address-and-port">
        <AddressScene />
      </Scene>

      <Scene from={30} durationInSeconds={26.5} name="the-layers">
        <LayersScene />
      </Scene>

      <Scene from={56.5} durationInSeconds={24.5} name="private-and-nat">
        <NatScene />
      </Scene>

      <Scene from={81} durationInSeconds={15} name="three-causes">
        <CausesScene />
      </Scene>

      <Scene from={96} durationInSeconds={6.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
