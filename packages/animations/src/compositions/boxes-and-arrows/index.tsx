import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'The Visual Vocabulary of This Course';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Cue times are written in absolute seconds; scenes are frame-local. */
const at = (seconds: number) => Math.round(seconds * FPS);

/** Every scene puts its heading here, just inside the content area. */
const HEADING_Y = CONTENT.top + 30;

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
  width: number;
  height: number;
}[] = [
  {
    id: 'client',
    Shape: Client,
    kind: 'client',
    name: 'CLIENT',
    note: 'starts a request',
    cue: 7.0,
    width: 164,
    height: 118,
  },
  {
    id: 'compute',
    Shape: Server,
    kind: 'compute',
    name: 'COMPUTE',
    note: 'runs your code',
    cue: 10.5,
    width: 188,
    height: 112,
  },
  {
    id: 'data',
    Shape: Database,
    kind: 'data',
    name: 'DATA',
    note: 'the source of truth',
    cue: 13.5,
    width: 164,
    height: 132,
  },
  {
    id: 'cache',
    Shape: Cache,
    kind: 'cache',
    name: 'CACHE',
    note: 'fast, losable',
    cue: 16.5,
    width: 168,
    height: 112,
  },
  {
    id: 'queue',
    Shape: Queue,
    kind: 'queue',
    name: 'QUEUE',
    note: 'hand off, move on',
    cue: 19.5,
    width: 220,
    height: 94,
  },
  {
    id: 'route',
    Shape: LoadBalancer,
    kind: 'route',
    name: 'ROUTING',
    note: 'picks the next hop',
    cue: 22.5,
    width: 182,
    height: 124,
  },
  {
    id: 'edge',
    Shape: Cache,
    kind: 'edge',
    name: 'EDGE',
    note: 'a colour, not a shape',
    cue: 26.0,
    width: 168,
    height: 112,
  },
];

/** Four across, then three centred beneath them, both rows sharing a centre. */
const ROW_Y = [CONTENT.centreY - 106, CONTENT.centreY + 132];
const cellFor = (index: number): Point =>
  index < 4
    ? { x: 208 + index * 288, y: ROW_Y[0] as number }
    : { x: 352 + (index - 4) * 288, y: ROW_Y[1] as number };

const SCENE_START = { vocab: 2.4, arrows: 29, zone: 45, trust: 56, gaps: 62, close: 72 } as const;

/** Scene 1 — the whole vocabulary, one role per narration line. */
function VocabularyScene() {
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
        {'ROLE, NOT PRODUCT'}
      </Label>

      {VOCABULARY.map((entry, i) => {
        const { x, y } = cellFor(i);
        // Every role is on screen within the first second and stays: gating a
        // shape's entrance on its narration cue left five sixths of the frame
        // empty for the first twenty seconds. The cue drives the focus ring
        // instead, so the grid is complete and the eye is still led through it.
        const opacity = fadeIn(frame, 4 + stagger(i, 7), 14);
        const spoken = at(entry.cue - SCENE_START.vocab) - 8;
        const next = VOCABULARY[i + 1];
        const speaking =
          frame >= spoken && (next ? frame < at(next.cue - SCENE_START.vocab) - 8 : true);
        const { Shape } = entry;
        return (
          <Shape
            key={entry.id}
            x={x}
            y={y}
            width={entry.width}
            height={entry.height}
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

  const y = CONTENT.centreY + 6;
  const app: Point = { x: 336, y };
  const db: Point = { x: 950, y };
  const lane: Point[] = [
    { x: app.x + 148, y },
    { x: db.x - 128, y },
  ];

  const request = packetTravel(frame, ASK, 34, lane);
  const response = packetTravel(frame, ASK + 42, 40, [lane[1] as Point, lane[0] as Point]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'AN ARROW IS A CALL'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={HEADING_Y + 46}
        lines={['Direction shows who starts the conversation.']}
        size={25}
        opacity={fadeIn(frame, 6, 12)}
      />

      <Server
        x={app.x}
        y={y}
        width={270}
        height={160}
        label="application"
        opacity={fadeIn(frame, 2, 12)}
        status={broken ? 'danger' : undefined}
        highlight={broken ? 1 : 0}
        color={broken ? palette.danger : palette.compute}
      />
      <Database
        x={db.x}
        y={y}
        width={230}
        height={180}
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
        width={broken ? 3.5 : 2.5}
      />

      {request.visible ? (
        <Packet at={request.point} size={20} color={palette.packet} label="ask" trail={22} />
      ) : null}
      {response.visible ? (
        <Packet
          at={response.point}
          size={20}
          color={palette.data}
          label="rows"
          trail={22}
          heading={180}
        />
      ) : null}

      {broken ? (
        <Caption
          x={CONTENT.centreX}
          y={CONTENT.bottom - 62}
          lines={[
            'The database is down, so the application is down.',
            'Reverse the arrow and you get the blast radius backwards.',
          ]}
          size={28}
          color={palette.danger}
          opacity={fadeIn(frame, BREAK, 14)}
        />
      ) : (
        <Caption
          x={CONTENT.centreX}
          y={CONTENT.bottom - 62}
          lines={[
            'The application asks. The rows come back the other way.',
            'The arrow points at the database either way.',
          ]}
          size={28}
          color={palette.textMuted}
          opacity={fadeIn(frame, 22, 14)}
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

  const zoneTop = 148;
  const zoneHeight = 344;
  const dbY = zoneTop + 194;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={HEADING_Y}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'WHAT FAILS TOGETHER?'}
      </Label>

      <Region
        x={240}
        y={zoneTop}
        width={800}
        height={zoneHeight}
        label="availability zone a"
        color={boundary}
        opacity={fadeIn(frame, 2, 14)}
      />

      {[0, 1].map((i) => (
        <Database
          key={i}
          x={440 + i * 400}
          y={dbY}
          width={180}
          height={156}
          label={`replica ${i + 1}`}
          opacity={fadeIn(frame, 10 + stagger(i, 6), 12)}
          status={failing ? 'danger' : 'ok'}
          color={failing ? palette.danger : palette.data}
          highlight={failing ? 0.4 + 0.6 * pulse(frame, 30) : 0}
        />
      ))}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 56}
        lines={
          failing
            ? [
                'One power event. Both copies at once.',
                'Two replicas are only as independent as the box around them.',
              ]
            : ['Dashed means a grouping you decided on:', 'a zone, a tenant, a team.']
        }
        size={27}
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
  const LINE_X = 500;
  const y = CONTENT.centreY + 12;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={LINE_X}
        y={HEADING_Y + 4}
        size={26}
        color={palette.warn}
        opacity={fadeIn(frame, 4, 12)}
      >
        {'TRUST BOUNDARY'}
      </Label>
      <line
        x1={LINE_X}
        y1={CONTENT.top + 60}
        x2={LINE_X}
        y2={CONTENT.bottom - 86}
        stroke={palette.warn}
        strokeWidth={3}
        strokeDasharray="12 10"
        opacity={fadeIn(frame, 4, 14)}
      />

      <Client
        x={210}
        y={y}
        width={190}
        height={140}
        label="a caller"
        sublabel="claims to be a user"
        opacity={fadeIn(frame, 0, 12)}
      />

      <Region
        x={580}
        y={y - 146}
        width={600}
        height={310}
        label="your network"
        color={palette.route}
        solid
        opacity={fadeIn(frame, 10, 14)}
      />
      <LoadBalancer
        x={740}
        y={y}
        width={170}
        height={120}
        label="gateway"
        opacity={fadeIn(frame, 14, 12)}
      />
      <Server
        x={1010}
        y={y}
        width={180}
        height={110}
        label="service"
        opacity={fadeIn(frame, 20, 12)}
      />

      <Arrow
        from={{ x: 313, y }}
        to={{ x: 647, y }}
        progress={fadeIn(frame, 22, 22)}
        color={palette.warn}
        width={3}
      />
      <Arrow
        from={{ x: 833, y }}
        to={{ x: 912, y }}
        progress={fadeIn(frame, 34, 14)}
        color={palette.textMuted}
      />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 26}
        lines={['Every crossing: authenticate, authorise, validate, rate-limit.']}
        size={28}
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

  const chainY = CONTENT.centreY - 24;
  // The three questions below the diagram are stacked rather than set side by
  // side: at this size two of them met in the middle of the frame.
  const questions: { text: string; x: number; y: number }[] = [
    { text: 'how many of these?', x: 620, y: chainY - 128 },
    { text: 'how long does this take?', x: CONTENT.centreX, y: chainY + 124 },
    { text: 'what if it never answers?', x: CONTENT.centreX, y: chainY + 174 },
    { text: 'what does all of it cost?', x: CONTENT.centreX, y: chainY + 224 },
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
        {'WHAT THE PICTURE DOES NOT SAY'}
      </Label>

      <Client
        x={250}
        y={chainY}
        width={152}
        height={110}
        label="client"
        opacity={fadeIn(frame, 0, 10)}
      />
      <Server
        x={620}
        y={chainY}
        width={168}
        height={102}
        label="service"
        opacity={fadeIn(frame, 3, 10)}
      />
      <Database
        x={980}
        y={chainY}
        width={148}
        height={122}
        label="database"
        opacity={fadeIn(frame, 6, 10)}
      />
      <Arrow
        from={{ x: 334, y: chainY }}
        to={{ x: 528, y: chainY }}
        progress={fadeIn(frame, 6, 12)}
        color={palette.textMuted}
        width={2.5}
      />
      <Arrow
        from={{ x: 712, y: chainY }}
        to={{ x: 898, y: chainY }}
        progress={fadeIn(frame, 12, 12)}
        color={palette.textMuted}
        width={2.5}
      />

      {questions.map((q, i) => (
        <Label
          key={q.text}
          x={q.x}
          y={q.y}
          size={27}
          weight={600}
          color={palette.warn}
          opacity={fadeIn(frame, 24 + stagger(i, 14), 12)}
        >
          {q.text}
        </Label>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 18}
        lines={['The omissions are what make the picture readable.']}
        size={23}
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
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'READ IT IN FOUR PASSES'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['Boxes. Arrows. Boundaries.', 'Then what is missing.']}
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
