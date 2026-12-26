import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
  Stage,
  easeInOut,
  fadeIn,
  heldEmphasis,
  progress,
  pulse,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What "the Cloud" Actually Means';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/**
 * Emphasis held from the scene's first frame — CLAUDE.md, "Composing a scene".
 *
 * Everything a scene will eventually say is drawn at `rest` from frame 0 and
 * the cue only moves the eye. This composition was rebuilt around that rule:
 * it previously gated seventeen elements on `fadeIn(frame, cue)`, so each
 * scene spent its first seconds assembling itself in front of the viewer and
 * only looked right on its last frame.
 */
const beat = (frame: number, at: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, sec(at), rest, duration);

/** Which beat a scene-local time falls in. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/*
 * Layout. Everything is positioned from CONTENT rather than from hardcoded y
 * values, so no scene is laid out in the top third of a frame that does not
 * reflow. BODY_TOP sits inside the first band of the frame and the readout
 * band inside the last, which is what keeps a scene reaching the whole
 * content area rather than a strip across its middle.
 */
const HEAD_Y = CONTENT.top + 16;
const BODY_LEFT = CONTENT.left;
const BODY_WIDTH = CONTENT.right - CONTENT.left;
const BODY_TOP = 104;
const BODY_BOTTOM = 506;
const BAND_TOP = 524;
const BAND_HEIGHT = 72;

type Tone =
  | 'accent'
  | 'ok'
  | 'warn'
  | 'danger'
  | 'text'
  | 'textMuted'
  | 'client'
  | 'compute'
  | 'data'
  | 'route'
  | 'edge';

interface BandBeat {
  readout: string;
  note: readonly string[];
  tone: Tone;
}

/**
 * The full-width readout under every scene: one figure and the sentence it
 * earns. It changes on the narration beat, and it keeps the bottom of the
 * content area occupied at every frame — which a diagram centred on
 * CONTENT.centreY does not.
 */
function Band({ readout, note, tone }: BandBeat) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={BODY_LEFT}
        y={BAND_TOP}
        width={BODY_WIDTH}
        height={BAND_HEIGHT}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 28 characters at 22px mono is the ceiling before the note's column. */}
      <text
        x={BODY_LEFT + 22}
        y={BAND_TOP + BAND_HEIGHT / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={palette[tone]}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      {/* 52 characters a line at 16px, right-aligned, clears the readout. */}
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 28}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

interface Stat {
  label: string;
  value: string;
  tone?: Tone;
  /** Scene-local second at which this figure takes the foreground. */
  at?: number;
}

const STRIP_HEIGHT = 50;

/** A row of figures across the top of a diagram scene. Every chip is drawn
 *  from frame 0; `at` only decides when one stops being background. */
function StatStrip({ stats }: { stats: readonly Stat[] }) {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const width = (BODY_WIDTH - (stats.length - 1) * 14) / stats.length;
  return (
    <g>
      {stats.map((stat, i) => {
        const x = BODY_LEFT + i * (width + 14);
        return (
          <g key={stat.label} opacity={beat(frame, stat.at ?? 0, 0.5, 14)}>
            <rect
              x={x}
              y={BODY_TOP}
              width={width}
              height={STRIP_HEIGHT}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 26 characters at 13px, 24 at 19px, inside a 277px chip. */}
            <Label x={x + 16} y={BODY_TOP + 17} size={13} anchor="start" color={palette.textMuted}>
              {stat.label}
            </Label>
            <Label
              x={x + 16}
              y={BODY_TOP + 36}
              size={19}
              weight={650}
              anchor="start"
              color={palette[stat.tone ?? 'text']}
            >
              {stat.value}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

const FACT_BOTTOM = 408;
const FACT_STEP = 26;

interface CardProps {
  x: number;
  width: number;
  tone: string;
  title: string;
  sub: string;
  facts: readonly string[];
  opacity: number;
  index?: string;
  subSize?: number;
  children?: ReactNode;
}

/**
 * A full-height card: illustration, the figures that back it, then the name.
 * The card runs from BODY_TOP to BODY_BOTTOM whatever it holds, so a set of
 * them fills the content area even before the cue that lights one up.
 */
function Card({
  x,
  width,
  tone,
  title,
  sub,
  facts,
  opacity,
  index,
  subSize = 15,
  children,
}: CardProps) {
  const palette = usePalette();
  const centre = x + width / 2;
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={BODY_TOP}
        width={width}
        height={BODY_BOTTOM - BODY_TOP}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <rect x={x} y={BODY_TOP} width={width} height={4} rx={2} fill={tone} />
      {index ? (
        <Label
          x={x + 18}
          y={BODY_TOP + 28}
          size={13}
          weight={700}
          anchor="start"
          color={palette.accent}
        >
          {index}
        </Label>
      ) : null}
      {children}
      {facts.map((fact, i) => (
        <Label
          key={fact}
          x={centre}
          y={FACT_BOTTOM - (facts.length - 1 - i) * FACT_STEP}
          size={15}
          color={palette.textMuted}
        >
          {fact}
        </Label>
      ))}
      <rect x={x + 20} y={426} width={width - 40} height={1} fill={palette.border} />
      <Label x={centre} y={452} size={20} weight={650} color={tone}>
        {title}
      </Label>
      <Label x={centre} y={480} size={subSize} color={palette.textMuted}>
        {sub}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Three replicas, one zone, one power cut. The region, all three zones and
 * all three replicas are drawn at frame 0; the beat is the power going out,
 * which is the one thing in the scene that genuinely arrives.
 */
const ONE_ZONE_BEATS = [0, 4.6, 8.6] as const;

const ONE_ZONE_BAND: readonly BandBeat[] = [
  {
    readout: '3 copies, 1 zone',
    tone: 'accent',
    note: [
      'The console put all three in whichever zone it',
      'defaulted to. Nobody chose; nobody checked.',
    ],
  },
  {
    readout: 'zone a loses power',
    tone: 'danger',
    note: [
      'One building, one power feed. The replicas do',
      'not fail one at a time; they fail together.',
    ],
  },
  {
    readout: '0 of 3 serving',
    tone: 'danger',
    note: [
      'Three copies and one failure domain. Redundancy',
      'on the invoice, a single point of failure in fact.',
    ],
  },
];

const EMPTY_ZONES = [
  { x: 720, label: 'zone b' },
  { x: 964, label: 'zone c' },
] as const;

function OneZoneScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const failed = seconds >= 4.6;
  const band = ONE_ZONE_BAND[beatIndex(seconds, ONE_ZONE_BEATS)] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'Three replicas, responsibly'}
      </Label>

      <StatStrip
        stats={[
          { label: 'copies of the database', value: 'three' },
          { label: 'availability zones used', value: 'one of three' },
          { label: 'failure domains', value: 'one', tone: 'warn', at: 4.6 },
          { label: 'survives losing the zone', value: 'no', tone: 'danger', at: 8.6 },
        ]}
      />

      <Region
        x={BODY_LEFT}
        y={170}
        width={BODY_WIDTH}
        height={320}
        label="region: one place"
        color={palette.border}
        solid
      />

      <Region
        x={96}
        y={208}
        width={600}
        height={218}
        label={failed ? 'zone a - power lost' : 'zone a'}
        color={failed ? palette.danger : palette.route}
        solid
      />

      {[0, 1, 2].map((i) => (
        <Database
          key={i}
          x={196 + i * 200}
          y={300}
          width={104}
          height={84}
          label={`replica ${i + 1}`}
          dimmed={failed}
          status={failed ? 'danger' : 'ok'}
        />
      ))}

      <g opacity={fadeIn(frame, sec(4.6), 12)}>
        <rect
          x={266}
          y={376}
          width={260}
          height={40}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2.4}
          opacity={0.72 + 0.28 * pulse(frame, 36)}
        />
        <Label x={396} y={396} size={20} weight={700} color={palette.danger}>
          {'all three, together'}
        </Label>
      </g>

      {/* The two zones the replicas could have used, drawn as the slots they
          are: an outline placeholder reads as capacity left on the table. */}
      {EMPTY_ZONES.map((zone) => (
        <g key={zone.label}>
          <Region
            x={zone.x}
            y={208}
            width={220}
            height={218}
            label={zone.label}
            color={palette.border}
            solid
            opacity={0.8}
          />
          <rect
            x={zone.x + 30}
            y={258}
            width={160}
            height={84}
            rx={10}
            fill="none"
            stroke={palette.border}
            strokeWidth={1.6}
            strokeDasharray="8 7"
          />
          <Label x={zone.x + 110} y={300} size={15} color={palette.textMuted}>
            {'no replica'}
          </Label>
        </g>
      ))}

      <Label x={CONTENT.centreX} y={458} size={16} color={palette.textMuted}>
        {'The failure domain is the zone, not the machine'}
      </Label>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The definition, in three clauses. All three cards are complete at frame 0;
 * the cue walks the emphasis across them.
 */
const DEFINITION_BEATS = [0, 5.5, 10.5] as const;

const DEFINITION_BAND: readonly BandBeat[] = [
  {
    readout: 'somebody else’s kit',
    tone: 'accent',
    note: [
      'The machines did not go away. They moved into a',
      'building you do not have the keys to.',
    ],
  },
  {
    readout: 'rented by the hour',
    tone: 'warn',
    note: [
      'Capacity stops being a purchase you depreciate',
      'and starts being an expense you can switch off.',
    ],
  },
  {
    readout: 'an API in front',
    tone: 'accent',
    note: ['The part that actually changed the industry:', 'capacity became a function call.'],
  },
];

const CARD3_W = 373;
const card3X = (i: number): number => BODY_LEFT + i * (CARD3_W + 16);

function DefinitionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = DEFINITION_BAND[beatIndex(seconds, DEFINITION_BEATS)] as BandBeat;

  // The meter was already running before this video started, which is the
  // point of the panel. Bar and figure are driven by one value so the readout
  // can never disagree with the picture beside it.
  const filled = 0.34 + 0.66 * progress(frame, 0, sec(12));
  const spent = 41.76 * filled;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'Not a place. A rental agreement.'}
      </Label>

      <Card
        x={card3X(0)}
        width={CARD3_W}
        index="01"
        tone={palette.compute}
        title={'Somebody else’s computers'}
        sub="the machines did not go away"
        facts={['a building you will never visit', 'you rent the time, not the floor']}
        opacity={beat(frame, 0.3, 0.42, 18)}
      >
        {[0, 1, 2].map((row) =>
          [0, 1].map((col) => (
            <Server
              key={`${row}-${col}`}
              x={166.5 + col * 168}
              y={170 + row * 70}
              width={150}
              height={52}
            />
          )),
        )}
      </Card>

      <Card
        x={card3X(1)}
        width={CARD3_W}
        index="02"
        tone={palette.warn}
        title="Rented by the hour"
        sub="capacity is an expense, not a purchase"
        subSize={14}
        facts={['one instance, left on for 30 days', 'stopping it is the only way to stop it']}
        opacity={beat(frame, 5.5, 0.42, 18)}
      >
        <rect
          x={481}
          y={160}
          width={317}
          height={30}
          rx={8}
          fill={palette.bg}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <rect x={484} y={163} width={311 * filled} height={24} rx={6} fill={palette.warn} />
        <text
          x={639.5}
          y={262}
          textAnchor="middle"
          fontSize={42}
          fontWeight={700}
          fill={palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {`$${spent.toFixed(2)}`}
        </text>
        <Label x={639.5} y={310} size={15} color={palette.textMuted}>
          {'the meter runs whether or not you use it'}
        </Label>
      </Card>

      <Card
        x={card3X(2)}
        width={CARD3_W}
        index="03"
        tone={palette.accent}
        title="With an API in front"
        sub="capacity became a function call"
        facts={['seconds to create, seconds to destroy', 'and no purchase order either way']}
        opacity={beat(frame, 10.5, 0.42, 18)}
      >
        <rect
          x={870}
          y={148}
          width={317}
          height={170}
          rx={10}
          fill={palette.bg}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        {/* 19 characters at 20px mono is the ceiling inside this block. */}
        {['create(server)', 'create(database)', 'destroy(everything)'].map((line, i) => (
          <text
            key={line}
            x={894}
            y={192 + i * 46}
            fontSize={20}
            fill={i === 2 ? palette.danger : palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {line}
          </text>
        ))}
        <Label x={1028.5} y={352} size={15} color={palette.textMuted}>
          {'one call up, one call down'}
        </Label>
      </Card>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The four line items, with the figures that make them concrete. The set is
 * complete at frame 0; the cue moves the emphasis along it.
 */
const BUYING_BEATS = [0, 5.0, 9.0, 11.0] as const;

const BUYING_BAND: readonly BandBeat[] = [
  {
    readout: 'compute: by the second',
    tone: 'compute',
    note: [
      'Four things on every cloud bill. The first is the',
      'machine, charged for existing rather than working.',
    ],
  },
  {
    readout: 'storage: twice over',
    tone: 'data',
    note: ['Once for keeping the bytes, and again for every', 'request that touches them.'],
  },
  {
    readout: 'network: out is billed',
    tone: 'route',
    note: [
      'Data arriving is cheap or free. Data leaving is the',
      'line on the invoice that surprises people.',
    ],
  },
  {
    readout: 'managed: they run it',
    tone: 'accent',
    note: ['Backups, failover and patching become somebody', 'else’s job, and the price says so.'],
  },
];

const CARD4_W = (BODY_WIDTH - 3 * 14) / 4;
const card4X = (i: number): number => BODY_LEFT + i * (CARD4_W + 14);

function BuyingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = BUYING_BAND[beatIndex(seconds, BUYING_BEATS)] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'What you are actually buying'}
      </Label>

      <Card
        x={card4X(0)}
        width={CARD4_W}
        tone={palette.compute}
        title="Compute"
        sub="by the second it exists"
        facts={['4 vCPU, 16 GB', 'about $0.19 an hour', 'charged while it exists']}
        opacity={beat(frame, 0.3, 0.42, 18)}
      >
        <Server x={card4X(0) + CARD4_W / 2} y={230} width={196} height={120} />
      </Card>

      <Card
        x={card4X(1)}
        width={CARD4_W}
        tone={palette.data}
        title="Storage"
        sub="by the gigabyte and the request"
        subSize={14}
        facts={['1 TB of objects', 'about $23 a month', 'plus a fee per request']}
        opacity={beat(frame, 5.0, 0.42, 18)}
      >
        <Database x={card4X(1) + CARD4_W / 2} y={228} width={160} height={130} />
      </Card>

      <Card
        x={card4X(2)}
        width={CARD4_W}
        tone={palette.route}
        title="Network"
        sub="in is cheap, out is not"
        facts={['data in: free', 'data out: about $0.09 a GB', '1 TB out is about $90']}
        opacity={beat(frame, 9.0, 0.42, 18)}
      >
        {/* The provider's boundary, drawn the same way round as the egress
            card at 80s: in arrives on the left, out leaves on the right, so
            "out" points the same way in both scenes. Without it both arrows
            ran from nothing to nothing and neither direction had a referent.
            102 wide, not the 132 it started at, because both labels hang
            beside the box rather than under it: "out: billed" is 71px of ink
            at 15px and will not clear the boundary in a narrower gutter. */}
        <Region
          x={734.75}
          y={140}
          width={102}
          height={116}
          label="provider"
          color={palette.route}
          solid
        />
        {/* 66 is the shortest a Server can be drawn before its vent lines
            fall outside its own body. */}
        <Server x={785.75} y={210} width={76} height={66} />
        {/* 8 characters at 15px inside the 88px gutter beside the boundary. */}
        <Label x={657} y={156} size={15} anchor="start" weight={650} color={palette.ok}>
          {'in: free'}
        </Label>
        <Arrow from={{ x: 657, y: 180 }} to={{ x: 729, y: 180 }} color={palette.ok} width={2.2} />
        <Arrow
          from={{ x: 843, y: 244 }}
          to={{ x: 914, y: 244 }}
          color={palette.danger}
          width={2.2}
        />
        {/* Above its arrow and 24px clear of it, the spacing "in: free" uses
            over its own arrow and the egress card uses over both of its. */}
        <Label x={914} y={220} size={15} anchor="end" weight={650} color={palette.danger}>
          {'out: billed'}
        </Label>
      </Card>

      <Card
        x={card4X(3)}
        width={CARD4_W}
        tone={palette.accent}
        title="Managed"
        sub="someone else runs it"
        facts={[
          'they patch and back it up',
          'you pay a premium for it',
          'the hardest one to leave',
        ]}
        opacity={beat(frame, 11.0, 0.42, 18)}
      >
        <Database x={card4X(3) + CARD4_W / 2} y={222} width={160} height={126} highlight={0.9} />
        <Label x={card4X(3) + CARD4_W / 2} y={312} size={15} weight={650} color={palette.ok}>
          {'they run it'}
        </Label>
      </Card>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Six layers and one question. All three stacks are complete and coloured at
 * frame 0, the layer names sit in their own column so the stacks only have to
 * answer "whose", and the cue walks the emphasis across the three.
 */
const LAYERS = ['hardware', 'virtualisation', 'operating system', 'runtime', 'your code', 'data'];

const MODELS = [
  {
    name: 'IaaS',
    gloss: 'infrastructure as a service',
    providerOwns: 2,
    verdict: 'the OS and up is yours',
    at: 5.5,
  },
  {
    name: 'PaaS',
    gloss: 'platform as a service',
    providerOwns: 4,
    verdict: 'your code and your data',
    at: 11.0,
  },
  {
    name: 'SaaS',
    gloss: 'software as a service',
    providerOwns: 5,
    verdict: 'your data, nothing else',
    at: 14.0,
  },
] as const;

const MODEL_BEATS = [0, 5.5, 11.0, 14.0] as const;

const MODEL_BAND: readonly BandBeat[] = [
  {
    readout: 'six layers, one question',
    tone: 'accent',
    note: [
      'Hardware up to data. A service model is only a',
      'choice of where the line between them falls.',
    ],
  },
  {
    readout: 'IaaS: the OS is yours',
    tone: 'client',
    note: ['They run the hardware and the hypervisor. The', 'operating system is on your pager.'],
  },
  {
    readout: 'PaaS: runtime is theirs',
    tone: 'ok',
    note: [
      'You push code. They keep the runtime current,',
      'and they decide when it changes under you.',
    ],
  },
  {
    readout: 'SaaS: only the data',
    tone: 'ok',
    note: ['All of it is theirs, upgrade schedule included.', 'What is yours is what you put in.'],
  },
];

const AXIS_X = BODY_LEFT;
const AXIS_W = 168;
const STACK_W = 314;
const stackX = (i: number): number => 246 + i * (STACK_W + 14);
const rowTop = (i: number): number => 440 - i * 52;
const ROW_H = 46;

function ModelsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = MODEL_BAND[beatIndex(seconds, MODEL_BEATS)] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={26} weight={650} color={palette.text}>
        {'Whose pager goes off at two in the morning?'}
      </Label>

      {/* The layer names live once, in their own column, so each stack only
          has to answer the question in the heading. */}
      <g>
        <rect
          x={AXIS_X}
          y={BODY_TOP}
          width={AXIS_W}
          height={388}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={AXIS_X + AXIS_W / 2} y={128} size={16} color={palette.textMuted}>
          {'the stack'}
        </Label>
        {LAYERS.map((layer, i) => (
          <Label
            key={layer}
            x={AXIS_X + AXIS_W - 12}
            y={rowTop(i) + ROW_H / 2}
            size={16}
            anchor="end"
            color={palette.text}
          >
            {layer}
          </Label>
        ))}
      </g>

      {MODELS.map((model, m) => {
        const x = stackX(m);
        return (
          <g key={model.name} opacity={beat(frame, model.at, 0.42, 16)}>
            <rect
              x={x}
              y={BODY_TOP}
              width={STACK_W}
              height={48}
              rx={10}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label x={x + STACK_W / 2} y={124} size={22} weight={700} color={palette.text}>
              {model.name}
            </Label>
            <Label x={x + STACK_W / 2} y={143} size={14} color={palette.textMuted}>
              {model.gloss}
            </Label>

            {LAYERS.map((layer, i) => {
              const providerOwned = i < model.providerOwns;
              const tone = providerOwned ? palette.ok : palette.client;
              return (
                <g key={layer}>
                  <rect
                    x={x}
                    y={rowTop(i)}
                    width={STACK_W}
                    height={ROW_H}
                    rx={7}
                    fill={withAlpha(tone, providerOwned ? 0.26 : 0.12)}
                    stroke={tone}
                    strokeWidth={1.6}
                  />
                  <Label
                    x={x + STACK_W / 2}
                    y={rowTop(i) + ROW_H / 2}
                    size={16}
                    weight={600}
                    color={tone}
                  >
                    {providerOwned ? 'theirs' : 'yours'}
                  </Label>
                </g>
              );
            })}

            {/* The line the whole scene is about: where ownership changes. */}
            <rect
              x={x - 6}
              y={rowTop(model.providerOwns - 1) - 4.5}
              width={STACK_W + 12}
              height={3}
              rx={1.5}
              fill={palette.accent}
            />
            <Label x={x + STACK_W / 2} y={506} size={15} weight={600} color={palette.accent}>
              {model.verdict}
            </Label>
          </g>
        );
      })}

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The same picture done correctly, then widened to a second region. Both
 * regions are on screen from frame 0, the far one held back at a third, so
 * the cue at twelve seconds brings it forward rather than building it.
 */
const ZONE_BEATS = [0, 6.0, 12.0] as const;

const ZONE_BAND: readonly BandBeat[] = [
  {
    readout: 'region, then zone',
    tone: 'accent',
    note: [
      'A region is a place. A zone is a failure domain',
      'inside it: its own building, its own power.',
    ],
  },
  {
    readout: '2 of 3 still serving',
    tone: 'ok',
    note: [
      'One zone goes dark and the other two carry it.',
      'A millisecond or two per write buys that.',
    ],
  },
  {
    readout: 'a second region',
    tone: 'warn',
    note: [
      'Now you survive losing a city, and you pay for it',
      'in tens of milliseconds on every write.',
    ],
  },
];

const ZONE_X = [96, 304, 512] as const;

/** Zone letters, carried through from scene 1 — one naming scheme per lesson. */
const ZONE_NAMES = ['a', 'b', 'c'] as const;

function ZonesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const zoneDown = seconds >= 6.0;
  const farRegion = beat(frame, 12.0, 0.35, 16);
  const band = ZONE_BAND[beatIndex(seconds, ZONE_BEATS)] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'One replica per zone'}
      </Label>

      <StatStrip
        stats={[
          { label: 'one machine fails', value: 'you survive', tone: 'ok' },
          { label: 'one zone fails', value: 'you survive', tone: 'ok', at: 6.0 },
          { label: 'to survive a region loss', value: 'a second region', tone: 'warn', at: 12.0 },
          { label: 'the price of spreading', value: 'latency between copies', tone: 'warn' },
        ]}
      />

      <Region
        x={BODY_LEFT}
        y={170}
        width={660}
        height={320}
        label="region: one place"
        color={palette.border}
        solid
      />

      {ZONE_X.map((x, i) => {
        const down = zoneDown && i === 0;
        return (
          <g key={x}>
            <Region
              x={x}
              y={210}
              width={180}
              height={210}
              label={down ? `zone ${ZONE_NAMES[i]} - down` : `zone ${ZONE_NAMES[i]}`}
              color={down ? palette.danger : palette.route}
              solid
            />
            <Database
              x={x + 90}
              y={296}
              width={88}
              height={76}
              label="replica"
              dimmed={down}
              status={down ? 'danger' : 'ok'}
            />
          </g>
        );
      })}

      <Arrow
        from={{ x: 140, y: 448 }}
        to={{ x: 648, y: 448 }}
        color={palette.textMuted}
        width={1.6}
        dashed
        bidirectional
      />
      <Label x={394} y={474} size={16} color={palette.textMuted}>
        {'a millisecond or two between zones'}
      </Label>

      <g opacity={farRegion}>
        <Region
          x={844}
          y={170}
          width={372}
          height={320}
          label="region: another place"
          color={palette.border}
          solid
        />
        {/* 180 wide, like the three zone boxes in the first region, and named
            for its region: zone letters restart per region, so a bare "zone a"
            would be the second box of that name in the same frame. 20
            characters is the ceiling at this width. */}
        <Region
          x={940}
          y={210}
          width={180}
          height={210}
          label="other region, zone a"
          color={palette.route}
          solid
        />
        {/* No serving dot until this region is part of the picture: the band
            is counting the first region's replicas until the twelve-second
            beat, and a third green dot here contradicts its figure. */}
        <Database
          x={1030}
          y={296}
          width={88}
          height={76}
          label="replica"
          status={seconds >= 12.0 ? 'ok' : 'idle'}
        />
        <Label x={1030} y={474} size={16} color={palette.textMuted}>
          {'a different city, a different grid'}
        </Label>

        {/* 104px of clear gap between the two regions; the chip is 108 wide. */}
        <Arrow
          from={{ x: 732, y: 296 }}
          to={{ x: 836, y: 296 }}
          color={palette.warn}
          width={2.4}
          bidirectional
        />
        <rect
          x={730}
          y={240}
          width={108}
          height={30}
          rx={8}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={784} y={255} size={15} weight={650} color={palette.warn}>
          {'tens of ms'}
        </Label>
      </g>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * The three bills. All three cards are drawn complete at frame 0 — this scene
 * used to leave two of them as empty boxes for the first ten seconds, with a
 * label reading "free" beside an arrow that had not been drawn yet.
 */
const BILL_BEATS = [0, 5.5, 10.0] as const;

const BILL_BAND: readonly BandBeat[] = [
  {
    readout: 'out is the one that bites',
    tone: 'danger',
    note: [
      'Data arriving is usually free. Data leaving is',
      'metered, per gigabyte, on every byte.',
    ],
  },
  {
    readout: 'a neighbour you cannot see',
    tone: 'warn',
    note: [
      'Your instance is a slice of a machine somebody',
      'else is using too. Their load moves your p99.',
    ],
  },
  {
    readout: 'the exit is the price',
    tone: 'edge',
    note: [
      'The more the provider runs for you, the more of',
      'it you would have to rebuild to leave.',
    ],
  },
];

function BillsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = BILL_BAND[beatIndex(seconds, BILL_BEATS)] as BandBeat;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEAD_Y} size={FONT.heading} color={palette.textMuted}>
        {'Three bills nobody reads until they arrive'}
      </Label>

      <Card
        x={card3X(0)}
        width={CARD3_W}
        tone={palette.route}
        title="Egress"
        sub="in is free, out is billed"
        facts={['data in is usually free', 'data out is metered per GB']}
        opacity={beat(frame, 0.3, 0.42, 18)}
      >
        <Region
          x={170}
          y={160}
          width={160}
          height={150}
          label="provider"
          color={palette.route}
          solid
        />
        {/* The boundary needs something behind it: an empty bordered box read
            as a placeholder beside the two filled cards. */}
        <Server x={250} y={244} width={116} height={64} />
        <Label x={92} y={174} size={15} anchor="start" weight={650} color={palette.ok}>
          {'in: free'}
        </Label>
        <Arrow from={{ x: 92, y: 200 }} to={{ x: 164, y: 200 }} color={palette.ok} width={2.4} />
        <Label x={412} y={252} size={15} anchor="end" weight={650} color={palette.danger}>
          {'out: billed'}
        </Label>
        <Arrow
          from={{ x: 336, y: 278 }}
          to={{ x: 412, y: 278 }}
          color={palette.danger}
          width={2.4}
        />
        <Label x={250.5} y={344} size={15} color={palette.textMuted}>
          {'the boundary is where the meter is'}
        </Label>
      </Card>

      <Card
        x={card3X(1)}
        width={CARD3_W}
        tone={palette.warn}
        title="Noisy neighbours"
        sub="shared hardware you cannot see"
        facts={['one machine, two tenants', 'their load moves your p99']}
        opacity={beat(frame, 5.5, 0.42, 18)}
      >
        <Region
          x={481}
          y={150}
          width={317}
          height={190}
          label="one physical machine"
          color={palette.border}
          solid
        />
        <rect
          x={505}
          y={192}
          width={270}
          height={56}
          rx={8}
          fill={withAlpha(palette.compute, 0.22)}
          stroke={palette.compute}
          strokeWidth={1.8}
        />
        <Label x={640} y={220} size={16} weight={700} color={palette.compute}>
          {'you'}
        </Label>
        <rect
          x={505}
          y={264}
          width={270}
          height={56}
          rx={8}
          fill={withAlpha(palette.warn, 0.14 + 0.18 * pulse(frame, 30))}
          stroke={palette.warn}
          strokeWidth={1.8}
        />
        <Label x={640} y={292} size={16} weight={700} color={palette.warn}>
          {'somebody else'}
        </Label>
      </Card>

      <Card
        x={card3X(2)}
        width={CARD3_W}
        tone={palette.edge}
        title="Lock-in"
        sub="more done for you, more to unpick"
        facts={[
          'the higher you buy, the more to rebuild',
          'leaving SaaS means rebuilding the process',
        ]}
        subSize={14}
        opacity={beat(frame, 10.0, 0.42, 18)}
      >
        {/* SaaS at the top, widest bar at the top, arrow pointing up: the
            service-model scene spends eighteen seconds putting hardware at
            the bottom and data at the top, so "the higher you buy" has to
            point the same way here. The axis carries a label because the
            arrow is the only thing in the card asserting a direction. */}
        <Arrow from={{ x: 884, y: 330 }} to={{ x: 884, y: 156 }} color={palette.edge} width={2.2} />
        <g transform="rotate(-90 862 243)">
          <Label x={862} y={243} size={14} weight={600} color={palette.edge}>
            {'more locked in'}
          </Label>
        </g>
        {['SaaS', 'PaaS', 'IaaS'].map((name, i) => (
          <g key={name}>
            <rect
              x={902}
              y={150 + i * 64}
              width={280 - i * 65}
              height={56}
              rx={8}
              fill={withAlpha(palette.edge, 0.32 - i * 0.08)}
              stroke={palette.edge}
              strokeWidth={1.6}
            />
            <Label
              x={920}
              y={178 + i * 64}
              size={16}
              weight={650}
              anchor="start"
              color={palette.text}
            >
              {name}
            </Label>
          </g>
        ))}
      </Card>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7
 * The closing card. One question, held — a deliberately sparse frame, and the
 * only place in this lesson where the content area is meant to be empty.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={214} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={284}
        lines={['“Three replicas” says nothing', 'until you say where they are.']}
        size={38}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={398}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 14, 16, easeInOut)}
      />
      <Caption
        x={CONTENT.centreX}
        y={446}
        lines={['Which zones, which regions, and what a write costs', 'to cross each of them.']}
        size={22}
        color={palette.textMuted}
        lineHeight={1.45}
        opacity={beat(frame, 1.6, 0.5, 18)}
      />
    </Stage>
  );
}

export default function WhatTheCloudIs() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.1} name="one-zone">
        <OneZoneScene />
      </Scene>

      <Scene from={14.5} durationInSeconds={17.5} name="definition">
        <DefinitionScene />
      </Scene>

      <Scene from={32} durationInSeconds={13} name="what-you-buy">
        <BuyingScene />
      </Scene>

      <Scene from={45} durationInSeconds={18} name="service-models">
        <ModelsScene />
      </Scene>

      <Scene from={63} durationInSeconds={17} name="zones-and-regions">
        <ZonesScene />
      </Scene>

      <Scene from={80} durationInSeconds={15} name="the-bills">
        <BillsScene />
      </Scene>

      <Scene from={95} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
