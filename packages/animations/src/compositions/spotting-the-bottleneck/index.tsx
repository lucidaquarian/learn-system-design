import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
  fadeIn,
  packetTravel,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Where Systems Break: Reading for Bottlenecks';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;
const SCENE = {
  pipeline: 2.4,
  resources: 22,
  configured: 40.5,
  queueing: 46,
  second: 62,
  thumb: 73.5,
  close: 79,
} as const;

/**
 * Scene 1 — the whole idea in one picture: a fast stage feeding a slow one,
 * the queue that forms between them, and the fast stage looking unbothered.
 */
function PipelineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BACKLOG = at(12 - SCENE.pipeline);
  const IDLE = at(17 - SCENE.pipeline);
  const backing = frame >= BACKLOG;
  const filled = Math.min(5, Math.max(0, Math.floor((frame - BACKLOG) / 16) + 1));

  const y = CONTENT.centreY - 32;
  const inLeg: Point[] = [
    { x: 233, y },
    { x: 367, y },
  ];
  const outLeg: Point[] = [
    { x: 845, y },
    { x: 969, y },
  ];

  /** A packet that loops the leg, so the two rates read as two rates. */
  const flow = (path: Point[], period: number, offset: number) =>
    packetTravel((frame + offset) % period, 0, period, path).point;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'The narrowest point sets the pace'}
      </Label>

      <Client
        x={150}
        y={y}
        width={152}
        height={112}
        label="clients"
        opacity={fadeIn(frame, 0, 12)}
      />
      <Server
        x={470}
        y={y}
        width={196}
        height={122}
        label="application"
        sublabel="can do 2,000 / s"
        opacity={fadeIn(frame, 4, 12)}
        status={frame >= IDLE ? 'ok' : undefined}
      />
      <Queue
        x={744}
        y={y}
        width={190}
        height={86}
        filled={backing ? filled : 0}
        label="waiting"
        opacity={fadeIn(frame, 8, 12)}
        highlight={backing ? 0.4 + 0.6 * pulse(frame, 32) : 0}
      />
      <Database
        x={1060}
        y={y}
        width={174}
        height={146}
        label="database"
        sublabel="tops out at 500 / s"
        opacity={fadeIn(frame, 12, 12)}
        status={backing ? 'danger' : undefined}
        color={backing ? palette.danger : palette.data}
        highlight={backing ? 1 : 0}
      />

      <Arrow
        from={inLeg[0] as Point}
        to={inLeg[1] as Point}
        progress={fadeIn(frame, 10, 12)}
        color={palette.border}
        width={2.5}
        head={false}
      />
      <Arrow
        from={{ x: 575, y }}
        to={{ x: 643, y }}
        progress={fadeIn(frame, 14, 10)}
        color={palette.border}
        width={2.5}
        head={false}
      />
      <Arrow
        from={outLeg[0] as Point}
        to={outLeg[1] as Point}
        progress={fadeIn(frame, 18, 10)}
        color={palette.border}
        width={2.5}
        head={false}
      />

      {[0, 10, 20].map((offset) => (
        <Packet key={offset} at={flow(inLeg, 30, offset)} size={16} color={palette.packet} />
      ))}
      <Packet at={flow(outLeg, 110, 0)} size={16} color={palette.packet} />

      <Label
        x={300}
        y={y - 88}
        size={25}
        color={palette.accent}
        opacity={fadeIn(frame, at(7 - SCENE.pipeline), 12)}
      >
        {'2,000 / s in'}
      </Label>
      <Label
        x={907}
        y={y - 88}
        size={25}
        color={palette.danger}
        opacity={fadeIn(frame, at(7 - SCENE.pipeline), 12)}
      >
        {'500 / s out'}
      </Label>

      <Caption
        x={470}
        y={y + 152}
        lines={['CPU at 12%.', 'Blocked, not resting.']}
        size={26}
        color={palette.warn}
        opacity={fadeIn(frame, IDLE, 14)}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 14}
        lines={
          backing
            ? ['The queue tells you what the broken thing is in front of.']
            : ['Everything upstream can only go as fast as the slowest stage.']
        }
        size={27}
        color={palette.text}
        opacity={fadeIn(frame, backing ? BACKLOG + 8 : 40, 16)}
      />
    </Stage>
  );
}

/**
 * Lines are kept short on purpose: SVG text neither wraps nor clips, so a note
 * wider than its card silently spills over the border. At size 24 in the card's
 * 540px box, roughly 34 characters is the ceiling.
 */
const RESOURCES = [
  {
    id: 'cpu',
    title: 'CPU',
    note: ['requests wait for a core', 'instead of using one'],
    cue: 26.5,
  },
  {
    id: 'mem',
    title: 'Memory',
    note: ['no gradual slope — a cliff:', 'thrash, swap, or killed'],
    cue: 30,
  },
  {
    id: 'disk',
    title: 'DISK I/O',
    note: ['two limits: operations', 'per second, and bytes'],
    cue: 33.5,
  },
  {
    id: 'net',
    title: 'Network',
    note: ['the link fills, and packets', 'queue or drop'],
    cue: 37,
  },
];

const CARD_W = 540;
const CARD_H = 214;
const CARD_GAP_X = 72;
const CARD_GAP_Y = 20;
const CARDS_TOP = 118;
const cardX = (i: number) => CONTENT.left + (i % 2) * (CARD_W + CARD_GAP_X);
const cardY = (i: number) => CARDS_TOP + Math.floor(i / 2) * (CARD_H + CARD_GAP_Y);

/**
 * Scene 2 — the four physical limits, as a grid that is complete within a
 * second. An earlier cut revealed one card per narration line, which left
 * three quarters of the frame empty for most of the scene; the cue now moves
 * the emphasis around a finished grid instead of building it.
 */
function ResourcesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Four things run out'}
      </Label>

      {RESOURCES.map((resource, i) => {
        const next = RESOURCES[i + 1];
        const spoken = at(resource.cue - SCENE.resources) - 12;
        const speaking =
          frame >= spoken && (next ? frame < at(next.cue - SCENE.resources) - 12 : true);
        const x = cardX(i);
        const y = cardY(i);
        return (
          <g key={resource.id} opacity={fadeIn(frame, 4 + i * 6, 14)}>
            <rect
              x={x}
              y={y}
              width={CARD_W}
              height={CARD_H}
              rx={16}
              fill={speaking ? withAlpha(palette.accent, 0.09) : palette.surface}
              stroke={speaking ? palette.accent : palette.border}
              strokeWidth={speaking ? 3 : 2}
            />
            <Label
              x={x + CARD_W / 2}
              y={y + 62}
              size={34}
              color={speaking ? palette.accent : palette.textMuted}
            >
              {resource.title}
            </Label>
            <Caption
              x={x + CARD_W / 2}
              y={y + 128}
              lines={resource.note}
              size={24}
              color={speaking ? palette.text : palette.textMuted}
            />
          </g>
        );
      })}
    </Stage>
  );
}

const CONFIGURED = [
  'pool_size: 20',
  'worker_threads: 8',
  'max_connections: 100',
  'rate_limit: 1000/s',
];

/** Scene 3 — the fifth limit, which is the one you will actually hit. */
function ConfiguredLimitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const PANEL_H = 340;
  const panelY = stackTop(1, PANEL_H) - 12;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'And a fifth, usually the real one'}
      </Label>

      <g opacity={fadeIn(frame, 0, 14)}>
        <rect
          x={230}
          y={panelY}
          width={820}
          height={PANEL_H}
          rx={16}
          fill={withAlpha(palette.warn, 0.09)}
          stroke={palette.warn}
          strokeWidth={2.5}
        />
        <Label x={CONTENT.centreX} y={panelY + 58} size={30} color={palette.warn}>
          {'A number somebody configured'}
        </Label>
      </g>

      {CONFIGURED.map((line, i) => (
        <text
          key={line}
          x={CONTENT.centreX}
          y={panelY + 128 + i * 52}
          textAnchor="middle"
          fontSize={30}
          fontWeight={600}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, 10 + i * 9, 12)}
        >
          {line}
        </text>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 34}
        lines={['On no resource graph anywhere — which is why they are missed.']}
        size={26}
        color={palette.warn}
        opacity={fadeIn(frame, 46, 14)}
      />
    </Stage>
  );
}

/** Scene 3 — waiting time against utilisation: u / (1 - u). */
function QueueingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const X0 = 150;
  const X1 = 1180;
  const Y0 = CONTENT.bottom - 124;
  const TOP = CONTENT.top + 76;
  const CAP = 20;
  const xFor = (u: number) => X0 + u * (X1 - X0);
  const yFor = (wait: number) => Y0 - Math.min(wait, CAP) * ((Y0 - TOP) / CAP);

  const samples = Array.from({ length: 97 }, (_, i) => i / 100);
  const drawn = Math.max(2, Math.round(samples.length * fadeIn(frame, 12, 40)));
  const path = samples
    .slice(0, drawn)
    .map((u, i) => `${i === 0 ? 'M' : 'L'} ${xFor(u)} ${yFor(u / (1 - u))}`)
    .join(' ');

  const marks = [
    { u: 0.5, wait: 1, text: '1x', cue: 46 },
    { u: 0.9, wait: 9, text: '9x', cue: 51.5 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Waiting is not linear'}
      </Label>

      <g opacity={fadeIn(frame, 0, 12)}>
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={palette.border} strokeWidth={2} />
        <line x1={X0} y1={Y0} x2={X0} y2={TOP} stroke={palette.border} strokeWidth={2} />
        <Label x={X0} y={Y0 + 48} size={24} anchor="start" color={palette.textMuted}>
          {'utilisation'}
        </Label>
        <Label x={X0 + 18} y={TOP + 16} size={24} anchor="start" color={palette.textMuted}>
          {'wait, in service times'}
        </Label>
      </g>

      <path d={path} fill="none" stroke={palette.danger} strokeWidth={5} strokeLinecap="round" />

      {marks.map((mark) => (
        <g key={mark.text} opacity={fadeIn(frame, at(mark.cue - SCENE.queueing) + 6, 14)}>
          <circle cx={xFor(mark.u)} cy={yFor(mark.wait)} r={9} fill={palette.accent} />
          <line
            x1={xFor(mark.u)}
            y1={yFor(mark.wait)}
            x2={xFor(mark.u)}
            y2={Y0}
            stroke={palette.accent}
            strokeWidth={1.5}
            strokeDasharray="5 5"
          />
          <text
            x={xFor(mark.u) - 18}
            y={yFor(mark.wait) - 18}
            textAnchor="end"
            fontSize={30}
            fontWeight={700}
            fill={palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {mark.text}
          </text>
          <Label x={xFor(mark.u)} y={Y0 + 28} size={23} color={palette.textMuted}>
            {`${Math.round(mark.u * 100)}%`}
          </Label>
        </g>
      ))}

      <Label
        x={X0 + 18}
        y={TOP + 72}
        size={26}
        anchor="start"
        color={palette.danger}
        opacity={fadeIn(frame, at(51.5 - SCENE.queueing) + 20, 14)}
      >
        {'99% busy: 99x, far above this chart'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 14}
        lines={['"We are only at eighty percent" is a sentence worth arguing with.']}
        size={27}
        color={palette.text}
        opacity={fadeIn(frame, at(56 - SCENE.queueing), 16)}
      />
    </Stage>
  );
}

/**
 * Scene 5 — optimising anything but the constraint, priced.
 *
 * Both rows are on screen from the start; the second is an empty outline until
 * its cue, so the frame is composed throughout and the reveal fills a slot the
 * viewer has already been looking at. Revealing the row itself left two thirds
 * of the frame blank for the first six seconds.
 */
function SecondWorstScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const AFTER = at(68 - SCENE.second);
  const reveal = fadeIn(frame, AFTER, 16);
  const SCALE = 2.2;
  const X = 314;
  const BAR_H = 58;
  const top = stackTop(2, BAR_H, 56);

  const row = (y: number, appMs: number, label: string, fill: number) => (
    <g>
      <Label
        x={X - 26}
        y={y}
        size={22}
        anchor="end"
        color={palette.text}
        opacity={0.4 + 0.6 * fill}
      >
        {label}
      </Label>
      {(
        [
          [X, appMs * SCALE, palette.compute],
          [X + appMs * SCALE, 300 * SCALE, palette.data],
        ] as [number, number, string][]
      ).map(([x, width, colour]) => (
        <rect
          key={x}
          x={x}
          y={y - BAR_H / 2}
          width={width}
          height={BAR_H}
          rx={6}
          fill={colour}
          fillOpacity={0.9 * fill}
          stroke={colour}
          strokeWidth={2}
          strokeOpacity={0.3 + 0.4 * (1 - fill)}
          strokeDasharray={fill > 0.97 ? undefined : '10 8'}
        />
      ))}
      <text
        x={X + (appMs + 300) * SCALE + 20}
        y={y + 11}
        fontSize={32}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
        opacity={fill}
      >
        {`${appMs + 300} ms`}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Fixing the second-worst thing'}
      </Label>

      <g opacity={fadeIn(frame, 4, 12)}>
        <rect x={X} y={top - 76} width={32} height={18} rx={4} fill={palette.compute} />
        <Label x={X + 46} y={top - 67} size={22} anchor="start" color={palette.textMuted}>
          {'application'}
        </Label>
        <rect x={X + 210} y={top - 76} width={32} height={18} rx={4} fill={palette.data} />
        <Label x={X + 256} y={top - 67} size={22} anchor="start" color={palette.textMuted}>
          {'waiting on the database'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, 8, 14)}>{row(top + BAR_H / 2, 40, 'today', 1)}</g>
      <g opacity={fadeIn(frame, 16, 14)}>
        {row(top + BAR_H + 56 + BAR_H / 2, 20, 'app twice as fast', reveal)}
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 74}
        lines={
          reveal > 0.5
            ? ['A fortnight of work. Six percent.']
            : ['So what does making the application twice as fast buy you?']
        }
        size={reveal > 0.5 ? 36 : 28}
        color={reveal > 0.5 ? palette.danger : palette.textMuted}
        opacity={reveal > 0.5 ? fadeIn(frame, AFTER + 18, 14) : fadeIn(frame, 30, 14)}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 16}
        lines={['Capacity added anywhere except the constraint is capacity you cannot use.']}
        size={24}
        opacity={fadeIn(frame, AFTER + 30, 14)}
      />
    </Stage>
  );
}

/** Scene 5 — the thumb test: what can the system survive losing? */
function ThumbScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SURVIVES = 26;
  const FATAL = 62;
  const y = CONTENT.centreY + 4;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Cover each box in turn'}
      </Label>

      <Client
        x={170}
        y={y}
        width={160}
        height={116}
        label="clients"
        opacity={fadeIn(frame, 0, 10)}
      />
      <LoadBalancer
        x={440}
        y={y}
        width={170}
        height={120}
        label="gateway"
        opacity={fadeIn(frame, 2, 10)}
      />
      <Server
        x={750}
        y={y - 108}
        width={180}
        height={104}
        label="app 1"
        opacity={fadeIn(frame, 4, 10)}
        dimmed={frame >= SURVIVES}
        status={frame >= SURVIVES ? 'danger' : undefined}
      />
      <Server
        x={750}
        y={y + 108}
        width={180}
        height={104}
        label="app 2"
        opacity={fadeIn(frame, 6, 10)}
      />
      <Database
        x={1060}
        y={y}
        width={176}
        height={148}
        label="one database"
        opacity={fadeIn(frame, 8, 10)}
        color={frame >= FATAL ? palette.danger : palette.data}
        status={frame >= FATAL ? 'danger' : undefined}
        highlight={frame >= FATAL ? 0.4 + 0.6 * pulse(frame, 30) : 0}
      />

      <Arrow
        from={{ x: 258, y }}
        to={{ x: 347, y }}
        progress={fadeIn(frame, 6, 10)}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 528, y: y - 20 }}
        to={{ x: 652, y: y - 90 }}
        progress={fadeIn(frame, 8, 10)}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 528, y: y + 20 }}
        to={{ x: 652, y: y + 90 }}
        progress={fadeIn(frame, 8, 10)}
        color={palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 846, y: y - 90 }}
        to={{ x: 966, y: y - 24 }}
        progress={fadeIn(frame, 10, 10)}
        color={frame >= FATAL ? palette.danger : palette.border}
        width={2.5}
      />
      <Arrow
        from={{ x: 846, y: y + 90 }}
        to={{ x: 966, y: y + 24 }}
        progress={fadeIn(frame, 10, 10)}
        color={frame >= FATAL ? palette.danger : palette.border}
        width={2.5}
      />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 16}
        lines={
          frame >= FATAL
            ? ['Cover the database: nothing is served. That is the candidate.']
            : ['Cover app 1: requests are still served. Not the constraint.']
        }
        size={28}
        color={frame >= FATAL ? palette.danger : palette.ok}
        opacity={fadeIn(frame, frame >= FATAL ? FATAL : SURVIVES, 12)}
      />
    </Stage>
  );
}

/** Scene 6 — the question to leave every design review with. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['Which resource runs out first,', 'and at what number?']}
          size={50}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function SpottingTheBottleneck() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE.pipeline} durationInSeconds={19.6} name="pipeline">
        <PipelineScene />
      </Scene>
      <Scene from={SCENE.resources} durationInSeconds={18.5} name="resources">
        <ResourcesScene />
      </Scene>
      <Scene from={SCENE.configured} durationInSeconds={5.5} name="configured-limit">
        <ConfiguredLimitScene />
      </Scene>
      <Scene from={SCENE.queueing} durationInSeconds={16} name="queueing">
        <QueueingScene />
      </Scene>
      <Scene from={SCENE.second} durationInSeconds={11.5} name="second-worst">
        <SecondWorstScene />
      </Scene>
      <Scene from={SCENE.thumb} durationInSeconds={5.5} name="thumb-test">
        <ThumbScene />
      </Scene>
      <Scene from={SCENE.close} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
