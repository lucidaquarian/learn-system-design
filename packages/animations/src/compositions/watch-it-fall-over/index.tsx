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
  Queue,
  Server,
  Stage,
  countUp,
  fadeIn,
  heldEmphasis,
  interpolate,
  packetTravel,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Load-Testing Until It Breaks';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** The same four boxes, in the same places, as the first three videos. */
const CLIENT_X = 175;
const APP_X = 500;
const CACHE_X = 800;
const DB_X = 1090;

interface Step {
  offered: number;
  done: number;
  p50: string;
  p99: string;
  p99ms: number;
  errors: string;
  bad: boolean;
}

/** One run of the load test, stepped up over several minutes. The lesson text
 *  carries the same table; the numbers are one illustrative run. */
const STEPS: Step[] = [
  { offered: 500, done: 500, p50: '4 ms', p99: '20 ms', p99ms: 20, errors: '0%', bad: false },
  { offered: 1000, done: 1000, p50: '5 ms', p99: '26 ms', p99ms: 26, errors: '0%', bad: false },
  { offered: 1800, done: 1790, p50: '9 ms', p99: '160 ms', p99ms: 160, errors: '0%', bad: false },
  {
    offered: 2000,
    done: 1975,
    p50: '22 ms',
    p99: '5,200 ms',
    p99ms: 5200,
    errors: '0.2%',
    bad: true,
  },
  {
    offered: 2400,
    done: 1950,
    p50: '900 ms',
    p99: 'timeout',
    p99ms: 10000,
    errors: '17%',
    bad: true,
  },
  {
    offered: 3000,
    done: 1180,
    p50: 'timeout',
    p99: 'timeout',
    p99ms: 10000,
    errors: '63%',
    bad: true,
  },
];

/** The four boxes, drawn identically wherever this lesson needs them. */
function SystemRow({ y, opacity }: { y: number; opacity: number }) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <Arrow
        from={{ x: CLIENT_X + 58, y }}
        to={{ x: APP_X - 84, y }}
        progress={1}
        color={palette.client}
      />
      <Server x={APP_X} y={y} width={148} label="instance" />
      <Arrow
        from={{ x: APP_X + 84, y }}
        to={{ x: CACHE_X - 76, y }}
        progress={1}
        color={palette.cache}
      />
      <Cache x={CACHE_X} y={y} width={140} height={92} label="cache" sublabel="96% hits" />
      <Arrow
        from={{ x: CACHE_X + 76, y }}
        to={{ x: DB_X - 74, y }}
        progress={1}
        color={palette.data}
        dashed
      />
      <Database x={DB_X} y={y} width={132} height={112} label="links" />
    </g>
  );
}

/** Scene 1 — the finished system, and the question nobody has answered. */
function UnknownScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const QUESTION = 2.4 * FPS;
  const GENERATOR = 5.6 * FPS;
  const rowY = 280;

  const stream = packetTravel(Math.max(0, frame - GENERATOR) % 26, 0, 20, [
    { x: CLIENT_X + 58, y: rowY },
    { x: APP_X - 84, y: rowY },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={WIDTH / 2} y={140} size={FONT.heading} color={palette.textMuted}>
        {'The system the last three lessons built'}
      </Label>

      <Client
        x={CLIENT_X}
        y={rowY}
        label={frame >= GENERATOR ? 'load generator' : 'client'}
        highlight={frame >= GENERATOR ? fadeIn(frame, GENERATOR, 12) : 0}
      />
      <SystemRow y={rowY} opacity={1} />
      {frame >= GENERATOR ? (
        <Packet at={stream.point} size={14} color={palette.packet} trail={22} />
      ) : null}

      <g opacity={fadeIn(frame, QUESTION, 14)}>
        <rect
          x={WIDTH / 2 - 290}
          y={430}
          width={580}
          height={96}
          rx={14}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={WIDTH / 2}
          y={484}
          textAnchor="middle"
          fontSize={40}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={0.6 + 0.4 * pulse(frame, 36)}
        >
          {'?  requests / second'}
        </text>
        <Caption x={WIDTH / 2} y={514} lines={['nobody has measured this']} size={16} />
      </g>
    </Stage>
  );
}

/** Scene 2 — a closed test hides the cliff; an open one finds it. */
function OpenClosedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const OPEN = 5.5 * FPS;

  const panelTop = CONTENT.centreY - 190;
  const rowY = CONTENT.centreY;
  const backlog = Math.round(interpolate(frame, [OPEN + 20, OPEN + 90], [0, 5]));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <rect
          x={70}
          y={panelTop}
          width={540}
          height={380}
          rx={14}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={340} y={panelTop + 46} size={30} weight={700} color={palette.warn}>
          {'closed'}
        </Label>
        <Caption
          x={340}
          y={panelTop + 84}
          lines={['a fixed number of users,', 'each waiting for its response']}
          size={18}
        />
        <Client x={200} y={rowY} width={96} height={70} label="user" />
        <Server x={470} y={rowY} width={128} label="system" />
        <Arrow
          from={{ x: 250, y: rowY - 18 }}
          to={{ x: 404, y: rowY - 18 }}
          progress={1}
          color={palette.client}
        />
        <Arrow
          from={{ x: 404, y: rowY + 18 }}
          to={{ x: 250, y: rowY + 18 }}
          progress={1}
          color={palette.border}
        />
        <Caption
          x={340}
          y={panelTop + 312}
          lines={['when the system slows, the test slows', 'and the cliff never arrives']}
          size={17}
          color={palette.warn}
        />
      </g>

      <g opacity={fadeIn(frame, OPEN, 14)}>
        <rect
          x={670}
          y={panelTop}
          width={540}
          height={380}
          rx={14}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label x={940} y={panelTop + 46} size={30} weight={700} color={palette.ok}>
          {'open'}
        </Label>
        <Caption
          x={940}
          y={panelTop + 84}
          lines={['a fixed arrival rate, whether or not', 'anything is coming back']}
          size={18}
        />
        <Client x={790} y={rowY} width={96} height={70} label="arrivals" />
        <Queue
          x={1080}
          y={rowY}
          width={170}
          height={62}
          slots={5}
          filled={backlog}
          label="system"
        />
        <Arrow
          from={{ x: 840, y: rowY }}
          to={{ x: 992, y: rowY }}
          progress={1}
          color={palette.client}
        />
        <Caption
          x={940}
          y={panelTop + 312}
          lines={['real users arrive when they arrive,', 'and have not heard of your capacity']}
          size={17}
          color={palette.ok}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — the ramp: the table on the left, the curve on the right. */
function RampScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Rows land on the cues that describe them (scene-local seconds).
  const ROW_SECONDS = [5.5, 6.6, 7.7, 11.5, 17.5, 23.5] as const;
  const rowAt = (i: number): number => (ROW_SECONDS[i] ?? 0) * FPS;
  const shown = STEPS.filter((_, i) => frame >= rowAt(i)).length;

  const firstRow = stackTop(STEPS.length, 52) + 26;
  const headerY = firstRow - 54;

  const cols = [
    { x: 100, head: 'offered' },
    { x: 250, head: 'completed' },
    { x: 400, head: 'p50' },
    { x: 520, head: 'p99' },
    { x: 640, head: 'errors' },
  ];

  const chartLeft = 800;
  const chartRight = 1190;
  const chartTop = 140;
  const chartBottom = 378;
  const xFor = (offered: number) => chartLeft + ((offered - 500) / 2500) * (chartRight - chartLeft);
  const yFor = (ms: number) => chartBottom - ((Math.log10(ms) - 1) / 3) * (chartBottom - chartTop);

  const points = STEPS.slice(0, shown).map((s) => ({ x: xFor(s.offered), y: yFor(s.p99ms) }));
  const barBase = 512;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {/* ---- the table ---- */}
      <g>
        {cols.map((col) => (
          <text
            key={col.head}
            x={col.x}
            y={headerY}
            fontSize={15}
            fontWeight={700}
            fill={palette.textMuted}
          >
            {col.head.toUpperCase()}
          </text>
        ))}
        <line
          x1={90}
          y1={headerY + 14}
          x2={710}
          y2={headerY + 14}
          stroke={palette.border}
          strokeWidth={1.5}
        />
      </g>

      {STEPS.map((step, i) => {
        const y = firstRow + i * 52;
        const values = [
          `${step.offered.toLocaleString('en-US')} /s`,
          `${step.done.toLocaleString('en-US')} /s`,
          step.p50,
          step.p99,
          step.errors,
        ];
        return (
          <g key={step.offered} opacity={fadeIn(frame, rowAt(i), 12)}>
            {step.bad ? (
              <rect
                x={90}
                y={y - 25}
                width={620}
                height={42}
                rx={7}
                fill={withAlpha(palette.danger, 0.1)}
              />
            ) : null}
            {cols.map((col, j) => (
              <text
                key={col.head}
                x={col.x}
                y={y + 2}
                fontSize={21}
                fontWeight={j === 0 ? 700 : 500}
                fill={j === 0 ? palette.textMuted : step.bad ? palette.danger : palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {values[j] as string}
              </text>
            ))}
          </g>
        );
      })}

      {/* ---- the p99 curve ---- */}
      <g>
        <Label x={(chartLeft + chartRight) / 2} y={106} size={16} color={palette.textMuted}>
          {'p99 latency, log scale'}
        </Label>
        {[
          { ms: 10, text: '10 ms' },
          { ms: 100, text: '100 ms' },
          { ms: 1000, text: '1 s' },
          { ms: 10000, text: '10 s' },
        ].map((tick) => (
          <g key={tick.text}>
            <line
              x1={chartLeft}
              y1={yFor(tick.ms)}
              x2={chartRight}
              y2={yFor(tick.ms)}
              stroke={palette.grid}
              strokeWidth={1.5}
            />
            <text
              x={chartLeft - 10}
              y={yFor(tick.ms) + 5}
              textAnchor="end"
              fontSize={13}
              fill={palette.textMuted}
            >
              {tick.text}
            </text>
          </g>
        ))}
        {points.length > 1 ? (
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={palette.danger}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={5.5} fill={palette.danger} />
        ))}
      </g>

      {/* ---- completed throughput, as bars ---- */}
      <g>
        <Label x={(chartLeft + chartRight) / 2} y={416} size={16} color={palette.textMuted}>
          {'completed requests per second'}
        </Label>
        {STEPS.map((step, i) => {
          const h = (step.done / 2100) * 82 * (frame >= rowAt(i) ? 1 : 0);
          return (
            <rect
              key={step.offered}
              x={xFor(step.offered) - 15}
              y={barBase - h}
              width={30}
              height={h}
              rx={4}
              fill={withAlpha(step.bad ? palette.danger : palette.ok, 0.75)}
            />
          );
        })}
        <line
          x1={chartLeft - 30}
          y1={barBase}
          x2={chartRight + 10}
          y2={barBase}
          stroke={palette.border}
          strokeWidth={2}
        />
      </g>

      <Label
        x={(chartLeft + chartRight) / 2}
        y={552}
        size={19}
        weight={700}
        color={palette.danger}
        opacity={fadeIn(frame, 23.5 * FPS, 14)}
      >
        {'flat, then a knee, then a cliff'}
      </Label>
    </Stage>
  );
}

/** Scene 4 — why it is always that shape. */
function QueueingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const OVER = 3 * FPS;
  const MATHS = 6 * FPS;
  const rowY = 230;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={104}
        size={FONT.heading}
        color={frame >= OVER ? palette.danger : palette.ok}
      >
        {frame >= OVER
          ? 'above capacity: the queue never clears'
          : 'below capacity: the queue clears'}
      </Label>

      <g>
        <Client x={220} y={rowY} width={100} height={72} label="arrivals" />
        <Queue
          x={560}
          y={rowY}
          width={230}
          height={70}
          slots={5}
          filled={frame >= OVER ? 5 : 1}
          label="waiting"
          status={frame >= OVER ? 'danger' : 'ok'}
        />
        <Server x={900} y={rowY} width={140} label="instance" sublabel="about 2,000 / s" />
        <Arrow
          from={{ x: 274, y: rowY }}
          to={{ x: 438, y: rowY }}
          progress={1}
          color={palette.client}
        />
        <Arrow
          from={{ x: 682, y: rowY }}
          to={{ x: 824, y: rowY }}
          progress={1}
          color={palette.compute}
        />
      </g>

      <g opacity={fadeIn(frame, MATHS, 14)}>
        <text
          x={WIDTH / 2}
          y={392}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'in flight  =  arrival rate  x  time inside'}
        </text>
        <text
          x={WIDTH / 2}
          y={456}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, MATHS + 14, 12)}
        >
          {'1,975 /s  x  22 ms   =   43 requests'}
        </text>
        <text
          x={WIDTH / 2}
          y={514}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, MATHS + 30, 12)}
        >
          {'1,975 /s  x  5 s   =   9,875 requests'}
        </text>
        <Caption
          x={WIDTH / 2}
          y={560}
          lines={['each one holding a connection and some memory']}
          size={18}
          opacity={fadeIn(frame, MATHS + 40, 12)}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — reading the metrics to find which resource actually gave out. */
function BottleneckScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SECOND_ROW = 6 * FPS;
  const APP = 12 * FPS;
  const CONFIRM = 18 * FPS;

  const panels = [
    {
      x: 248,
      title: 'database',
      lines: ['CPU 12%', 'pool 2 of 10 in use', 'no wait for a connection'],
      colour: palette.data,
      at: 0,
      guilty: false,
    },
    {
      x: 640,
      title: 'cache',
      lines: ['hit rate 96%', 'sub-millisecond', 'unbothered'],
      colour: palette.cache,
      at: SECOND_ROW,
      guilty: false,
    },
    {
      x: 1032,
      title: 'app instance',
      lines: ['CPU 100%', 'pinned for the whole step', 'everything waiting on it'],
      colour: palette.danger,
      at: APP,
      guilty: true,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={WIDTH / 2} y={92} size={FONT.heading} color={palette.textMuted}>
        {'Everyone guessed the database'}
      </Label>

      {/*
        All three panels are up from the first frame. Revealed one at a time
        this scene opened on a single card in a corner under a line reading
        "Everyone guessed the database" — the comparison the heading sets up was
        the one thing not on screen, and 85% of the frame was empty. The cue now
        moves the emphasis along a row that is already there, which is also what
        makes the app instance pulsing at the end read as a verdict.
      */}
      {panels.map((panel) => (
        <g key={panel.title} opacity={heldEmphasis(frame, panel.at, 0.4, 14)}>
          <rect
            x={panel.x - 178}
            y={140}
            width={356}
            height={196}
            rx={14}
            fill={palette.surface}
            stroke={panel.colour}
            strokeWidth={panel.guilty ? 3 : 2}
            opacity={panel.guilty ? 0.55 + 0.45 * pulse(Math.max(0, frame - APP), 34) : 1}
          />
          <Label x={panel.x} y={182} size={26} weight={700} color={panel.colour}>
            {panel.title}
          </Label>
          <Caption x={panel.x} y={224} lines={panel.lines} size={19} lineHeight={1.6} />
          {panel.guilty ? (
            <Label
              x={panel.x}
              y={316}
              size={17}
              weight={700}
              color={palette.danger}
              opacity={fadeIn(frame, APP + 14, 12)}
            >
              {'the bottleneck'}
            </Label>
          ) : null}
        </g>
      ))}

      <g opacity={heldEmphasis(frame, CONFIRM, 0.35, 14)}>
        <LoadBalancer x={300} y={452} width={104} height={72} label="router" />
        <Server x={560} y={410} width={128} label="instance 1" />
        <Server x={560} y={506} width={128} label="instance 2" />
        <Arrow
          from={{ x: 356, y: 440 }}
          to={{ x: 490, y: 410 }}
          progress={1}
          color={palette.route}
        />
        <Arrow
          from={{ x: 356, y: 466 }}
          to={{ x: 490, y: 506 }}
          progress={1}
          color={palette.route}
        />
        <text
          x={880}
          y={444}
          textAnchor="middle"
          fontSize={40}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {frame < CONFIRM + 8
            ? '—'
            : `${(Math.round(countUp(frame, CONFIRM + 8, 26, 3900) / 10) * 10).toLocaleString('en-US')} /s`}
        </text>
        <Caption
          x={880}
          y={484}
          lines={['Two instances, nothing else changed.', 'Capacity nearly doubled — confirmed.']}
          size={18}
        />
      </g>
    </Stage>
  );
}

/** Scene 6 — why the mean hid the failure the p99 showed. */
function AverageScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const NUMBERS = 5.4 * FPS;
  const SLOW = new Set([34, 77]);
  const cell = 30;
  const gap = 7;
  const cols = 20;
  const gridX = (WIDTH - (cols * cell + (cols - 1) * gap)) / 2;
  const gridY = 140;
  const shown = Math.round(interpolate(frame, [4, 50], [0, 100]));

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {Array.from({ length: 100 }, (_, i) => {
        const slow = SLOW.has(i);
        return i < shown ? (
          <rect
            key={i}
            x={gridX + (i % cols) * (cell + gap)}
            y={gridY + Math.floor(i / cols) * (cell + gap)}
            width={cell}
            height={cell}
            rx={6}
            fill={slow ? palette.danger : withAlpha(palette.ok, 0.7)}
            stroke={slow ? palette.danger : palette.ok}
            strokeWidth={1.5}
          />
        ) : null;
      })}

      <Caption
        x={WIDTH / 2}
        y={356}
        lines={[
          '98 requests came back in about 22 milliseconds.',
          '2 took longer than five seconds.',
        ]}
        size={20}
        color={palette.text}
        opacity={fadeIn(frame, 30, 12)}
      />

      <g opacity={fadeIn(frame, NUMBERS, 14)}>
        {[
          { x: 300, value: '22 ms', label: 'p50', colour: palette.ok },
          { x: 640, value: '120 ms', label: 'the mean', colour: palette.textMuted },
          { x: 980, value: '5,200 ms', label: 'p99', colour: palette.danger },
        ].map((stat) => (
          <g key={stat.label}>
            <text
              x={stat.x}
              y={440}
              textAnchor="middle"
              fontSize={46}
              fontWeight={700}
              fill={stat.colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {stat.value}
            </text>
            <Label x={stat.x} y={476} size={19} color={palette.textMuted}>
              {stat.label}
            </Label>
          </g>
        ))}
        <Label
          x={WIDTH / 2}
          y={528}
          size={22}
          weight={700}
          color={palette.warn}
          opacity={fadeIn(frame, NUMBERS + 18, 12)}
        >
          {'not one request took 120 ms'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 7 — what it looks like to the person holding the phone. */
function UserScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 0, 16, 12);

  const rowY = 236;
  const ERROR = 2.6 * FPS;
  const RELOAD = 4.6 * FPS;

  const retry = packetTravel(frame, RELOAD, 26, [
    { x: 430, y: rowY + 24 },
    { x: 900, y: rowY + 24 },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Client x={330} y={rowY} width={168} height={132} label="one person" />
        {frame < ERROR ? (
          <g transform={`translate(330 ${rowY + 4}) rotate(${(frame * 7) % 360})`}>
            <path
              d="M 0 -26 A 26 26 0 1 1 -26 0"
              fill="none"
              stroke={palette.textMuted}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        ) : (
          <Label x={330} y={rowY + 6} size={34} weight={700} color={palette.danger}>
            {'error'}
          </Label>
        )}
      </g>

      <Server
        x={980}
        y={rowY}
        width={148}
        label="instance"
        sublabel="past its capacity"
        status="danger"
      />
      <Arrow
        from={{ x: 430, y: rowY - 24 }}
        to={{ x: 900, y: rowY - 24 }}
        progress={fadeIn(frame, 4, 14)}
        color={palette.textMuted}
        opacity={0.5}
        label="the request they are still waiting on"
      />

      <g opacity={fadeIn(frame, RELOAD, 12)}>
        <Arrow
          from={{ x: 430, y: rowY + 24 }}
          to={{ x: 900, y: rowY + 24 }}
          progress={fadeIn(frame, RELOAD, 14)}
          color={palette.danger}
          width={2.4}
          label="reload"
          labelOffset={26}
        />
        {retry.visible ? (
          <Packet at={retry.point} size={15} color={palette.danger} trail={20} />
        ) : null}
      </g>

      <Caption
        x={WIDTH / 2}
        y={386}
        lines={[
          'A retry is indistinguishable from new traffic, and it arrives',
          'at the exact moment there is least capacity to answer it.',
        ]}
        size={23}
        color={palette.text}
        lineHeight={1.5}
        opacity={fadeIn(frame, 12, 14)}
      />

      <Label
        x={WIDTH / 2}
        y={486}
        size={24}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, RELOAD + 28, 14)}
      >
        {'Nobody experiences an average'}
      </Label>
    </Stage>
  );
}

export default function WatchItFallOver() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.6} name="unknown">
        <UnknownScene />
      </Scene>

      <Scene from={13} durationInSeconds={11} name="open-vs-closed">
        <OpenClosedScene />
      </Scene>

      <Scene from={24} durationInSeconds={29.5} name="ramp">
        <RampScene />
      </Scene>

      <Scene from={53.5} durationInSeconds={12.5} name="queueing">
        <QueueingScene />
      </Scene>

      <Scene from={66} durationInSeconds={24} name="bottleneck">
        <BottleneckScene />
      </Scene>

      <Scene from={90} durationInSeconds={11.5} name="average">
        <AverageScene />
      </Scene>

      <Scene from={101.5} durationInSeconds={7.7} name="user">
        <UserScene />
      </Scene>
    </LessonVideo>
  );
}
