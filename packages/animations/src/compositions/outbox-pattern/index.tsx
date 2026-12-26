import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Region,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'The Transactional Outbox';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Picks the current beat from a list of scene-local start times. */
function beatIndex(frame: number, starts: readonly number[]) {
  const seconds = frame / FPS;
  let index = 0;
  for (let i = 0; i < starts.length; i += 1) {
    if (seconds >= (starts[i] as number)) index = i;
  }
  return index;
}

/* ------------------------------------------------------------------ scene 1 */

interface Outcome {
  heading: string;
  order: readonly [string, string];
  loss: string;
}

const OUTCOMES: readonly Outcome[] = [
  {
    heading: 'Save first',
    order: ['1  insert the order', '2  publish OrderPlaced'],
    loss: 'The order exists and nobody is told.',
  },
  {
    heading: 'Publish first',
    order: ['1  publish OrderPlaced', '2  insert the order'],
    loss: 'Everyone acts on an order that is not there.',
  },
];

/** Two writes, two systems, and a gap that nothing closes. */
function DualWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s: crash at 8s, swap at 14s, verdict at 20s.
  const index = beatIndex(frame, [0, 5.6, 11.6, 17.6]);
  const crash = beat(frame, 5.6, 0.3, 14);
  const swap = beat(frame, 11.6, 0.35, 14);
  const verdict = beat(frame, 17.6, 0.3, 14);

  const appX = 300;
  const rightX = 830;
  const dbY = 148;
  const brokerY = 268;

  const cardW = 480;
  const gap = 40;
  const x0 = (WIDTH - (2 * cardW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 4} size={FONT.heading} color={palette.textMuted}>
        {'One handler, two systems, no shared transaction'}
      </Label>

      <Server x={appX} y={206} width={176} height={100} label="order service" />
      <Database x={rightX} y={dbY} width={150} height={88} label="orders table" />
      <Queue x={rightX} y={brokerY} width={150} height={88} label="broker" />

      <Arrow
        from={{ x: appX + 92, y: 190 }}
        to={{ x: rightX - 80, y: dbY + 8 }}
        color={palette.data}
        width={2.2}
        label={index === 2 ? '2' : '1'}
      />
      <Arrow
        from={{ x: appX + 92, y: 224 }}
        to={{ x: rightX - 80, y: brokerY - 8 }}
        color={palette.queue}
        width={2.2}
        label={index === 2 ? '1' : '2'}
      />

      {/* The gap between the two writes, marked on the service itself. */}
      <g opacity={0.25 + 0.75 * crash}>
        <rect
          x={appX - 88}
          y={282}
          width={176}
          height={34}
          rx={8}
          fill={withAlpha(palette.danger, 0.18)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={appX} y={299} size={16} weight={700} color={palette.danger}>
          {'dies in between'}
        </Label>
      </g>

      {OUTCOMES.map((outcome, i) => {
        const x = x0 + i * (cardW + gap);
        const lit = i === 1 ? 0.4 + 0.6 * swap : 1;
        return (
          <g key={outcome.heading} opacity={lit}>
            <rect
              x={x}
              y={346}
              width={cardW}
              height={168}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + cardW / 2} y={382} size={22} weight={700} color={palette.text}>
              {outcome.heading}
            </Label>
            {outcome.order.map((line, r) => (
              <text
                key={line}
                x={x + 36}
                y={418 + r * 28}
                fontSize={17}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {line}
              </text>
            ))}
            <Label x={x + cardW / 2} y={490} size={18} weight={600} color={palette.danger}>
              {outcome.loss}
            </Label>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={556}
        size={22}
        weight={650}
        color={palette.accent}
        opacity={0.3 + 0.7 * verdict}
      >
        {'Retrying helps with a broker outage and not with a process that vanishes'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const OUTBOX_BEATS: readonly number[] = [0, 6, 12.5, 19, 25, 31.5];
const OUTBOX_READOUT: readonly (readonly [string, string])[] = [
  ['Do one write instead of two.', 'Make the publish a consequence of it.'],
  ['The order row and the message row commit', 'together, or neither of them does.'],
  ['A relay reads unpublished rows, sends each', 'to the broker, and marks it published.'],
  ['Publish, then mark. A crash between them', 'resends; the other order loses the event.'],
  ['So the outbox is at-least-once.', 'An event exists for every committed write.'],
  ['Carry the row id as the message id, and', 'let each consumer remember what it saw.'],
];

const RELAY_STEPS: readonly string[] = [
  '1  select where published_at is null',
  '2  publish to the broker',
  '3  set published_at = now()',
];

/**
 * The outbox, the relay and the consumer, assembled once.
 *
 * Six beats run over this: the table arriving, the relay, the order of its two
 * steps, at-least-once, and the deduplication key. None of them move anything,
 * so none of them is a scene boundary.
 */
function OutboxScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, OUTBOX_BEATS);
  const table = beat(frame, 6, 0.3, 16);
  const relay = beat(frame, 12.5, 0.3, 16);
  const dedup = beat(frame, 31.5, 0.3, 16);
  const readout = OUTBOX_READOUT[index] as readonly [string, string];

  const rowY = 206;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 4} size={FONT.heading} color={palette.textMuted}>
        {'One write to one system, and a relay that follows it'}
      </Label>

      {/* Dashed because it is a grouping chosen here - the transaction - and
          that is the one thing a dashed outline is allowed to mean. */}
      <Region
        x={96}
        y={126}
        width={508}
        height={170}
        color={palette.ok}
        opacity={0.35 + 0.65 * table}
      />
      <Label
        x={350}
        y={148}
        size={17}
        weight={650}
        color={palette.ok}
        opacity={0.35 + 0.65 * table}
      >
        {'one transaction'}
      </Label>
      <Database x={226} y={222} width={140} height={86} label="orders row" />
      <Database
        x={474}
        y={222}
        width={140}
        height={86}
        label="outbox row"
        color={palette.queue}
        highlight={table}
      />

      <Server
        x={760}
        y={rowY}
        width={140}
        height={92}
        label="relay"
        color={palette.compute}
        highlight={relay}
      />
      <Queue x={960} y={rowY} width={130} height={92} label="broker" />
      <Server x={1148} y={rowY} width={130} height={92} label="consumer" />

      <Arrow
        from={{ x: 604, y: rowY + 16 }}
        to={{ x: 686, y: rowY + 16 }}
        color={palette.queue}
        width={2.2}
        opacity={0.35 + 0.65 * relay}
      />
      <Arrow
        from={{ x: 832, y: rowY }}
        to={{ x: 892, y: rowY }}
        color={palette.queue}
        width={2.2}
        opacity={0.35 + 0.65 * relay}
      />
      <Arrow
        from={{ x: 1026, y: rowY }}
        to={{ x: 1080, y: rowY }}
        color={palette.queue}
        width={2.2}
        opacity={0.35 + 0.65 * relay}
      />

      {/* The deduplication key, on the one hop where it matters. */}
      <g opacity={0.2 + 0.8 * dedup}>
        <rect
          x={968}
          y={rowY + 72}
          width={212}
          height={34}
          rx={8}
          fill={withAlpha(palette.accent, 0.16)}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <text
          x={1074}
          y={rowY + 95}
          textAnchor="middle"
          fontSize={15}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'message id = row id'}
        </text>
      </g>

      {RELAY_STEPS.map((step, i) => {
        const lit = index >= 2 ? (index === 3 && i > 0 ? 1 : index >= 2 ? 0.95 : 0.4) : 0.4;
        return (
          <g key={step} opacity={lit}>
            <rect
              x={340}
              y={356 + i * 50}
              width={600}
              height={40}
              rx={8}
              fill={palette.surface}
              stroke={index === 3 && i > 0 ? palette.ok : palette.border}
              strokeWidth={1.5}
            />
            <text
              x={364}
              y={383 + i * 50}
              fontSize={18}
              fill={index === 3 && i > 0 ? palette.ok : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {step}
            </text>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={538}
        lines={[...readout]}
        size={22}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const WATCH: readonly { title: string; lines: readonly string[] }[] = [
  {
    title: 'Ordering',
    lines: ['Holds per relay reading by id,', 'and stops the moment you run two.'],
  },
  {
    title: 'Cleanup',
    lines: ['The table is a queue. Delete', 'published rows, or drop partitions.'],
  },
  {
    title: 'Write volume',
    lines: ['An extra insert, then an update', 'to mark it. Roughly double.'],
  },
];

function WatchScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + gap * 2)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={116} size={FONT.heading} color={palette.textMuted}>
        {'Three things the pattern does not do for you'}
      </Label>
      {WATCH.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        return (
          <g key={item.title} opacity={0.5 + 0.5 * beat(frame, 0.4 + i * 0.5, 0.5, 12)}>
            <rect
              x={x}
              y={182}
              width={cardW}
              height={258}
              rx={12}
              fill={palette.surface}
              stroke={palette.warn}
              strokeWidth={1.6}
            />
            <Label x={x + cardW / 2} y={238} size={25} weight={700} color={palette.warn}>
              {item.title}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={296}
              lines={[...item.lines]}
              size={18}
              color={palette.text}
              lineHeight={1.55}
            />
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={500} size={22} color={palette.textMuted}>
        {'All three are the ordinary business of running a queue'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const CDC_BEATS: readonly number[] = [0, 6.5, 13];
const CDC_READOUT: readonly (readonly [string, string])[] = [
  ['A connector reads the replication log', 'and publishes what changed.'],
  ['No table, no relay, no extra writes -', 'and your schema becomes a public contract.'],
  ['So capture the log of the outbox table:', 'the payload you meant, without the relay.'],
];

/** Change data capture, and the middle path. */
function CdcScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, CDC_BEATS);
  const contract = beat(frame, 6.5, 0.3, 16);
  const both = beat(frame, 13, 0.25, 16);
  const readout = CDC_READOUT[index] as readonly [string, string];

  const rowY = 200;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top} size={FONT.heading} color={palette.textMuted}>
        {'The same job, done from the database\u2019s own log'}
      </Label>

      <Database
        x={266}
        y={rowY}
        width={160}
        height={96}
        label={index >= 2 ? 'outbox table' : 'orders table'}
      />
      <Server x={560} y={rowY} width={170} height={96} label="log reader" color={palette.edge} />
      <Queue x={830} y={rowY} width={140} height={96} label="broker" />
      <Server x={1070} y={rowY} width={140} height={96} label="consumer" />

      <Arrow
        from={{ x: 350, y: rowY }}
        to={{ x: 472, y: rowY }}
        color={palette.edge}
        width={2.2}
        label="WAL"
      />
      <Arrow
        from={{ x: 648, y: rowY }}
        to={{ x: 758, y: rowY }}
        color={palette.queue}
        width={2.2}
      />
      <Arrow
        from={{ x: 902, y: rowY }}
        to={{ x: 998, y: rowY }}
        color={palette.queue}
        width={2.2}
      />

      <g opacity={0.25 + 0.75 * contract}>
        <rect
          x={956}
          y={298}
          width={300}
          height={76}
          rx={10}
          fill={withAlpha(palette.warn, 0.12)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Caption
          x={1106}
          y={322}
          lines={[
            index >= 2 ? 'PaymentCaptured' : 'orders.status: pending \u2192 paid',
            index >= 2 ? 'the event you meant' : 'a row, not an event',
          ]}
          size={16}
          color={palette.warn}
          lineHeight={1.6}
        />
      </g>

      <g opacity={0.2 + 0.8 * both}>
        <Label x={266} y={rowY + 92} size={17} weight={650} color={palette.ok}>
          {index >= 2 ? 'written in the business transaction' : ''}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={432}
        lines={[...readout]}
        size={23}
        color={palette.text}
        lineHeight={1.5}
      />
      <Label x={CONTENT.centreX} y={548} size={20} color={palette.textMuted}>
        {'Two ways to turn one committed write into one published event'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={250} size={FONT.heading} color={palette.accent}>
        {'The deciding question'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={['Does the consumer need the event you meant,', 'or will the row that changed do?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function OutboxPatternLesson() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="dual-write">
        <DualWriteScene />
      </Scene>

      <Scene from={26} durationInSeconds={38} name="outbox">
        <OutboxScene />
      </Scene>

      <Scene from={64} durationInSeconds={6.5} name="watch">
        <WatchScene />
      </Scene>

      <Scene from={70.5} durationInSeconds={19.5} name="cdc">
        <CdcScene />
      </Scene>

      <Scene from={90} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
