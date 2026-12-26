import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Event Sourcing and CQRS';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The trade, as two complete columns. The claim is a comparison, so both halves
 * are on screen from the first frame and the cue moves the emphasis.
 */
const HISTORY = ['OrderPlaced', 'PaymentCaptured', 'AddressCorrected', 'OrderShipped'] as const;

const TRADE_W = 520;
const TRADE_GAP = 48;
const TRADE_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * TRADE_W + TRADE_GAP)) / 2;
const TRADE_TOP = CONTENT.top + 54;
const TRADE_H = 392;

function TradeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const lost = heldEmphasis(frame, 6 * FPS, 0.45, 14);
  const events = heldEmphasis(frame, 12 * FPS, 0.45, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Order 4417, two ways'}
      </Label>

      {/* State */}
      <rect
        x={TRADE_LEFT}
        y={TRADE_TOP}
        width={TRADE_W}
        height={TRADE_H}
        rx={12}
        fill={withAlpha(palette.data, 0.07)}
        stroke={palette.data}
        strokeWidth={2}
      />
      <Label
        x={TRADE_LEFT + 26}
        y={TRADE_TOP + 38}
        size={22}
        weight={700}
        color={palette.data}
        anchor="start"
      >
        {'Store the state'}
      </Label>
      <rect
        x={TRADE_LEFT + 26}
        y={TRADE_TOP + 68}
        width={TRADE_W - 52}
        height={92}
        rx={8}
        fill={withAlpha(palette.data, 0.14)}
        stroke={palette.data}
        strokeWidth={1.6}
      />
      {['id      4417', "status  'shipped'", 'total   39.90'].map((line, i) => (
        <text
          key={line}
          x={TRADE_LEFT + 48}
          y={TRADE_TOP + 96 + i * 26}
          fontSize={16}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {line}
        </text>
      ))}
      <g opacity={lost}>
        <Label
          x={TRADE_LEFT + 26}
          y={TRADE_TOP + 206}
          size={17}
          weight={700}
          color={palette.danger}
          anchor="start"
        >
          {'Gone, and not recoverable'}
        </Label>
        {['that it was paid at 14:02', 'that the address changed', 'who changed it, and why'].map(
          (line, i) => (
            <g key={line}>
              <line
                x1={TRADE_LEFT + 30}
                y1={TRADE_TOP + 236 + i * 34}
                x2={TRADE_LEFT + 46}
                y2={TRADE_TOP + 236 + i * 34}
                stroke={palette.danger}
                strokeWidth={2}
              />
              <Label
                x={TRADE_LEFT + 58}
                y={TRADE_TOP + 236 + i * 34}
                size={16}
                color={palette.textMuted}
                anchor="start"
              >
                {line}
              </Label>
            </g>
          ),
        )}
        <Label
          x={TRADE_LEFT + 26}
          y={TRADE_TOP + 352}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'Answers one question very well: what is true now'}
        </Label>
      </g>

      {/* Events */}
      <g opacity={events}>
        <rect
          x={TRADE_LEFT + TRADE_W + TRADE_GAP}
          y={TRADE_TOP}
          width={TRADE_W}
          height={TRADE_H}
          rx={12}
          fill={withAlpha(palette.queue, 0.07)}
          stroke={palette.queue}
          strokeWidth={2}
        />
        <Label
          x={TRADE_LEFT + TRADE_W + TRADE_GAP + 26}
          y={TRADE_TOP + 38}
          size={22}
          weight={700}
          color={palette.queue}
          anchor="start"
        >
          {'Store the decisions'}
        </Label>
        {HISTORY.map((event, i) => (
          <g key={event}>
            <rect
              x={TRADE_LEFT + TRADE_W + TRADE_GAP + 26}
              y={TRADE_TOP + 68 + i * 62}
              width={TRADE_W - 52}
              height={50}
              rx={8}
              fill={withAlpha(palette.queue, 0.14)}
              stroke={palette.queue}
              strokeWidth={1.6}
            />
            <text
              x={TRADE_LEFT + TRADE_W + TRADE_GAP + 48}
              y={TRADE_TOP + 99 + i * 62}
              fontSize={17}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {event}
            </text>
            <Label
              x={TRADE_LEFT + 2 * TRADE_W + TRADE_GAP - 26}
              y={TRADE_TOP + 93 + i * 62}
              size={14}
              color={palette.textMuted}
              anchor="end"
            >
              {`v${i + 1}`}
            </Label>
          </g>
        ))}
        <Label
          x={TRADE_LEFT + TRADE_W + TRADE_GAP + 26}
          y={TRADE_TOP + 340}
          size={16}
          weight={600}
          color={palette.ok}
          anchor="start"
        >
          {'Appended, never updated'}
        </Label>
        <Label
          x={TRADE_LEFT + TRADE_W + TRADE_GAP + 26}
          y={TRADE_TOP + 366}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'Answers questions nobody has asked yet'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The fold, then the snapshot. One diagram across three beats: the stream and
 * the state box stay put and the replay window narrows (D-028).
 */
const TICKS = 26;
const TICK_W = 34;
const TICK_GAP = 6;
const STREAM_LEFT =
  CONTENT.left + (CONTENT.right - CONTENT.left - (TICKS * TICK_W + (TICKS - 1) * TICK_GAP)) / 2;
const STREAM_Y = CONTENT.top + 148;
const SNAP_AT = 21;
const tickX = (i: number) => STREAM_LEFT + i * (TICK_W + TICK_GAP);

function ReplayScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cost = heldEmphasis(frame, 6 * FPS, 0.4, 16);
  const snapshot = heldEmphasis(frame, 13 * FPS, 0.3, 18);
  const snapped = frame >= 13 * FPS;

  const foldFrom = snapped ? SNAP_AT : 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'State is a fold over the stream'}
      </Label>

      {Array.from({ length: TICKS }, (_, i) => {
        const replayed = i >= foldFrom;
        return (
          <rect
            key={i}
            x={tickX(i)}
            y={STREAM_Y - 34}
            width={TICK_W}
            height={68}
            rx={5}
            fill={withAlpha(palette.queue, replayed ? 0.3 : 0.07)}
            stroke={replayed ? palette.queue : palette.border}
            strokeWidth={1.4}
          />
        );
      })}
      <Label
        x={STREAM_LEFT}
        y={STREAM_Y - 54}
        size={14}
        color={palette.textMuted}
        anchor="start"
        mono
      >
        {'v1'}
      </Label>
      <Label
        x={tickX(TICKS - 1) + TICK_W}
        y={STREAM_Y - 54}
        size={14}
        color={palette.textMuted}
        anchor="end"
        mono
      >
        {'v412,908'}
      </Label>

      {/* The replay window, as a bracket under the stream. */}
      <g>
        <line
          x1={tickX(foldFrom)}
          y1={STREAM_Y + 52}
          x2={tickX(TICKS - 1) + TICK_W}
          y2={STREAM_Y + 52}
          stroke={snapped ? palette.ok : palette.danger}
          strokeWidth={2.4}
        />
        <line
          x1={tickX(foldFrom)}
          y1={STREAM_Y + 44}
          x2={tickX(foldFrom)}
          y2={STREAM_Y + 60}
          stroke={snapped ? palette.ok : palette.danger}
          strokeWidth={2.4}
        />
        <line
          x1={tickX(TICKS - 1) + TICK_W}
          y1={STREAM_Y + 44}
          x2={tickX(TICKS - 1) + TICK_W}
          y2={STREAM_Y + 60}
          stroke={snapped ? palette.ok : palette.danger}
          strokeWidth={2.4}
        />
        <Label
          x={(tickX(foldFrom) + tickX(TICKS - 1) + TICK_W) / 2}
          y={STREAM_Y + 82}
          size={18}
          weight={700}
          color={snapped ? palette.ok : palette.danger}
        >
          {snapped ? 'replayed on load: 4,113 events' : 'replayed on load: 412,908 events'}
        </Label>
      </g>

      {/* The snapshot marker, drawn as an outline from the first frame. */}
      <g>
        <rect
          x={tickX(SNAP_AT) - 3}
          y={STREAM_Y - 44}
          width={TICK_W + 6}
          height={88}
          rx={6}
          fill="none"
          stroke={snapped ? palette.cache : palette.border}
          strokeWidth={snapped ? 2.6 : 1.4}
          strokeDasharray={snapped ? undefined : '7 6'}
        />
        <Label
          x={tickX(SNAP_AT) + TICK_W / 2}
          y={STREAM_Y - 64}
          size={15}
          weight={700}
          color={snapped ? palette.cache : palette.textMuted}
          opacity={snapshot}
        >
          {'snapshot'}
        </Label>
      </g>

      {/* The state object the fold produces. */}
      <g opacity={cost}>
        <rect
          x={CONTENT.centreX - 250}
          y={CONTENT.top + 318}
          width={500}
          height={152}
          rx={12}
          fill={withAlpha(palette.data, 0.12)}
          stroke={palette.data}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.centreX}
          y={CONTENT.top + 354}
          size={19}
          weight={700}
          color={palette.data}
        >
          {'Account 9012, as of now'}
        </Label>
        {['balance   1,204.55', "status    'active'"].map((line, i) => (
          <text
            key={line}
            x={CONTENT.centreX}
            y={CONTENT.top + 394 + i * 32}
            textAnchor="middle"
            fontSize={18}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {line}
          </text>
        ))}
        <Arrow
          from={{ x: CONTENT.centreX, y: STREAM_Y + 96 }}
          to={{ x: CONTENT.centreX, y: CONTENT.top + 310 }}
          progress={1}
          color={palette.textMuted}
          width={2}
        />
      </g>
      <Label
        x={CONTENT.centreX}
        y={CONTENT.top + 506}
        size={16}
        color={palette.textMuted}
        opacity={snapshot}
      >
        {'A snapshot is a cache: always deletable, never the source of truth'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One stream, three read models, and the lag between them. Complete at frame 0.
 */
const PROJECTIONS = [
  { title: 'Orders table', note: 'Postgres · one row per order', lag: '0.4 s behind' },
  { title: 'Search index', note: 'full text over descriptions', lag: '1.8 s behind' },
  { title: 'Ops dashboard', note: 'counts by status and region', lag: '12 s behind' },
];

function ProjectionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const models = heldEmphasis(frame, 6 * FPS, 0.45, 16);
  const rebuild = heldEmphasis(frame, 13 * FPS, 0.45, 14);
  const lag = heldEmphasis(frame, 18 * FPS, 0.4, 14);

  const streamY = CONTENT.top + 86;
  const rowTop = stackTop(3, 94, 16) + 42;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The read side is derived, and behind'}
      </Label>

      <rect
        x={CONTENT.left}
        y={streamY - 26}
        width={CONTENT.right - CONTENT.left}
        height={52}
        rx={8}
        fill={withAlpha(palette.queue, 0.18)}
        stroke={palette.queue}
        strokeWidth={1.8}
      />
      <Label
        x={CONTENT.left + 24}
        y={streamY}
        size={19}
        weight={700}
        color={palette.text}
        anchor="start"
      >
        {'Event store — the only source of truth'}
      </Label>
      <Label x={CONTENT.right - 24} y={streamY} size={15} color={palette.textMuted} anchor="end">
        {'append only'}
      </Label>

      {PROJECTIONS.map((p, i) => {
        const y = rowTop + i * 110;
        return (
          <g key={p.title} opacity={models}>
            <Arrow
              from={{ x: CONTENT.left + 120, y: streamY + 32 }}
              to={{ x: CONTENT.left + 120, y: y + 10 }}
              via={[
                { x: CONTENT.left + 120, y: y + 10 },
                { x: CONTENT.left + 152, y: y + 10 },
              ]}
              progress={1}
              color={palette.border}
              width={1.6}
              head={false}
            />
            <rect
              x={CONTENT.left + 160}
              y={y - 32}
              width={CONTENT.right - CONTENT.left - 160}
              height={84}
              rx={11}
              fill={withAlpha(palette.data, 0.09)}
              stroke={palette.data}
              strokeWidth={1.8}
            />
            <Label
              x={CONTENT.left + 190}
              y={y - 6}
              size={21}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {p.title}
            </Label>
            <Label
              x={CONTENT.left + 190}
              y={y + 22}
              size={15}
              color={palette.textMuted}
              anchor="start"
            >
              {p.note}
            </Label>
            <g opacity={rebuild}>
              <rect
                x={CONTENT.right - 496}
                y={y - 18}
                width={196}
                height={38}
                rx={7}
                fill={withAlpha(palette.ok, 0.14)}
                stroke={palette.ok}
                strokeWidth={1.4}
              />
              <Label x={CONTENT.right - 398} y={y + 1} size={15} weight={600} color={palette.ok}>
                {'drop and rebuild'}
              </Label>
            </g>
            <g opacity={lag}>
              <Label
                x={CONTENT.right - 30}
                y={y + 1}
                size={19}
                weight={700}
                color={i === 2 ? palette.warn : palette.textMuted}
                anchor="end"
                mono
              >
                {p.lag}
              </Label>
            </g>
          </g>
        );
      })}

      <g opacity={lag}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 76}
          width={CONTENT.right - CONTENT.left}
          height={62}
          rx={10}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 45}
          size={18}
          weight={600}
          color={palette.text}
        >
          {'Serve the person who just acted from the write side — they are the one who notices'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The containment, drawn once. CQRS is the outer set; event sourcing sits
 * inside it, and the arrow runs one way.
 */
function CqrsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const inner = heldEmphasis(frame, 6 * FPS, 0.4, 16);
  const example = heldEmphasis(frame, 12 * FPS, 0.4, 14);

  const outerX = CONTENT.left + 60;
  const outerY = CONTENT.top + 56;
  const outerW = 640;
  const outerH = 300;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two ideas, one of which contains the other'}
      </Label>

      <rect
        x={outerX}
        y={outerY}
        width={outerW}
        height={outerH}
        rx={14}
        fill={withAlpha(palette.route, 0.08)}
        stroke={palette.route}
        strokeWidth={2.2}
      />
      <Label
        x={outerX + 28}
        y={outerY + 38}
        size={24}
        weight={700}
        color={palette.route}
        anchor="start"
      >
        {'Separate read and write models'}
      </Label>
      <Label x={outerX + 28} y={outerY + 66} size={15} color={palette.textMuted} anchor="start">
        {'command query responsibility segregation'}
      </Label>

      <g opacity={inner}>
        <rect
          x={outerX + 48}
          y={outerY + 108}
          width={outerW - 96}
          height={148}
          rx={12}
          fill={withAlpha(palette.queue, 0.14)}
          stroke={palette.queue}
          strokeWidth={2}
        />
        <Label
          x={outerX + 76}
          y={outerY + 146}
          size={24}
          weight={700}
          color={palette.queue}
          anchor="start"
        >
          {'Event sourcing'}
        </Label>
        <Label x={outerX + 76} y={outerY + 180} size={16} color={palette.text} anchor="start">
          {'Once state is a fold over a log, reads cannot'}
        </Label>
        <Label x={outerX + 76} y={outerY + 206} size={16} color={palette.text} anchor="start">
          {'come from the log — a read model is forced'}
        </Label>
        <Label
          x={outerX + 76}
          y={outerY + 234}
          size={15}
          weight={700}
          color={palette.warn}
          anchor="start"
        >
          {'The implication runs this way only'}
        </Label>
      </g>

      <g opacity={example}>
        <rect
          x={outerX + outerW + 48}
          y={outerY}
          width={CONTENT.right - (outerX + outerW + 48)}
          height={outerH}
          rx={14}
          fill={withAlpha(palette.ok, 0.07)}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label
          x={outerX + outerW + 76}
          y={outerY + 38}
          size={21}
          weight={700}
          color={palette.ok}
          anchor="start"
        >
          {'Also CQRS'}
        </Label>
        {[
          'One Postgres database',
          'Normalised tables for writes',
          'A denormalised view for reads',
          'No log, no bus, no replay',
        ].map((line, i) => (
          <Label
            key={line}
            x={outerX + outerW + 76}
            y={outerY + 88 + i * 42}
            size={17}
            color={palette.text}
            anchor="start"
          >
            {line}
          </Label>
        ))}
        <Label
          x={outerX + outerW + 76}
          y={outerY + 268}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'Treating them as a package is the mistake'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.top + 404}
        lines={['A team that needed two SQL views should not end up with a replay runbook']}
        size={20}
        color={palette.text}
        opacity={example}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
const VERDICTS = [
  {
    head: 'Worth it',
    tone: 'ok' as const,
    body: 'Ledgers, trading, insurance claims — history is the product and the answer must be defensible',
  },
  {
    head: 'Not worth it',
    tone: 'danger' as const,
    body: 'Ordinary records with an audit requirement — a changelog table and a history endpoint cost a week',
  },
  {
    head: 'Where most land',
    tone: 'accent' as const,
    body: 'Event sourcing for the one aggregate whose history matters, plain rows for everything else',
  },
];

function VerdictScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const middle = heldEmphasis(frame, 7 * FPS, 0.45, 16);
  const rowH = 118;
  const top = stackTop(3, rowH, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Taking the trade'}
      </Label>
      {VERDICTS.map((v, i) => {
        const colour = palette[v.tone];
        const y = top + i * (rowH + 18);
        return (
          <g key={v.head} opacity={i === 2 ? middle : 1}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={12}
              fill={withAlpha(colour, 0.08)}
              stroke={colour}
              strokeWidth={2}
            />
            <rect x={CONTENT.left} y={y + 24} width={4} height={rowH - 48} rx={2} fill={colour} />
            <Label
              x={CONTENT.left + 32}
              y={y + 44}
              size={24}
              weight={700}
              color={colour}
              anchor="start"
            >
              {v.head}
            </Label>
            <Label x={CONTENT.left + 32} y={y + 82} size={19} color={palette.text} anchor="start">
              {v.body}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Nothing requires the whole system to agree'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['Adopt it where history is the product.', 'Leave the rest as rows.']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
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

export default function EventSourcingAndCqrs() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="the-trade">
        <TradeScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={22} name="fold-and-snapshot">
        <ReplayScene />
      </Scene>

      <Scene from={42.4} durationInSeconds={24} name="projections">
        <ProjectionScene />
      </Scene>

      <Scene from={66.4} durationInSeconds={16} name="cqrs-is-separate">
        <CqrsScene />
      </Scene>

      <Scene from={82.4} durationInSeconds={14} name="taking-the-trade">
        <VerdictScene />
      </Scene>

      <Scene from={96.4} durationInSeconds={6.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
