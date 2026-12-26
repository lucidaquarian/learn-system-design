import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Scaling Engineering Orgs Alongside Systems';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from the first frame. */
const orgBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const orgActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band, in the same place in every scene. */
function OrgBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 24}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One picture across four beats: three organisations of growing size with
 * every possible pair drawn between their people. The largest is then
 * restructured in place — the blob of pairs falls away as team groupings and
 * four chosen crossings come up — so the beat changes the drawing rather than
 * cutting to a second one.
 */
interface ClusterSpec {
  key: string;
  people: number;
  cx: number;
  radius: number;
  /** Team size the restructured version groups into, or null to leave it. */
  teamSize: number | null;
}

const CLUSTERS: readonly ClusterSpec[] = [
  { key: 'ten', people: 10, cx: 236, radius: 84, teamSize: null },
  { key: 'twenty', people: 20, cx: 640, radius: 104, teamSize: null },
  { key: 'forty', people: 40, cx: 1044, radius: 128, teamSize: 8 },
];

const CLUSTER_Y = 318;
const pairs = (n: number) => (n * (n - 1)) / 2;

/** Evenly spaced points on a circle, starting at the top. */
const ringPoints = (count: number, cx: number, cy: number, radius: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  });

const PAIR_BEATS = [0, 6.0, 12.0, 18.0] as const;

const PAIR_READOUT = [
  {
    readout: '45, 190, 780',
    note: ['Every line is a pair of people who', 'could need to talk to each other.'],
  },
  {
    readout: '2\u00d7 people, 4.2\u00d7 pairs',
    note: ['Headcount doubles and coordination', 'grows on the square, not in step.'],
  },
  {
    readout: 'most must not talk',
    note: [
      'Past a certain size the work has to be',
      'divided so that coordination is unnecessary.',
    ],
  },
  {
    readout: 'the four that remain',
    note: ['The pairs you keep are where your interfaces', 'will be, designed or not.'],
  },
] as const;

function PairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = orgActive(seconds, PAIR_BEATS);
  const band = PAIR_READOUT[active] as (typeof PAIR_READOUT)[number];
  const ratio = orgBeat(frame, 6.0, 0.48);
  const structured = progress(frame, 12.0 * FPS, 26, easeInOut);
  const chosen = orgBeat(frame, 18.0, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Headcount grows in step. Coordination does not.'}
      </Label>

      {CLUSTERS.map((cluster) => {
        const points = ringPoints(cluster.people, cluster.cx, CLUSTER_Y, cluster.radius);
        const splitting = cluster.teamSize !== null;
        const teamSize = cluster.teamSize ?? cluster.people;
        const allPairsOpacity = splitting ? 0.42 * (1 - structured) + 0.04 : 0.42;
        const lines: { key: string; a: number; b: number; inTeam: boolean }[] = [];
        for (let a = 0; a < cluster.people; a += 1) {
          for (let b = a + 1; b < cluster.people; b += 1) {
            lines.push({
              key: `${a}-${b}`,
              a,
              b,
              inTeam: Math.floor(a / teamSize) === Math.floor(b / teamSize),
            });
          }
        }
        return (
          <g key={cluster.key}>
            <Label
              x={cluster.cx}
              y={CLUSTER_Y - cluster.radius - 52}
              size={21}
              weight={700}
              color={palette.text}
            >
              {`${cluster.people} engineers`}
            </Label>
            {/* The count has to change with the drawing: once the largest
                organisation is structured, 780 is no longer what it carries. */}
            <text
              x={cluster.cx}
              y={CLUSTER_Y + cluster.radius + 48}
              textAnchor="middle"
              fontSize={24}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
              opacity={splitting ? 1 - structured : 1}
            >
              {`${pairs(cluster.people)} pairs`}
            </text>
            {splitting ? (
              <text
                x={cluster.cx}
                y={CLUSTER_Y + cluster.radius + 48}
                textAnchor="middle"
                fontSize={24}
                fontWeight={700}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
                opacity={structured}
              >
                {`${pairs(teamSize) * (cluster.people / teamSize)} + 4 kept`}
              </text>
            ) : null}

            {lines.map((line) => {
              const p = points[line.a];
              const q = points[line.b];
              if (!p || !q) return null;
              const keep = splitting && line.inTeam ? structured : 0;
              return (
                <line
                  key={line.key}
                  x1={p.x}
                  y1={p.y}
                  x2={q.x}
                  y2={q.y}
                  stroke={keep > 0 ? palette.ok : palette.route}
                  strokeWidth={keep > 0 ? 1.1 : 0.8}
                  opacity={keep > 0 ? 0.1 + 0.4 * keep : allPairsOpacity}
                />
              );
            })}

            {/* The four crossings kept between teams, held from frame 0. */}
            {splitting
              ? [
                  [1, 9],
                  [11, 20],
                  [22, 33],
                  [3, 36],
                ].map(([a, b]) => {
                  const p = points[a as number];
                  const q = points[b as number];
                  if (!p || !q) return null;
                  return (
                    <line
                      key={`chosen-${a}-${b}`}
                      x1={p.x}
                      y1={p.y}
                      x2={q.x}
                      y2={q.y}
                      stroke={palette.warn}
                      strokeWidth={2.6}
                      opacity={chosen * structured}
                    />
                  );
                })
              : null}

            {points.map((point, i) => (
              <circle
                key={i}
                cx={point.x}
                cy={point.y}
                r={6}
                fill={palette.bg}
                stroke={palette.client}
                strokeWidth={1.8}
              />
            ))}
          </g>
        );
      })}

      {/* The ratio, held at reduced emphasis until its cue. */}
      <g opacity={ratio}>
        <Arrow
          from={{ x: 346, y: 170 }}
          to={{ x: 530, y: 170 }}
          progress={1}
          color={palette.accent}
          width={1.8}
        />
        <Label x={438} y={152} size={17} color={palette.accent}>
          {'2\u00d7 people, 4.2\u00d7 pairs'}
        </Label>
        <Arrow
          from={{ x: 754, y: 170 }}
          to={{ x: 902, y: 170 }}
          progress={1}
          color={palette.accent}
          width={1.8}
        />
        <Label x={828} y={152} size={17} color={palette.accent}>
          {'2\u00d7 people, 4.1\u00d7 pairs'}
        </Label>
      </g>

      <Label x={1044} y={CLUSTER_Y + 190} size={16} color={palette.ok} opacity={structured}>
        {'five teams of eight, four crossings kept'}
      </Label>

      <OrgBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The four kinds of team around the one that matters, with what each
 * connection costs to maintain. Every node and edge is present at frame 0.
 */
const TEAM_BEATS = [0, 6.0, 12.0, 18.0] as const;

const TEAM_READOUT = [
  {
    readout: 'everything else serves',
    note: ['Stream-aligned owns a slice end to end.', 'The other three exist to make it faster.'],
  },
  {
    readout: 'as a service',
    note: ['No conversation in the normal case, which', 'is the whole point of a paved road.'],
  },
  {
    readout: 'then it leaves',
    note: ['An enabling team that never detaches is a', 'platform team with no product.'],
  },
  {
    readout: 'two quarters = wrong',
    note: ['Sustained collaboration between two', 'stream-aligned teams is a boundary defect.'],
  },
] as const;

function TeamScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = orgActive(seconds, TEAM_BEATS);
  const band = TEAM_READOUT[active] as (typeof TEAM_READOUT)[number];
  const asService = orgBeat(frame, 6.0, 0.5);
  const enabling = orgBeat(frame, 12.0, 0.48);
  const collaboration = orgBeat(frame, 18.0, 0.42);

  const node = (
    x: number,
    y: number,
    w: number,
    h: number,
    heading: string,
    sub: readonly string[],
    tone: string,
    opacity = 1,
  ) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={11}
        fill={withAlpha(tone, 0.12)}
        stroke={tone}
        strokeWidth={1.8}
      />
      {/* 26 characters at 20px is the ceiling in a node this wide. */}
      <Label x={x + w / 2} y={y + 30} size={20} weight={650} color={palette.text}>
        {heading}
      </Label>
      <Caption
        x={x + w / 2}
        y={y + 54}
        lines={[...sub]}
        size={15}
        color={palette.textMuted}
        lineHeight={1.5}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Four kinds of team, and the interface each implies'}
      </Label>

      {node(
        440,
        240,
        400,
        104,
        'Stream-aligned',
        ['owns one slice of the business', 'end to end, including the pager'],
        palette.compute,
      )}

      {node(
        64,
        240,
        300,
        104,
        'Enabling',
        ['attaches, transfers a', 'capability, then detaches'],
        palette.cache,
        enabling,
      )}
      {node(
        916,
        240,
        300,
        104,
        'Complicated subsystem',
        ['a codec, a pricing engine,', 'a risk model'],
        palette.data,
        asService,
      )}
      {node(
        490,
        414,
        300,
        96,
        'Platform',
        ['the paved road, consumed', 'without a conversation'],
        palette.route,
        asService,
      )}

      <g opacity={enabling}>
        <Arrow
          from={{ x: 368, y: 292 }}
          to={{ x: 436, y: 292 }}
          progress={1}
          color={palette.cache}
          width={2.2}
          bidirectional
        />
        {/* Gap labels sit under their box, never in the 76px gap between two. */}
        <Label x={214} y={368} size={15} color={palette.cache}>
          {'facilitate, with an end date'}
        </Label>
        <rect
          x={CONTENT.left}
          y={398}
          width={400}
          height={108}
          rx={11}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        <Label
          x={CONTENT.left + 20}
          y={426}
          size={18}
          weight={650}
          color={palette.cache}
          anchor="start"
        >
          {'The temporary mode'}
        </Label>
        {/* 42 characters at 15px is the ceiling in this card. */}
        <Caption
          x={CONTENT.left + 20}
          y={450}
          lines={[
            'Facilitating is close work that ends by',
            'design, so the end date is part of the',
            'engagement, not an afterthought.',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.52}
        />
      </g>
      <g opacity={asService}>
        <Arrow
          from={{ x: 912, y: 292 }}
          to={{ x: 844, y: 292 }}
          progress={1}
          color={palette.data}
          width={2.2}
        />
        <Label x={1066} y={368} size={15} color={palette.data}>
          {'as a service, with a deeper contract'}
        </Label>
        <Arrow
          from={{ x: 640, y: 410 }}
          to={{ x: 640, y: 348 }}
          progress={1}
          color={palette.route}
          width={2.2}
        />
        <Label x={712} y={380} size={15} color={palette.route}>
          {'as a service'}
        </Label>
        <rect
          x={816}
          y={398}
          width={400}
          height={108}
          rx={11}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        <Label x={836} y={426} size={18} weight={650} color={palette.route} anchor="start">
          {'The cheap mode'}
        </Label>
        <Caption
          x={836}
          y={450}
          lines={[
            'Consuming something as a service costs',
            'nothing per interaction, which is what a',
            'paved road is actually buying.',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.52}
        />
      </g>

      {/* The case not on the list, held at reduced emphasis from frame 0. */}
      <g opacity={collaboration}>
        <rect
          x={CONTENT.left}
          y={110}
          width={1152}
          height={96}
          rx={11}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 22}
          y={142}
          size={20}
          weight={650}
          color={palette.danger}
          anchor="start"
        >
          {'The case not on the list: two stream-aligned teams in sustained collaboration'}
        </Label>
        <Label x={CONTENT.left + 22} y={174} size={16} color={palette.text} anchor="start">
          {
            'Right for a quarter while something new is built. Still true after two, and the boundary between them is in the wrong place.'
          }
        </Label>
      </g>

      <OrgBand readout={band.readout} note={band.note} tone={palette.compute} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three split axes and what each produces, all drawn at frame 0, with the
 * rule that survives all three along the bottom.
 */
const SPLIT_AXES = [
  {
    key: 'layer',
    heading: 'By layer',
    sub: 'frontend team, backend team',
    rows: [
      'Every user-visible feature needs',
      'both halves, so every feature is a',
      'negotiation and a coordinated release.',
      '\u00a0',
      'The architecture grows a boundary',
      'nobody designed: one endpoint that',
      'serves every screen badly.',
    ],
  },
  {
    key: 'project',
    heading: 'By project',
    sub: 'teams named after initiatives',
    rows: [
      'The team dissolves when the project',
      'ships, and its services become the',
      'orphans of the previous lesson.',
      '\u00a0',
      'If a team is named after a project,',
      'write down now who owns its services',
      'afterwards.',
    ],
  },
  {
    key: 'data',
    heading: 'Without the data',
    sub: 'two teams, one schema',
    rows: [
      'Both teams write the same tables, so',
      'the boundary is a convention.',
      '\u00a0',
      'One transaction that needs both sides',
      'reveals there was never a boundary',
      'there at all.',
    ],
  },
] as const;

const SPLIT_BEATS = [0, 6.0, 12.0] as const;

const SPLIT_READOUT = [
  {
    readout: 'which axis',
    note: ['A wrong axis does not reduce coordination.', 'It converts it into an interface.'],
  },
  {
    readout: 'the pair that works most',
    note: [
      'A layer split takes the two who collaborate',
      'daily and puts two managers between them.',
    ],
  },
  {
    readout: 'orphans, or no boundary',
    note: [
      'If any one of code, data or pager stays behind,',
      'you made an interface without making an owner.',
    ],
  },
] as const;

function SplitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = orgActive(seconds, SPLIT_BEATS);
  const band = SPLIT_READOUT[active] as (typeof SPLIT_READOUT)[number];
  const rule = orgBeat(frame, 12.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to split a team that add coordination'}
      </Label>

      {SPLIT_AXES.map((axis, i) => {
        const x = CONTENT.left + i * 390;
        // Cue 1 is about the layer split; cue 2 covers the other two at once.
        const ring = active === 0 || (active === 1 && i === 0) || (active === 2 && i > 0);
        const lift = ring ? 1 : 0.54;
        return (
          <g key={axis.key}>
            <rect
              x={x}
              y={108}
              width={366}
              height={298}
              rx={12}
              fill={ring ? palette.surfaceAlt : palette.surface}
              stroke={ring ? palette.danger : palette.border}
              strokeWidth={ring ? 2 : 1.3}
            />
            <rect x={x} y={108} width={366} height={4} rx={2} fill={palette.danger} />
            <Label
              x={x + 22}
              y={146}
              size={23}
              weight={700}
              color={palette.danger}
              anchor="start"
              opacity={lift}
            >
              {axis.heading}
            </Label>
            <Label
              x={x + 22}
              y={172}
              size={15}
              color={palette.textMuted}
              anchor="start"
              opacity={lift}
            >
              {axis.sub}
            </Label>
            {/* 38 characters at 15px is the ceiling in a column this wide. */}
            <Caption
              x={x + 22}
              y={204}
              lines={[...axis.rows]}
              size={15}
              anchor="start"
              color={palette.text}
              lineHeight={1.62}
              opacity={lift}
            />
          </g>
        );
      })}

      <g opacity={rule}>
        <rect
          x={CONTENT.left}
          y={428}
          width={1152}
          height={82}
          rx={12}
          fill={withAlpha(palette.ok, 0.1)}
          stroke={palette.ok}
          strokeWidth={1.9}
        />
        <Label x={CONTENT.centreX} y={460} size={24} weight={700} color={palette.ok}>
          {'A split is real only when the code, the data and the pager move together'}
        </Label>
        <Label x={CONTENT.centreX} y={488} size={16} color={palette.textMuted}>
          {
            'and the signals to split are the ones you can already see in the people: two stand-ups, two rhythms, one service nobody can describe'
          }
        </Label>
      </g>

      <OrgBand readout={band.readout} note={band.note} tone={palette.danger} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * What to centralise beside what each step change takes away. Both columns
 * are complete at frame 0; the ring moves between them.
 */
const CENTRALISE = [
  'Identity and authentication',
  'Correlation id propagation',
  'Log and metric conventions',
  'Secret handling',
  'Service naming and discovery',
  'Incident process',
] as const;

const DECENTRALISE = [
  'Internal architecture',
  'Test strategy',
  'Release cadence',
  'How work is tracked',
  'Language, within a supported set',
] as const;

const STEPS = [
  {
    size: '~10',
    heading: 'One team',
    note: ['Coordination is free. The limits are one rotation', 'and one person per system.'],
  },
  {
    size: '~30',
    heading: 'Three or four teams',
    note: ['The shared database stops being free. This is the', 'first real Conway boundary.'],
  },
  {
    size: '~100',
    heading: 'Nobody knows everyone',
    note: ['Conventions must become defaults, and the first', 'unowned services appear.'],
  },
  {
    size: '300+',
    heading: 'Teams serving teams',
    note: ['Interfaces between organisations, whose two sides', 'genuinely never speak.'],
  },
] as const;

const STANDARD_BEATS = [0, 6.0, 12.0] as const;

const STANDARD_READOUT = [
  {
    readout: 'cost of divergence',
    note: ['Not importance. How expensive it is for teams', 'to answer one question differently.'],
  },
  {
    readout: 'between, not inside',
    note: ['Centralise the interfaces between teams.', 'Decentralise everything inside one.'],
  },
  {
    readout: 'something stops being free',
    note: [
      'Organisations struggle when they still rely',
      'on something that stopped working two stages ago.',
    ],
  },
] as const;

function StandardScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = orgActive(seconds, STANDARD_BEATS);
  const band = STANDARD_READOUT[active] as (typeof STANDARD_READOUT)[number];
  const left = active <= 1 ? 1 : 0.56;
  const right = active === 2 ? 1 : 0.5;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What to standardise, and what each size takes away'}
      </Label>

      <g opacity={left}>
        <rect
          x={CONTENT.left}
          y={108}
          width={556}
          height={398}
          rx={12}
          fill={palette.surface}
          stroke={active <= 1 ? palette.accent : palette.border}
          strokeWidth={active <= 1 ? 2 : 1.3}
        />
        <Label
          x={CONTENT.left + 24}
          y={146}
          size={19}
          weight={700}
          color={palette.ok}
          anchor="start"
        >
          {'Centralise \u2014 divergence costs others'}
        </Label>
        {CENTRALISE.map((item, i) => (
          <g key={item}>
            <rect
              x={CONTENT.left + 24}
              y={166 + i * 30}
              width={5}
              height={20}
              rx={2.5}
              fill={palette.ok}
            />
            {/* 36 characters at 17px is the ceiling in this column. */}
            <Label
              x={CONTENT.left + 42}
              y={178 + i * 30}
              size={17}
              color={palette.text}
              anchor="start"
            >
              {item}
            </Label>
          </g>
        ))}
        <Label
          x={CONTENT.left + 24}
          y={372}
          size={19}
          weight={700}
          color={palette.warn}
          anchor="start"
        >
          {'Decentralise \u2014 the cost lands on you'}
        </Label>
        <Caption
          x={CONTENT.left + 24}
          y={400}
          lines={[...DECENTRALISE]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.38}
        />
      </g>

      <g opacity={right}>
        {STEPS.map((step, i) => {
          const y = 118 + i * 98;
          return (
            <g key={step.size}>
              <rect
                x={660}
                y={y}
                width={556}
                height={86}
                rx={11}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.3}
              />
              <text
                x={684}
                y={y + 40}
                fontSize={26}
                fontWeight={700}
                fill={palette.accent}
                style={{ fontFamily: MONO_STACK }}
              >
                {step.size}
              </text>
              {/* 30 characters at 19px is the ceiling beside the figure. */}
              <Label x={782} y={y + 32} size={19} weight={650} color={palette.text} anchor="start">
                {step.heading}
              </Label>
              {/* 50 characters at 15px is the ceiling beside the figure. */}
              <Caption
                x={782}
                y={y + 54}
                lines={[...step.note]}
                size={15}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.45}
              />
            </g>
          );
        })}
      </g>

      <OrgBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Before the next headcount request'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={282}
        lines={['Which pairs of teams must talk', 'weekly for the roadmap to land?']}
        size={36}
        color={palette.text}
        lineHeight={1.3}
      />
      <Caption
        x={CONTENT.centreX}
        y={392}
        lines={[
          'If that list is growing faster than the organisation is,',
          'the next hire makes things slower. The fix is a boundary.',
        ]}
        size={23}
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={458}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ScalingTheOrg() {
  return (
    <LessonVideo title={title} eyebrow="Organisational Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="pairs">
        <PairScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="team-types">
        <TeamScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={18} name="split-axes">
        <SplitScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="standards">
        <StandardScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
