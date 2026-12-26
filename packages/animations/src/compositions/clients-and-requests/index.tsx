import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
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

export const title = 'Clients, Requests, and Responses';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/*
 * Every scene here is composed at frame 0 and stays composed. The beats move
 * emphasis across a picture that is already whole — a focus ring, a held
 * element coming to full, a band at the foot of the frame whose readout
 * changes. Nothing waits for its own narration cue to exist, because a scene
 * that assembles itself is empty for the seconds the viewer spends watching it
 * assemble (CLAUDE.md, "Composing a scene").
 */

/** Emphasis held from the scene's first frame, keyed to a scene-local second. */
const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, sec(at), rest, duration);

/** 0..1 ramp that starts on a scene-local second. Used for rings and swaps. */
const ramp = (frame: number, at: number, duration = 14) =>
  progress(frame, sec(at), duration, easeInOut);

/** Which beat a scene is in, given its ordered beat times in seconds. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** Where every scene's foot band sits. Row five of the frame is never dark. */
const BAND = { top: 504, height: 88 } as const;

interface BandBeat {
  readout: string;
  note: readonly [string, string];
  tone: 'accent' | 'ok' | 'warn' | 'danger';
}

/**
 * The strip across the foot of every scene: a short mono readout on the left,
 * two lines of detail on the right. It spans the full content width, so the
 * bottom row of the frame carries substance rather than margin.
 *
 * Ceilings at these sizes: 28 characters for the readout, 54 for a note line.
 */
function BeatBand({ beat: current }: { beat: BandBeat }) {
  const palette = usePalette();
  const tone =
    current.tone === 'ok'
      ? palette.ok
      : current.tone === 'warn'
        ? palette.warn
        : current.tone === 'danger'
          ? palette.danger
          : palette.accent;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND.top}
        width={CONTENT.right - CONTENT.left}
        height={BAND.height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={CONTENT.left} y={BAND.top} width={5} height={BAND.height} rx={2.5} fill={tone} />
      <text
        x={CONTENT.left + 24}
        y={BAND.top + BAND.height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {current.readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={BAND.top + 34}
        lines={[...current.note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** One annotated line of a message on the wire. */
function WireLine({
  x,
  y,
  width,
  text,
  tag,
  color,
  tagColor,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  text: string;
  tag: string;
  color: string;
  tagColor?: string;
  opacity: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <text
        x={x}
        y={y + 7}
        fontSize={19}
        fill={color}
        style={{ fontFamily: MONO_STACK }}
        xmlSpace="preserve"
      >
        {text}
      </text>
      {tag ? (
        <text
          x={x + width}
          y={y + 6}
          textAnchor="end"
          fontSize={13}
          fontWeight={700}
          fill={tagColor ?? palette.textMuted}
        >
          {tag}
        </text>
      ) : null}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The pair. Both messages are on the wall from frame 0 — the first cue names
 * them both — and the beats walk across them: the request's four parts, the
 * method as a promise, then the response.
 */
const PANEL = { top: 232, height: 258, width: 568 } as const;
const REQUEST_X = CONTENT.left;
const RESPONSE_X = CONTENT.left + PANEL.width + 16;
/** 46 characters of mono at 19px is the ceiling inside a panel. */
const WIRE_INSET = 22;

const REQUEST_LINES = [
  { text: 'POST /orders HTTP/1.1', tag: 'method, path', tone: 'text' as const },
  { text: 'Host: api.example.com', tag: 'headers', tone: 'muted' as const },
  { text: 'Authorization: Bearer eyJhbGci...', tag: '', tone: 'muted' as const },
  { text: 'Content-Type: application/json', tag: '', tone: 'muted' as const },
  { text: '{"sku": "SKU-91", "quantity": 2}', tag: 'body', tone: 'client' as const },
] as const;

const RESPONSE_LINES = [
  { text: 'HTTP/1.1 201 Created', tag: 'status code', tone: 'ok' as const },
  { text: 'Content-Type: application/json', tag: 'headers', tone: 'muted' as const },
  { text: 'Location: /orders/8817', tag: '', tone: 'muted' as const },
  { text: '{"id": 8817, "status": "confirmed"}', tag: 'body', tone: 'text' as const },
] as const;

const PAIR_BEATS = [0, 4.6, 10.1, 15.1] as const;

/*
 * The rail above the two messages. The cue on the third beat is a rule about
 * GET, and GET was nowhere in the picture: the only ringed token was POST, the
 * one method on screen that does change something, so the ring read as putting
 * GET's promise on POST. Both methods state their own promise here, and the
 * ring marks the one the narration is talking about.
 *
 * It spans the wire rather than the whole content area, because the client and
 * server boxes on either side of it reach down to y 192: a full-width bar here
 * runs under both of them.
 */
const RAIL = { left: 196, right: 1072, top: 186, height: 38 } as const;
/** Mono at 16px runs ~9.7px a character; 16 characters of GET chip is 155px. */
const RAIL_TEXT = { y: RAIL.top + RAIL.height / 2, size: 16 } as const;
const RAIL_MID = (RAIL.left + RAIL.right) / 2;
const GET_CHIP = { x: RAIL.left + 24, width: 155 } as const;
const POST_CHIP = { x: RAIL_MID + 24, width: 116 } as const;
/** Sans at 16px runs ~7.8px a character. 28 is the ceiling for a promise. */
const CHIP_GAP = 24;

const PAIR_BAND: readonly BandBeat[] = [
  {
    readout: 'one asks, one answers',
    note: [
      'Two programs take turns. Everything else in this',
      'course is built on that one pair of messages.',
    ],
    tone: 'accent',
  },
  {
    readout: 'method, path, headers, body',
    note: [
      'The path names the thing. The headers carry everything',
      'about the message that is not the message itself.',
    ],
    tone: 'accent',
  },
  {
    readout: 'the method is a promise',
    note: [
      'GET must read and change nothing. Proxies and caches',
      'repeat, prefetch and cache a GET because of it.',
    ],
    tone: 'warn',
  },
  {
    readout: '201 Created',
    note: [
      'A status code where the method and the path were,',
      'then its own headers, then its own body.',
    ],
    tone: 'ok',
  },
];

function MessagePanel({
  x,
  accent,
  name,
  aside,
  lines,
  opacity,
  content,
  footer,
}: {
  x: number;
  accent: string;
  name: string;
  aside: string;
  lines: readonly { text: string; tag: string; tone: string }[];
  opacity: number;
  content: number;
  footer?: string;
}) {
  const palette = usePalette();
  const toneOf = (tone: string): string =>
    tone === 'muted'
      ? palette.textMuted
      : tone === 'client'
        ? palette.client
        : tone === 'ok'
          ? palette.ok
          : palette.text;
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={PANEL.top}
        width={PANEL.width}
        height={PANEL.height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={x} y={PANEL.top} width={PANEL.width} height={4} rx={2} fill={accent} />
      <Label
        x={x + WIRE_INSET}
        y={PANEL.top + 34}
        size={20}
        weight={700}
        anchor="start"
        color={accent}
      >
        {name}
      </Label>
      <Label
        x={x + PANEL.width - WIRE_INSET}
        y={PANEL.top + 34}
        size={14}
        anchor="end"
        color={palette.textMuted}
      >
        {aside}
      </Label>
      <line
        x1={x + WIRE_INSET}
        y1={PANEL.top + 54}
        x2={x + PANEL.width - WIRE_INSET}
        y2={PANEL.top + 54}
        stroke={palette.border}
        strokeWidth={1}
      />
      {lines.map((line, i) => (
        <WireLine
          key={line.text}
          x={x + WIRE_INSET}
          y={PANEL.top + 80 + i * 40}
          width={PANEL.width - WIRE_INSET * 2}
          text={line.text}
          tag={line.tag}
          color={toneOf(line.tone)}
          opacity={content}
        />
      ))}
      {footer ? (
        <Label
          x={x + WIRE_INSET}
          y={PANEL.top + 240}
          size={15}
          anchor="start"
          color={palette.textMuted}
          opacity={content}
        >
          {footer}
        </Label>
      ) : null}
    </g>
  );
}

function PairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const band = PAIR_BAND[beatIndex(frame / FPS, PAIR_BEATS)] as BandBeat;

  const requestLane: readonly Point[] = [
    { x: 196, y: 122 },
    { x: 1072, y: 122 },
  ];
  const responseLane: readonly Point[] = [
    { x: 1072, y: 170 },
    { x: 196, y: 170 },
  ];
  const asking = packetTravel(frame, sec(0.3), 36, requestLane);
  const answering = packetTravel(frame, sec(2.2), 36, responseLane);

  const method = beat(frame, 10.1, 0.45, 16);
  // The method ring, on the GET chip in the rail — the method the cue names.
  // It steps back rather than vanishing once the response takes the beat.
  const ring = ramp(frame, 10.1, 16) * (1 - 0.5 * ramp(frame, 15.1, 16));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {/* ---- the pair, drawn whole from the first frame ---- */}
      <Label x={128} y={86} size={FONT.label} color={palette.client}>
        {'client'}
      </Label>
      <Client x={128} y={146} width={116} height={92} />
      <Label x={1148} y={86} size={FONT.label} color={palette.compute}>
        {'server'}
      </Label>
      <Server x={1148} y={146} width={132} height={92} />

      <Arrow
        from={requestLane[0] as Point}
        to={requestLane[1] as Point}
        color={palette.client}
        width={2.2}
        label="request"
        labelOffset={-13}
      />
      <Arrow
        from={responseLane[0] as Point}
        to={responseLane[1] as Point}
        color={palette.ok}
        width={2.2}
        label="response"
        labelOffset={-13}
      />
      {asking.visible ? (
        <Packet at={asking.point} size={14} color={palette.client} trail={22} />
      ) : null}
      {answering.visible ? (
        <Packet at={answering.point} size={14} color={palette.ok} trail={22} heading={180} />
      ) : null}

      {/* ---- what each method promises, side by side above the messages ---- */}
      <g opacity={method}>
        <rect
          x={RAIL.left}
          y={RAIL.top}
          width={RAIL.right - RAIL.left}
          height={RAIL.height}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <line
          x1={RAIL_MID}
          y1={RAIL.top + 8}
          x2={RAIL_MID}
          y2={RAIL.top + RAIL.height - 8}
          stroke={palette.border}
        />
        <rect
          x={GET_CHIP.x - 8}
          y={RAIL_TEXT.y - 14}
          width={GET_CHIP.width + 16}
          height={28}
          rx={6}
          fill={withAlpha(palette.accent, 0.14)}
          stroke={palette.accent}
          strokeWidth={2}
          opacity={ring}
        />
        <Label
          x={GET_CHIP.x}
          y={RAIL_TEXT.y}
          size={RAIL_TEXT.size}
          anchor="start"
          color={palette.text}
          mono
        >
          {'GET /orders/8817'}
        </Label>
        <Label
          x={GET_CHIP.x + GET_CHIP.width + CHIP_GAP}
          y={RAIL_TEXT.y}
          size={RAIL_TEXT.size}
          anchor="start"
          color={palette.textMuted}
        >
          {'reads it, changes nothing'}
        </Label>
        <Label
          x={POST_CHIP.x}
          y={RAIL_TEXT.y}
          size={RAIL_TEXT.size}
          anchor="start"
          color={palette.text}
          mono
        >
          {'POST /orders'}
        </Label>
        <Label
          x={POST_CHIP.x + POST_CHIP.width + CHIP_GAP}
          y={RAIL_TEXT.y}
          size={RAIL_TEXT.size}
          anchor="start"
          color={palette.textMuted}
        >
          {'creates an order, every time'}
        </Label>
      </g>

      {/* ---- the two messages ---- */}
      <MessagePanel
        x={REQUEST_X}
        accent={palette.client}
        name="Request"
        aside="what the client sends"
        lines={REQUEST_LINES}
        opacity={beat(frame, 4.6, 0.8)}
        content={beat(frame, 4.6, 0.5)}
      />
      <MessagePanel
        x={RESPONSE_X}
        accent={palette.ok}
        name="Response"
        aside="what comes back"
        lines={RESPONSE_LINES}
        opacity={beat(frame, 15.1, 0.8)}
        content={beat(frame, 15.1, 0.5)}
        footer="Created — and Location says where it now lives."
      />

      <BeatBand beat={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Three status groups, read as "whose move is it?". All three bands are drawn
 * complete at frame 0 at reduced emphasis; the cue brings one to full and puts
 * a ring round it.
 */
const GROUPS = [
  {
    code: '2xx',
    title: 'it worked',
    examples: '200 OK  ·  201 Created',
    again: 'you would just do it twice',
    move: 'no move needed',
    tone: 'ok' as const,
    at: 5.5,
  },
  {
    code: '4xx',
    title: 'you got it wrong',
    examples: '400 Bad Request  ·  404 Not Found',
    again: 'the same answer, every time',
    move: "the client's move",
    tone: 'warn' as const,
    at: 10.5,
  },
  {
    code: '5xx',
    title: 'we got it wrong',
    examples: '500 Internal  ·  503 Unavailable',
    again: 'it may succeed in ten seconds',
    move: "the server's move",
    tone: 'danger' as const,
    at: 15.5,
  },
] as const;

const GROUP_TOP = 108;
const GROUP_HEIGHT = 112;
const GROUP_GAP = 18;

const STATUS_BEATS = [0, 5.5, 10.5, 15.5] as const;

const STATUS_BAND: readonly BandBeat[] = [
  {
    readout: 'the group, not the number',
    note: [
      'Three digits, and the first one carries the decision.',
      'There is also 3xx: what you want is somewhere else.',
    ],
    tone: 'accent',
  },
  {
    readout: '2xx — it worked',
    note: [
      '201 Created also says where the new thing lives,',
      'in a Location header the client can follow.',
    ],
    tone: 'ok',
  },
  {
    readout: '4xx — your move',
    note: [
      '429 Too Many Requests is the rough edge: a 4xx that',
      'really means try again in a moment.',
    ],
    tone: 'warn',
  },
  {
    readout: '5xx — retry, carefully',
    note: [
      'Carefully, because you still do not know whether the',
      'work happened. Which is the next part of the lesson.',
    ],
    tone: 'danger',
  },
];

function StatusScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame / FPS, STATUS_BEATS);
  const band = STATUS_BAND[index] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={74} size={27} weight={700} color={palette.text}>
        {'Whose move is it?'}
      </Label>

      {GROUPS.map((group, i) => {
        const y = GROUP_TOP + i * (GROUP_HEIGHT + GROUP_GAP);
        const tone = palette[group.tone];
        const text = beat(frame, group.at, 0.45, 18);
        const ring = index === i + 1 ? ramp(frame, group.at, 16) : 0;
        return (
          <g key={group.code}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={GROUP_HEIGHT}
              rx={12}
              fill={palette.surface}
              stroke={withAlpha(tone, 0.45 + 0.55 * ring)}
              strokeWidth={2}
            />
            <rect
              x={CONTENT.left}
              y={y}
              width={7}
              height={GROUP_HEIGHT}
              rx={3.5}
              fill={tone}
              opacity={0.55 + 0.45 * ring}
            />
            <rect
              x={CONTENT.left - 5}
              y={y - 5}
              width={CONTENT.right - CONTENT.left + 10}
              height={GROUP_HEIGHT + 10}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.85}
            />
            <g opacity={text}>
              <text
                x={CONTENT.left + 44}
                y={y + 70}
                fontSize={44}
                fontWeight={700}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {group.code}
              </text>
              {/* 20 characters at 25px is the ceiling before the middle column. */}
              <Label
                x={CONTENT.left + 160}
                y={y + 42}
                size={25}
                anchor="start"
                weight={700}
                color={palette.text}
              >
                {group.title}
              </Label>
              <Label
                x={CONTENT.left + 160}
                y={y + 74}
                size={16}
                anchor="start"
                color={palette.textMuted}
                mono
              >
                {group.examples}
              </Label>
              <Label
                x={CONTENT.left + 600}
                y={y + 42}
                size={14}
                anchor="start"
                color={palette.textMuted}
              >
                {'send the same request again'}
              </Label>
              {/* 30 characters at 17px keeps clear of the verdict column. */}
              <Label
                x={CONTENT.left + 600}
                y={y + 72}
                size={17}
                anchor="start"
                weight={600}
                color={palette.text}
              >
                {group.again}
              </Label>
              <Label
                x={CONTENT.right - 34}
                y={y + 56}
                size={20}
                anchor="end"
                color={tone}
                weight={700}
              >
                {group.move}
              </Label>
            </g>
          </g>
        );
      })}

      <BeatBand beat={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One box, two roles. The whole chain is on screen from frame 0; the second
 * cue moves the emphasis onto the hop that makes the service a client.
 */
const ROLE_BEATS = [0, 5.5] as const;

const ROLE_BAND: readonly BandBeat[] = [
  {
    readout: 'a role, not a product',
    note: [
      'A browser, a phone app, a cron job running curl —',
      'a client is simply whoever sent this request.',
    ],
    tone: 'accent',
  },
  {
    readout: 'both, in the same second',
    note: [
      'Your service answers the browser and asks the database',
      'inside one request. The box does not change.',
    ],
    tone: 'accent',
  },
];

const ROLE_ROWS = [
  {
    hop: 'browser → your service',
    client: 'browser',
    server: 'your service',
    serverTone: 'compute' as const,
  },
  {
    hop: 'your service → database',
    client: 'your service',
    server: 'database',
    serverTone: 'data' as const,
  },
] as const;

function RolesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame / FPS, ROLE_BEATS);
  const band = ROLE_BAND[index] as BandBeat;

  const second = beat(frame, 5.5, 0.4, 18);
  const secondRing = ramp(frame, 5.5, 16);
  const tableTop = 300;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {/* ---- the two definitions, across the top row ---- */}
      <rect
        x={CONTENT.left}
        y={78}
        width={CONTENT.right - CONTENT.left}
        height={44}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 24} y={100} size={17} anchor="start" color={palette.client}>
        {'A client is whoever sent this request'}
      </Label>
      <line x1={CONTENT.centreX} y1={86} x2={CONTENT.centreX} y2={114} stroke={palette.border} />
      <Label x={CONTENT.right - 24} y={100} size={17} anchor="end" color={palette.compute}>
        {'A server is whoever answers it'}
      </Label>

      {/* ---- the chain, complete from frame 0 ---- */}
      <Client x={160} y={200} width={150} height={118} label="browser" />
      <Server x={640} y={200} width={224} height={118} label="your service" />
      <Database
        x={1120}
        y={200}
        width={168}
        height={118}
        label="database"
        opacity={0.5 + 0.5 * second}
        highlight={secondRing * 0.9}
      />

      <Arrow
        from={{ x: 247, y: 200 }}
        to={{ x: 516, y: 200 }}
        color={palette.client}
        width={2.4}
        label="request"
        labelOffset={-14}
      />
      <Label x={381} y={230} size={15} color={palette.textMuted} mono>
        {'GET /orders/8817'}
      </Label>

      <g opacity={second}>
        <Arrow
          from={{ x: 764, y: 200 }}
          to={{ x: 1024, y: 200 }}
          color={palette.client}
          width={2.4}
          label="request"
          labelOffset={-14}
        />
        <Label x={894} y={230} size={15} color={palette.textMuted} mono>
          {'query: order 8817'}
        </Label>
      </g>

      {/* ---- the same two hops, written out ---- */}
      <rect
        x={CONTENT.left}
        y={tableTop}
        width={CONTENT.right - CONTENT.left}
        height={174}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={CONTENT.left + 24}
        y={tableTop + 30}
        size={19}
        weight={700}
        anchor="start"
        color={palette.text}
      >
        {'The same second, two conversations'}
      </Label>
      {(
        [
          ['the hop', CONTENT.left + 24],
          ['who asks — the client', CONTENT.left + 496],
          ['who answers — the server', CONTENT.left + 816],
        ] as const
      ).map(([head, x]) => (
        <Label
          key={head}
          x={x}
          y={tableTop + 62}
          size={14}
          anchor="start"
          color={palette.textMuted}
        >
          {head}
        </Label>
      ))}
      {ROLE_ROWS.map((row, i) => {
        const y = tableTop + 102 + i * 42;
        const rowOpacity = i === 0 ? 1 : second;
        const active = i === index;
        return (
          <g key={row.hop} opacity={rowOpacity}>
            <rect
              x={CONTENT.left + 12}
              y={y - 18}
              width={CONTENT.right - CONTENT.left - 24}
              height={36}
              rx={7}
              fill={active ? withAlpha(palette.accent, 0.12) : 'none'}
            />
            <Label x={CONTENT.left + 24} y={y} size={18} anchor="start" color={palette.text}>
              {row.hop}
            </Label>
            <Label
              x={CONTENT.left + 496}
              y={y}
              size={18}
              anchor="start"
              weight={650}
              color={palette.client}
            >
              {row.client}
            </Label>
            <Label
              x={CONTENT.left + 816}
              y={y}
              size={18}
              anchor="start"
              weight={650}
              color={palette[row.serverTone]}
            >
              {row.server}
            </Label>
          </g>
        );
      })}

      <BeatBand beat={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Four worlds, one silence. The table is whole from frame 0 and the ring walks
 * down it; the last beat rings the column that reads the same all four times,
 * which is the point of the scene.
 */
const WORLDS = [
  {
    text: 'the request never arrived',
    ran: 'no — nothing ran',
    tone: 'muted' as const,
    at: 5,
  },
  {
    text: 'it arrived and is still running',
    ran: 'running right now',
    tone: 'warn' as const,
    at: 10,
  },
  {
    text: 'it succeeded, the reply was lost',
    ran: 'yes — it succeeded',
    tone: 'danger' as const,
    at: 15,
  },
  {
    text: 'it failed, the reply was lost too',
    ran: 'yes — it failed',
    tone: 'danger' as const,
    at: 20.5,
  },
] as const;

const SILENCE_BEATS = [0, 5, 10, 15, 20.5, 25] as const;

const SILENCE_BAND: readonly BandBeat[] = [
  {
    readout: '30 seconds, no answer',
    note: ['Your checkout service called a payment provider.', 'The call timed out. Do you retry?'],
    tone: 'danger',
  },
  {
    readout: 'it never arrived',
    note: [
      'The connection failed before the provider ever saw',
      'the request. Nobody has been charged.',
    ],
    tone: 'accent',
  },
  {
    readout: 'still running',
    note: [
      'The provider is working on it this second. Its answer',
      'may arrive long after you gave up waiting.',
    ],
    tone: 'warn',
  },
  {
    readout: 'charged, reply lost',
    note: [
      'The charge went through. The 201 died somewhere on',
      'the way back, and you never saw it.',
    ],
    tone: 'danger',
  },
  {
    readout: 'declined, reply lost',
    note: [
      'It failed on their side, and you did not get to hear',
      'that either. No charge, and no answer.',
    ],
    tone: 'danger',
  },
  {
    readout: 'all four look the same',
    note: [
      'No header separates them and no timeout value does.',
      'In three of the four, the work already started.',
    ],
    tone: 'accent',
  },
];

const TABLE = { top: 282, height: 212 } as const;

function TimeoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const index = beatIndex(frame / FPS, SILENCE_BEATS);
  const band = SILENCE_BAND[index] as BandBeat;

  const lane: readonly Point[] = [
    { x: 221, y: 158 },
    { x: 1044, y: 158 },
  ];
  const sent = packetTravel(frame, sec(0.3), 26, lane);
  const silence = beat(frame, 3.2, 0.0, 18);
  const identical = ramp(frame, 25, 18);

  /*
   * Beat 1 is the world where the request never arrived, and the caption, the
   * band and the ringed row all say so. The line has to say it too: it stops
   * short of the provider for that beat instead of landing its head on the
   * box, and goes back to full length for the three worlds where the request
   * did get there. Both ramps land on the beat rather than starting on it, so
   * the line and the band never disagree on the frame the caption changes.
   */
  const delivered = 1 - 0.55 * (ramp(frame, 4.67, 10) - ramp(frame, 9.67, 10));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {/* ---- the scenario, across the top row ---- */}
      <rect
        x={CONTENT.left}
        y={78}
        width={CONTENT.right - CONTENT.left}
        height={44}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 24} y={100} size={17} anchor="start" color={palette.text} mono>
        {'POST /charges'}
      </Label>
      <Label x={CONTENT.centreX} y={100} size={17} color={palette.textMuted}>
        {'No answer came back'}
      </Label>
      <Label x={CONTENT.right - 24} y={100} size={17} anchor="end" color={palette.textMuted}>
        {'client timeout: 30 s'}
      </Label>

      {/* ---- the exchange that did not finish ---- */}
      {/*
       * The point the roles scene just made, drawn rather than restated: your
       * service keeps the compute shape it had there and takes the client
       * colour, because on this hop it is the one asking. Drawing it as the
       * browser silhouette would hand that shape two meanings across one cut.
       */}
      <Server
        x={150}
        y={192}
        width={130}
        height={120}
        label="your service"
        color={palette.client}
      />
      <Server x={1130} y={192} width={160} height={120} label="payment provider" />

      <Arrow
        from={lane[0] as Point}
        to={lane[1] as Point}
        progress={delivered}
        color={palette.client}
        width={2.4}
      />
      <Label x={632} y={144} size={FONT.sublabel} color={palette.textMuted} baseline="auto">
        {'charge the card'}
      </Label>
      {sent.visible ? <Packet at={sent.point} size={14} color={palette.client} trail={22} /> : null}

      <Arrow
        from={{ x: 1044, y: 232 }}
        to={{ x: 221, y: 232 }}
        progress={0.34}
        color={palette.danger}
        width={2.4}
        opacity={beat(frame, 1.4, 0.0, 14)}
        dashed
      />
      <text
        x={CONTENT.centreX}
        y={197}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
        opacity={silence}
      >
        {'timed out'}
      </text>

      {/* ---- the four worlds behind that one silence ---- */}
      <rect
        x={CONTENT.left}
        y={TABLE.top}
        width={CONTENT.right - CONTENT.left}
        height={TABLE.height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {(
        [
          ['what actually happened', 136, 'start'],
          ['did the work run?', 640, 'start'],
          ['what your service saw', 1192, 'end'],
        ] as const
      ).map(([head, x, anchor]) => (
        <Label
          key={head}
          x={x}
          y={TABLE.top + 28}
          size={14}
          anchor={anchor}
          color={palette.textMuted}
        >
          {head}
        </Label>
      ))}
      <rect
        x={1002}
        y={TABLE.top + 46}
        width={206}
        height={158}
        rx={10}
        fill="none"
        stroke={palette.accent}
        strokeWidth={2}
        opacity={identical * 0.9}
      />
      {WORLDS.map((world, i) => {
        const y = 346 + i * 42;
        const text = beat(frame, world.at, 0.42, 16);
        const active = index === i + 1;
        const tone =
          world.tone === 'warn'
            ? palette.warn
            : world.tone === 'danger'
              ? palette.danger
              : palette.textMuted;
        return (
          <g key={world.text}>
            <rect
              x={CONTENT.left + 12}
              y={y - 18}
              width={CONTENT.right - CONTENT.left - 24}
              height={36}
              rx={7}
              fill={active ? withAlpha(palette.accent, 0.12) : 'none'}
            />
            <g opacity={text}>
              <text
                x={110}
                y={y + 7}
                textAnchor="end"
                fontSize={19}
                fontWeight={700}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${i + 1}.`}
              </text>
              {/* 34 characters at 21px is the ceiling before the middle column. */}
              <Label x={136} y={y} size={21} anchor="start" color={palette.text}>
                {world.text}
              </Label>
              <Label x={640} y={y} size={18} anchor="start" weight={650} color={tone}>
                {world.ran}
              </Label>
              <Label
                x={1192}
                y={y}
                size={18}
                anchor="end"
                weight={700}
                color={identical > 0.5 ? palette.accent : palette.textMuted}
              >
                {'nothing came back'}
              </Label>
            </g>
          </g>
        );
      })}

      <BeatBand beat={band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The closing card: one sentence, centred on the content area. Sparse by
 * design — it is the only part of this lesson that is meant to be.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={254} size={FONT.heading} color={palette.accent}>
        {'What a retry actually is'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={322}
        lines={['A second attempt at something', 'that may already have succeeded.']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={428}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 10, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ClientsAndRequests() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-pair">
        <PairScene />
      </Scene>

      <Scene from={22} durationInSeconds={21} name="status-groups">
        <StatusScene />
      </Scene>

      <Scene from={43} durationInSeconds={12} name="roles">
        <RolesScene />
      </Scene>

      <Scene from={55} durationInSeconds={29} name="the-silence">
        <TimeoutScene />
      </Scene>

      <Scene from={84} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
