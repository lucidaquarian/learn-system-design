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
  Packet,
  Queue,
  Region,
  Server,
  Stage,
  fadeIn,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  type NodeProps,
  type Point,
} from '@course/diagram-kit';
import type { ComponentType } from 'react';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'The Visual Vocabulary of This Course';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Cue times are written in absolute seconds; scenes are frame-local. */
const at = (seconds: number) => Math.round(seconds * FPS);

/**
 * The seven roles, in the order the narration names them. `cue` is the absolute
 * second its line starts, so a shape's entrance and its caption cannot drift
 * apart: both read from the same number.
 */
const VOCABULARY: {
  id: string;
  Shape: ComponentType<NodeProps>;
  kind: 'client' | 'compute' | 'data' | 'cache' | 'queue' | 'route' | 'edge';
  name: string;
  note: string;
  cue: number;
}[] = [
  {
    id: 'client',
    Shape: Client,
    kind: 'client',
    name: 'CLIENT',
    note: 'starts a request',
    cue: 7.0,
  },
  {
    id: 'compute',
    Shape: Server,
    kind: 'compute',
    name: 'COMPUTE',
    note: 'runs your code',
    cue: 10.5,
  },
  {
    id: 'data',
    Shape: Database,
    kind: 'data',
    name: 'DATA',
    note: 'the source of truth',
    cue: 13.5,
  },
  { id: 'cache', Shape: Cache, kind: 'cache', name: 'CACHE', note: 'fast, losable', cue: 16.5 },
  { id: 'queue', Shape: Queue, kind: 'queue', name: 'QUEUE', note: 'hand off, move on', cue: 19.5 },
  {
    id: 'route',
    Shape: LoadBalancer,
    kind: 'route',
    name: 'ROUTING',
    note: 'picks the next hop',
    cue: 22.5,
  },
  {
    id: 'edge',
    Shape: Cache,
    kind: 'edge',
    name: 'EDGE',
    note: 'a colour, not a shape',
    cue: 26.0,
  },
];

/** Four across, then three centred beneath them. */
const cellFor = (index: number): Point =>
  index < 4 ? { x: 230 + index * 273, y: 236 } : { x: 367 + (index - 4) * 273, y: 456 };

const SCENE_START = { vocab: 2.4, arrows: 29, zone: 45, trust: 56, gaps: 62, close: 72 } as const;

/** Scene 1 — the whole vocabulary, one role per narration line. */
function VocabularyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={92}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'ROLE, NOT PRODUCT'}
      </Label>

      {VOCABULARY.map((entry, i) => {
        const { x, y } = cellFor(i);
        const start = at(entry.cue - SCENE_START.vocab) - 8;
        const opacity = fadeIn(frame, start, 14);
        const next = VOCABULARY[i + 1];
        const speaking =
          frame >= start && (next ? frame < at(next.cue - SCENE_START.vocab) - 8 : true);
        const { Shape } = entry;
        return (
          <Shape
            key={entry.id}
            x={x}
            y={y}
            label={entry.name}
            sublabel={entry.note}
            color={palette[entry.kind]}
            opacity={opacity}
            highlight={speaking ? 0.5 + 0.5 * pulse(frame, 34) : 0}
          />
        );
      })}
    </Stage>
  );
}

/** Scene 2 — an arrow is a call. Direction is who asks, and who depends. */
function ArrowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ASK = at(34 - SCENE_START.arrows);
  const BREAK = at(39.5 - SCENE_START.arrows);
  const broken = frame >= BREAK;

  const app: Point = { x: 340, y: 262 };
  const db: Point = { x: 900, y: 262 };
  const lane: Point[] = [
    { x: app.x + 72, y: app.y },
    { x: db.x - 66, y: db.y },
  ];

  const request = packetTravel(frame, ASK, 34, lane);
  const response = packetTravel(frame, ASK + 42, 40, [lane[1] as Point, lane[0] as Point]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={92}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'AN ARROW IS A CALL'}
      </Label>

      <Server
        x={app.x}
        y={app.y}
        label="application"
        opacity={fadeIn(frame, 2, 12)}
        status={broken ? 'danger' : undefined}
        highlight={broken ? 1 : 0}
        color={broken ? palette.danger : palette.compute}
      />
      <Database
        x={db.x}
        y={db.y}
        label="database"
        opacity={fadeIn(frame, 8, 12)}
        status={broken ? 'danger' : undefined}
        highlight={broken ? 1 : 0}
        color={broken ? palette.danger : palette.data}
      />
      <Arrow
        from={lane[0] as Point}
        to={lane[1] as Point}
        progress={fadeIn(frame, 16, 20)}
        color={broken ? palette.danger : palette.textMuted}
        width={broken ? 3 : 2}
      />

      {request.visible ? (
        <Packet at={request.point} size={16} color={palette.packet} label="ask" trail={18} />
      ) : null}
      {response.visible ? (
        <Packet
          at={response.point}
          size={16}
          color={palette.data}
          label="rows"
          trail={18}
          heading={180}
        />
      ) : null}

      {broken ? (
        <Caption
          x={WIDTH / 2}
          y={440}
          lines={[
            'The database is down, so the application is down.',
            'Reverse the arrow and you get the blast radius backwards.',
          ]}
          size={26}
          color={palette.danger}
          opacity={fadeIn(frame, BREAK, 14)}
        />
      ) : (
        <Caption
          x={WIDTH / 2}
          y={440}
          lines={[
            'The application asks. The rows come back the other way.',
            'The arrow points at the database either way.',
          ]}
          size={26}
          color={palette.textMuted}
          opacity={fadeIn(frame, ASK - 10, 14)}
        />
      )}
    </Stage>
  );
}

/** Scene 3 — a dashed boundary is a failure domain. */
function FailureDomainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FAILS = at(50.5 - SCENE_START.zone);
  const failing = frame >= FAILS;
  const boundary = failing ? palette.danger : palette.textMuted;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={92}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WHAT FAILS TOGETHER?'}
      </Label>

      <Region
        x={340}
        y={164}
        width={600}
        height={300}
        label="availability zone a"
        color={boundary}
        opacity={fadeIn(frame, 2, 14)}
      />

      {[0, 1].map((i) => (
        <Database
          key={i}
          x={490 + i * 300}
          y={320}
          label={`replica ${i + 1}`}
          opacity={fadeIn(frame, 10 + stagger(i, 6), 12)}
          status={failing ? 'danger' : 'ok'}
          color={failing ? palette.danger : palette.data}
          highlight={failing ? 0.4 + 0.6 * pulse(frame, 30) : 0}
        />
      ))}

      <Caption
        x={WIDTH / 2}
        y={516}
        lines={
          failing
            ? [
                'One power event. Both copies at once.',
                'Two replicas are only as independent as the box around them.',
              ]
            : ['Dashed means a grouping you decided on:', 'a zone, a tenant, a team.']
        }
        size={26}
        color={failing ? palette.danger : palette.textMuted}
        opacity={fadeIn(frame, failing ? FAILS : 18, 14)}
      />
    </Stage>
  );
}

/** Scene 4 — the trust boundary, and what every crossing owes. */
function TrustBoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const LINE_X = 492;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={LINE_X}
        y={126}
        size={FONT.heading}
        color={palette.warn}
        opacity={fadeIn(frame, 4, 12)}
      >
        {'TRUST BOUNDARY'}
      </Label>
      <line
        x1={LINE_X}
        y1={150}
        x2={LINE_X}
        y2={498}
        stroke={palette.warn}
        strokeWidth={2.5}
        strokeDasharray="10 9"
        opacity={fadeIn(frame, 4, 14)}
      />

      <Client
        x={226}
        y={336}
        label="a caller"
        sublabel="claims to be a user"
        opacity={fadeIn(frame, 0, 12)}
      />

      <Region
        x={566}
        y={196}
        width={574}
        height={280}
        label="your network"
        color={palette.route}
        solid
        opacity={fadeIn(frame, 10, 14)}
      />
      <LoadBalancer x={712} y={336} label="gateway" opacity={fadeIn(frame, 14, 12)} />
      <Server x={990} y={336} label="service" opacity={fadeIn(frame, 20, 12)} />

      <Arrow
        from={{ x: 286, y: 336 }}
        to={{ x: 648, y: 336 }}
        progress={fadeIn(frame, 22, 22)}
        color={palette.warn}
        width={2.4}
      />
      <Arrow
        from={{ x: 774, y: 336 }}
        to={{ x: 922, y: 336 }}
        progress={fadeIn(frame, 34, 14)}
        color={palette.textMuted}
      />

      <Caption
        x={WIDTH / 2}
        y={556}
        lines={['Every crossing: authenticate, authorise, validate, rate-limit.']}
        size={26}
        color={palette.warn}
        opacity={fadeIn(frame, 40, 14)}
      />
    </Stage>
  );
}

/** Scene 5 — the four questions a picture cannot answer. */
function GapsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const questions: { text: string; x: number; y: number }[] = [
    { text: 'how many of these?', x: 570, y: 212 },
    { text: 'how long does this take?', x: 412, y: 404 },
    { text: 'what if it never answers?', x: 726, y: 404 },
    { text: 'what does all of it cost?', x: WIDTH / 2, y: 474 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={120}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WHAT THE PICTURE DOES NOT SAY'}
      </Label>

      <Client x={290} y={302} label="client" opacity={fadeIn(frame, 0, 10)} />
      <Server x={570} y={302} label="service" opacity={fadeIn(frame, 3, 10)} />
      <Database x={860} y={302} label="database" opacity={fadeIn(frame, 6, 10)} />
      <Arrow
        from={{ x: 348, y: 302 }}
        to={{ x: 502, y: 302 }}
        progress={fadeIn(frame, 6, 12)}
        color={palette.textMuted}
      />
      <Arrow
        from={{ x: 638, y: 302 }}
        to={{ x: 800, y: 302 }}
        progress={fadeIn(frame, 12, 12)}
        color={palette.textMuted}
      />

      {questions.map((q, i) => (
        <Label
          key={q.text}
          x={q.x}
          y={q.y}
          size={25}
          weight={600}
          color={palette.warn}
          opacity={fadeIn(frame, 24 + stagger(i, 14), 12)}
        >
          {q.text}
        </Label>
      ))}

      <Caption
        x={WIDTH / 2}
        y={556}
        lines={['The omissions are what make the picture readable.']}
        size={22}
        opacity={fadeIn(frame, 84, 14)}
      />
    </Stage>
  );
}

/** Scene 6 — the reading order to carry into every diagram after this. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={238} size={FONT.heading} color={palette.accent}>
          {'READ IT IN FOUR PASSES'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={308}
          lines={['Boxes. Arrows. Boundaries.', 'Then what is missing.']}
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

export default function BoxesAndArrows() {
  return (
    <LessonVideo title={title} eyebrow="Reading a Diagram" cues={cues}>
      <Scene from={SCENE_START.vocab} durationInSeconds={26.6} name="vocabulary">
        <VocabularyScene />
      </Scene>

      <Scene from={SCENE_START.arrows} durationInSeconds={16} name="arrows">
        <ArrowScene />
      </Scene>

      <Scene from={SCENE_START.zone} durationInSeconds={11} name="failure-domain">
        <FailureDomainScene />
      </Scene>

      <Scene from={SCENE_START.trust} durationInSeconds={6} name="trust-boundary">
        <TrustBoundaryScene />
      </Scene>

      <Scene from={SCENE_START.gaps} durationInSeconds={10} name="gaps">
        <GapsScene />
      </Scene>

      <Scene from={SCENE_START.close} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
