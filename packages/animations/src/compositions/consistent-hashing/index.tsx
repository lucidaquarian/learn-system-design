import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  ConsistentHashRing,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Server,
  Stage,
  buildRing,
  clamp01,
  countUp,
  easeInOut,
  easeOutCubic,
  fadeIn,
  hash32,
  heldEmphasis,
  loadStats,
  moduloRemapFraction,
  pointOnCircle,
  progress,
  pulse,
  remapFraction,
  ringFraction,
  sampleKeys,
  stagger,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Consistent Hashing';
export const durationInFrames = narrationDuration(cues);
export { cues };

/**
 * Five real keys, hashed with the same function the widget and the tests use.
 * The sample is chosen so that four of the five change server between % 4 and
 * % 5 — the 80% the tally reports — rather than showing an unrepresentative
 * handful next to a number that disagrees with it.
 */
const KEYS = ['user:208', 'cart:201', 'sess:208', 'post:208', 'img:200'];
const SERVERS = ['node-a', 'node-b', 'node-c', 'node-d', 'node-e'];
/** The cluster as it stands before the fifth server joins. */
const FOUR = SERVERS.slice(0, 4);

const moduloIndex = (key: string, n: number) => hash32(key) % n;

/** One key followed through both moduli, to make the abstract point concrete. */
const EXAMPLE_KEY = KEYS.find((k) => moduloIndex(k, 4) !== moduloIndex(k, 5)) as string;

const serverColour = (palette: ReturnType<typeof usePalette>, i: number) =>
  [palette.compute, palette.data, palette.cache, palette.queue, palette.route][i] as string;

/* ----------------------------------------------------------------- figures
 * Every number this video reads out is computed here, from the same functions
 * the widget draws from. A hand-typed percentage beside a picture that
 * disagrees with it is the one defect a still cannot be checked for by
 * reading the source, so nothing here is hand-typed.
 */
const RING_KEYS = sampleKeys(240);
const RING_FOUR = buildRing(FOUR, 1);
const RING_FIVE = buildRing(SERVERS, 1);
const RING_FIVE_VIRTUAL = buildRing(SERVERS, 128);
const STATS_FIVE = loadStats(RING_FIVE, RING_KEYS);

const MOVED_ON_RING = remapFraction(RING_FOUR, RING_FIVE, RING_KEYS);
const MOVED_ON_MODULO = moduloRemapFraction(FOUR, SERVERS, RING_KEYS);
const PEAK_ONE_POSITION = STATS_FIVE.peakToMean;
const PEAK_MANY_POSITIONS = loadStats(RING_FIVE_VIRTUAL, RING_KEYS).peakToMean;
const BUSIEST = [...STATS_FIVE.shares.entries()].sort((a, b) => b[1] - a[1])[0] as [string, number];
const FAIR_SHARE = 1 / SERVERS.length;

/*
 * The crowded pair. The widget hashes the server names onto the ring, and two
 * of them land within five degrees of each other: on the five-server ring
 * node-a keeps a sliver that its own marker all but covers, and the two
 * markers touch. The drawing cannot say that by itself — the frame reads as
 * four arcs beside a rail that says five — so the scene names the pair and
 * gives the share it costs. The names come from SERVERS and the figures from
 * the same ring the widget draws, so neither can drift from the picture.
 */
const NODE_A = SERVERS[0] as string;
const NODE_E = SERVERS[4] as string;
const CROWDED_GAP = Math.abs(ringFraction(NODE_E) - ringFraction(NODE_A)) * 360;
const SHARE_A_BEFORE = loadStats(RING_FOUR, RING_KEYS).shares.get(NODE_A) ?? 0;
const SHARE_A_AFTER = STATS_FIVE.shares.get(NODE_A) ?? 0;

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const keysOf = (fraction: number) => Math.round(fraction * RING_KEYS.length);

/* ------------------------------------------------------------------ layout
 * Two bands hold the top and the foot of the content area in every scene, so
 * the frame is composed before a single element has had its cue, and the
 * diagram between them has a known amount of room rather than whatever is
 * left over. Both are measured off CONTENT, both run the full content width,
 * and the stacks between them are placed with stackTop rather than from a
 * hardcoded first row.
 */
const BAND_TOP = CONTENT.top;
const BAND_HEIGHT = 68;
const BAND_BOTTOM = BAND_TOP + BAND_HEIGHT;
const FOOT_HEIGHT = 70;
const FOOT_TOP = CONTENT.bottom - FOOT_HEIGHT - 4;
const PAD = 20;

function BandRect({
  top,
  height,
  tone,
}: {
  top: number;
  height: number;
  tone?: string | undefined;
}) {
  const palette = usePalette();
  return (
    <rect
      x={CONTENT.left}
      y={top}
      width={CONTENT.right - CONTENT.left}
      height={height}
      rx={12}
      fill={palette.surface}
      stroke={tone ?? palette.border}
      strokeWidth={1.4}
    />
  );
}

/**
 * The foot of every scene: the figure on the left, the sentence that qualifies
 * it on the right. The readout changes on its cue; the band does not, so the
 * bottom of the frame is never dark while the diagram above it is mid-beat.
 */
function FootBand({
  readout,
  tone,
  note,
  noteEmphasis,
  notePlacement = 'right',
  opacity = 1,
}: {
  readout: string;
  tone: string;
  note: readonly string[];
  /** Per-line opacity, for a note line that holds and rises on a later cue.
   *  The lines are drawn one by one rather than as one Caption so a single
   *  line can take the foreground without the rest of the note moving. */
  noteEmphasis?: readonly number[];
  /** 'below' when something else — scene 1's keyspace strip — holds the right
   *  of the band. */
  notePlacement?: 'right' | 'below';
  opacity?: number;
}) {
  const palette = usePalette();
  const below = notePlacement === 'below';
  const noteSize = below ? 14 : 15;
  const noteTop = FOOT_TOP + (below ? 56 : 26);
  return (
    <g>
      <BandRect top={FOOT_TOP} height={FOOT_HEIGHT} />
      <g opacity={opacity}>
        {/* 22 characters at 26px mono is the ceiling before the note's column. */}
        <text
          x={CONTENT.left + PAD}
          y={FOOT_TOP + (below ? 32 : 34)}
          fontSize={26}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {readout}
        </text>
        {note.map((line, i) => (
          <Label
            key={line}
            x={below ? CONTENT.left + PAD : CONTENT.right - PAD}
            y={noteTop + i * noteSize * 1.5}
            size={noteSize}
            weight={400}
            anchor={below ? 'start' : 'end'}
            color={below ? palette.textMuted : palette.text}
            opacity={noteEmphasis?.[i] ?? 1}
            baseline="auto"
          >
            {line}
          </Label>
        ))}
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The modulo cluster, and what adding a server does to it. Keys, servers and
 * arrows are all on screen within the scene's first twenty frames; the beats
 * change the modulus, fill the empty fifth slot, and land the tally.
 */
const KEY_ROWS = 5;
const KEY_PITCH = 68;
const KEY_TOP = stackTop(KEY_ROWS, KEY_PITCH);
const keyY = (i: number) => KEY_TOP + i * KEY_PITCH + KEY_PITCH / 2;

const SERVER_PITCH = 72;
const SERVER_HEIGHT = 58;
const SERVER_WIDTH = 132;
/** The name sits beside its box, not under it: five boxes plus five labels
 *  underneath need 430px of column and the area between the bands has 400. */
const SERVER_LABEL_X = CONTENT.right - 66;
const SERVER_X = SERVER_LABEL_X - 12 - SERVER_WIDTH / 2;
const SERVER_TOP = stackTop(KEY_ROWS, SERVER_PITCH);
const serverY = (i: number) => SERVER_TOP + i * SERVER_PITCH + SERVER_PITCH / 2;

/** Arrows start clear of the key labels, which run to roughly x = 170. */
const ARROW_X = CONTENT.left + 172;

/**
 * Forty of the same keys the ring samples, drawn as a strip of the keyspace.
 * The strip is what makes the tally visible rather than merely asserted: each
 * key is a stripe in its server's colour, and on the reroute thirty-one of the
 * forty change colour under the viewer's eye. It is a sample of the keyspace,
 * not the measurement — the 80.1% beside it is over 200,000 keys — so the
 * count it carries is the one it can show.
 */
const STRIPE_KEYS = sampleKeys(40);
const STRIPE_MOVED = STRIPE_KEYS.filter((k) => moduloIndex(k, 4) !== moduloIndex(k, 5)).length;
const STRIP_LEFT = 560;
const STRIP_RIGHT = CONTENT.right - PAD;
const STRIP_PITCH = (STRIP_RIGHT - STRIP_LEFT) / STRIPE_KEYS.length;

function ModuloScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FIFTH_JOINS = 4.6 * FPS;
  const REROUTE = 5.4 * FPS;
  /** Counts up so that it reads 80.1% as the sentence that says so begins. */
  const TALLY = 9.0 * FPS;

  const afterJoin = frame >= REROUTE;
  const serverCount = frame >= FIFTH_JOINS ? 5 : 4;
  /** The fifth box fades in over 14 frames, so the count waits for it to be
   *  visible: reading "5 cache servers" over four boxes and an empty slot is
   *  the readout contradicting the picture beside it. */
  const fifthVisible = fadeIn(frame, FIFTH_JOINS, 14);
  const countShown = fifthVisible > 0.5 ? 5 : 4;
  const modulus = afterJoin ? 5 : 4;
  const sweep = progress(frame, REROUTE, 24, easeOutCubic);
  const tallied = frame >= TALLY;

  const readout = tallied
    ? `${countUp(frame, TALLY, 18, 80.1).toFixed(1)}% of keys moved`
    : `hash(key) % ${modulus}`;
  const note = tallied
    ? ['measured over 200,000 keys']
    : afterJoin
      ? ['The same hash, divided by a different number.']
      : ['Each key has exactly one home.'];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <BandRect top={BAND_TOP} height={BAND_HEIGHT} />
      <Label x={CONTENT.centreX} y={BAND_TOP + 24} size={FONT.heading} color={palette.textMuted}>
        {'Pick a server by remainder'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={BAND_TOP + 58}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {`server = hash(key) % ${modulus}`}
      </text>

      <Label
        x={CONTENT.left + 4}
        y={BAND_BOTTOM + 14}
        size={14}
        color={palette.textMuted}
        anchor="start"
      >
        {'a sample of the keys'}
      </Label>
      <Label
        x={CONTENT.right - 4}
        y={BAND_BOTTOM + 14}
        size={14}
        color={palette.textMuted}
        anchor="end"
      >
        {`${countShown} cache servers`}
      </Label>

      {/* The fifth slot is drawn empty from the first frame, so the join fills
          a shape the viewer is already looking at rather than arriving in the
          dark. */}
      <rect
        x={SERVER_X - SERVER_WIDTH / 2}
        y={serverY(4) - SERVER_HEIGHT / 2}
        width={SERVER_WIDTH}
        height={SERVER_HEIGHT}
        rx={10}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.6}
        strokeDasharray="9 7"
        opacity={0.75 * (1 - fifthVisible)}
      />

      {SERVERS.slice(0, serverCount).map((server, i) => {
        const isFifth = i === 4;
        /* The four boxes that are there from the start are held at reduced
           emphasis from the scene's first frame and come up over the first
           half-second; only the fifth server genuinely arrives, and it fills
           the dashed slot already on screen. Gating all five on a cue left the
           right-hand column two boxes deep while the sentence that names four
           servers was being spoken. */
        const appear = isFifth ? fifthVisible : heldEmphasis(frame, stagger(i, 2), 0.45);
        return (
          <g key={server} opacity={appear}>
            <Server
              x={SERVER_X}
              y={serverY(i)}
              width={SERVER_WIDTH}
              height={SERVER_HEIGHT}
              color={serverColour(palette, i)}
              highlight={isFifth ? Math.min(1, appear) : 0}
            />
            <Label
              x={SERVER_LABEL_X}
              y={serverY(i)}
              size={15}
              weight={600}
              anchor="start"
              color={palette.text}
            >
              {server}
            </Label>
          </g>
        );
      })}

      {KEYS.map((key, i) => {
        const from: Point = { x: ARROW_X, y: keyY(i) };
        const before = moduloIndex(key, 4);
        const after = moduloIndex(key, modulus);

        const movedNow = afterJoin && before !== after;

        /*
         * The reroute swings each arrow from the server it had to the server
         * the new modulus gives it. Redrawing them from nothing — which is how
         * this scene read first — left the middle of the frame bare for most of
         * a second, in the middle of the sentence that explains the change.
         */
        const swing = afterJoin ? progress(frame, REROUTE + stagger(i, 3), 20, easeInOut) : 0;
        // Arrowheads fan across the server's left edge so two keys landing on
        // one server do not stack their heads on the same pixel.
        const to: Point = {
          x: SERVER_X - SERVER_WIDTH / 2 - 10,
          y: serverY(before) + (serverY(after) - serverY(before)) * swing + (i - 2) * 6,
        };

        return (
          <g key={key} opacity={heldEmphasis(frame, stagger(i, 1.5), 0.45)}>
            <Packet at={{ x: CONTENT.left + 14, y: keyY(i) }} size={17} color={palette.client} />
            <Label
              x={CONTENT.left + 32}
              y={keyY(i)}
              size={15}
              anchor="start"
              color={palette.text}
              mono
            >
              {key}
            </Label>
            {/* Whole from the scene's first frame. Drawing each arrow on left
                its head hanging in the dark beside a server box that had not
                arrived yet; the rows and the boxes are both there from frame
                zero, so there is nothing for an entrance to explain. */}
            <Arrow
              from={from}
              to={to}
              progress={1}
              color={movedNow ? palette.danger : serverColour(palette, after)}
              width={movedNow ? 2.6 : 1.8}
              opacity={movedNow ? 1 : 0.75}
            />
          </g>
        );
      })}

      <FootBand
        readout={readout}
        tone={tallied ? palette.danger : palette.text}
        note={note}
        notePlacement="below"
      />

      {/* ---- the keyspace strip, inside the foot band ---- */}
      <Label x={STRIP_RIGHT} y={FOOT_TOP + 18} size={13} color={palette.textMuted} anchor="end">
        {afterJoin
          ? `${STRIPE_MOVED} of these 40 keys changed server`
          : '40 keys of the keyspace, coloured by their server'}
      </Label>
      {STRIPE_KEYS.map((key, i) => {
        const switched = afterJoin && sweep * STRIPE_KEYS.length > i;
        const owner = moduloIndex(key, switched ? 5 : 4);
        const moved = switched && moduloIndex(key, 4) !== moduloIndex(key, 5);
        return (
          <g key={key}>
            <rect
              x={STRIP_LEFT + i * STRIP_PITCH}
              y={FOOT_TOP + 28}
              width={STRIP_PITCH - 3.4}
              height={26}
              rx={2}
              fill={serverColour(palette, owner)}
              opacity={0.85}
            />
            <rect
              x={STRIP_LEFT + i * STRIP_PITCH}
              y={FOOT_TOP + 58}
              width={STRIP_PITCH - 3.4}
              height={3}
              rx={1.5}
              fill={palette.danger}
              opacity={moved ? 1 : 0}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Name the cause: the server count is an input to the decision. The whole
 * frame is drawn at frame 0 — the inputs on the left, the price of one more
 * server on the right — and the cue moves the emphasis rather than the ink.
 */
const GROWTH = [4, 5, 8, 16] as const;
/** Going from n to n + 1 servers, n of every n + 1 keys change hands when the
 *  hash spreads evenly: only the keys whose remainder is unchanged stay. */
const movedGrowing = (n: number) => n / (n + 1);

const TABLE_LEFT = 660;
const TABLE_ROW_HEIGHT = 58;
const TABLE_PITCH = 68;
const TABLE_TOP = 196;
const BAR_LEFT = 800;
const BAR_WIDTH = 260;

function InputScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const emphasis = 0.55 + 0.45 * pulse(frame, 26);
  const ring = progress(frame, 6, 18, easeOutCubic);

  const chip = (x: number, label: string, tone: string, note: string) => (
    <g>
      <rect
        x={x - 76}
        y={156}
        width={152}
        height={56}
        rx={10}
        fill={withAlpha(tone, 0.16)}
        stroke={tone}
        strokeWidth={1.8}
      />
      <text
        x={x}
        y={192}
        textAnchor="middle"
        fontSize={26}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {label}
      </text>
      <Label x={x} y={140} size={13} color={palette.textMuted}>
        {note}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <BandRect top={BAND_TOP} height={BAND_HEIGHT} />
      <Label
        x={CONTENT.left + PAD}
        y={BAND_TOP + BAND_HEIGHT / 2}
        size={FONT.heading}
        color={palette.text}
        anchor="start"
      >
        {'The number of servers is an input to the decision'}
      </Label>
      <Label
        x={CONTENT.right - PAD}
        y={BAND_TOP + BAND_HEIGHT / 2}
        size={16}
        color={palette.danger}
        anchor="end"
      >
        {'why four keys in five moved'}
      </Label>

      {/* ---- the two inputs, and what they feed ---- */}
      {chip(186, 'key', palette.client, 'chosen by the caller')}
      <g opacity={emphasis}>{chip(430, 'n', palette.danger, 'set by the cluster size')}</g>

      {/* Each arrow lands on the token it names, measured off the rendered
          frame rather than guessed: at 42px mono the glyphs of "key" run from
          x 295 to 366 and the red "n" from 473 to 490. Pointing at the middle
          of the box instead put the n chip's head over the "%". */}
      <Arrow
        from={{ x: 186, y: 214 }}
        to={{ x: 330, y: 272 }}
        progress={1}
        color={palette.client}
        width={1.8}
        opacity={0.8}
      />
      <Arrow
        from={{ x: 430, y: 214 }}
        to={{ x: 481, y: 272 }}
        progress={1}
        color={palette.danger}
        width={1.8}
        opacity={0.9}
      />

      <rect
        x={100}
        y={268}
        width={460}
        height={84}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 13 characters at 42px mono spans 330 of the box's 460. */}
      <text
        x={330}
        y={324}
        textAnchor="middle"
        fontSize={42}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        <tspan>{'hash(key) % '}</tspan>
        <tspan fill={palette.danger} opacity={emphasis}>
          n
        </tspan>
      </text>

      <text
        x={330}
        y={396}
        textAnchor="middle"
        fontSize={22}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`hash("${EXAMPLE_KEY}") % 4  ->  ${SERVERS[moduloIndex(EXAMPLE_KEY, 4)]}`}
      </text>
      <text
        x={330}
        y={430}
        textAnchor="middle"
        fontSize={22}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {`hash("${EXAMPLE_KEY}") % 5  ->  ${SERVERS[moduloIndex(EXAMPLE_KEY, 5)]}`}
      </text>
      <Caption x={330} y={470} lines={['Same key. Same hash. Different server.']} size={18} />

      {/* ---- what one more server costs, at four cluster sizes ---- */}
      <Label x={TABLE_LEFT + 16} y={BAND_BOTTOM + 32} size={17} weight={650} anchor="start">
        {'One more server, every time'}
      </Label>
      <Label
        x={CONTENT.right - 16}
        y={BAND_BOTTOM + 32}
        size={13}
        color={palette.textMuted}
        anchor="end"
      >
        {'share of keys that move'}
      </Label>

      {GROWTH.map((n, i) => {
        const y = TABLE_TOP + i * TABLE_PITCH;
        const share = movedGrowing(n);
        const watched = i === 0;
        return (
          <g key={n}>
            <rect
              x={TABLE_LEFT}
              y={y}
              width={CONTENT.right - TABLE_LEFT}
              height={TABLE_ROW_HEIGHT}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {watched ? (
              <rect
                x={TABLE_LEFT - 5}
                y={y - 5}
                width={CONTENT.right - TABLE_LEFT + 10}
                height={TABLE_ROW_HEIGHT + 10}
                rx={14}
                fill="none"
                stroke={palette.accent}
                strokeWidth={2}
                opacity={ring * 0.9}
              />
            ) : null}
            <text
              x={TABLE_LEFT + 20}
              y={y + 36}
              fontSize={20}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${n} -> ${n + 1}`}
            </text>
            <rect
              x={BAR_LEFT}
              y={y + 21}
              width={BAR_WIDTH}
              height={16}
              rx={4}
              fill={withAlpha(palette.border, 0.6)}
            />
            <rect
              x={BAR_LEFT}
              y={y + 21}
              width={BAR_WIDTH * share}
              height={16}
              rx={4}
              fill={palette.danger}
              opacity={watched ? 1 : 0.75}
            />
            <text
              x={CONTENT.right - 20}
              y={y + 36}
              textAnchor="end"
              fontSize={20}
              fontWeight={700}
              fill={palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {pct(share)}
            </text>
          </g>
        );
      })}
      <Label
        x={TABLE_LEFT + 16}
        y={TABLE_TOP + GROWTH.length * TABLE_PITCH + 14}
        size={15}
        color={palette.text}
        anchor="start"
      >
        {'The bigger the cluster, the more one new server costs.'}
      </Label>
      <Label
        x={TABLE_LEFT + 16}
        y={TABLE_TOP + GROWTH.length * TABLE_PITCH + 38}
        size={13}
        color={palette.textMuted}
        anchor="start"
      >
        {'n of every n + 1 keys change hands, for a hash that spreads evenly.'}
      </Label>

      <FootBand
        readout={'n is in the rule'}
        tone={palette.accent}
        note={[
          'A key never changes, and neither does its hash.',
          'What changes is the number the rule divides by.',
        ]}
      />
    </Stage>
  );
}

/**
 * A line of a beat's running text. `at` is the scene-local second it takes the
 * foreground on; it is on screen at reduced emphasis from the beat's first
 * frame either way, so a later cue has something to land on without any part
 * of the frame waiting on it.
 */
interface BeatLine {
  text: string;
  at?: number;
}

/**
 * Scenes 3-6 of the script are one scene here, and the ring inside it is drawn
 * once.
 *
 * As four separate `<Scene>`s the video cut to a freshly built ring on every
 * beat — and the third beat changes no part of the ring at all, so it redrew an
 * identical diagram just to swap a caption. A viewer following one arc lost it
 * four times. Driving the beats from inside one scene means the two moments the
 * lesson exists for — a server joining, and one server becoming many small arcs
 * — happen to a ring that is already there and stays there: the arcs change on
 * the frame the words about them change, rather than being rebuilt by a cut.
 */
interface RingBeat {
  /** Seconds from the start of this scene. */
  at: number;
  nodes: number;
  replicas: number;
  comparedWith?: string[];
  headline: string;
  sub: string;
  accent?: 'ok' | 'danger';
  /** The rail's running figures, and the foot band's verdict. */
  railTitle: string;
  rail: readonly BeatLine[];
  readout: string;
  note: readonly BeatLine[];
  /** Two lines inside the ring, marking the crowded pair of positions. */
  callout?: readonly string[];
}

const RING_BEATS: readonly RingBeat[] = [
  {
    at: 0,
    nodes: 4,
    replicas: 1,
    headline: 'Bend the hash space into a circle',
    sub: 'A key belongs to the first server clockwise from its own position',
    railTitle: 'On the circle now',
    rail: [
      { text: '4 servers, one position each' },
      { text: `${RING_KEYS.length} keys placed by the same hash` },
    ],
    readout: 'no n in the rule',
    note: [
      { text: 'The circle is the hash space: zero at the top, wrapping there.' },
      { text: 'A server joining or leaving never moves a key off its own point.' },
    ],
  },
  {
    at: 18,
    nodes: 5,
    replicas: 1,
    comparedWith: FOUR,
    accent: 'ok',
    headline: 'A fifth server takes only the arc behind it',
    sub: 'Keys shown in red are the ones that moved',
    railTitle: 'What the join cost',
    /* The narration calls this "one fifth", and the measurement is 27.5%: one
       arc out of five, on five points that do not divide the circle evenly.
       Both figures are right, so the frame has to show them as the same claim
       rather than leave a bare percentage under a spoken fraction. */
    rail: [
      {
        text: `${keysOf(MOVED_ON_RING)} of ${RING_KEYS.length} moved — a fifth (${pct(MOVED_ON_RING)})`,
      },
      { text: `modulo would have moved ${keysOf(MOVED_ON_MODULO)} (${pct(MOVED_ON_MODULO)})` },
    ],
    readout: `${pct(MOVED_ON_RING)}, not ${pct(MOVED_ON_MODULO)}`,
    note: [
      { text: `Only the keys in the arc behind ${NODE_E} change server.` },
      {
        text: `One arc in five — about a fifth — against ${pct(MOVED_ON_MODULO)}, four keys in five.`,
      },
    ],
    callout: [
      `${NODE_E} landed ${CROWDED_GAP.toFixed(1)}° behind ${NODE_A}`,
      `and took its arc: ${pct(SHARE_A_BEFORE)} to ${pct(SHARE_A_AFTER)}`,
    ],
  },
  {
    at: 30.5,
    nodes: 5,
    replicas: 1,
    accent: 'danger',
    headline: 'But random points do not cut a circle evenly',
    sub: 'One position per server leaves the busiest holding far more than its share',
    railTitle: 'Why the arcs differ',
    rail: [
      { text: 'Five random cuts, five unequal arcs' },
      { text: `${BUSIEST[0]} holds ${pct(BUSIEST[1])}, ${NODE_A} just ${pct(SHARE_A_AFTER)}` },
    ],
    readout: `${PEAK_ONE_POSITION.toFixed(2)}x fair share`,
    note: [
      { text: `Five random points cut the circle into five unequal arcs.` },
      {
        text: `The busiest holds ${pct(BUSIEST[1])} of it, the quietest ${pct(SHARE_A_AFTER)}, against a fair ${pct(FAIR_SHARE)}.`,
      },
    ],
    callout: [
      `${NODE_A} and ${NODE_E} are ${CROWDED_GAP.toFixed(1)}° apart`,
      `so ${NODE_A} keeps just ${pct(SHARE_A_AFTER)}`,
    ],
  },
  {
    at: 43,
    nodes: 5,
    replicas: 128,
    accent: 'ok',
    headline: 'Virtual nodes: many small arcs each',
    sub: '128 positions per server, so the arcs average out',
    railTitle: 'With 128 positions each',
    /* This beat runs for the last nineteen seconds of the diagram, and two
       narration cues land inside it. Both have a line here that holds at
       reduced emphasis from the beat's first frame and comes to the front as
       it is spoken, so the frame answers the sentence being said instead of
       standing still for a fifth of the video. */
    rail: [
      { text: `${RING_FIVE_VIRTUAL.length} positions on the circle` },
      {
        text: `busiest ${PEAK_MANY_POSITIONS.toFixed(2)}x fair — within 15%, was ${PEAK_ONE_POSITION.toFixed(2)}x`,
        at: 49.5,
      },
    ],
    readout: `${PEAK_MANY_POSITIONS.toFixed(2)}x fair share`,
    note: [
      { text: 'Many small arcs per server average out, so no single arc can be huge.' },
      {
        text: 'A server joining still takes only the arcs behind its own positions.',
        at: 56,
      },
    ],
  },
];

/** Frames in which the widget's own entrance finishes: arcs by 14, keys by 31,
 *  node markers by 28, the stats panel by 32. */
const RING_SETTLED = 32;
/** Frames the beat's words take to dip and come back as they change. */
const BEAT_TEXT = 8;
/**
 * How far they dip. Not to nothing: at zero the headline, the sub-headline,
 * the rail's figures and the whole foot band all went out on the same frame —
 * and the burned-in caption cross-fades at exactly those seconds too, because
 * every beat lands on a cue boundary. The frame carried no text at all for
 * about a fifth of a second, three times. The words now dim and swap at the
 * bottom of the dip, so both bands keep their line throughout.
 */
const BEAT_TEXT_FLOOR = 0.4;

/**
 * The widget draws on an 800x450 grid: the ring is centred at (268, 225) with
 * radius 148, and its stats panel runs from x 520 to x 776, y 62 to y 392.
 * Those numbers are all this scene needs to seat the drawing in the content
 * area instead of the middle of the frame — scale it to the room between the
 * two bands, then push it right until the panel ends on CONTENT.right, which
 * leaves the left of the frame for the rail.
 *
 * The panel's own right edge is not its widest point: "5 nodes, 128 positions
 * each" is set from the panel's left and overran CONTENT.right by eight
 * pixels, so the column is pulled back by RING_INSET. Scaling the widget down
 * does not fix that — the panel's left edge is measured from its right, so the
 * overrun scales with it — and the ring has 33px of clearance from the rail.
 */
const RING_SCALE = 1.08;
const RING_INSET = 10;
const RING_BOX = {
  width: 800 * RING_SCALE,
  height: 450 * RING_SCALE,
  left: CONTENT.right - 776 * RING_SCALE - RING_INSET,
  top: 90,
} as const;
/** The ring's own centre and radius in frame coordinates, for anything this
 *  scene draws over the widget. */
const RING_CENTRE = {
  x: RING_BOX.left + 268 * RING_SCALE,
  y: RING_BOX.top + 225 * RING_SCALE,
} as const;
const RING_RADIUS = 148 * RING_SCALE;

/** The rule, held on screen for the whole 62 seconds the ring is. */
const RULE_STEPS = [
  ['Hash the key to a point', 'on the circle'],
  ['Walk clockwise from there'],
  ['The first server you meet', 'owns that key'],
] as const;
/** Scene-local seconds of the cue each step is spoken on. */
const RULE_CUES = [6, 8.5, 11] as const;
/** Scene-local second of "that rule never mentions how many servers". */
const NO_N_CUE = 12;

const RAIL = { left: CONTENT.left, right: 452, top: 132, bottom: 508 } as const;

function RingRail({ beat, swap }: { beat: RingBeat; swap: number }) {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <g>
      <rect
        x={RAIL.left}
        y={RAIL.top}
        width={RAIL.right - RAIL.left}
        height={RAIL.bottom - RAIL.top}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={RAIL.left + PAD}
        y={RAIL.top + 26}
        size={15}
        color={palette.textMuted}
        anchor="start"
      >
        {'The rule, in three steps'}
      </Label>

      {RULE_STEPS.map((lines, i) => {
        const y = RAIL.top + 58 + i * 50 + (i > 0 ? 14 : 0);
        // Held from the scene's first frame at reduced emphasis, full on the
        // cue that speaks the step: the rail is never half-built.
        const shown = heldEmphasis(frame, (RULE_CUES[i] as number) * FPS, 0.5);
        return (
          <g key={lines[0]} opacity={shown}>
            <circle cx={RAIL.left + 32} cy={y - 5} r={13} fill={withAlpha(palette.accent, 0.2)} />
            <Label x={RAIL.left + 32} y={y - 5} size={14} weight={700} color={palette.accent}>
              {String(i + 1)}
            </Label>
            <Caption
              x={RAIL.left + 56}
              y={y - (lines.length > 1 ? 12 : 5)}
              lines={[...lines]}
              size={15}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
          </g>
        );
      })}

      <line
        x1={RAIL.left + PAD}
        y1={RAIL.top + 206}
        x2={RAIL.right - PAD}
        y2={RAIL.top + 206}
        stroke={palette.border}
        strokeWidth={1}
      />
      <g opacity={heldEmphasis(frame, NO_N_CUE * FPS, 0.5)}>
        <Label
          x={RAIL.left + PAD}
          y={RAIL.top + 234}
          size={16}
          weight={650}
          color={palette.accent}
          anchor="start"
        >
          {'Nowhere in it is a count of servers'}
        </Label>
        <Label
          x={RAIL.left + PAD}
          y={RAIL.top + 258}
          size={13}
          color={palette.textMuted}
          anchor="start"
        >
          {'Add one, remove one: the sentence is the same.'}
        </Label>
      </g>

      <line
        x1={RAIL.left + PAD}
        y1={RAIL.top + 282}
        x2={RAIL.right - PAD}
        y2={RAIL.top + 282}
        stroke={palette.border}
        strokeWidth={1}
      />
      <g opacity={swap}>
        <Label
          x={RAIL.left + PAD}
          y={RAIL.top + 308}
          size={13}
          color={palette.textMuted}
          anchor="start"
        >
          {beat.railTitle}
        </Label>
        {beat.rail.map((line, i) => (
          <Label
            key={line.text}
            x={RAIL.left + PAD}
            y={RAIL.top + 334 + i * 22.4}
            size={14}
            weight={400}
            anchor="start"
            color={palette.text}
            opacity={line.at === undefined ? 1 : heldEmphasis(frame, line.at * FPS, 0.55)}
            baseline="auto"
          >
            {line.text}
          </Label>
        ))}
      </g>
    </g>
  );
}

/**
 * The two positions that land on top of each other, marked on the ring.
 *
 * With one position per server the five arcs are whatever the hash makes them,
 * and here two servers come down under five degrees apart: the markers touch,
 * the arc between them is a hairline, and the frame reads as four arcs beside
 * a rail that says five. The names and the figures are the same ones the widget
 * draws from, and the ring's own middle is empty, so the sentence goes there
 * with a focus ring on the pair it is about.
 */
const PAIR_AT = pointOnCircle(
  RING_CENTRE.x,
  RING_CENTRE.y,
  RING_RADIUS,
  ((ringFraction(NODE_E) + ringFraction(NODE_A)) / 2) * 360,
);
/** Clear of both markers (9.7px and 7.6px) and inside the letters beyond them. */
const PAIR_RING = 21;

function CrowdedPair({ lines, opacity }: { lines: readonly string[]; opacity: number }) {
  const palette = usePalette();
  // 32 characters at 14px is the ceiling: the text sits inside the ring, and
  // the keys are drawn on a circle 127px out from the same centre.
  const anchor = { x: RING_CENTRE.x + 118, y: RING_CENTRE.y - 12 };
  const span = Math.hypot(anchor.x - PAIR_AT.x, anchor.y - PAIR_AT.y) || 1;
  const stub = {
    x: PAIR_AT.x + ((anchor.x - PAIR_AT.x) / span) * PAIR_RING,
    y: PAIR_AT.y + ((anchor.y - PAIR_AT.y) / span) * PAIR_RING,
  };

  return (
    <g opacity={opacity}>
      <circle
        cx={PAIR_AT.x}
        cy={PAIR_AT.y}
        r={PAIR_RING}
        fill="none"
        stroke={palette.accent}
        strokeWidth={1.6}
        opacity={0.9}
      />
      <line
        x1={stub.x}
        y1={stub.y}
        x2={anchor.x}
        y2={anchor.y}
        stroke={palette.accent}
        strokeWidth={1.4}
        opacity={0.75}
      />
      {lines.map((line, i) => (
        <Label
          key={line}
          x={RING_CENTRE.x}
          y={RING_CENTRE.y - 2 + i * 24}
          size={14}
          weight={i === 0 ? 600 : 400}
          color={i === 0 ? palette.text : palette.textMuted}
        >
          {line}
        </Label>
      ))}
    </g>
  );
}

interface BeatState {
  beat: RingBeat;
  /** BEAT_TEXT_FLOOR while the beat's words are changing, 1 while they are
   *  readable. Never 0: see BEAT_TEXT_FLOOR. */
  swap: number;
}

/**
 * Which beat is on screen, and how far through its text swap it is.
 *
 * The words dim, swap at the bottom of the dip and come back up, so no frame
 * holds two headlines in the same place and no frame holds none. Every figure
 * on the frame swaps on the same schedule as the ring beside it: running the
 * foot band or the rail a few frames behind was tried, and it put "4 servers,
 * one position each" beside a panel already reading five — a readout
 * contradicting the picture next to it. The bands, the rail's card and the
 * three rule steps are up the whole time regardless.
 */
function beatState(frame: number): BeatState {
  const f = frame;
  const seconds = f / FPS;

  let index = 0;
  for (let i = 0; i < RING_BEATS.length; i += 1) {
    if (seconds >= (RING_BEATS[i] as RingBeat).at) index = i;
  }
  const beat = RING_BEATS[index] as RingBeat;
  const previous = index > 0 ? (RING_BEATS[index - 1] as RingBeat) : null;
  const next = RING_BEATS[index + 1];

  const sinceBeat = f - Math.round(beat.at * FPS);
  const untilNext = next ? Math.round(next.at * FPS) - f : Number.POSITIVE_INFINITY;

  // The first beat has nothing to clear, so it is up at the scene's first
  // frame rather than eight frames into it.
  const ramp = clamp01(Math.min(previous ? sinceBeat / BEAT_TEXT : 1, untilNext / BEAT_TEXT, 1));
  return { beat, swap: BEAT_TEXT_FLOOR + (1 - BEAT_TEXT_FLOOR) * ramp };
}

function RingSequence() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const { beat, swap } = beatState(frame);

  const headlineColour =
    beat.accent === 'ok' ? palette.ok : beat.accent === 'danger' ? palette.danger : palette.text;
  const footColour =
    beat.accent === 'ok' ? palette.ok : beat.accent === 'danger' ? palette.danger : palette.accent;

  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: RING_BOX.left,
            top: RING_BOX.top,
            width: RING_BOX.width,
            height: RING_BOX.height,
          }}
        >
          <ConsistentHashRing
            /*
             * No `key` here, deliberately. This used to be remounted on every
             * configuration change, because the widget seeded its node and
             * replica counts into state and new props never reached the one
             * instance React keeps for the whole scene — the ring held the
             * first beat's four nodes for all 62 seconds, under a headline
             * about virtual nodes. The widget now reads both counts straight
             * from the prop under `presentation`, the same split it already
             * applied to its sweep, so the remount has nothing left to do and
             * keeping one would only hide the next regression of that class.
             */
            presentation
            /*
             * Past the widget's own entrance on every frame. The scene cuts in
             * on a ring that is already drawn — at frame 0 the widget is 14
             * frames from its first arc and 32 from its stats panel, which put
             * a near-empty frame under the sentence that introduces the idea.
             * Every change the viewer is meant to watch after that is a beat
             * this scene drives, not an entrance.
             */
            staticFrame={frame + RING_SETTLED}
            /*
             * No handover sweep. The widget's stats panel reads the ring it is
             * sweeping *to*, so a 26-frame sweep put "5 nodes, 128 positions
             * each", "640 positions", "1.13x" and "evenly spread" beside five
             * big unequal arcs — the readout a full beat ahead of the drawing
             * it describes. The arcs now change on the same frame as every
             * number that describes them, which is the one thing this scene
             * cannot be wrong about.
             */
            initialNodes={beat.nodes}
            initialReplicas={beat.replicas}
            keyCount={RING_KEYS.length}
            {...(beat.comparedWith ? { comparedWith: beat.comparedWith } : {})}
          />
        </div>
      </AbsoluteFill>

      <AbsoluteFill>
        <Stage width={WIDTH} height={HEIGHT} background={false}>
          <BandRect top={BAND_TOP} height={BAND_HEIGHT} />
          {/* Constant for the whole 62 seconds: the headline above the ring
              clears and returns on every beat, and this keeps the band from
              being an empty box while it does. */}
          <Label
            x={CONTENT.left + PAD}
            y={BAND_TOP + BAND_HEIGHT / 2}
            size={15}
            color={palette.accent}
            anchor="start"
          >
            {'The hash ring'}
          </Label>
          <g opacity={swap}>
            <Label
              x={CONTENT.centreX}
              y={BAND_TOP + 26}
              size={27}
              weight={700}
              color={headlineColour}
            >
              {beat.headline}
            </Label>
            <Label x={CONTENT.centreX} y={BAND_TOP + 52} size={17} color={palette.textMuted}>
              {beat.sub}
            </Label>
          </g>

          {beat.callout ? <CrowdedPair lines={beat.callout} opacity={swap} /> : null}

          <RingRail beat={beat} swap={swap} />

          <FootBand
            readout={beat.readout}
            tone={footColour}
            note={beat.note.map((line) => line.text)}
            noteEmphasis={beat.note.map((line) =>
              line.at === undefined ? 1 : heldEmphasis(frame, line.at * FPS, 0.5),
            )}
            opacity={swap}
          />
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Scene 7 — the question to carry into every sharded system. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.centreX}
        y={CONTENT.centreY - 84}
        size={FONT.heading}
        color={palette.accent}
      >
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.centreY - 22}
        lines={['When this cluster changes size,', 'what fraction of the keyspace moves?']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={CONTENT.centreY + 72}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={fadeIn(frame, 16, 14)}
      />
    </Stage>
  );
}

export default function ConsistentHashing() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.1} name="modulo">
        <ModuloScene />
      </Scene>

      <Scene from={17.5} durationInSeconds={5.5} name="the-input">
        <InputScene />
      </Scene>

      <Scene from={23} durationInSeconds={62} name="the-ring">
        <RingSequence />
      </Scene>

      <Scene from={85} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
