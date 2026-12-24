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
  clamp01,
  countUp,
  easeOutCubic,
  fadeIn,
  hash32,
  interpolate,
  progress,
  pulse,
  riseIn,
  stagger,
  usePalette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Consistent Hashing';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Real keys, hashed with the same function the widget and the tests use, so
 *  the arrows in the video show the assignment the code actually produces. */
/**
 * Five real keys, hashed with the same function the widget and the tests use.
 * The sample is chosen so that four of the five change server between % 4 and
 * % 5 — the 80% the tally reports — rather than showing an unrepresentative
 * handful next to a number that disagrees with it.
 */
const KEYS = ['user:208', 'cart:201', 'sess:208', 'post:208', 'img:200'];
const SERVERS = ['node-a', 'node-b', 'node-c', 'node-d', 'node-e'];

const KEY_X = 210;
/** Arrows start clear of the key labels, which run to roughly x = 350. */
const ARROW_X = 366;
const SERVER_X = 900;
const keyY = (i: number) => 186 + i * 74;
const serverY = (i: number) => 150 + i * 92;
/** Left of the server column, so the tally never covers a server. */
const TALLY_X = 330;

const moduloIndex = (key: string, n: number) => hash32(key) % n;

/** One key followed through both moduli, to make the abstract point concrete. */
const EXAMPLE_KEY = KEYS.find((k) => moduloIndex(k, 4) !== moduloIndex(k, 5)) as string;

const serverColour = (palette: ReturnType<typeof usePalette>, i: number) =>
  [palette.compute, palette.data, palette.cache, palette.queue, palette.route][i] as string;

/**
 * Scene 1 — the modulo cluster, and what adding a server does to it.
 * Beats: keys and four servers appear, arrows route, a fifth server joins,
 * arrows re-route and the ones that moved turn red, then the tally lands.
 */
function ModuloScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FIFTH_JOINS = 4.6 * FPS;
  const REROUTE = 5.4 * FPS;
  const TALLY = 9.6 * FPS;

  const afterJoin = frame >= REROUTE;
  const serverCount = frame >= FIFTH_JOINS ? 5 : 4;
  const modulus = afterJoin ? 5 : 4;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={64} size={FONT.heading} color={palette.textMuted}>
          {'Pick a server by remainder'}
        </Label>
        <text
          x={WIDTH / 2}
          y={104}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {`server = hash(key) % ${modulus}`}
        </text>
      </g>

      {SERVERS.slice(0, serverCount).map((server, i) => {
        const isFifth = i === 4;
        const appear = isFifth
          ? fadeIn(frame, FIFTH_JOINS, 14)
          : fadeIn(frame, 6 + stagger(i, 3), 12);
        return (
          <Server
            key={server}
            x={SERVER_X}
            y={serverY(i)}
            width={132}
            height={64}
            label={server}
            opacity={appear}
            color={serverColour(palette, i)}
            highlight={isFifth ? Math.min(1, appear) : 0}
          />
        );
      })}

      {KEYS.map((key, i) => {
        const from: Point = { x: ARROW_X, y: keyY(i) };
        const before = moduloIndex(key, 4);
        const after = moduloIndex(key, modulus);
        const to: Point = { x: SERVER_X - 74, y: serverY(after) };
        const movedNow = afterJoin && before !== after;

        // Arrows draw in on entry, then redraw from scratch after the reroute.
        const drawStart = afterJoin ? REROUTE + stagger(i, 3) : 18 + stagger(i, 4);
        const progress = interpolate(frame, [drawStart, drawStart + 20], [0, 1]);
        const appear = fadeIn(frame, 4 + stagger(i, 3), 12);

        return (
          <g key={key} opacity={appear}>
            <Packet at={{ x: KEY_X, y: keyY(i) }} size={17} color={palette.client} />
            <Label
              x={KEY_X + 18}
              y={keyY(i)}
              size={FONT.sublabel}
              anchor="start"
              color={palette.text}
              mono
            >
              {key}
            </Label>
            <Arrow
              from={from}
              to={to}
              progress={progress}
              color={movedNow ? palette.danger : serverColour(palette, after)}
              width={movedNow ? 2.6 : 1.8}
              opacity={movedNow ? 1 : 0.75}
            />
          </g>
        );
      })}

      <g opacity={fadeIn(frame, TALLY, 16)}>
        <rect
          x={TALLY_X - 225}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 96}
          width={450}
          height={72}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={TALLY_X}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 56}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${countUp(frame, TALLY, 24, 80.1).toFixed(1)}% of keys moved`}
        </text>
        <Caption
          x={TALLY_X}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 30}
          lines={['measured over 200,000 keys']}
          size={FONT.small}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — name the cause: the server count is an input to the decision. */
function InputScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 18, 16);
  const emphasis = 0.55 + 0.45 * pulse(frame, 26);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <text
          x={WIDTH / 2}
          y={286}
          textAnchor="middle"
          fontSize={56}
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
          x={WIDTH / 2}
          y={382}
          textAnchor="middle"
          fontSize={26}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`hash("${EXAMPLE_KEY}") % 4  ->  ${SERVERS[moduloIndex(EXAMPLE_KEY, 4)]}`}
        </text>
        <text
          x={WIDTH / 2}
          y={424}
          textAnchor="middle"
          fontSize={26}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`hash("${EXAMPLE_KEY}") % 5  ->  ${SERVERS[moduloIndex(EXAMPLE_KEY, 5)]}`}
        </text>
        <Caption
          x={WIDTH / 2}
          y={472}
          lines={['Same key. Same hash. Different server.']}
          size={20}
        />
      </g>
    </Stage>
  );
}

/** The cluster as it stands before the fifth server joins. */
const FOUR = SERVERS.slice(0, 4);

/**
 * Scenes 3-6 of the script are one scene here, and the ring inside it is drawn
 * once.
 *
 * As four separate `<Scene>`s the video cut to a freshly built ring on every
 * beat — and the third beat changes no part of the ring at all, so it redrew an
 * identical diagram just to swap a caption. A viewer following one arc lost it
 * four times. Driving the beats from inside one scene means the two moments the
 * lesson exists for — a server joining, and one server becoming many small arcs
 * — are things you watch happen rather than find already done.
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
}

const RING_BEATS: readonly RingBeat[] = [
  {
    at: 0,
    nodes: 4,
    replicas: 1,
    headline: 'Bend the hash space into a circle',
    sub: 'A key belongs to the first server clockwise from its own position',
  },
  {
    at: 18,
    nodes: 5,
    replicas: 1,
    comparedWith: FOUR,
    accent: 'ok',
    headline: 'A fifth server takes only the arc behind it',
    sub: 'Keys shown in red are the ones that moved',
  },
  {
    at: 30.5,
    nodes: 5,
    replicas: 1,
    accent: 'danger',
    headline: 'But random points do not cut a circle evenly',
    sub: 'One position per server leaves the busiest holding far more than its share',
  },
  {
    at: 43,
    nodes: 5,
    replicas: 128,
    accent: 'ok',
    headline: 'Virtual nodes: many small arcs each',
    sub: '128 positions per server, so the arcs average out',
  },
];

/** Frames a beat's change takes to sweep across the ring. */
const BEAT_SWEEP = 26;
/** Frames the headline takes to clear, and to return on the next beat. */
const BEAT_TEXT = 8;

function RingSequence() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < RING_BEATS.length; i += 1) {
    if (seconds >= (RING_BEATS[i] as RingBeat).at) index = i;
  }
  const beat = RING_BEATS[index] as RingBeat;
  const previous = index > 0 ? (RING_BEATS[index - 1] as RingBeat) : null;
  const next = RING_BEATS[index + 1];

  const sinceBeat = frame - Math.round(beat.at * FPS);
  const untilNext = next ? Math.round(next.at * FPS) - frame : Number.POSITIVE_INFINITY;

  /*
   * The headline clears before its beat ends and returns after the next
   * begins, so no frame holds two headlines in the same place. The ring
   * underneath never goes anywhere, which is the point.
   */
  const headlineOpacity = clamp01(Math.min(sinceBeat / BEAT_TEXT, untilNext / BEAT_TEXT, 1));
  const sweep = previous ? progress(sinceBeat, 0, BEAT_SWEEP, easeOutCubic) : 1;

  const headlineColour =
    beat.accent === 'ok' ? palette.ok : beat.accent === 'danger' ? palette.danger : palette.text;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 20 }}>
        <div style={{ opacity: headlineOpacity, textAlign: 'center' }}>
          <div style={{ fontSize: 27, fontWeight: 700, color: headlineColour }}>
            {beat.headline}
          </div>
          <div style={{ marginTop: 6, fontSize: 17, color: palette.textMuted }}>{beat.sub}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 54,
          paddingBottom: CAPTION_BAND_HEIGHT,
        }}
      >
        <div style={{ width: 1010, height: 568 }}>
          <ConsistentHashRing
            presentation
            staticFrame={frame}
            initialNodes={beat.nodes}
            initialReplicas={beat.replicas}
            keyCount={240}
            {...(beat.comparedWith ? { comparedWith: beat.comparedWith } : {})}
            {...(previous
              ? {
                  handoverFrom: { nodes: previous.nodes, replicas: previous.replicas },
                  handoverProgress: sweep,
                }
              : {})}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Scene 7 — the question to carry into every sharded system. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={244} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={306}
          lines={['When this cluster changes size,', 'what fraction of the keyspace moves?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={400}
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
