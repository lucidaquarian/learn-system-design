import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Queue,
  Region,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  packetTravel,
  progress,
  pulse,
  usePalette,
  withAlpha,
  type NodeKind,
  type NodeProps,
  type Point,
} from '@course/diagram-kit';
import type { ComponentType } from 'react';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'The Visual Vocabulary of This Course';
export const durationInFrames = narrationDuration(cues);
export { cues };

/*
 * Layout
 * ------
 * Every scene fills the same three bands, all measured from CONTENT so the
 * frame is never laid out in its top third:
 *
 *   rail   CONTENT.top        the four reading passes, current one lit
 *   body   CONTENT.top + 72   the diagram, edge to edge
 *   band   CONTENT.bottom-84  readout and note for the beat being spoken
 *
 * Nothing fades in at a scene's frame 0 (D-029): scenes cut, and a scene that
 * is still assembling itself is the defect this composition was rebuilt to
 * remove. Beats move emphasis over a set that is already complete — the three
 * patterns in CLAUDE.md, never one element per narration cue.
 */
const RAIL = { top: CONTENT.top, height: 24 } as const;
const HEADING_Y = CONTENT.top + 48;
const BAND = { height: 84, top: CONTENT.bottom - 84 } as const;
const BODY = {
  top: CONTENT.top + 72,
  bottom: CONTENT.bottom - BAND.height - 16,
  get centreY() {
    return (this.top + this.bottom) / 2;
  },
};

/** `count` equal columns spanning the content area, left to right. */
function column(index: number, count: number, gap = 10) {
  const width = (CONTENT.right - CONTENT.left - gap * (count - 1)) / count;
  const x = CONTENT.left + index * (width + gap);
  return { x, width, centreX: x + width / 2 };
}

/** Index of the latest beat reached, with beats in scene-local seconds. */
const beatAt = (frame: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (frame >= at * FPS ? i : best), 0);

/** Emphasis held from the scene's first frame, taking the foreground on its cue. */
const held = (frame: number, cue: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, cue * FPS, rest, duration);

/** The ring's handover: 8 frames of it, 6 of them before the cue. */
const RING_RAMP = 8;
const RING_LEAD = 6;

/**
 * A focus ring that comes on at `from` and, if given, leaves again by `until`.
 *
 * One card's `until` is the next card's `from`, so both ramps run over the same
 * window and the handover is a crossfade: the pair sums to 1 at every frame and
 * one of the two is always at half ring or better. Butting the ramps end to end
 * instead — the outgoing one finishing on the exact frame the incoming one
 * started — left a frame between every pair with no card ringed at all, and that
 * frame was the one the readout flipped on: at 13.5s it read "purple = data"
 * over seven cards in plain border grey.
 *
 * The lead and the ramp are short on purpose, because the other way to get this
 * wrong is to have the frame disagree with the voice. Six frames of lead put the
 * incoming ring at 88% on the cue itself and the outgoing at 12%, and the two
 * cross two frames — under a tenth of a second — before it. Longer ramps looked
 * smoother and left the next card plainly the brightest thing on screen while
 * the readout and the caption still named the last one.
 */
function focus(frame: number, from: number, until?: number): number {
  const on = progress(frame, from * FPS - RING_LEAD, RING_RAMP, easeInOut);
  const off =
    until === undefined ? 0 : progress(frame, until * FPS - RING_LEAD, RING_RAMP, easeInOut);
  return Math.max(0, on - off);
}

/* ------------------------------------------------------------------ chrome */

/**
 * The lesson's spine: "name the boxes, follow the arrows, look for the
 * boundaries, ask what is missing". Every scene is one of those passes, so the
 * rail says where the viewer is and the closing card pays it off. Drawn
 * complete from frame 0 with the current pass lit — focus ring over a complete
 * set, at the scale of the whole lesson.
 */
const PASSES = ['Boxes', 'Arrows', 'Boundaries', 'What is missing'] as const;

function PassRail({ active }: { active: number }) {
  const palette = usePalette();
  return (
    <g>
      {PASSES.map((pass, i) => {
        const { x, width, centreX } = column(i, PASSES.length, 12);
        const on = i === active;
        return (
          <g key={pass}>
            <rect
              x={x}
              y={RAIL.top}
              width={width}
              height={RAIL.height}
              rx={6}
              fill={on ? withAlpha(palette.accent, 0.16) : palette.surface}
              stroke={on ? palette.accent : palette.border}
              strokeWidth={1.4}
            />
            {/* 24 characters at 14px is the ceiling inside one rail segment. */}
            <Label
              x={centreX}
              y={RAIL.top + RAIL.height / 2}
              size={14}
              weight={on ? 700 : 500}
              color={on ? palette.accent : palette.textMuted}
            >
              {`${i + 1}. ${pass}`}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

function SceneHeading({ children }: { children: string }) {
  const palette = usePalette();
  return (
    <Label x={CONTENT.centreX} y={HEADING_Y} size={22} color={palette.textMuted}>
      {children}
    </Label>
  );
}

/**
 * The beat's claim, spelled out: a readout on the left and the two lines that
 * earn it on the right. It never repeats the caption underneath it — the
 * caption says what is being said, the band says what follows from it.
 */
function ReadoutBand({
  readout,
  note,
  tone,
}: {
  readout: string;
  note: readonly [string, string];
  tone: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND.top}
        width={CONTENT.right - CONTENT.left}
        height={BAND.height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={CONTENT.left + 1}
        y={BAND.top + 12}
        width={4}
        height={BAND.height - 24}
        rx={2}
        fill={tone}
      />
      {/* 30 characters at 22px mono is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={BAND.top + 50}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      {/* 52 characters at 16px is the ceiling before the readout's column. */}
      <Caption
        x={CONTENT.right - 22}
        y={BAND.top + 30}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

interface Beat {
  /** Scene-local seconds. */
  at: number;
  readout: string;
  note: [string, string];
}

/* ----------------------------------------------------------------- scene 1
 * The seven roles, as seven cards tiling the content area. All seven are drawn
 * at frame 0 — the narration names them one at a time, and the ring is what
 * moves. Gating each shape on its own cue is what left this frame five sixths
 * empty for the first twenty seconds.
 */
interface RoleCard {
  id: string;
  name: string;
  role: string;
  example: string;
  kind: NodeKind;
  /** Scene-local second the narration names this colour. */
  cue: number;
  readout: string;
  note: [string, string];
  shapes: { Shape: ComponentType<NodeProps>; width: number; height: number; dx?: number }[];
}

const ROLES: RoleCard[] = [
  {
    id: 'client',
    name: 'Client',
    role: 'starts a request',
    example: 'browser, phone, another service',
    kind: 'client',
    cue: 4.6,
    readout: 'blue = client',
    note: [
      'Whatever opens the connection and asks for',
      'something. A service calling a service is one too.',
    ],
    shapes: [{ Shape: Client, width: 168, height: 88 }],
  },
  {
    id: 'compute',
    name: 'Compute',
    role: 'runs your code',
    example: 'API server, worker, cron job',
    kind: 'compute',
    cue: 8.1,
    readout: 'green = compute',
    note: [
      'Restart it and nothing of value is lost.',
      'Whatever it must keep lives in one of the other six.',
    ],
    shapes: [{ Shape: Server, width: 178, height: 86 }],
  },
  {
    id: 'data',
    name: 'Data',
    role: 'the source of truth',
    example: 'Postgres, S3, the Kafka log',
    kind: 'data',
    cue: 11.1,
    readout: 'purple = data',
    note: [
      'If losing it loses the business, it is purple.',
      'It survives a restart, a deploy and a bad night.',
    ],
    shapes: [{ Shape: Database, width: 132, height: 104 }],
  },
  {
    id: 'cache',
    name: 'Cache',
    role: 'fast, and losable',
    example: 'Redis, Memcached, a local map',
    kind: 'cache',
    cue: 14.1,
    readout: 'amber = cache',
    note: [
      'A miss costs latency, never correctness.',
      'If losing it loses data, it is purple, not amber.',
    ],
    shapes: [{ Shape: Cache, width: 150, height: 88 }],
  },
  {
    id: 'queue',
    name: 'Queue',
    role: 'hand off, move on',
    example: 'Kafka, SQS, an outbox table',
    kind: 'queue',
    cue: 17.1,
    readout: 'teal = queue',
    note: ['Asynchronous is drawn as its own box in the path,', 'never as a style of line.'],
    shapes: [{ Shape: Queue, width: 240, height: 78 }],
  },
  {
    id: 'route',
    name: 'Routing',
    role: 'picks the next hop',
    example: 'load balancer, API gateway',
    kind: 'route',
    cue: 20.1,
    readout: 'indigo = routing',
    note: [
      'A reverse proxy and a mesh sidecar are the same',
      'move: something in the path choosing where next.',
    ],
    shapes: [{ Shape: LoadBalancer, width: 168, height: 96 }],
  },
  {
    id: 'edge',
    name: 'Edge',
    role: 'close to the user',
    example: 'CDN node, edge worker',
    kind: 'edge',
    cue: 23.6,
    readout: 'pink = edge',
    note: [
      'Pink says where it runs, not what it is.',
      'It goes on whichever shape fits — either of these.',
    ],
    shapes: [
      { Shape: Cache, width: 140, height: 80, dx: -95 },
      { Shape: Server, width: 140, height: 80, dx: 95 },
    ],
  },
];

const VOCAB_OPENING: Beat = {
  at: 0,
  readout: '7 roles, 7 colours',
  note: [
    'Shape and colour say the same thing twice, so the',
    'picture still reads printed in black and white.',
  ],
};

function RoleCardView({ role, index, ring }: { role: RoleCard; index: number; ring: number }) {
  const palette = usePalette();
  const tone = palette[role.kind];
  const topRow = index < 4;
  const { x, width, centreX } = topRow ? column(index, 4) : column(index - 4, 3);
  const y = topRow ? BODY.top : BODY.top + 194;
  const height = topRow ? 184 : BODY.bottom - (BODY.top + 194);
  const shapeY = y + 58;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill={withAlpha(tone, 0.08)}
        stroke={tone}
        strokeWidth={2}
        opacity={ring}
      />
      {role.shapes.map((shape, i) => {
        const { Shape } = shape;
        return (
          <Shape
            key={i}
            x={centreX + (shape.dx ?? 0)}
            y={shapeY}
            width={shape.width}
            height={shape.height}
            color={tone}
            opacity={0.86 + 0.14 * ring}
          />
        );
      })}
      <Label x={centreX} y={y + height - 60} size={19} weight={650} color={palette.text}>
        {role.name}
      </Label>
      {/* 31 characters at 13px is the ceiling inside the narrower top-row card. */}
      <Label x={centreX} y={y + height - 36} size={15} color={palette.textMuted}>
        {role.role}
      </Label>
      <Label x={centreX} y={y + height - 14} size={13} color={tone} opacity={0.92}>
        {role.example}
      </Label>
    </g>
  );
}

function VocabularyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beats = [VOCAB_OPENING.at, ...ROLES.map((role) => role.cue)];
  const index = beatAt(frame, beats);
  const spoken = index === 0 ? null : ROLES[index - 1];
  const band = spoken
    ? { readout: spoken.readout, note: spoken.note, tone: palette[spoken.kind] }
    : { readout: VOCAB_OPENING.readout, note: VOCAB_OPENING.note, tone: palette.accent };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <PassRail active={0} />
      <SceneHeading>{'Role, not product'}</SceneHeading>

      {ROLES.map((role, i) => (
        <RoleCardView
          key={role.id}
          role={role}
          index={i}
          ring={focus(frame, role.cue, ROLES[i + 1]?.cue)}
        />
      ))}

      <ReadoutBand readout={band.readout} note={band.note} tone={band.tone} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2
 * One call, three beats: who starts it, which way the data moves, and what the
 * direction costs when the callee dies. One diagram, drawn whole at frame 0;
 * the beats move through it rather than building it.
 */
const ARROW_BEATS: Beat[] = [
  {
    at: 0,
    readout: 'who starts it',
    note: [
      'An arrow leaves the caller and lands on the',
      'thing it calls. Nothing else is claimed.',
    ],
  },
  {
    at: 5,
    readout: 'a call, not a pipe',
    note: [
      'The arrow does not show which way the data',
      'moves. Every byte you want travels back.',
    ],
  },
  {
    at: 10.5,
    readout: 'direction is dependency',
    note: ['Read the arrow backwards and the blast radius', 'comes out exactly inverted.'],
  },
];

function ArrowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ASK = 5 * FPS;
  const BREAK = 10.5 * FPS;
  const dbDown = frame >= BREAK;
  const arrowDown = frame >= BREAK + 9;
  const appDown = frame >= BREAK + 18;

  // Above the body's centre line: the dependency bracket takes the space below.
  const axis = BODY.centreY - 34;
  const app: Point = { x: CONTENT.left + 174, y: axis };
  const db: Point = { x: CONTENT.right - 170, y: axis };
  // One height for both boxes, so the two danger halos end on the same line and
  // the labels under them share a baseline. The labels are drawn here rather
  // than handed to the primitives: a Database puts its own label at h/2 + 18,
  // which is inside its h/2 + 8 halo — the halo's lower edge and the label's
  // ascenders landed on the same pixel row — and 5px below where a Server of
  // the same height puts its own.
  const BOX_H = 215;
  const nameY = axis + BOX_H / 2 + 20;
  const roleY = nameY + 19;
  const lane: Point[] = [
    { x: app.x + 158, y: axis },
    { x: db.x - 134, y: axis },
  ];
  const laneMid = (lane[0] as Point).x / 2 + (lane[1] as Point).x / 2;

  // The packets travel a shorter lane than the arrow draws. A Packet is 10px
  // either side of its point, its label is wider still and its trail reaches
  // 27px behind it, while the lane's own ends clear the boxes by only 8px: at
  // t = 0 the "ask" square sat on the application's right outline with that
  // outline drawn through the "a", and the returning "rows" did the same thing
  // on the database's left edge.
  const PACKET_INSET = 26;
  const packetLane: Point[] = [
    { x: (lane[0] as Point).x + PACKET_INSET, y: axis },
    { x: (lane[1] as Point).x - PACKET_INSET, y: axis },
  ];

  const request = packetTravel(frame, ASK, 34, packetLane);
  const response = packetTravel(frame, ASK + 52, 52, [
    packetLane[1] as Point,
    packetLane[0] as Point,
  ]);
  const beat = ARROW_BEATS[
    beatAt(
      frame,
      ARROW_BEATS.map((b) => b.at),
    )
  ] as Beat;

  const bracketLeft = app.x - 150;
  const bracketRight = db.x + 125;
  const bracketY = BODY.bottom - 38;
  const dependency = held(frame, 10.5, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <PassRail active={1} />
      <SceneHeading>{'An arrow is a call'}</SceneHeading>

      <Server
        x={app.x}
        y={axis}
        width={300}
        height={BOX_H}
        status={appDown ? 'danger' : undefined}
        highlight={appDown ? 0.4 + 0.6 * pulse(frame, 30) : 0}
        color={appDown ? palette.danger : palette.compute}
      />
      <Database
        x={db.x}
        y={axis}
        width={250}
        height={BOX_H}
        status={dbDown ? 'danger' : undefined}
        highlight={dbDown ? 0.4 + 0.6 * pulse(frame, 30) : 0}
        color={dbDown ? palette.danger : palette.data}
      />

      <Label x={app.x} y={nameY} size={15} weight={600} color={palette.text}>
        {'application'}
      </Label>
      <Label x={app.x} y={roleY} size={12} color={palette.textMuted}>
        {'the caller'}
      </Label>
      <Label x={db.x} y={nameY} size={15} weight={600} color={palette.text}>
        {'database'}
      </Label>
      <Label x={db.x} y={roleY} size={12} color={palette.textMuted}>
        {'the callee'}
      </Label>

      <Arrow
        from={lane[0] as Point}
        to={lane[1] as Point}
        color={arrowDown ? palette.danger : palette.textMuted}
        width={arrowDown ? 3.5 : 2.5}
      />

      <Label
        x={laneMid}
        y={axis - 58}
        size={17}
        color={palette.textMuted}
        opacity={held(frame, 5, 0.5)}
      >
        {'the application asks'}
      </Label>
      <Label
        x={laneMid}
        y={axis + 58}
        size={17}
        color={palette.textMuted}
        opacity={held(frame, 5, 0.5)}
      >
        {'the rows come back along the same line'}
      </Label>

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

      {/* The dependency the direction creates, held low until it is the point.
          The sentence turns with the application, not with the database: on
          `dbDown` it claimed a failure the frame had not drawn yet, and the
          application box was still healthy green underneath it. */}
      <g opacity={dependency}>
        <path
          d={`M ${bracketLeft} ${bracketY - 12} L ${bracketLeft} ${bracketY} L ${bracketRight} ${bracketY} L ${bracketRight} ${bracketY - 12}`}
          fill="none"
          stroke={appDown ? palette.danger : palette.textMuted}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Label
          x={(bracketLeft + bracketRight) / 2}
          y={bracketY + 24}
          size={18}
          weight={600}
          color={appDown ? palette.danger : palette.textMuted}
        >
          {appDown
            ? 'the database fails, so the application fails with it'
            : 'the application depends on the database'}
        </Label>
      </g>

      <ReadoutBand
        readout={beat.readout}
        note={beat.note}
        tone={dbDown ? palette.danger : palette.accent}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3
 * The dashed boundary, and the bill it comes with. The zone fills the content
 * area from frame 0; what the two replicas share is listed from frame 0 too,
 * with the verdict column held at reduced emphasis until the power event.
 */
const SHARED_FATE: { shared: string; verdict: string }[] = [
  { shared: 'one power feed', verdict: 'both copies dark' },
  { shared: 'one network path', verdict: 'both unreachable' },
  { shared: 'one cooling plant', verdict: 'both shut down' },
  { shared: 'one maintenance window', verdict: 'both restart at once' },
];

const ZONE_BEATS: Beat[] = [
  {
    at: 0,
    readout: 'what fails together',
    note: [
      'A boundary answers a question the boxes cannot:',
      'what else is lost when this is lost.',
    ],
  },
  {
    at: 5.5,
    readout: 'two copies, one fate',
    note: ['Two replicas are only as independent as the', 'boundary somebody drew around them.'],
  },
];

function FailureDomainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const FAILS = 5.5;
  const failing = frame >= FAILS * FPS;
  const tone = failing ? palette.danger : palette.textMuted;
  const beat = ZONE_BEATS[beatAt(frame, [0, FAILS])] as Beat;

  const zoneTop = BODY.top + 8;
  const zoneHeight = BODY.bottom - zoneTop;
  const replicaY = zoneTop + 150;
  const tableLeft = CONTENT.left + 636;
  const tableRight = CONTENT.right - 36;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <PassRail active={2} />
      <SceneHeading>{'What fails together?'}</SceneHeading>

      <Region
        x={CONTENT.left}
        y={zoneTop}
        width={CONTENT.right - CONTENT.left}
        height={zoneHeight}
        label="availability zone a"
        color={tone}
      />

      {[0, 1].map((i) => (
        <Database
          key={i}
          x={CONTENT.left + 130 + i * 288}
          y={replicaY}
          width={212}
          height={200}
          label={`replica ${i + 1}`}
          status={failing ? 'danger' : 'ok'}
          color={failing ? palette.danger : palette.data}
          highlight={failing ? 0.4 + 0.6 * pulse(frame, 30) : 0}
        />
      ))}

      <Label
        x={tableLeft}
        y={zoneTop + 54}
        size={17}
        weight={650}
        anchor="start"
        color={palette.text}
      >
        {'What the dashed box shares'}
      </Label>
      {SHARED_FATE.map((row, i) => {
        const y = zoneTop + 78 + i * 50;
        // Only the power feed fires, because that is the only event the
        // narration names. Taking all four to danger lit "both unreachable"
        // and "both shut down" as things that had just happened. The other
        // three hold at a constant reduced emphasis: fates this boundary
        // shares, not failures the frame has drawn.
        const fired = failing && i === 0;
        return (
          <g key={row.shared}>
            <rect
              x={tableLeft}
              y={y}
              width={tableRight - tableLeft}
              height={38}
              rx={7}
              fill={fired ? withAlpha(palette.danger, 0.14) : palette.surface}
            />
            {/* 23 characters at 16px is the ceiling before the verdict column. */}
            <text x={tableLeft + 16} y={y + 25} fontSize={16} fill={palette.text}>
              {row.shared}
            </text>
            <text
              x={tableRight - 16}
              y={y + 25}
              fontSize={15}
              textAnchor="end"
              fontWeight={600}
              fill={fired ? palette.danger : palette.textMuted}
              opacity={fired ? held(frame, FAILS, 0.4) : 0.6}
            >
              {row.verdict}
            </text>
          </g>
        );
      })}

      <Label
        x={CONTENT.left + 26}
        y={BODY.bottom - 38}
        size={15}
        anchor="start"
        color={palette.textMuted}
      >
        {'Dashed: a grouping you chose. Solid: an edge you cannot redraw.'}
      </Label>

      <ReadoutBand readout={beat.readout} note={beat.note} tone={tone} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4
 * The trust boundary. One beat, six seconds, so there is nothing to reveal:
 * the claim side, the line, the network and the four duties every crossing
 * owes are all on screen from the first frame.
 */
const DUTIES: { duty: string; gloss: string }[] = [
  { duty: 'authenticate', gloss: 'who is this, really?' },
  { duty: 'authorise', gloss: 'may it do this?' },
  { duty: 'validate', gloss: 'is the body sane?' },
  { duty: 'rate-limit', gloss: 'how often may it ask?' },
];

function TrustBoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const lineX = CONTENT.left + 406;
  const axis = BODY.top + 134;
  const netLeft = lineX + 70;
  const claimsTop = BODY.bottom - 96;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <PassRail active={2} />
      <SceneHeading>{'The boundary worth learning first'}</SceneHeading>

      <Label x={lineX} y={BODY.top + 2} size={18} weight={600} color={palette.warn}>
        {'Trust boundary'}
      </Label>
      <line
        x1={lineX}
        y1={BODY.top + 16}
        x2={lineX}
        y2={BODY.bottom}
        stroke={palette.warn}
        strokeWidth={3}
        strokeDasharray="12 10"
      />

      <Client
        x={CONTENT.left + 186}
        y={axis}
        width={260}
        height={170}
        label="a caller"
        sublabel="claims to be a user"
      />

      <rect
        x={CONTENT.left}
        y={claimsTop}
        width={376}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={CONTENT.left + 20}
        y={claimsTop + 22}
        size={14}
        anchor="start"
        color={palette.textMuted}
      >
        {'What the caller says'}
      </Label>
      {['user 42, token attached', 'sent from your own app'].map((claim, i) => (
        <Label
          key={claim}
          x={CONTENT.left + 20}
          y={claimsTop + 50 + i * 26}
          size={16}
          anchor="start"
          color={palette.text}
          opacity={held(frame, 1.4, 0.55)}
        >
          {claim}
        </Label>
      ))}

      <Region
        x={netLeft}
        y={BODY.top + 22}
        width={CONTENT.right - netLeft}
        height={BODY.bottom - (BODY.top + 22)}
        label="your network"
        color={palette.route}
        solid
      />
      <LoadBalancer x={netLeft + 160} y={axis} width={180} height={130} label="gateway" />
      <Server x={netLeft + 470} y={axis} width={190} height={120} label="service" />

      <Arrow
        from={{ x: CONTENT.left + 322, y: axis }}
        to={{ x: netLeft + 60, y: axis }}
        color={palette.warn}
        width={3}
      />
      <Arrow
        from={{ x: netLeft + 260, y: axis }}
        to={{ x: netLeft + 368, y: axis }}
        color={palette.textMuted}
      />

      <Label
        x={netLeft + 30}
        y={BODY.bottom - 128}
        size={15}
        anchor="start"
        color={palette.textMuted}
      >
        {'Every arrow that crosses the line owes four things'}
      </Label>
      {DUTIES.map((item, i) => {
        const x = netLeft + 30 + (i % 2) * 320;
        const y = BODY.bottom - 86 + Math.floor(i / 2) * 54;
        return (
          <g key={item.duty} opacity={held(frame, 2 + i * 0.5, 0.5)}>
            <Label x={x} y={y} size={17} weight={650} anchor="start" color={palette.warn}>
              {item.duty}
            </Label>
            <Label x={x} y={y + 22} size={14} anchor="start" color={palette.textMuted}>
              {item.gloss}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        readout="assume nothing"
        note={[
          'Inside, a user id in a header is ordinary.',
          'Across the line, it is a claim from a stranger.',
        ]}
        tone={palette.warn}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5
 * The four questions a picture cannot answer, as four cards that are on screen
 * from the first frame with their answers held at reduced emphasis — an
 * outline that fills in, rather than four reveals on four cues.
 */
const GAPS: { question: string; lines: [string, string]; figure: string; cue: number }[] = [
  {
    question: 'How many?',
    lines: ['One green box may be', 'one process or four hundred.'],
    figure: '1 box = 1 or 400',
    cue: 5.5,
  },
  {
    question: 'How long?',
    lines: ['A still picture has no clock.', 'No timeout, no retry, no order.'],
    figure: '2 ms or 2 s',
    cue: 6.6,
  },
  {
    question: 'What if it fails?',
    lines: ['Almost every diagram draws', 'the happy path and stops.'],
    figure: 'retry, fail fast, queue',
    cue: 7.7,
  },
  {
    question: 'What does it cost?',
    lines: ['Nothing on the page is priced.', 'The cheap-looking box rarely is.'],
    figure: 'per request, per month',
    cue: 8.8,
  },
];

const GAP_BEATS: Beat[] = [
  {
    at: 0,
    readout: 'left out on purpose',
    note: ['A model that showed everything would be the', 'system itself, and no easier to read.'],
  },
  {
    at: 5.5,
    readout: 'ask them out loud',
    note: ['The skill is not resenting the gaps.', 'It is knowing they are there, and asking.'],
  },
];

function GapsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const chainY = BODY.top + 96;
  const cardTop = BODY.top + 202;
  const cardHeight = BODY.bottom - cardTop;
  const answers = held(frame, 5.5, 0.45);
  const beat = GAP_BEATS[beatAt(frame, [0, 5.5])] as Beat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <PassRail active={3} />
      <SceneHeading>{'What the picture does not say'}</SceneHeading>

      {/* All three the same height: a primitive hangs its label off h/2, so the
          128-tall database dropped "database" 4px below the other two. */}
      <Client x={CONTENT.left + 136} y={chainY} width={200} height={120} label="client" />
      <Server x={CONTENT.centreX} y={chainY} width={200} height={120} label="service" />
      <Database x={CONTENT.right - 106} y={chainY} width={190} height={120} label="database" />
      <Arrow
        from={{ x: CONTENT.left + 244, y: chainY }}
        to={{ x: CONTENT.centreX - 108, y: chainY }}
        color={palette.textMuted}
        width={2.5}
      />
      <Arrow
        from={{ x: CONTENT.centreX + 108, y: chainY }}
        to={{ x: CONTENT.right - 209, y: chainY }}
        color={palette.textMuted}
        width={2.5}
      />

      {GAPS.map((gap, i) => {
        const { x, width, centreX } = column(i, GAPS.length);
        const ring = focus(frame, gap.cue, GAPS[i + 1]?.cue);
        return (
          <g key={gap.question}>
            <rect
              x={x}
              y={cardTop}
              width={width}
              height={cardHeight}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x}
              y={cardTop}
              width={width}
              height={cardHeight}
              rx={12}
              fill={withAlpha(palette.warn, 0.08)}
              stroke={palette.warn}
              strokeWidth={2}
              opacity={ring}
            />
            {/* 18 characters at 19px is the ceiling across one card. */}
            <Label x={centreX} y={cardTop + 32} size={19} weight={650} color={palette.warn}>
              {gap.question}
            </Label>
            <Caption
              x={centreX}
              y={cardTop + 74}
              lines={[...gap.lines]}
              size={15}
              color={palette.text}
              lineHeight={1.6}
              opacity={answers}
            />
            <text
              x={centreX}
              y={cardTop + 148}
              textAnchor="middle"
              fontSize={14}
              fontWeight={600}
              fill={palette.accent}
              opacity={answers}
              style={{ fontFamily: MONO_STACK }}
            >
              {gap.figure}
            </text>
          </g>
        );
      })}

      <ReadoutBand readout={beat.readout} note={beat.note} tone={palette.warn} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 6
 * The closing card is the rail, opened out: four passes, and the question each
 * one answers. Drawn complete at frame 0 — the sweep only follows the voice.
 */
const CLOSING: { name: string; lines: [string, string] }[] = [
  { name: 'Boxes', lines: ['Name every one.', 'What role does it play?'] },
  { name: 'Arrows', lines: ['Follow every one.', 'Which way does it point?'] },
  { name: 'Boundaries', lines: ['Find the boxes round boxes.', 'What fails together?'] },
  { name: 'What is missing', lines: ['How many, how long,', 'what if, what cost?'] },
];

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const spoken = beatAt(frame, [0, 1.2, 2.2, 3.3, 4.5]) - 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={BODY.top + 26} size={28} color={palette.accent}>
        {'Read it in four passes'}
      </Label>

      {CLOSING.map((pass, i) => {
        const { x, width, centreX } = column(i, CLOSING.length, 14);
        const top = BODY.top + 76;
        const height = BODY.bottom - 30 - top;
        const on = i === spoken ? 1 : 0.55;
        return (
          <g key={pass.name}>
            <rect
              x={x}
              y={top}
              width={width}
              height={height}
              rx={12}
              fill={palette.surface}
              stroke={i === spoken ? palette.accent : palette.border}
              strokeWidth={i === spoken ? 2 : 1.4}
            />
            <Label
              x={centreX}
              y={top + 58}
              size={40}
              weight={700}
              color={palette.accent}
              opacity={on * 0.75}
            >
              {String(i + 1)}
            </Label>
            {/* 15 characters at 22px is the ceiling across one column. */}
            <Label x={centreX} y={top + 134} size={22} weight={650} color={palette.text}>
              {pass.name}
            </Label>
            <Caption
              x={centreX}
              y={top + 190}
              lines={[...pass.lines]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
              opacity={on}
            />
          </g>
        );
      })}

      <ReadoutBand
        readout="four passes, 30 seconds"
        note={[
          'The next two lessons do exactly this: one traces',
          'a request, one looks for where it breaks first.',
        ]}
        tone={palette.accent}
      />
    </Stage>
  );
}

const SCENE_START = { vocab: 2.4, arrows: 29, zone: 45, trust: 56, gaps: 62, close: 72 } as const;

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
