import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'TCP, UDP, and TLS Handshakes';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

/** A tick or a cross beside a line of text. Line style says nothing (D-030), so
 *  a lost guarantee is marked rather than drawn differently. */
function Mark({ at, kind, color }: { at: Point; kind: 'tick' | 'cross'; color: string }) {
  const s = 7;
  return (
    <g stroke={color} strokeWidth={2.6} strokeLinecap="round" fill="none">
      {kind === 'cross' ? (
        <>
          <line x1={at.x - s} y1={at.y - s} x2={at.x + s} y2={at.y + s} />
          <line x1={at.x - s} y1={at.y + s} x2={at.x + s} y2={at.y - s} />
        </>
      ) : (
        <path d={`M ${at.x - s} ${at.y} L ${at.x - 1} ${at.y + s} L ${at.x + s} ${at.y - s}`} />
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const LADDER_BEATS = [0, 18.1, 31.1] as const;
const CLIENT_X = 406;
const SERVER_X = 862;
const ROW_Y = [186, 244, 302, 360, 418] as const;
const RTT_MS = 90;

/**
 * The five messages, and which beat each belongs to. Every row is on screen
 * from frame 0 — the TLS rows at reduced emphasis — so the ladder is a complete
 * object the beats move through rather than a list that grows. Label ceiling
 * between the lanes is about 46 characters at FONT.sublabel.
 */
interface Rung {
  out: boolean;
  /** Text per beat: TCP, then TLS, then resumed. */
  label: readonly [string, string, string];
  note?: readonly [string, string, string];
  /** Beats at which this rung is the live edge of the exchange. */
  liveFrom: number;
  /** Beats at which this rung is not part of the exchange at all. */
  mutedAt?: readonly number[];
}

const RUNGS: readonly Rung[] = [
  {
    out: true,
    label: ['SYN', 'SYN', 'SYN'],
    note: ['my sequence number is x', 'my sequence number is x', 'my sequence number is x'],
    liveFrom: 0,
  },
  {
    out: false,
    label: ['SYN-ACK', 'SYN-ACK', 'SYN-ACK'],
    note: ['mine is y, and I saw x', 'mine is y, and I saw x', 'mine is y, and I saw x'],
    liveFrom: 0,
  },
  {
    out: true,
    label: ['ACK + request', 'ACK + ClientHello', 'ACK + ClientHello + request'],
    note: [
      'the data rides along with the ACK',
      'key share, and the ciphers I know',
      'early data, under a key we agreed last time',
    ],
    liveFrom: 0,
  },
  {
    out: false,
    label: ['', 'ServerHello, certificate', ''],
    note: ['', 'key share, and proof it owns the name', ''],
    liveFrom: 1,
    mutedAt: [0, 2],
  },
  {
    out: true,
    label: ['', 'Finished + request', ''],
    note: ['', 'encrypted from here on', ''],
    liveFrom: 1,
    mutedAt: [0, 2],
  },
];

const LADDER_STATE = [
  { heading: 'TCP: one round trip before data', trips: 1, tone: 'ok' },
  { heading: 'TLS 1.3 on top: one more', trips: 2, tone: 'warn' },
  { heading: 'Resumed with early data: no TLS RTT', trips: 1, tone: 'ok' },
] as const;

/** What the first round trip is actually buying, which is why it is not waste. */
const BUYS = [
  'sequence numbers both ends agree on',
  'so a lost packet can be resent',
  'and bytes arrive in the order sent',
  'and a congested link slows the sender',
];

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, LADDER_BEATS);
  const state = LADDER_STATE[beat] as (typeof LADDER_STATE)[number];
  const toneColour = state.tone === 'warn' ? palette.warn : palette.ok;

  const laneTop = 156;
  const laneBottom = 462;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label
        x={(CLIENT_X + SERVER_X) / 2}
        y={CONTENT.top + 16}
        size={FONT.heading}
        color={palette.text}
      >
        {state.heading}
      </Label>

      {/* What the handshake buys — holds the left third on every beat. */}
      <g transform={`translate(${CONTENT.left + 8} 206)`}>
        <rect x={-10} y={-34} width={3} height={126} rx={1.5} fill={palette.accent} />
        <Label x={10} y={-12} size={FONT.caption} weight={700} color={palette.text} anchor="start">
          {'What that round trip buys'}
        </Label>
        <Caption x={10} y={16} anchor="start" lines={BUYS} size={FONT.small} lineHeight={1.9} />
      </g>

      {[
        { x: CLIENT_X, label: 'Client', color: palette.client },
        { x: SERVER_X, label: 'Server', color: palette.compute },
      ].map((lane) => (
        <g key={lane.label}>
          <Label x={lane.x} y={laneTop - 26} size={FONT.label} weight={700} color={lane.color}>
            {lane.label}
          </Label>
          <line
            x1={lane.x}
            y1={laneTop}
            x2={lane.x}
            y2={laneBottom}
            stroke={palette.border}
            strokeWidth={2}
          />
        </g>
      ))}

      {RUNGS.map((rung, i) => {
        const y = ROW_Y[i] as number;
        const muted = rung.mutedAt?.includes(beat) ?? false;
        const label = rung.label[beat];
        const note = rung.note?.[beat];
        // Rows that belong to a later beat are held at reduced emphasis from
        // frame 0 rather than withheld, so the ladder is never half a frame.
        const emphasis = muted
          ? 0.3
          : heldEmphasis(frame, (LADDER_BEATS[rung.liveFrom] as number) * FPS, 0.5, 12);
        const carriesData = beat === 0 ? i === 2 : beat === 1 ? i === 4 : i === 2;
        const colour = carriesData ? palette.ok : rung.out ? palette.client : palette.compute;

        return (
          <g key={`rung-${i}`} opacity={emphasis}>
            <Arrow
              from={{ x: rung.out ? CLIENT_X + 8 : SERVER_X - 8, y }}
              to={{ x: rung.out ? SERVER_X - 8 : CLIENT_X + 8, y }}
              progress={progress(frame, 8 + i * 9, 16, easeOutCubic)}
              color={muted ? palette.border : colour}
              width={carriesData ? 3.2 : 2.2}
            />
            <text
              x={(CLIENT_X + SERVER_X) / 2}
              y={y - 13}
              textAnchor="middle"
              fontSize={FONT.sublabel}
              fontWeight={700}
              fill={muted ? palette.textMuted : colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {muted ? 'not needed' : label}
            </text>
            {note && !muted ? (
              <text
                x={(CLIENT_X + SERVER_X) / 2}
                y={y + 20}
                textAnchor="middle"
                fontSize={FONT.small}
                fill={palette.textMuted}
              >
                {note}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Round-trip brackets, to the right of the server lane. */}
      {[
        { from: ROW_Y[0], to: ROW_Y[1], label: 'RTT 1', shown: true },
        { from: ROW_Y[2], to: ROW_Y[3], label: 'RTT 2', shown: beat === 1 },
      ].map((bracket) => (
        <g key={bracket.label} opacity={bracket.shown ? 1 : 0.3}>
          <path
            d={`M ${SERVER_X + 30} ${bracket.from - 10} L ${SERVER_X + 46} ${bracket.from - 10} L ${SERVER_X + 46} ${bracket.to + 10} L ${SERVER_X + 30} ${bracket.to + 10}`}
            fill="none"
            stroke={bracket.shown ? palette.warn : palette.border}
            strokeWidth={2}
          />
          <text
            x={SERVER_X + 56}
            y={(bracket.from + bracket.to) / 2 + 5}
            fontSize={FONT.sublabel}
            fontWeight={700}
            fill={bracket.shown ? palette.warn : palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {bracket.label}
          </text>
        </g>
      ))}

      {/* The three prices, side by side, with the beat marking which you are
          paying. Holds the right of the frame rather than leaving it dark. */}
      <g transform={`translate(1000 196)`}>
        <rect x={-14} y={-38} width={3} height={190} rx={1.5} fill={palette.textMuted} />
        <Label x={6} y={-16} size={FONT.caption} weight={700} color={palette.text} anchor="start">
          {'What it costs you'}
        </Label>
        {[
          { id: 'cold', name: 'Cold', trips: 2, beat: 1 },
          { id: 'resumed', name: 'Resumed, early data', trips: 1, beat: 2 },
          { id: 'reused', name: 'Reused', trips: 0, beat: -1 },
        ].map((entry, i) => {
          const here = entry.beat === beat || (beat === 0 && entry.id === 'cold');
          const colour = here ? toneColour : palette.textMuted;
          return (
            <g key={entry.id} opacity={here ? 1 : 0.55}>
              <Label x={6} y={22 + i * 50} size={FONT.caption} color={colour} anchor="start">
                {entry.name}
              </Label>
              <text
                x={6}
                y={46 + i * 50}
                fontSize={24}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${entry.trips} RTT`}
              </text>
            </g>
          );
        })}
        <Caption
          x={6}
          y={178}
          anchor="start"
          lines={['reused means the', 'connection was', 'already open']}
          size={FONT.small}
        />
      </g>

      <g transform={`translate(${(CLIENT_X + SERVER_X) / 2} ${CONTENT.bottom - 76})`}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={toneColour}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${state.trips} round trip${state.trips === 1 ? '' : 's'} · ${state.trips * RTT_MS} ms`}
        </text>
        <Caption
          x={0}
          y={30}
          lines={[
            beat === 2
              ? 'early data can be replayed, so send only what is safe to repeat'
              : `before the server sees your request, at ${RTT_MS} ms across an ocean`,
          ]}
          size={FONT.small}
          color={beat === 2 ? palette.warn : palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const UDP_BEATS = [0, 6.0, 12.5] as const;

const GIVEN_UP = [
  'ordering — a later packet may arrive first',
  'retransmission — a lost packet stays lost',
  'congestion control — nothing backs off',
  'connection state — neither end remembers you',
];

const GOT_BACK = [
  'no setup — the first byte leaves immediately',
  'your own loss policy — drop a stale video frame',
  'no head-of-line blocking — one loss stalls one thing',
];

function UdpScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, UDP_BEATS);

  const laneY = 148;
  const panelTop = 212;
  const panelHeight = 268;

  const panels = [
    { id: 'up', heading: 'What you give up', lines: GIVEN_UP, kind: 'cross' as const, x: 72 },
    { id: 'back', heading: 'What you get back', lines: GOT_BACK, kind: 'tick' as const, x: 652 },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'UDP: no handshake at all'}
      </Label>

      {/* The whole of a UDP exchange, which is one arrow and no reply. */}
      <g>
        <Label x={300} y={laneY - 34} size={FONT.sublabel} weight={700} color={palette.client}>
          {'Client'}
        </Label>
        <Label x={980} y={laneY - 34} size={FONT.sublabel} weight={700} color={palette.compute}>
          {'Server'}
        </Label>
        <Arrow
          from={{ x: 310, y: laneY }}
          to={{ x: 970, y: laneY }}
          progress={progress(frame, 6, 18, easeOutCubic)}
          color={palette.ok}
          width={3.2}
          label="datagram, carrying your data"
          labelOffset={-14}
        />
        <Caption
          x={640}
          y={laneY + 26}
          lines={['and that is the entire exchange — no reply is owed']}
          size={FONT.small}
        />
      </g>

      {panels.map((panel, p) => {
        const emphasis = heldEmphasis(frame, (UDP_BEATS[p + 1] as number) * FPS, 0.46, 14);
        const accent = panel.kind === 'cross' ? palette.danger : palette.ok;
        return (
          <g key={panel.id} opacity={emphasis}>
            <rect
              x={panel.x}
              y={panelTop}
              width={556}
              height={panelHeight}
              rx={14}
              fill={withAlpha(accent, 0.06)}
              stroke={accent}
              strokeWidth={beat === p + 1 ? 2.2 : 1.2}
            />
            <Label
              x={panel.x + 28}
              y={panelTop + 38}
              size={FONT.heading}
              weight={700}
              color={accent}
              anchor="start"
            >
              {panel.heading}
            </Label>
            {panel.lines.map((line, i) => (
              <g key={line}>
                <Mark
                  at={{ x: panel.x + 36, y: panelTop + 86 + i * 46 }}
                  kind={panel.kind}
                  color={accent}
                />
                <Label
                  x={panel.x + 60}
                  y={panelTop + 86 + i * 46}
                  size={FONT.caption}
                  color={palette.text}
                  anchor="start"
                >
                  {line}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 36}
        lines={['QUIC takes this trade and rebuilds the guarantees itself, one stream at a time']}
        size={FONT.caption}
        color={beat >= 2 ? palette.accent : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const STACK_BEATS = [0, 6.5] as const;

const STACKS = [
  { id: 'h1', title: 'HTTP/1.1', layers: ['HTTP/1.1', 'TLS', 'TCP', 'IP'], quic: false },
  { id: 'h2', title: 'HTTP/2', layers: ['HTTP/2', 'TLS', 'TCP', 'IP'], quic: false },
  { id: 'h3', title: 'HTTP/3', layers: ['HTTP/3', 'QUIC (TLS inside)', 'UDP', 'IP'], quic: true },
] as const;

const LAYER_H = 62;
const LAYER_GAP = 14;

function StackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, STACK_BEATS);

  const top = stackTop(4, LAYER_H, LAYER_GAP) + 26;
  const colX = (i: number) => 300 + i * 340;
  const colW = 282;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'What each version sits on'}
      </Label>

      {STACKS.map((stack, s) => {
        const x = colX(s);
        const emphasis = heldEmphasis(frame, (STACK_BEATS[1] as number) * FPS, 0.6, 12);
        const lit = beat >= 1 ? (stack.quic ? 1 : 0.55) : emphasis;

        return (
          <g key={stack.id} opacity={lit}>
            <Label x={x} y={top - 24} size={FONT.label} weight={700} color={palette.text}>
              {stack.title}
            </Label>
            {stack.layers.map((layer, i) => {
              const y = top + i * (LAYER_H + LAYER_GAP);
              const differs = stack.quic && (i === 1 || i === 2);
              const accent = differs ? palette.accent : palette.route;
              return (
                <g key={layer}>
                  <rect
                    x={x - colW / 2}
                    y={y}
                    width={colW}
                    height={LAYER_H}
                    rx={10}
                    fill={withAlpha(accent, differs ? 0.16 : 0.08)}
                    stroke={accent}
                    strokeWidth={differs ? 2.2 : 1.4}
                  />
                  <Label
                    x={x}
                    y={y + LAYER_H / 2}
                    size={FONT.label}
                    weight={differs ? 700 : 500}
                    color={differs ? palette.accent : palette.text}
                  >
                    {layer}
                  </Label>
                </g>
              );
            })}
          </g>
        );
      })}

      <g opacity={fadeIn(frame, 4, 12)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 44}
          lines={[
            'Two round trips cold, one with early data, on the left two. One round trip cold on the right.',
            'Some networks block the UDP port QUIC uses, so HTTP/3 must be able to fall back to HTTP/2.',
          ]}
          size={FONT.caption}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const REUSE_BEATS = [0, 6.5] as const;
const CALLS = 6;
/** Round trips across the axis, so both rows are measured on one scale. */
const AXIS_TRIPS = 12;

/**
 * Scene 4 — the same six calls, on six connections and on one.
 *
 * Both rows, the axis and the saving bracket are drawn from frame 0; the bars
 * grow once, together, and the beat moves the emphasis between the rows. The
 * comparison is the picture, so withholding either half would leave the frame
 * saying half of it.
 */
function ReuseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, REUSE_BEATS);

  const left = 180;
  const right = CONTENT.right - 196;
  const unit = (right - left) / AXIS_TRIPS;
  const rowY = [262, 424] as const;
  const barH = 56;
  const grow = progress(frame, 6, 26, easeOutCubic);

  const rows = [
    {
      id: 'new',
      heading: 'A new connection per call',
      detail: 'two round trips of handshake, six times over',
      total: CALLS * 2,
      handshakes: Array.from({ length: CALLS }, (_, i) => i * 2),
      colour: palette.danger,
    },
    {
      id: 'kept',
      heading: 'One connection, kept open',
      detail: 'two round trips once, and then nothing',
      total: 2,
      handshakes: [0],
      colour: palette.ok,
    },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'Six calls, and what the handshakes cost'}
      </Label>
      <Caption
        x={WIDTH / 2}
        y={CONTENT.top + 34}
        lines={['The narrow blue marks are the requests. Everything else is saying hello.']}
        size={FONT.caption}
      />

      {/* One round trip per gridline, so the two rows share a scale. */}
      {Array.from({ length: AXIS_TRIPS + 1 }, (_, i) => (
        <line
          key={`grid-${i}`}
          x1={left + i * unit}
          y1={rowY[0] - 48}
          x2={left + i * unit}
          y2={rowY[1] + 86}
          stroke={palette.grid}
          strokeWidth={i % 2 === 0 ? 1.4 : 0.8}
        />
      ))}

      {rows.map((row, r) => {
        const y = rowY[r] as number;
        const emphasis = heldEmphasis(frame, (REUSE_BEATS[r] as number) * FPS, 0.55, 12);

        return (
          <g key={row.id} opacity={emphasis}>
            <Label
              x={left}
              y={y - 58}
              size={FONT.caption}
              weight={700}
              color={beat === r ? row.colour : palette.text}
              anchor="start"
            >
              {row.heading}
            </Label>
            <Label x={left} y={y - 38} size={FONT.small} color={palette.textMuted} anchor="start">
              {row.detail}
            </Label>

            {row.handshakes.map((at, i) => (
              <g key={`${row.id}-${at}`}>
                <rect
                  x={left + at * unit}
                  y={y - barH / 2}
                  width={Math.max(0, 2 * unit * grow - 5)}
                  height={barH}
                  rx={7}
                  fill={withAlpha(row.colour, 0.28)}
                  stroke={row.colour}
                  strokeWidth={1.8}
                />
                {row.id === 'kept' || i === 0 ? (
                  <text
                    x={left + at * unit + unit}
                    y={y + 5}
                    textAnchor="middle"
                    fontSize={FONT.sublabel}
                    fontWeight={700}
                    fill={row.colour}
                    opacity={grow}
                  >
                    {'handshake'}
                  </text>
                ) : null}
                {/* The call this handshake was for. */}
                <rect
                  x={left + (at + 2) * unit - 5}
                  y={y - barH / 2}
                  width={9}
                  height={barH}
                  rx={2}
                  fill={palette.accent}
                  opacity={grow}
                />
              </g>
            ))}

            {/* On the kept-open row the other five calls follow immediately. */}
            {row.id === 'kept'
              ? Array.from({ length: CALLS - 1 }, (_, i) => (
                  <rect
                    key={`kept-call-${i}`}
                    x={left + 2 * unit + 11 + i * 15}
                    y={y - barH / 2}
                    width={9}
                    height={barH}
                    rx={2}
                    fill={palette.accent}
                    opacity={grow}
                  />
                ))
              : null}

            <text
              x={CONTENT.right}
              y={y + 10}
              textAnchor="end"
              fontSize={30}
              fontWeight={700}
              fill={row.colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${row.total} RTT`}
            </text>
          </g>
        );
      })}

      {/* What the second row did not spend. */}
      <g opacity={heldEmphasis(frame, (REUSE_BEATS[1] as number) * FPS, 0.4, 14)}>
        <path
          d={`M ${left + 2 * unit} ${rowY[1] + 60} L ${left + 2 * unit} ${rowY[1] + 76} L ${left + 12 * unit} ${rowY[1] + 76} L ${left + 12 * unit} ${rowY[1] + 60}`}
          fill="none"
          stroke={palette.ok}
          strokeWidth={2}
        />
        <text
          x={left + 7 * unit}
          y={rowY[1] + 102}
          textAnchor="middle"
          fontSize={FONT.caption}
          fontWeight={700}
          fill={palette.ok}
        >
          {'10 round trips never spent — 900 ms at 90 ms each'}
        </text>
      </g>

      <Caption
        x={left}
        y={CONTENT.bottom - 26}
        anchor="start"
        lines={['one gridline per round trip, left to right']}
        size={FONT.small}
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
        <Label x={WIDTH / 2} y={246} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={308}
          lines={['How many times did this request cross the network', 'before the handler ran?']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={402}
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

export default function TcpAndTls() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={43.6} name="the-ladder">
        <LadderScene />
      </Scene>

      <Scene from={46} durationInSeconds={19} name="udp">
        <UdpScene />
      </Scene>

      <Scene from={65} durationInSeconds={13} name="what-sits-where">
        <StackScene />
      </Scene>

      <Scene from={78} durationInSeconds={13} name="reuse">
        <ReuseScene />
      </Scene>

      <Scene from={91} durationInSeconds={6.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
