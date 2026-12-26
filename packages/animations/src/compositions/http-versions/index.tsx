import { useCurrentFrame } from 'remotion';
import {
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
  type Palette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'HTTP/1.1 vs 2 vs 3';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

/** Eight things to fetch. Enough for the shape to read at this size. */
const ITEMS = 8;
/** Round trips across every waterfall, so the three scenes share one scale. */
const AXIS_TRIPS = 4;

/** One block of time on one lane, measured in round trips. */
interface Bar {
  lane: number;
  start: number;
  span: number;
  kind: 'setup' | 'response' | 'stalled';
  label?: string;
}

interface WaterfallProps {
  lanes: readonly string[];
  bars: readonly Bar[];
  left: number;
  right: number;
  top: number;
  rowH: number;
  /** 0..1; bars grow left to right, which is what makes the plot read as time. */
  sweep: number;
  palette: Palette;
}

/**
 * The shared plot. All three protocol scenes draw the same grid on the same
 * scale, so the only thing that changes between them is where the blocks sit —
 * which is the comparison the lesson is making.
 */
function Waterfall({ lanes, bars, left, right, top, rowH, sweep, palette }: WaterfallProps) {
  const unit = (right - left) / AXIS_TRIPS;
  const barH = Math.max(10, rowH - 9);
  const bottom = top + lanes.length * rowH;

  const colourFor = (kind: Bar['kind']) =>
    kind === 'setup' ? palette.warn : kind === 'stalled' ? palette.danger : palette.accent;

  return (
    <g>
      {Array.from({ length: AXIS_TRIPS + 1 }, (_, i) => (
        <g key={`grid-${i}`}>
          <line
            x1={left + i * unit}
            y1={top - 12}
            x2={left + i * unit}
            y2={bottom + 8}
            stroke={palette.grid}
            strokeWidth={1.3}
          />
          <text
            x={left + i * unit}
            y={top - 22}
            textAnchor="middle"
            fontSize={FONT.small}
            fill={palette.textMuted}
          >
            {i === 0 ? '0' : `${i} RTT`}
          </text>
        </g>
      ))}

      {lanes.map((lane, i) =>
        lane ? (
          <text
            key={`lane-${i}`}
            x={left - 14}
            y={top + i * rowH + rowH / 2 + 5}
            textAnchor="end"
            fontSize={FONT.small}
            fill={palette.textMuted}
          >
            {lane}
          </text>
        ) : null,
      )}

      {bars.map((bar, i) => {
        const colour = colourFor(bar.kind);
        const x = left + bar.start * unit;
        const w = Math.max(4, bar.span * unit * sweep - 4);
        const y = top + bar.lane * rowH + (rowH - barH) / 2;
        return (
          <g key={`bar-${i}`}>
            <rect
              x={x}
              y={y}
              width={w}
              height={barH}
              rx={4}
              fill={withAlpha(colour, bar.kind === 'stalled' ? 0.26 : 0.46)}
              stroke={colour}
              strokeWidth={1.4}
            />
            {bar.label && w > 58 ? (
              <text
                x={x + 9}
                y={y + barH / 2 + 5}
                fontSize={FONT.small}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {bar.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** A side panel that holds its third of the frame on every beat. */
function SidePanel({
  x,
  y,
  heading,
  lines,
  accent,
  palette,
  opacity = 1,
}: {
  x: number;
  y: number;
  heading: string;
  lines: readonly string[];
  accent: string;
  palette: Palette;
  opacity?: number;
}) {
  return (
    <g opacity={opacity} transform={`translate(${x} ${y})`}>
      <rect x={-16} y={-32} width={3} height={34 + lines.length * 34} rx={1.5} fill={accent} />
      <Label x={0} y={-10} size={FONT.caption} weight={700} color={palette.text} anchor="start">
        {heading}
      </Label>
      <Caption x={0} y={22} anchor="start" lines={[...lines]} size={FONT.small} lineHeight={2.3} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const H1_BEATS = [0, 5.6, 11.6, 17.6] as const;
const H1_LANES = Array.from({ length: 6 }, (_, i) => `conn ${i + 1}`);

const H1_BARS: Bar[] = [
  ...H1_LANES.map((_, lane) => ({
    lane,
    start: 0,
    span: 2,
    kind: 'setup' as const,
    label: lane === 0 ? 'handshake' : '',
  })),
  ...Array.from({ length: ITEMS }, (_, i) => ({
    lane: i % 6,
    start: 2 + Math.floor(i / 6),
    span: 1,
    kind: 'response' as const,
    label: `file ${i + 1}`,
  })),
];

const H1_WORKAROUNDS = [
  'shard assets across static1, static2, static3',
  'pack small images into one sprite',
  'concatenate every script into one bundle',
];

function HttpOneScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, H1_BEATS);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={520} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'HTTP/1.1: one response at a time, per connection'}
      </Label>

      <Waterfall
        lanes={H1_LANES}
        bars={H1_BARS}
        left={214}
        right={812}
        top={196}
        rowH={48}
        sweep={progress(frame, 4, 22, easeOutCubic)}
        palette={palette}
      />

      <SidePanel
        x={898}
        y={226}
        heading="What it bought us"
        lines={H1_WORKAROUNDS}
        accent={palette.warn}
        palette={palette}
        opacity={heldEmphasis(frame, (H1_BEATS[3] as number) * FPS, 0.5, 14)}
      />

      <Caption
        x={898}
        y={392}
        anchor="start"
        lines={[
          'Every one of them trades',
          'caching away for fewer',
          'requests — and every one',
          'was right at the time.',
        ]}
        size={FONT.small}
        color={beat >= 3 ? palette.text : palette.textMuted}
        lineHeight={1.7}
      />

      <Caption
        x={520}
        y={CONTENT.bottom - 46}
        lines={[
          beat >= 2
            ? 'Two waves for eight files. Forty files is seven waves, and each connection paid its own handshakes.'
            : 'Six connections, because the protocol gives you no way to interleave two responses on one.',
        ]}
        size={FONT.caption}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const H2_BEATS = [0, 6.5, 13.0, 19.5] as const;
const STREAM_LANES = ['connection', ...Array.from({ length: ITEMS }, (_, i) => `stream ${i + 1}`)];

const h2Bars = (lossy: boolean): Bar[] => [
  { lane: 0, start: 0, span: 2, kind: 'setup', label: 'handshake' },
  ...Array.from({ length: ITEMS }, (_, i) => ({
    lane: i + 1,
    start: 2,
    span: 1,
    kind: 'response' as const,
    label: `file ${i + 1}`,
  })),
  ...(lossy
    ? Array.from({ length: ITEMS }, (_, i) => ({
        lane: i + 1,
        start: 3,
        span: 0.95,
        kind: 'stalled' as const,
        label: i === 3 ? 'packet lost' : 'waiting on it',
      }))
    : []),
];

function HttpTwoScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, H2_BEATS);
  const lossy = beat >= 3;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={520} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {lossy
          ? 'HTTP/2: and one lost packet stops all of them'
          : 'HTTP/2: every stream on one connection'}
      </Label>

      <Waterfall
        lanes={STREAM_LANES}
        bars={h2Bars(lossy)}
        left={214}
        right={812}
        top={172}
        rowH={38}
        sweep={progress(frame, 4, 22, easeOutCubic)}
        palette={palette}
      />

      <SidePanel
        x={898}
        y={210}
        heading="What changes above the transport"
        lines={[
          'frames interleave, so order is free',
          'headers compress against one table',
          'the same cookie is sent once',
        ]}
        accent={palette.accent}
        palette={palette}
        opacity={heldEmphasis(frame, (H2_BEATS[1] as number) * FPS, 0.5, 14)}
      />

      <SidePanel
        x={898}
        y={376}
        heading="And what stops paying"
        lines={[
          'sharding now costs connections',
          'bundling buys compression only',
          'server push was removed again',
        ]}
        accent={palette.warn}
        palette={palette}
        opacity={heldEmphasis(frame, (H2_BEATS[2] as number) * FPS, 0.45, 14)}
      />

      <Caption
        x={520}
        y={CONTENT.bottom - 46}
        lines={[
          lossy
            ? 'TCP will not hand over bytes out of order, so every stream waits for the retransmission.'
            : 'Head-of-line blocking is gone at the request level. It is still there one layer down.',
        ]}
        size={FONT.caption}
        color={lossy ? palette.danger : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const H3_BEATS = [0, 6.5, 13.0] as const;

const H3_BARS: Bar[] = [
  { lane: 0, start: 0, span: 1, kind: 'setup', label: 'handshake' },
  ...Array.from({ length: ITEMS }, (_, i) => ({
    lane: i + 1,
    start: 1,
    span: i === 3 ? 1.95 : 1,
    kind: i === 3 ? ('stalled' as const) : ('response' as const),
    label: i === 3 ? 'packet lost, resent' : `file ${i + 1}`,
  })),
];

function HttpThreeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, H3_BEATS);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={520} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'HTTP/3 over QUIC: one stream waits, the rest do not'}
      </Label>

      <Waterfall
        lanes={STREAM_LANES}
        bars={H3_BARS}
        left={214}
        right={812}
        top={172}
        rowH={38}
        sweep={progress(frame, 4, 22, easeOutCubic)}
        palette={palette}
      />

      <SidePanel
        x={898}
        y={210}
        heading="What moving off TCP fixes"
        lines={[
          'loss is tracked per stream',
          'one missing packet delays one file',
          'setup is one round trip, not two',
        ]}
        accent={palette.ok}
        palette={palette}
        opacity={heldEmphasis(frame, (H3_BEATS[1] as number) * FPS, 0.55, 14)}
      />

      <SidePanel
        x={898}
        y={376}
        heading="And what it costs"
        lines={[
          'more processor time per byte',
          'some networks block the UDP port',
          'so HTTP/2 must still work',
        ]}
        accent={palette.warn}
        palette={palette}
        opacity={heldEmphasis(frame, (H3_BEATS[2] as number) * FPS, 0.45, 14)}
      />

      <Caption
        x={520}
        y={CONTENT.bottom - 46}
        lines={[
          beat >= 2
            ? 'A connection is named by an id rather than by addresses, so moving networks does not break it.'
            : 'Compare the red block with the scene before: there, every other stream was waiting on it.',
        ]}
        size={FONT.caption}
        color={beat >= 2 ? palette.ok : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const ADVICE_BEATS = [0, 6.5] as const;

const COLUMNS = ['HTTP/1.1', 'HTTP/2', 'HTTP/3'] as const;
/** verdicts[row][column]: 1 helps, 0 neutral, -1 hurts. */
const ROWS = [
  { label: 'Shard assets across hostnames', verdicts: [1, -1, -1] },
  { label: 'Bundle many files into one', verdicts: [1, 0, 0] },
  { label: 'Keep connections open and reuse', verdicts: [1, 1, 1] },
  { label: 'Remove a sequential round trip', verdicts: [1, 1, 1] },
] as const;

function Verdict({ at, value, palette }: { at: Point; value: number; palette: Palette }) {
  const colour = value > 0 ? palette.ok : value < 0 ? palette.danger : palette.textMuted;
  const s = 9;
  return (
    <g stroke={colour} strokeWidth={3} strokeLinecap="round" fill="none">
      {value > 0 ? (
        <path d={`M ${at.x - s} ${at.y} L ${at.x - 1} ${at.y + s} L ${at.x + s} ${at.y - s}`} />
      ) : value < 0 ? (
        <>
          <line x1={at.x - s} y1={at.y - s} x2={at.x + s} y2={at.y + s} />
          <line x1={at.x - s} y1={at.y + s} x2={at.x + s} y2={at.y - s} />
        </>
      ) : (
        <line x1={at.x - s} y1={at.y} x2={at.x + s} y2={at.y} />
      )}
    </g>
  );
}

function AdviceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, ADVICE_BEATS);

  const rowH = 70;
  const top = stackTop(ROWS.length, rowH, 10) + 72;
  const labelX = CONTENT.left + 16;
  const colX = (i: number) => 760 + i * 158;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'What still pays, and on which version'}
      </Label>

      {COLUMNS.map((column, c) => (
        <Label
          key={column}
          x={colX(c)}
          y={top - 50}
          size={FONT.label}
          weight={700}
          color={palette.text}
        >
          {column}
        </Label>
      ))}

      {ROWS.map((row, r) => {
        const y = top + r * (rowH + 10);
        const emphasis = heldEmphasis(frame, (ADVICE_BEATS[1] as number) * FPS, 0.62, 12);
        const last = r === ROWS.length - 1;
        return (
          <g key={row.label} opacity={last && beat < 1 ? 0.62 : emphasis}>
            <rect
              x={CONTENT.left}
              y={y - rowH / 2}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={10}
              fill={last && beat >= 1 ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={last && beat >= 1 ? palette.accent : palette.border}
              strokeWidth={last && beat >= 1 ? 2 : 1.2}
            />
            <Label x={labelX} y={y} size={FONT.label} color={palette.text} anchor="start">
              {row.label}
            </Label>
            {row.verdicts.map((value, c) => (
              <Verdict key={c} at={{ x: colX(c), y }} value={value} palette={palette} />
            ))}
          </g>
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 24}
        lines={[
          beat >= 1
            ? 'The last row is the one no protocol can do for you.'
            : 'Find out which version you are actually serving before you change any of this.',
        ]}
        size={FONT.caption}
        color={beat >= 1 ? palette.accent : palette.textMuted}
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
          lines={['Does this change reduce round trips,', 'or only reduce requests?']}
          size={40}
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

export default function HttpVersions() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.1} name="http-1-1">
        <HttpOneScene />
      </Scene>

      <Scene from={26.5} durationInSeconds={26} name="http-2">
        <HttpTwoScene />
      </Scene>

      <Scene from={52.5} durationInSeconds={19.5} name="http-3">
        <HttpThreeScene />
      </Scene>

      <Scene from={72} durationInSeconds={13} name="what-still-pays">
        <AdviceScene />
      </Scene>

      <Scene from={85} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
