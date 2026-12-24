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
  fadeIn,
  heldEmphasis,
  interpolate,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Processes, Threads, and Why Concurrency Is Hard';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/** A thread or worker: a small compute-coloured chip, not a node in the graph. */
function Chip({
  x,
  y,
  width = 110,
  height = 54,
  label,
  color,
  opacity = 1,
  filled = 0.16,
}: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  color: string;
  opacity?: number;
  filled?: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={8}
        fill={withAlpha(color, filled)}
        stroke={color}
        strokeWidth={1.8}
      />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={600} fill={palette.text}>
        {label}
      </text>
    </g>
  );
}

/** A horizontal utilisation meter. `value` is 0..1. */
function Meter({
  x,
  y,
  width,
  label,
  value,
  color,
  opacity = 1,
}: {
  x: number;
  y: number;
  width: number;
  label: string;
  value: number;
  color: string;
  opacity?: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <text x={x} y={y - 14} fontSize={FONT.sublabel} fontWeight={700} fill={palette.textMuted}>
        {label}
      </text>
      <text
        x={x + width}
        y={y - 14}
        textAnchor="end"
        fontSize={18}
        fontWeight={700}
        fill={color}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${Math.round(value * 100)}%`}
      </text>
      <rect
        x={x}
        y={y}
        width={width}
        height={40}
        rx={8}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <rect
        x={x + 3}
        y={y + 3}
        width={Math.max(4, (width - 6) * value)}
        height={34}
        rx={6}
        fill={color}
      />
    </g>
  );
}

/** Scene 1 — the puzzle: refusing connections at three per cent. */
function PuzzleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={CONTENT.top + 20} size={FONT.heading} color={palette.textMuted}>
          {'Busy, and doing nothing'}
        </Label>
      </g>

      <Queue
        x={244}
        y={372}
        width={236}
        height={88}
        slots={5}
        filled={5}
        label="requests waiting"
        opacity={fadeIn(frame, 6, 12)}
      />

      <Arrow
        from={{ x: 370, y: 372 }}
        to={{ x: 574, y: 372 }}
        progress={interpolate(frame, [16, 34], [0, 1])}
        color={palette.queue}
        width={2.2}
      />

      <Server
        x={694}
        y={372}
        width={214}
        height={138}
        label="your service"
        status="danger"
        opacity={fadeIn(frame, 10, 12)}
      />

      <g opacity={fadeIn(frame, sec(1.6), 14)}>
        <rect
          x={554}
          y={204}
          width={280}
          height={52}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
          opacity={0.6 + 0.4 * pulse(frame, 42)}
        />
        <Label x={694} y={230} size={22} color={palette.danger} weight={700}>
          {'refusing connections'}
        </Label>
      </g>

      {/* The two numbers that do not agree: idle processor, full workers. */}
      <Meter
        x={876}
        y={326}
        width={330}
        label="Processor"
        value={0.03}
        color={palette.ok}
        opacity={fadeIn(frame, sec(3.4), 16)}
      />
      <Meter
        x={876}
        y={418}
        width={330}
        label="Workers in use"
        value={1}
        color={palette.danger}
        opacity={fadeIn(frame, sec(4.6), 16)}
      />

      <g opacity={fadeIn(frame, sec(6.0), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 38}
          lines={['A bigger machine will not fix this. Ask what it is waiting for.']}
          size={21}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — private memory between processes, shared memory inside one. */
function MemoryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const memoryBlock = (x: number, opacity: number) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={418}
        width={320}
        height={114}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.accent}
        strokeWidth={1.8}
      />
      <text x={x + 16} y={446} fontSize={FONT.sublabel} fontWeight={700} fill={palette.accent}>
        {'Memory'}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={x + 18 + i * 74}
          y={464}
          width={62}
          height={48}
          rx={6}
          fill={withAlpha(palette.accent, 0.2)}
          stroke={palette.accent}
          strokeWidth={1.2}
          strokeOpacity={0.5}
        />
      ))}
    </g>
  );

  const threadsIn = fadeIn(frame, sec(11.5), 16);
  const crossed = fadeIn(frame, sec(6.0), 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={62} size={FONT.heading} color={palette.textMuted}>
          {'A process owns memory. Threads share it.'}
        </Label>
      </g>

      <Region
        x={110}
        y={150}
        width={480}
        height={412}
        label="process A"
        color={palette.compute}
        solid
        opacity={fadeIn(frame, 6, 14)}
      />
      <Region
        x={690}
        y={150}
        width={480}
        height={412}
        label="process B"
        color={palette.route}
        solid
        opacity={fadeIn(frame, 12, 14)}
      />

      {memoryBlock(190, fadeIn(frame, sec(1.2), 14))}
      {memoryBlock(770, fadeIn(frame, sec(1.6), 14))}

      <Chip
        x={255}
        y={272}
        label="thread 1"
        color={palette.compute}
        opacity={fadeIn(frame, sec(2.2), 14)}
      />
      <Chip x={375} y={272} label="thread 2" color={palette.compute} opacity={threadsIn} />
      <Chip x={495} y={272} label="thread 3" color={palette.compute} opacity={threadsIn} />
      <Chip
        x={885}
        y={272}
        label="thread 1"
        color={palette.route}
        opacity={fadeIn(frame, sec(2.6), 14)}
      />

      {[255, 375, 495].map((x, i) => (
        <Arrow
          key={x}
          from={{ x, y: 302 }}
          to={{ x: 268 + i * 82, y: 412 }}
          progress={interpolate(
            frame,
            [sec(12.0) + stagger(i, 8), sec(12.7) + stagger(i, 8)],
            [0, 1],
          )}
          color={palette.compute}
          width={1.8}
          opacity={0.9}
        />
      ))}
      <Arrow
        from={{ x: 885, y: 302 }}
        to={{ x: 900, y: 412 }}
        progress={interpolate(frame, [sec(3.0), sec(3.6)], [0, 1])}
        color={palette.route}
        width={1.8}
        opacity={0.9}
      />

      {/* Isolation: one process reaching for another's memory, and failing. */}
      <g opacity={crossed}>
        <Arrow
          from={{ x: 530, y: 320 }}
          to={{ x: 766, y: 452 }}
          progress={0.55}
          color={palette.danger}
          width={2.2}
          dashed
        />
        <line
          x1={638}
          y1={372}
          x2={664}
          y2={398}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={664}
          y1={372}
          x2={638}
          y2={398}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <rect x={540} y={330} width={200} height={32} rx={6} fill={palette.bg} />
        <Label x={640} y={346} size={16} color={palette.danger} weight={700}>
          {'blocked by hardware'}
        </Label>
      </g>

      <g opacity={threadsIn}>
        <Caption
          x={350}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 24}
          lines={['One memory. Three threads. Shared on purpose.']}
          size={19}
          color={palette.compute}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — the lost increment, traced line by line. */
const TRACE = [
  { who: 'thread A', op: 'read count', result: '-> 41', tone: 'client' as const },
  { who: 'thread B', op: 'read count', result: '-> 41', tone: 'queue' as const },
  { who: 'thread A', op: 'add 1', result: '-> 42', tone: 'client' as const },
  { who: 'thread B', op: 'add 1', result: '-> 42', tone: 'queue' as const },
  { who: 'thread A', op: 'write count', result: '= 42', tone: 'client' as const },
  { who: 'thread B', op: 'write count', result: '= 42', tone: 'queue' as const },
];

const STEPS = ['read it', 'add one', 'write it back'];

function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const traceStart = sec(12.0);
  const verdict = fadeIn(frame, sec(17.5), 16);
  const stored = frame >= traceStart + 4 * 22 ? 42 : 41;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <text
          x={WIDTH / 2}
          y={124}
          textAnchor="middle"
          fontSize={44}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'count = count + 1'}
        </text>
      </g>

      {STEPS.map((step, i) => (
        <g key={step} opacity={heldEmphasis(frame, sec(6.0) + stagger(i, 10), 0.4, 12)}>
          <rect
            x={330 + i * 210}
            y={176}
            width={190}
            height={50}
            rx={9}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label x={425 + i * 210} y={201} size={18} color={palette.textMuted}>
            {`${i + 1}. ${step}`}
          </Label>
        </g>
      ))}

      {TRACE.map((row, i) => {
        const y = 292 + i * 44;
        const appear = fadeIn(frame, traceStart + i * 22, 10);
        const tone = palette[row.tone];
        return (
          <g key={`${row.who}-${row.op}`} opacity={appear}>
            <Label x={300} y={y} size={19} anchor="end" color={tone} weight={700} mono>
              {row.who}
            </Label>
            <text
              x={324}
              y={y + 6}
              fontSize={20}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.op}
            </text>
            <text
              x={560}
              y={y + 6}
              fontSize={20}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.result}
            </text>
          </g>
        );
      })}

      {/*
        The one cell in memory both threads are writing — on screen from the
        first frame holding 41, because it is the thing the scene is about and a
        container gives nothing away. Gated on its own cue it arrived eleven
        seconds into a nineteen-second scene, and until then the lower half of
        the frame was empty. The trace beside it still reveals a row at a time:
        there the order is the point, and showing it early would be the spoiler
        this is not.
      */}
      <g opacity={heldEmphasis(frame, sec(11.0), 0.4, 14)}>
        <rect
          x={740}
          y={290}
          width={420}
          height={200}
          rx={14}
          fill={palette.surface}
          stroke={verdict > 0.5 ? palette.danger : palette.accent}
          strokeWidth={2}
        />
        <Label x={950} y={324} size={FONT.sublabel} color={palette.textMuted}>
          {'Count, in memory'}
        </Label>
        <text
          x={950}
          y={402}
          textAnchor="middle"
          fontSize={72}
          fontWeight={700}
          fill={verdict > 0.5 ? palette.danger : palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {String(stored)}
        </text>
        <g opacity={verdict}>
          <Label x={950} y={450} size={20} color={palette.danger} weight={700}>
            {'expected 43'}
          </Label>
        </g>
      </g>

      <g opacity={verdict}>
        <Caption
          x={WIDTH / 2}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 24}
          lines={['Two increments in. One out. No crash, no error, no log line.']}
          size={20}
          color={palette.danger}
        />
      </g>
    </Stage>
  );
}

/** Scene 4 — interleaving versus running at the same instant. */
const TASK_TONES = ['client', 'queue', 'edge'] as const;

function ConcurrencyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rightIn = fadeIn(frame, sec(6.0), 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={62} size={FONT.heading} color={palette.textMuted}>
          {'Two different words'}
        </Label>
      </g>

      <line x1={640} y1={128} x2={640} y2={478} stroke={palette.border} strokeWidth={1.5} />

      {/* Concurrency: one core, switching. */}
      <g opacity={fadeIn(frame, 8, 14)}>
        <Label x={350} y={162} size={26} weight={700} color={palette.text}>
          {'Concurrency'}
        </Label>
        <Label x={350} y={194} size={18} color={palette.textMuted}>
          {'one core, switching between tasks'}
        </Label>
        <rect
          x={116}
          y={248}
          width={468}
          height={58}
          rx={9}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.5}
        />
      </g>
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={120 + i * 38.6}
          y={252}
          width={36}
          height={50}
          rx={5}
          fill={palette[TASK_TONES[i % 3] as (typeof TASK_TONES)[number]]}
          opacity={fadeIn(frame, sec(1.4) + stagger(i, 6), 8) * 0.85}
        />
      ))}

      {/* Parallelism: three cores, at the same instant. */}
      <g opacity={rightIn}>
        <Label x={930} y={162} size={26} weight={700} color={palette.text}>
          {'Parallelism'}
        </Label>
        <Label x={930} y={194} size={18} color={palette.textMuted}>
          {'three cores, at the same instant'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={700}
              y={240 + i * 62}
              width={462}
              height={48}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <rect
              x={704}
              y={244 + i * 62}
              width={454 * interpolate(frame, [sec(6.6), sec(9.2)], [0, 1])}
              height={40}
              rx={6}
              fill={palette[TASK_TONES[i] as (typeof TASK_TONES)[number]]}
              opacity={0.85}
            />
          </g>
        ))}
      </g>

      <Label
        x={350}
        y={370}
        size={19}
        color={palette.textMuted}
        opacity={fadeIn(frame, sec(3.0), 14)}
      >
        {'several tasks in progress'}
      </Label>
      <Label
        x={930}
        y={470}
        size={19}
        color={palette.textMuted}
        opacity={fadeIn(frame, sec(9.4), 14)}
      >
        {'several tasks executing'}
      </Label>

      <g opacity={fadeIn(frame, sec(12.5), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 48}
          lines={['More cores help you compute.', 'They do nothing for waiting.']}
          size={24}
          color={palette.accent}
          lineHeight={1.35}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — where the three per cent came from. */
function BlockedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cols = [384, 488, 592, 696];
  const rows = [252, 322, 392, 462];
  const parkedBy = (i: number) => sec(2.0) + i * 7;
  const parkedCount = cols.length * rows.length;
  const parked = Array.from({ length: parkedCount }, (_, i) => frame >= parkedBy(i)).filter(
    Boolean,
  ).length;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={60} size={FONT.heading} color={palette.textMuted}>
          {'Sixteen workers, all parked'}
        </Label>
      </g>

      <Queue
        x={186}
        y={392}
        width={168}
        height={70}
        slots={5}
        filled={Math.min(5, Math.floor(interpolate(frame, [sec(6.0), sec(13.0)], [0, 6])))}
        label="waiting"
        opacity={fadeIn(frame, 8, 12)}
      />

      <Region
        x={320}
        y={196}
        width={440}
        height={330}
        label="your service - 16 workers"
        color={palette.compute}
        solid
        opacity={fadeIn(frame, 6, 14)}
      />

      {rows.map((y, r) =>
        cols.map((x, c) => {
          const i = r * cols.length + c;
          const isParked = frame >= parkedBy(i);
          return (
            <Chip
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={88}
              height={52}
              label={isParked ? 'waiting' : 'free'}
              color={isParked ? palette.warn : palette.compute}
              opacity={fadeIn(frame, 14 + stagger(i, 2), 10)}
            />
          );
        }),
      )}

      <Arrow
        from={{ x: 768, y: 380 }}
        to={{ x: 930, y: 380 }}
        progress={interpolate(frame, [sec(2.4), sec(3.4)], [0, 1])}
        color={palette.warn}
        width={3}
        label={`${parked} blocked calls`}
        labelOffset={-16}
      />

      <Database
        x={1010}
        y={380}
        width={140}
        height={112}
        label="database"
        sublabel="2,000 ms per query"
        status="warn"
        opacity={fadeIn(frame, 12, 14)}
      />

      <Meter
        x={860}
        y={176}
        width={300}
        label="Processor"
        value={0.03}
        color={palette.ok}
        opacity={fadeIn(frame, sec(1.0), 14)}
      />

      <g opacity={fadeIn(frame, sec(13.5), 16)}>
        <Caption
          x={WIDTH / 2}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 26}
          lines={['Out of workers. Not out of computing power.']}
          size={24}
          color={palette.danger}
        />
      </g>
    </Stage>
  );
}

/** Scene 6 — the habit to take away. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={224} size={FONT.heading} color={palette.accent}>
          {'What every worker count really is'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={292}
          lines={['A ceiling on work in flight —', 'and behind every ceiling, a queue.']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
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

export default function ProcessesAndThreads() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={11.1} name="the-puzzle">
        <PuzzleScene />
      </Scene>

      <Scene from={13.5} durationInSeconds={18.5} name="memory">
        <MemoryScene />
      </Scene>

      <Scene from={32} durationInSeconds={19.5} name="the-lost-increment">
        <RaceScene />
      </Scene>

      <Scene from={51.5} durationInSeconds={18} name="concurrency-vs-parallelism">
        <ConcurrencyScene />
      </Scene>

      <Scene from={69.5} durationInSeconds={19} name="blocked">
        <BlockedScene />
      </Scene>

      <Scene from={88.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
