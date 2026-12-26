import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Palette,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'WebSockets, SSE, and Long Polling';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

/* ---------------------------------------------------------- shared ladder */

const CLIENT_X = 356;
const SERVER_X = 872;

interface Rung {
  y: number;
  /** 1 = client to server, -1 = server to client. */
  dir: 1 | -1;
  label: string;
  tone: 'ask' | 'reply' | 'quiet';
}

/** The two lanes, drawn in full from the first frame of any scene using them. */
function Lanes({
  palette,
  top,
  bottom,
  clientLabel,
  serverLabel,
}: {
  palette: Palette;
  top: number;
  bottom: number;
  clientLabel: string;
  serverLabel: string;
}) {
  return (
    <>
      <Client x={CLIENT_X} y={top - 54} width={150} height={62} label={clientLabel} />
      <Server x={SERVER_X} y={top - 54} width={150} height={62} label={serverLabel} />
      <line
        x1={CLIENT_X}
        y1={top}
        x2={CLIENT_X}
        y2={bottom}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <line
        x1={SERVER_X}
        y1={top}
        x2={SERVER_X}
        y2={bottom}
        stroke={palette.border}
        strokeWidth={1.4}
      />
    </>
  );
}

function Rungs({ rungs, palette, live }: { rungs: Rung[]; palette: Palette; live: number }) {
  return (
    <>
      {rungs.map((rung, i) => {
        const colour =
          rung.tone === 'ask'
            ? palette.client
            : rung.tone === 'reply'
              ? palette.accent
              : palette.textMuted;
        const emphasised = live === i;
        return (
          <g key={`${rung.y}-${rung.label}`} opacity={emphasised ? 1 : 0.86}>
            <Arrow
              from={{ x: rung.dir === 1 ? CLIENT_X : SERVER_X, y: rung.y }}
              to={{ x: rung.dir === 1 ? SERVER_X : CLIENT_X, y: rung.y }}
              progress={1}
              color={colour}
              width={emphasised ? 2.8 : 2}
              label={rung.label}
              labelOffset={-16}
            />
          </g>
        );
      })}
    </>
  );
}

/** A bracket on the server lane: the stretch where something is being held. */
function Hold({
  from,
  to,
  label,
  palette,
  colour,
}: {
  from: number;
  to: number;
  label: string;
  palette: Palette;
  colour: string;
}) {
  return (
    <g>
      <rect
        x={SERVER_X - 11}
        y={from}
        width={22}
        height={to - from}
        rx={8}
        fill={withAlpha(colour, 0.3)}
        stroke={colour}
        strokeWidth={1.6}
      />
      <text
        x={SERVER_X + 26}
        y={(from + to) / 2 + 5}
        fontSize={FONT.caption}
        fontWeight={700}
        fill={colour}
      >
        {label}
      </text>
      <text
        x={SERVER_X + 26}
        y={(from + to) / 2 + 26}
        fontSize={FONT.small}
        fill={palette.textMuted}
      >
        {'nothing is being sent'}
      </text>
    </g>
  );
}

function SidePanel({
  x,
  heading,
  lines,
  accent,
  palette,
  width = 300,
}: {
  x: number;
  heading: string;
  lines: string[];
  accent: string;
  palette: Palette;
  width?: number;
}) {
  return (
    <g>
      <rect
        x={x - width / 2}
        y={CONTENT.bottom - 138}
        width={width}
        height={128}
        rx={12}
        fill={withAlpha(accent, 0.09)}
        stroke={accent}
        strokeWidth={1.5}
      />
      <Label x={x} y={CONTENT.bottom - 104} size={FONT.caption} weight={700} color={accent}>
        {heading}
      </Label>
      <Caption
        x={x}
        y={CONTENT.bottom - 76}
        lines={lines}
        size={FONT.small}
        lineHeight={1.9}
        color={palette.text}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const POLL_BEATS = [0, 6.1, 12.6, 19.1] as const;

function LongPollScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, POLL_BEATS);

  const rungs: Rung[] = [
    { y: 200, dir: 1, label: 'GET /messages', tone: 'ask' },
    { y: 236, dir: -1, label: 'answered at once — nothing new', tone: 'quiet' },
    { y: 296, dir: 1, label: 'GET /messages', tone: 'ask' },
    { y: 392, dir: -1, label: 'one message', tone: 'reply' },
    { y: 436, dir: 1, label: 'GET /messages, again', tone: 'ask' },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {beat === 0 ? 'The web was built around asking' : 'Long polling: hold the request'}
      </Label>

      <Lanes palette={palette} top={172} bottom={448} clientLabel="client" serverLabel="server" />
      <Rungs rungs={rungs} palette={palette} live={beat === 0 ? 1 : beat >= 1 ? 3 : -1} />

      <g opacity={heldEmphasis(frame, (POLL_BEATS[1] as number) * FPS, 0.45, 14)}>
        <Hold
          from={296}
          to={392}
          label="held, up to 30 s"
          palette={palette}
          colour={palette.warn}
        />
      </g>

      {/* The window between the answer and the next request. */}
      <g opacity={heldEmphasis(frame, (POLL_BEATS[3] as number) * FPS, 0.3, 14)}>
        <rect
          x={CLIENT_X - 14}
          y={398}
          width={28}
          height={34}
          rx={7}
          fill={withAlpha(palette.danger, 0.34)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <text
          x={CLIENT_X - 30}
          y={420}
          textAnchor="end"
          fontSize={FONT.caption}
          fontWeight={700}
          fill={palette.danger}
        >
          {'not listening'}
        </text>
      </g>

      <SidePanel
        x={320}
        heading="What it costs"
        lines={['a full request cycle per message', 'and a gap the server must buffer']}
        accent={palette.danger}
        palette={palette}
        width={420}
      />
      <SidePanel
        x={900}
        heading="What it buys"
        lines={['every proxy already handles it:', 'it is just a slow HTTP request']}
        accent={beat === 2 ? palette.ok : palette.border}
        palette={palette}
        width={420}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const SSE_BEATS = [0, 6.5] as const;

function SseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, SSE_BEATS);

  const rungs: Rung[] = [
    { y: 198, dir: 1, label: 'GET /stream, accept: text/event-stream', tone: 'ask' },
    { y: 266, dir: -1, label: 'id: 41', tone: 'reply' },
    { y: 320, dir: -1, label: 'id: 42', tone: 'reply' },
    { y: 374, dir: -1, label: 'id: 43', tone: 'reply' },
    { y: 428, dir: -1, label: 'id: 44', tone: 'reply' },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'Server-sent events: hold the response'}
      </Label>

      <Lanes palette={palette} top={172} bottom={448} clientLabel="client" serverLabel="server" />

      <rect
        x={SERVER_X - 11}
        y={220}
        width={22}
        height={228}
        rx={8}
        fill={withAlpha(palette.accent, 0.26)}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <text
        x={SERVER_X + 26}
        y={240}
        fontSize={FONT.caption}
        fontWeight={700}
        fill={palette.accent}
      >
        {'one response, never finished'}
      </text>

      <Rungs rungs={rungs} palette={palette} live={-1} />

      {/* Nothing goes the other way, and that is the trade. */}
      <g opacity={heldEmphasis(frame, 8, 0.6, 12)}>
        <text
          x={CLIENT_X - 24}
          y={346}
          textAnchor="end"
          fontSize={FONT.caption}
          fontWeight={700}
          fill={palette.warn}
        >
          {'the client cannot write here'}
        </text>
        <text
          x={CLIENT_X - 24}
          y={370}
          textAnchor="end"
          fontSize={FONT.small}
          fill={palette.textMuted}
        >
          {'anything it sends is a separate request'}
        </text>
      </g>

      <SidePanel
        x={320}
        heading="What it costs"
        lines={['one direction only — and that', 'is the whole of the limitation']}
        accent={palette.warn}
        palette={palette}
        width={420}
      />
      <SidePanel
        x={900}
        heading="What it buys"
        lines={['ordinary HTTP, and resumption by', 'event id specified, not invented']}
        accent={beat >= 1 ? palette.ok : palette.border}
        palette={palette}
        width={420}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const WS_BEATS = [0, 6.5] as const;

function WebSocketScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, WS_BEATS);

  const rungs: Rung[] = [
    { y: 194, dir: 1, label: 'GET /ws, upgrade: websocket', tone: 'ask' },
    { y: 232, dir: -1, label: '101 switching protocols', tone: 'reply' },
    { y: 300, dir: 1, label: 'cursor moved', tone: 'ask' },
    { y: 336, dir: -1, label: 'someone else typed', tone: 'reply' },
    { y: 372, dir: 1, label: 'edit', tone: 'ask' },
    { y: 408, dir: -1, label: 'edit, from them', tone: 'reply' },
    { y: 444, dir: 1, label: 'ping, every 20 s', tone: 'ask' },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'WebSockets: hold a channel'}
      </Label>

      <Lanes palette={palette} top={172} bottom={448} clientLabel="client" serverLabel="server" />

      <rect
        x={CLIENT_X}
        y={272}
        width={SERVER_X - CLIENT_X}
        height={190}
        rx={12}
        fill={withAlpha(palette.queue, 0.07)}
        stroke={palette.queue}
        strokeWidth={1.4}
      />
      <text x={CLIENT_X} y={262} fontSize={FONT.small} fontWeight={700} fill={palette.queue}>
        {'no longer HTTP — frames, in either direction'}
      </text>

      <Rungs rungs={rungs} palette={palette} live={beat >= 1 ? 6 : -1} />

      <SidePanel
        x={320}
        heading="What it costs"
        lines={['framing, heartbeats, reconnection —', 'and an intermediary may refuse it']}
        accent={beat >= 1 ? palette.danger : palette.border}
        palette={palette}
        width={420}
      />
      <SidePanel
        x={900}
        heading="What it buys"
        lines={['two directions, continuously,', 'with nothing re-asked for']}
        accent={palette.ok}
        palette={palette}
        width={420}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const COST_BEATS = [0, 6.5, 13.0] as const;

const PER_CONNECTION = [
  'a file descriptor',
  'kernel send and receive buffers',
  'whatever the runtime holds per connection',
  'a row in whatever tracks sessions',
];

function CostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, COST_BEATS);
  const cut = beat >= 2;

  const boxX = 332;
  const rowY = (i: number) => 212 + i * 46;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {cut ? 'And a deploy cuts every one of them' : 'What ten thousand idle connections hold'}
      </Label>

      <rect
        x={CONTENT.left}
        y={176}
        width={556}
        height={232}
        rx={13}
        fill={withAlpha(palette.data, 0.07)}
        stroke={palette.data}
        strokeWidth={1.5}
      />
      <Label x={boxX} y={200} size={FONT.caption} weight={700} color={palette.data}>
        {'Each one, times ten thousand'}
      </Label>
      {PER_CONNECTION.map((item, i) => (
        <g key={item} opacity={heldEmphasis(frame, 6 + i * 5, 0.6, 12)}>
          <circle cx={CONTENT.left + 34} cy={rowY(i) + 10} r={4} fill={palette.data} />
          <Label
            x={CONTENT.left + 52}
            y={rowY(i) + 16}
            size={FONT.caption}
            color={palette.text}
            anchor="start"
          >
            {item}
          </Label>
        </g>
      ))}

      {/* The two numbers that are not related to each other. */}
      <g opacity={heldEmphasis(frame, (COST_BEATS[1] as number) * FPS, 0.45, 14)}>
        {[
          { id: 'rps', name: 'requests per second', value: '12', tone: palette.textMuted, x: 790 },
          { id: 'held', name: 'connections held', value: '10,400', tone: palette.warn, x: 1066 },
        ].map((metric) => (
          <g key={metric.id}>
            <rect
              x={metric.x - 126}
              y={176}
              width={252}
              height={118}
              rx={12}
              fill={palette.surface}
              stroke={metric.id === 'held' && beat === 1 ? palette.warn : palette.border}
              strokeWidth={metric.id === 'held' && beat === 1 ? 2.2 : 1.2}
            />
            <Label x={metric.x} y={206} size={FONT.small} color={palette.textMuted}>
              {metric.name}
            </Label>
            <text
              x={metric.x}
              y={258}
              textAnchor="middle"
              fontSize={40}
              fontWeight={700}
              fill={metric.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {metric.value}
            </text>
          </g>
        ))}
        <Caption
          x={928}
          y={320}
          lines={['A trivial message rate, and at the ceiling anyway']}
          size={FONT.caption}
        />
      </g>

      {/* The instance, and the connections pinned to it. */}
      <g opacity={heldEmphasis(frame, (COST_BEATS[2] as number) * FPS, 0.4, 14)}>
        <Server
          x={300}
          y={CONTENT.bottom - 110}
          width={190}
          height={76}
          label="app-2"
          sublabel={cut ? 'replaced by the deploy' : 'holding 3,400 of them'}
          color={cut ? palette.danger : palette.compute}
          {...(cut ? { status: 'danger' as const } : { status: 'ok' as const })}
        />
        {/* The fan stops at x=640: the caption column to its right starts at
            x~676, and a longer line struck through the opening word. */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Arrow
            key={i}
            from={{ x: 404, y: CONTENT.bottom - 150 + i * 16 }}
            to={{ x: cut ? 520 : 640, y: CONTENT.bottom - 150 + i * 16 }}
            progress={1}
            color={cut ? palette.danger : palette.client}
            width={1.8}
            head={false}
            opacity={cut ? 0.55 : 0.9}
          />
        ))}
        <Label
          x={940}
          y={CONTENT.bottom - 128}
          size={FONT.label}
          weight={700}
          color={cut ? palette.danger : palette.text}
        >
          {cut ? 'all 3,400 reconnect at once' : 'pinned for as long as they last'}
        </Label>
        <Caption
          x={940}
          y={CONTENT.bottom - 96}
          lines={[
            cut
              ? 'Draining does not help: there is nothing to finish, only something to sever.'
              : 'Round robin spread the connections; it says nothing about which are busy.',
          ]}
          size={FONT.caption}
          color={cut ? palette.danger : palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const BACK_BEATS = [0, 6.5, 13.0] as const;

function BackfillScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, BACK_BEATS);

  const left = 180;
  const right = CONTENT.right - 60;
  const axisY = 236;
  const span = right - left;
  const slot = (i: number) => left + (span * (i + 0.5)) / 9;
  const gapFrom = slot(2) - 18;
  const gapTo = slot(5) + 18;

  const replayed = beat >= 2;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {beat === 1 ? 'And they all come back together' : 'What they missed while they were gone'}
      </Label>

      <line x1={left} y1={axisY} x2={right} y2={axisY} stroke={palette.border} strokeWidth={1.6} />
      <rect
        x={gapFrom}
        y={axisY - 40}
        width={gapTo - gapFrom}
        height={80}
        rx={9}
        fill={withAlpha(palette.danger, 0.14)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label
        x={(gapFrom + gapTo) / 2}
        y={axisY - 54}
        size={FONT.caption}
        weight={700}
        color={palette.danger}
      >
        {'disconnected'}
      </Label>

      {[41, 42, 43, 44, 45, 46, 47, 48, 49].map((id, i) => {
        const missed = i >= 2 && i <= 5;
        const delivered = !missed || replayed;
        return (
          <g key={id}>
            <circle
              cx={slot(i)}
              cy={axisY}
              r={13}
              fill={delivered ? withAlpha(palette.ok, 0.3) : withAlpha(palette.danger, 0.22)}
              stroke={delivered ? palette.ok : palette.danger}
              strokeWidth={1.8}
            />
            <text
              x={slot(i)}
              y={axisY + 5}
              textAnchor="middle"
              fontSize={FONT.small}
              fontWeight={700}
              fill={delivered ? palette.ok : palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {id}
            </text>
          </g>
        );
      })}

      <Label x={slot(1)} y={axisY + 46} size={FONT.small} color={palette.textMuted}>
        {'last id it saw: 42'}
      </Label>

      {/* Whether the gap matters is a property of the data, not the transport. */}
      {[
        { id: 'cursor', what: 'a cursor position', verdict: 'skip it', tone: palette.ok },
        { id: 'chat', what: 'a chat message', verdict: 'replay it', tone: palette.warn },
        {
          id: 'balance',
          what: 'a balance update',
          verdict: 'replay it once',
          tone: palette.danger,
        },
      ].map((kind, i) => (
        <g key={kind.id} opacity={heldEmphasis(frame, 8 + i * 5, 0.62, 12)}>
          <rect
            x={176 + i * 320}
            y={302}
            width={288}
            height={50}
            rx={10}
            fill={withAlpha(kind.tone, 0.08)}
            stroke={kind.tone}
            strokeWidth={1.4}
          />
          <Label x={320 + i * 320} y={326} size={FONT.caption} color={palette.text}>
            {kind.what}
          </Label>
          <Label x={320 + i * 320} y={346} size={FONT.small} color={kind.tone}>
            {kind.verdict}
          </Label>
        </g>
      ))}

      {/* The reconnect wave, and the fix for it. */}
      <g opacity={heldEmphasis(frame, (BACK_BEATS[1] as number) * FPS, 0.42, 14)}>
        {[
          { id: 'all', name: 'All at once', tone: palette.danger, x: 370, spread: 0 },
          { id: 'jitter', name: 'Spread out', tone: palette.ok, x: 910, spread: 1 },
        ].map((mode) => (
          <g key={mode.id}>
            <rect
              x={mode.x - 268}
              y={CONTENT.bottom - 230}
              width={536}
              height={150}
              rx={12}
              fill={withAlpha(mode.tone, beat === 1 ? 0.1 : 0.04)}
              stroke={mode.tone}
              strokeWidth={beat === 1 ? 2 : 1.2}
            />
            <Label
              x={mode.x - 236}
              y={CONTENT.bottom - 202}
              size={FONT.caption}
              weight={700}
              color={mode.tone}
              anchor="start"
            >
              {mode.name}
            </Label>
            <Label
              x={mode.x + 236}
              y={CONTENT.bottom - 202}
              size={FONT.small}
              color={palette.textMuted}
              anchor="end"
            >
              {mode.spread ? 'the same 10,400, over a minute' : '10,400 of them, in two seconds'}
            </Label>
            {Array.from({ length: 14 }, (_, i) => {
              const jitter = mode.spread ? ((i * 97) % 31) / 31 : 0;
              const x = mode.spread ? mode.x - 230 + jitter * 460 : mode.x - 14 + (i % 3) * 9;
              const h = mode.spread ? 12 + ((i * 53) % 22) : 74 + ((i * 37) % 14);
              return (
                <rect
                  key={i}
                  x={x}
                  y={CONTENT.bottom - 100 - h}
                  width={7}
                  height={
                    h *
                    Math.min(
                      1,
                      progress(frame, (BACK_BEATS[1] as number) * FPS, 24, easeOutCubic) + 0.001,
                    )
                  }
                  rx={3}
                  fill={mode.tone}
                  opacity={0.78}
                />
              );
            })}
            <line
              x1={mode.x - 236}
              y1={CONTENT.bottom - 98}
              x2={mode.x + 236}
              y2={CONTENT.bottom - 98}
              stroke={palette.border}
              strokeWidth={1.3}
            />
          </g>
        ))}
      </g>

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 48}
        lines={[
          replayed
            ? 'Number every message, take the last id the client reports, replay the difference — and bound it.'
            : 'The randomness matters more than the backoff: in lockstep, the recovery is the second outage.',
        ]}
        size={FONT.caption}
        color={replayed ? palette.ok : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

const PICK_BEATS = [0, 6.5] as const;

const REQUIREMENTS = [
  {
    id: 'badge',
    what: 'An unread badge',
    shape: 'changes rarely · one direction · a late update is fine',
    answer: 'Poll every 30 s',
    tone: 'ok' as const,
  },
  {
    id: 'feed',
    what: 'A chat feed or dashboard',
    shape: 'changes often · one direction · must not lose a message',
    answer: 'Server-sent events',
    tone: 'accent' as const,
  },
  {
    id: 'cursor',
    what: 'A live cursor or shared document',
    shape: 'constant · both directions · the next update supersedes',
    answer: 'WebSocket',
    tone: 'queue' as const,
  },
];

function ChoiceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, PICK_BEATS);

  const rowH = 104;
  const top = stackTop(3, rowH, 22) + rowH / 2 + 4;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'Choose the transport last'}
      </Label>
      <Caption
        x={WIDTH / 2}
        y={CONTENT.top + 32}
        lines={['How often does it change, who sends, and what happens if a client misses some?']}
        size={FONT.caption}
      />

      {REQUIREMENTS.map((row, i) => {
        const accent = palette[row.tone];
        const y = top + i * (rowH + 22);
        return (
          <g key={row.id} opacity={heldEmphasis(frame, 6 + i * 6, 0.58, 12)}>
            <rect
              x={CONTENT.left}
              y={y - rowH / 2}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={13}
              fill={withAlpha(accent, 0.08)}
              stroke={accent}
              strokeWidth={1.6}
            />
            <Label
              x={CONTENT.left + 32}
              y={y - 14}
              size={FONT.label}
              color={palette.text}
              anchor="start"
            >
              {row.what}
            </Label>
            <Label
              x={CONTENT.left + 32}
              y={y + 16}
              size={FONT.caption}
              color={palette.textMuted}
              anchor="start"
            >
              {row.shape}
            </Label>
            <text
              x={CONTENT.right - 32}
              y={y + 8}
              textAnchor="end"
              fontSize={26}
              fontWeight={700}
              fill={accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.answer}
            </text>
          </g>
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 16}
        lines={[
          beat >= 1
            ? 'A socket does everything the others do, which is exactly why it gets chosen before the requirement.'
            : 'The three are not ranked. They answer different questions.',
        ]}
        size={FONT.caption}
        color={beat >= 1 ? palette.warn : palette.textMuted}
      />
    </Stage>
  );
}

/* ---------------------------------------------------------------- closing */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={240} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={300}
          lines={[
            'How often does this change, who sends,',
            'and what happens if a client misses some of it?',
          ]}
          size={32}
          color={palette.text}
          lineHeight={1.45}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={396}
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

export default function WebsocketsAndStreaming() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="long-polling">
        <LongPollScene />
      </Scene>

      <Scene from={28} durationInSeconds={13} name="server-sent-events">
        <SseScene />
      </Scene>

      <Scene from={41} durationInSeconds={13} name="websockets">
        <WebSocketScene />
      </Scene>

      <Scene from={54} durationInSeconds={19.5} name="what-it-costs">
        <CostScene />
      </Scene>

      <Scene from={73.5} durationInSeconds={19.5} name="reconnect-and-backfill">
        <BackfillScene />
      </Scene>

      <Scene from={93} durationInSeconds={13} name="choosing">
        <ChoiceScene />
      </Scene>

      <Scene from={106} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
