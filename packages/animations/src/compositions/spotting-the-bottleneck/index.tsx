import { useCurrentFrame } from 'remotion';
import {
  Arrow,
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
import { FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Where Systems Break: Reading for Bottlenecks';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const SCENE = {
  pipeline: 2.4,
  resources: 22,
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

  const y = 286;
  const inLeg: Point[] = [
    { x: 216, y },
    { x: 404, y },
  ];
  const outLeg: Point[] = [
    { x: 742, y },
    { x: 968, y },
  ];

  /** A packet that loops the leg, so the two rates read as two rates. */
  const flow = (path: Point[], period: number, offset: number) =>
    packetTravel((frame + offset) % period, 0, period, path).point;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={100}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'THE NARROWEST POINT SETS THE PACE'}
      </Label>

      <Client x={160} y={y} label="clients" opacity={fadeIn(frame, 0, 12)} />
      <Server
        x={470}
        y={y}
        label="application"
        sublabel="can do 2,000 / s"
        opacity={fadeIn(frame, 4, 12)}
        status={frame >= IDLE ? 'ok' : undefined}
      />
      <Queue
        x={660}
        y={y}
        width={140}
        height={56}
        filled={backing ? filled : 0}
        label="waiting"
        opacity={fadeIn(frame, 8, 12)}
        highlight={backing ? 0.4 + 0.6 * pulse(frame, 32) : 0}
      />
      <Database
        x={1030}
        y={y}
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
        head={false}
      />
      <Arrow
        from={{ x: 536, y }}
        to={{ x: 584, y }}
        progress={fadeIn(frame, 14, 10)}
        color={palette.border}
        head={false}
      />
      <Arrow
        from={outLeg[0] as Point}
        to={outLeg[1] as Point}
        progress={fadeIn(frame, 18, 10)}
        color={palette.border}
        head={false}
      />

      {[0, 10, 20].map((offset) => (
        <Packet key={offset} at={flow(inLeg, 30, offset)} size={14} color={palette.packet} />
      ))}
      <Packet at={flow(outLeg, 110, 0)} size={14} color={palette.packet} />

      <Label
        x={310}
        y={238}
        size={22}
        color={palette.accent}
        opacity={fadeIn(frame, at(7 - SCENE.pipeline), 12)}
      >
        {'2,000 / s in'}
      </Label>
      <Label
        x={889}
        y={238}
        size={22}
        color={palette.danger}
        opacity={fadeIn(frame, at(7 - SCENE.pipeline), 12)}
      >
        {'500 / s out'}
      </Label>

      <Caption
        x={470}
        y={430}
        lines={['CPU at 12%.', 'Blocked, not resting.']}
        size={24}
        color={palette.warn}
        opacity={fadeIn(frame, IDLE, 14)}
      />
      <Caption
        x={WIDTH / 2}
        y={540}
        lines={[
          'The queue does not tell you what is broken.',
          'It tells you what the broken thing is in front of.',
        ]}
        size={25}
        color={palette.text}
        opacity={fadeIn(frame, BACKLOG + 20, 16)}
      />
    </Stage>
  );
}

const RESOURCES = [
  {
    id: 'cpu',
    title: 'CPU',
    note: ['requests wait for a core', 'instead of using one'],
    cue: 26.5,
  },
  {
    id: 'mem',
    title: 'MEMORY',
    note: ['no slope, just a cliff:', 'thrash, swap, killed'],
    cue: 30,
  },
  {
    id: 'disk',
    title: 'DISK I/O',
    note: ['two limits: operations', 'and bytes per second'],
    cue: 33.5,
  },
  { id: 'net', title: 'NETWORK', note: ['the link fills and', 'packets queue or drop'], cue: 37 },
];

/** Scene 2 — the four physical limits, then the configured one that hides. */
function ResourcesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const FIFTH = at(40.5 - SCENE.resources);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={112}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'FOUR THINGS RUN OUT'}
      </Label>

      {RESOURCES.map((resource, i) => {
        const start = at(resource.cue - SCENE.resources) - 14;
        const opacity = fadeIn(frame, start, 14);
        return (
          <g key={resource.id} opacity={opacity}>
            <rect
              x={68 + i * 292}
              y={172}
              width={252}
              height={156}
              rx={14}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={2}
            />
            <Label x={68 + i * 292 + 126} y={218} size={27} color={palette.accent}>
              {resource.title}
            </Label>
            <Caption x={68 + i * 292 + 126} y={264} lines={resource.note} size={21} />
          </g>
        );
      })}

      <g opacity={fadeIn(frame, FIFTH, 16)}>
        <rect
          x={214}
          y={382}
          width={852}
          height={150}
          rx={14}
          fill={withAlpha(palette.warn, 0.09)}
          stroke={palette.warn}
          strokeWidth={2.5}
        />
        <Label x={640} y={428} size={27} color={palette.warn}>
          {'AND A FIFTH: A NUMBER SOMEBODY CONFIGURED'}
        </Label>
        <Caption
          x={640}
          y={474}
          lines={[
            'Pool sizes, thread counts, file descriptors, rate limits, one lock.',
            'On no resource graph anywhere — which is why they are missed.',
          ]}
          size={22}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — waiting time against utilisation: u / (1 - u). */
function QueueingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const X0 = 140;
  const X1 = 1120;
  const Y0 = 500;
  const CAP = 20;
  const xFor = (u: number) => X0 + u * (X1 - X0);
  const yFor = (wait: number) => Y0 - Math.min(wait, CAP) * (320 / CAP);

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
        x={WIDTH / 2}
        y={104}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WAITING IS NOT LINEAR'}
      </Label>

      <g opacity={fadeIn(frame, 0, 12)}>
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={palette.border} strokeWidth={2} />
        <line x1={X0} y1={Y0} x2={X0} y2={168} stroke={palette.border} strokeWidth={2} />
        <Label x={(X0 + X1) / 2} y={Y0 + 40} size={22} color={palette.textMuted}>
          {'utilisation'}
        </Label>
        <Label x={X0 + 14} y={150} size={22} anchor="start" color={palette.textMuted}>
          {'wait, in service times'}
        </Label>
      </g>

      <path d={path} fill="none" stroke={palette.danger} strokeWidth={4} strokeLinecap="round" />

      {marks.map((mark) => (
        <g key={mark.text} opacity={fadeIn(frame, at(mark.cue - SCENE.queueing) + 6, 14)}>
          <circle cx={xFor(mark.u)} cy={yFor(mark.wait)} r={8} fill={palette.accent} />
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
            x={xFor(mark.u) - 16}
            y={yFor(mark.wait) - 16}
            textAnchor="end"
            fontSize={26}
            fontWeight={700}
            fill={palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {mark.text}
          </text>
          <Label x={xFor(mark.u)} y={Y0 + 26} size={21} color={palette.textMuted}>
            {`${Math.round(mark.u * 100)}%`}
          </Label>
        </g>
      ))}

      <g opacity={fadeIn(frame, at(51.5 - SCENE.queueing) + 20, 14)}>
        <Label x={X1 - 6} y={192} size={26} anchor="end" color={palette.danger}>
          {'99% busy: 99x, far above this chart'}
        </Label>
      </g>

      <Caption
        x={WIDTH / 2}
        y={576}
        lines={['"We are only at eighty percent" is a sentence worth arguing with.']}
        size={26}
        color={palette.text}
        opacity={fadeIn(frame, at(56 - SCENE.queueing), 16)}
      />
    </Stage>
  );
}

/** Scene 4 — optimising anything but the constraint, priced. */
function SecondWorstScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const AFTER = at(68 - SCENE.second);
  const SCALE = 2;
  const X = 300;

  const row = (y: number, appMs: number, label: string, opacity: number) => (
    <g opacity={opacity}>
      <Label x={X - 24} y={y} size={24} anchor="end" color={palette.text}>
        {label}
      </Label>
      <rect
        x={X}
        y={y - 22}
        width={appMs * SCALE}
        height={44}
        rx={5}
        fill={palette.compute}
        opacity={0.9}
      />
      <rect
        x={X + appMs * SCALE}
        y={y - 22}
        width={300 * SCALE}
        height={44}
        rx={5}
        fill={palette.data}
        opacity={0.9}
      />
      <text
        x={X + (appMs + 300) * SCALE + 18}
        y={y + 9}
        fontSize={28}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${appMs + 300} ms`}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={112}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'FIXING THE SECOND-WORST THING'}
      </Label>

      <g opacity={fadeIn(frame, 4, 12)}>
        <rect x={X} y={188} width={30} height={16} rx={3} fill={palette.compute} />
        <Label x={X + 42} y={196} size={21} anchor="start" color={palette.textMuted}>
          {'application'}
        </Label>
        <rect x={X + 176} y={188} width={30} height={16} rx={3} fill={palette.data} />
        <Label x={X + 218} y={196} size={21} anchor="start" color={palette.textMuted}>
          {'waiting on the database'}
        </Label>
      </g>

      {row(286, 40, 'today', fadeIn(frame, 8, 14))}
      {row(388, 20, 'app twice as fast', fadeIn(frame, AFTER, 14))}

      <Caption
        x={WIDTH / 2}
        y={492}
        lines={['A fortnight of work. Six percent.']}
        size={32}
        color={palette.danger}
        opacity={fadeIn(frame, AFTER + 18, 14)}
      />
      <Caption
        x={WIDTH / 2}
        y={548}
        lines={['Capacity added anywhere except the constraint is capacity you cannot use.']}
        size={23}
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

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={108}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'COVER EACH BOX IN TURN'}
      </Label>

      <Client x={156} y={306} label="clients" opacity={fadeIn(frame, 0, 10)} />
      <LoadBalancer x={396} y={306} label="gateway" opacity={fadeIn(frame, 2, 10)} />
      <Server
        x={672}
        y={212}
        label="app 1"
        opacity={fadeIn(frame, 4, 10)}
        dimmed={frame >= SURVIVES}
        status={frame >= SURVIVES ? 'danger' : undefined}
      />
      <Server x={672} y={400} label="app 2" opacity={fadeIn(frame, 6, 10)} />
      <Database
        x={962}
        y={306}
        label="one database"
        opacity={fadeIn(frame, 8, 10)}
        color={frame >= FATAL ? palette.danger : palette.data}
        status={frame >= FATAL ? 'danger' : undefined}
        highlight={frame >= FATAL ? 0.4 + 0.6 * pulse(frame, 30) : 0}
      />

      <Arrow
        from={{ x: 212, y: 306 }}
        to={{ x: 330, y: 306 }}
        progress={fadeIn(frame, 6, 10)}
        color={palette.border}
      />
      <Arrow
        from={{ x: 458, y: 290 }}
        to={{ x: 604, y: 224 }}
        progress={fadeIn(frame, 8, 10)}
        color={palette.border}
      />
      <Arrow
        from={{ x: 458, y: 322 }}
        to={{ x: 604, y: 390 }}
        progress={fadeIn(frame, 8, 10)}
        color={palette.border}
      />
      <Arrow
        from={{ x: 740, y: 224 }}
        to={{ x: 906, y: 290 }}
        progress={fadeIn(frame, 10, 10)}
        color={frame >= FATAL ? palette.danger : palette.border}
      />
      <Arrow
        from={{ x: 740, y: 390 }}
        to={{ x: 906, y: 322 }}
        progress={fadeIn(frame, 10, 10)}
        color={frame >= FATAL ? palette.danger : palette.border}
      />

      <Caption
        x={WIDTH / 2}
        y={534}
        lines={
          frame >= FATAL
            ? ['Cover the database: nothing is served. That is the candidate.']
            : ['Cover app 1: requests are still served. Not the constraint.']
        }
        size={27}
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

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={238} size={FONT.heading} color={palette.accent}>
          {'THE QUESTION TO ASK'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={306}
          lines={['Which resource runs out first,', 'and at what number?']}
          size={44}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={410}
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

export default function SpottingTheBottleneck() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE.pipeline} durationInSeconds={19.6} name="pipeline">
        <PipelineScene />
      </Scene>
      <Scene from={SCENE.resources} durationInSeconds={24} name="resources">
        <ResourcesScene />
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
