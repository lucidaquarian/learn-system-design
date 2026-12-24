import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Server,
  Stage,
  countUp,
  fadeIn,
  interpolate,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Adding a Cache and Watching It Help';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** The module's shared layout. The cache finally occupies the gap the first two
 *  videos left between the app instance and the database. */
const ROW_Y = CONTENT.centreY;
const CLIENT_X = 175;
const APP_X = 500;
const CACHE_X = 800;
const DB_X = 1090;

const APP_RIGHT = APP_X + 84;
const CACHE_LEFT = CACHE_X - 76;
const CACHE_RIGHT = CACHE_X + 76;
const DB_LEFT = DB_X - 74;

/** The bypass the app takes on a miss, routed under the cache on purpose: in
 *  cache-aside the cache never talks to the database. */
const MISS_PATH: Point[] = [
  { x: APP_X, y: ROW_Y + 42 },
  { x: APP_X, y: 500 },
  { x: DB_X, y: 500 },
  { x: DB_X, y: ROW_Y + 62 },
];

/** The write path for the staleness scene, routed over the cache so it does not
 *  collide with the two panels along the bottom. */
const WRITE_PATH: Point[] = [
  { x: APP_X, y: ROW_Y - 42 },
  { x: APP_X, y: 186 },
  { x: DB_X, y: 186 },
  { x: DB_X, y: ROW_Y - 62 },
];

/** A labelled number, used for every before/after measurement in this lesson. */
function Stat({
  x,
  y,
  value,
  label,
  colour,
  size = 36,
}: {
  x: number;
  y: number;
  value: string;
  label: string;
  colour: string;
  size?: number;
}) {
  return (
    <g>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontSize={size}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
      <Caption x={x} y={y + 26} lines={[label]} size={15} />
    </g>
  );
}

/** Scene 1 — the system from lesson two, and its baseline numbers. */
function BaselineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const NUMBERS = 5.1 * FPS;
  const SKEW = 10.6 * FPS;

  const load = packetTravel(Math.max(0, frame - 12) % 38, 0, 26, [
    { x: CLIENT_X + 58, y: ROW_Y },
    { x: APP_X, y: ROW_Y },
    { x: DB_LEFT, y: ROW_Y },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Client x={CLIENT_X} y={ROW_Y} label="client" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y }}
          to={{ x: APP_X - 84, y: ROW_Y }}
          progress={fadeIn(frame, 4, 12)}
          color={palette.client}
        />
        <Server x={APP_X} y={ROW_Y} width={148} label="instance" />
        <Arrow
          from={{ x: APP_RIGHT, y: ROW_Y }}
          to={{ x: DB_LEFT, y: ROW_Y }}
          progress={fadeIn(frame, 10, 16)}
          color={palette.data}
          label="one lookup per redirect"
        />
        <Database
          x={DB_X}
          y={ROW_Y}
          width={132}
          height={112}
          label="links"
          highlight={frame >= SKEW ? fadeIn(frame, SKEW, 14) : 0}
        />
      </g>

      {frame >= 12 ? <Packet at={load.point} size={14} color={palette.packet} trail={20} /> : null}

      <Caption
        x={DB_X}
        y={142}
        lines={['the same few links,', 'over and over']}
        size={19}
        color={palette.text}
        opacity={fadeIn(frame, SKEW, 14)}
      />

      <g opacity={fadeIn(frame, NUMBERS, 14)}>
        <rect
          x={240}
          y={430}
          width={800}
          height={116}
          rx={14}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={2}
        />
        <Label x={640} y={458} size={13} color={palette.textMuted} weight={700}>
          {'Baseline, at a steady 500 redirects per second'}
        </Label>
        <Stat x={390} y={510} value="9 ms" label="p50" colour={palette.text} />
        <Stat x={640} y={510} value="34 ms" label="p99" colour={palette.text} />
        <Stat x={900} y={510} value="500 /s" label="database queries" colour={palette.data} />
      </g>
    </Stage>
  );
}

/** Scene 2 — look, miss, fetch, store, and then a hit. */
function CacheAsideScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const LOOK = 0.6 * FPS;
  const MISS = 5.5 * FPS;
  const FETCH = 11 * FPS;
  const STORE = 16.5 * FPS;
  const HIT = 19.5 * FPS;

  const lookHop = packetTravel(frame, LOOK + 8, 22, [
    { x: APP_RIGHT, y: ROW_Y },
    { x: CACHE_LEFT, y: ROW_Y },
  ]);
  const missHop = packetTravel(frame, FETCH, 34, MISS_PATH);
  const storeHop = packetTravel(frame, STORE, 20, [
    { x: APP_RIGHT, y: ROW_Y - 26 },
    { x: CACHE_LEFT, y: ROW_Y - 26 },
  ]);
  const hitHop = packetTravel(frame, HIT + 6, 22, [
    { x: CACHE_LEFT, y: ROW_Y + 26 },
    { x: APP_RIGHT, y: ROW_Y + 26 },
  ]);

  const steps = [
    { at: LOOK, text: '1. look' },
    { at: MISS, text: '2. miss' },
    { at: FETCH, text: '3. fetch from the source' },
    { at: STORE, text: '4. store, with an expiry' },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={76}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Cache-aside: the cache never talks to the database'}
      </Label>

      <Client x={CLIENT_X} y={ROW_Y} label="client" opacity={fadeIn(frame, 0, 10)} />
      <Arrow
        from={{ x: CLIENT_X + 58, y: ROW_Y }}
        to={{ x: APP_X - 84, y: ROW_Y }}
        progress={fadeIn(frame, 2, 10)}
        color={palette.client}
      />
      <Server x={APP_X} y={ROW_Y} width={148} label="instance" opacity={fadeIn(frame, 0, 10)} />

      <Arrow
        from={{ x: APP_RIGHT, y: ROW_Y }}
        to={{ x: CACHE_LEFT, y: ROW_Y }}
        progress={fadeIn(frame, LOOK, 12)}
        color={palette.cache}
        width={2.4}
      />
      <Cache
        x={CACHE_X}
        y={ROW_Y}
        width={140}
        height={92}
        label="cache"
        sublabel={frame >= STORE ? 'k3f9x2 -> example.com' : 'empty'}
        highlight={frame >= STORE ? fadeIn(frame, STORE, 12) : 0}
        opacity={fadeIn(frame, LOOK, 12)}
      />

      <Arrow
        from={MISS_PATH[0] as Point}
        to={MISS_PATH[3] as Point}
        via={[MISS_PATH[1] as Point, MISS_PATH[2] as Point]}
        progress={fadeIn(frame, FETCH - 6, 16)}
        color={palette.data}
        width={2.4}
        label="only on a miss"
        labelOffset={22}
      />
      <Database
        x={DB_X}
        y={ROW_Y}
        width={132}
        height={112}
        label="links"
        sublabel="source of truth"
        opacity={fadeIn(frame, 0, 10)}
      />

      {/* the miss verdict, replaced by the hit once the entry is stored */}
      <g opacity={frame >= STORE ? 0 : fadeIn(frame, MISS, 12)}>
        <rect
          x={CACHE_X - 54}
          y={200}
          width={108}
          height={42}
          rx={9}
          fill={withAlpha(palette.warn, 0.18)}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={CACHE_X} y={221} size={22} weight={700} color={palette.warn}>
          {'Miss'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, HIT, 12)}>
        <rect
          x={CACHE_X - 48}
          y={200}
          width={96}
          height={42}
          rx={9}
          fill={withAlpha(palette.ok, 0.18)}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label x={CACHE_X} y={221} size={22} weight={700} color={palette.ok}>
          {'Hit'}
        </Label>
      </g>

      {lookHop.visible ? (
        <Packet at={lookHop.point} size={14} color={palette.cache} trail={18} />
      ) : null}
      {missHop.visible ? (
        <Packet at={missHop.point} size={14} color={palette.data} trail={18} />
      ) : null}
      {storeHop.visible ? (
        <Packet at={storeHop.point} size={14} color={palette.cache} trail={18} label="set" />
      ) : null}
      {hitHop.visible ? <Packet at={hitHop.point} size={14} color={palette.ok} trail={18} /> : null}

      {steps.map((step, i) => (
        <Label
          key={step.text}
          x={110}
          y={440 + i * 34}
          size={21}
          anchor="start"
          weight={600}
          color={i === 1 ? palette.warn : palette.text}
          opacity={fadeIn(frame, step.at, 12)}
        >
          {step.text}
        </Label>
      ))}

      <Caption
        x={CACHE_X}
        y={ROW_Y + 128}
        lines={['the next reader never reaches the database']}
        size={19}
        color={palette.ok}
        opacity={fadeIn(frame, HIT, 12)}
      />
    </Stage>
  );
}

/** Scene 3 — a hundred lookups, four of which miss. */
function HitRateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const MISSES = new Set([7, 23, 58, 81]);
  const cell = 32;
  const gap = 7;
  const gridX = 140;
  const gridY = 137;
  const gridMidX = gridX + (10 * cell + 9 * gap) / 2;
  const shown = Math.round(interpolate(frame, [6, 66], [0, 100]));
  const RESULT = 4.6 * FPS;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={gridMidX}
        y={104}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'one hundred lookups'}
      </Label>

      {/*
        All hundred slots are outlined from the first frame and fill in over the
        next two seconds. Built up from nothing, this scene opened on two rows
        huddled in a corner under a heading that said "one hundred lookups" —
        the count the scene is about was the one thing you could not see. An
        outline the fill lands in costs nothing and keeps the shape honest.
      */}
      {Array.from({ length: 100 }, (_, i) => {
        const row = Math.floor(i / 10);
        const col = i % 10;
        const isMiss = MISSES.has(i);
        const filled = i < shown;
        return (
          <rect
            key={i}
            x={gridX + col * (cell + gap)}
            y={gridY + row * (cell + gap)}
            width={cell}
            height={cell}
            rx={6}
            fill={filled ? (isMiss ? palette.data : withAlpha(palette.cache, 0.8)) : 'none'}
            stroke={
              filled ? (isMiss ? palette.data : palette.cache) : withAlpha(palette.cache, 0.3)
            }
            strokeWidth={1.5}
            {...(filled ? {} : { strokeDasharray: '3 3' })}
          />
        );
      })}

      <g opacity={fadeIn(frame, RESULT, 14)}>
        <text
          x={880}
          y={270}
          textAnchor="middle"
          fontSize={96}
          fontWeight={700}
          fill={palette.cache}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${countUp(frame, RESULT, 26, 96).toFixed(0)}%`}
        </text>
        <Label x={880} y={316} size={22} color={palette.textMuted}>
          {'hit rate'}
        </Label>

        <g opacity={fadeIn(frame, RESULT + 22, 14)}>
          <text
            x={880}
            y={406}
            textAnchor="middle"
            fontSize={38}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {'500 /s'}
          </text>
          <text
            x={880}
            y={462}
            textAnchor="middle"
            fontSize={38}
            fontWeight={700}
            fill={palette.ok}
            style={{ fontFamily: MONO_STACK }}
          >
            {'20 /s'}
          </text>
          <Caption x={880} y={500} lines={['what the database is still asked for']} size={16} />
        </g>
      </g>

      <Caption
        x={gridMidX}
        y={548}
        lines={['amber: served from the cache', 'purple: went to the database']}
        size={16}
        opacity={fadeIn(frame, RESULT, 14)}
      />
    </Stage>
  );
}

/** Scene 4 — the before/after bars, and why the tail did not move. */
function ResultScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WHY = 6 * FPS;
  const CLOSER = 12.5 * FPS;

  const barX = 360;
  const scale = 11.5;
  const rows = [
    { label: 'p50', before: 9, after: 4, y: 186 },
    { label: 'p99', before: 34, after: 20, y: 320 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={92}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'The same 500 requests a second, measured again'}
      </Label>

      {rows.map((row, i) => {
        const grow = fadeIn(frame, stagger(i, 10), 20);
        return (
          <g key={row.label} opacity={fadeIn(frame, stagger(i, 8), 12)}>
            <Label x={150} y={row.y + 32} size={30} anchor="start" weight={700}>
              {row.label}
            </Label>
            {[
              { value: row.before, y: row.y, colour: palette.textMuted, tag: 'before' },
              { value: row.after, y: row.y + 48, colour: palette.ok, tag: 'after' },
            ].map((bar) => (
              <g key={bar.tag}>
                <text
                  x={barX - 14}
                  y={bar.y + 25}
                  textAnchor="end"
                  fontSize={16}
                  fill={bar.colour}
                  opacity={grow}
                >
                  {bar.tag}
                </text>
                <rect
                  x={barX}
                  y={bar.y}
                  width={bar.value * scale * grow}
                  height={38}
                  rx={7}
                  fill={withAlpha(bar.colour, 0.32)}
                  stroke={bar.colour}
                  strokeWidth={2}
                />
                <text
                  x={barX + bar.value * scale * grow + 16}
                  y={bar.y + 26}
                  fontSize={24}
                  fontWeight={700}
                  fill={bar.colour}
                  style={{ fontFamily: MONO_STACK }}
                  opacity={grow}
                >
                  {`${bar.value} ms`}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={fadeIn(frame, WHY, 14)}>
        <rect
          x={150}
          y={452}
          width={980}
          height={106}
          rx={12}
          fill={palette.surface}
          stroke={palette.data}
          strokeWidth={2}
        />
        <Caption
          x={640}
          y={492}
          lines={[
            'The slowest request in a hundred is one of the four in a hundred that missed,',
            'and a miss now pays for the cache lookup as well as the database query.',
          ]}
          size={20}
          color={palette.text}
          lineHeight={1.45}
        />
      </g>

      <Label
        x={WIDTH / 2}
        y={584}
        size={23}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, CLOSER, 14)}
      >
        {'A cache moves the median a long way and the tail hardly at all'}
      </Label>
    </Stage>
  );
}

/** Scene 5 — two copies of one fact, and the two blunt tools for it. */
function StalenessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WRITE = 1.6 * FPS;
  const STALE = 5.6 * FPS;
  const TTL = 11.5 * FPS;
  const DELETE = 15.5 * FPS;

  const deleted = frame >= DELETE + 16;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={100}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Two copies of one fact'}
      </Label>

      <Client x={CLIENT_X} y={ROW_Y} label="editor" opacity={fadeIn(frame, 0, 10)} />
      <Server x={APP_X} y={ROW_Y} width={148} label="instance" opacity={fadeIn(frame, 0, 10)} />
      <Arrow
        from={{ x: CLIENT_X + 58, y: ROW_Y }}
        to={{ x: APP_X - 84, y: ROW_Y }}
        progress={fadeIn(frame, WRITE, 12)}
        color={palette.client}
        label="edit the link"
      />
      <Arrow
        from={WRITE_PATH[0] as Point}
        to={WRITE_PATH[3] as Point}
        via={[WRITE_PATH[1] as Point, WRITE_PATH[2] as Point]}
        progress={fadeIn(frame, WRITE + 10, 16)}
        color={palette.data}
        width={2.4}
      />
      <Database
        x={DB_X}
        y={ROW_Y}
        width={132}
        height={112}
        label="links"
        {...(frame >= STALE ? { sublabel: 'the NEW destination' } : {})}
        status={frame >= STALE ? 'ok' : 'idle'}
        opacity={fadeIn(frame, 0, 10)}
      />

      <Cache
        x={CACHE_X}
        y={ROW_Y}
        width={140}
        height={92}
        label="cache"
        sublabel={deleted ? 'empty again' : 'still the OLD destination'}
        status={deleted ? 'idle' : frame >= STALE ? 'danger' : 'idle'}
        opacity={fadeIn(frame, 0, 10)}
      />

      <g
        opacity={
          fadeIn(frame, STALE, 12) *
          (1 - fadeIn(frame, TTL - 10, 10)) *
          (0.65 + 0.35 * pulse(Math.max(0, frame - STALE), 36))
        }
      >
        <rect
          x={330}
          y={452}
          width={620}
          height={92}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Caption
          x={640}
          y={492}
          lines={['Until that entry expires, every reader', 'still gets the old destination.']}
          size={22}
          color={palette.danger}
          lineHeight={1.45}
        />
      </g>

      <g opacity={fadeIn(frame, TTL, 14)}>
        <rect
          x={250}
          y={452}
          width={360}
          height={104}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={430} y={488} size={24} weight={700} color={palette.warn}>
          {'expiry'}
        </Label>
        <Caption
          x={430}
          y={520}
          lines={['bounds how wrong you can be,', 'and costs you hit rate']}
          size={17}
        />
      </g>

      <g opacity={fadeIn(frame, DELETE, 14)}>
        <rect
          x={670}
          y={452}
          width={360}
          height={104}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label x={850} y={488} size={24} weight={700} color={palette.ok}>
          {'delete on write'}
        </Label>
        <Caption
          x={850}
          y={520}
          lines={['closes most of the window,', 'but not the gap after the commit']}
          size={17}
        />
      </g>
    </Stage>
  );
}

/** Scene 6 — the finished system, and what is still unknown about it. */
function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 0, 18, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={124}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'What you have now'}
      </Label>

      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Client x={CLIENT_X} y={ROW_Y} label="client" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y }}
          to={{ x: APP_X - 84, y: ROW_Y }}
          progress={fadeIn(frame, 4, 12)}
          color={palette.client}
          width={2.4}
        />
        <Server x={APP_X} y={ROW_Y} width={148} label="instance" sublabel="stateless" />
        <Arrow
          from={{ x: APP_RIGHT, y: ROW_Y }}
          to={{ x: CACHE_LEFT, y: ROW_Y }}
          progress={fadeIn(frame, 10, 14)}
          color={palette.cache}
          width={2.4}
        />
        <Cache
          x={CACHE_X}
          y={ROW_Y}
          width={140}
          height={92}
          label="cache"
          sublabel="96% hit rate"
        />
        <Arrow
          from={{ x: CACHE_RIGHT, y: ROW_Y }}
          to={{ x: DB_LEFT, y: ROW_Y }}
          progress={fadeIn(frame, 16, 14)}
          color={palette.data}
          width={2.4}
          dashed
          label="20 /s"
        />
        <Database x={DB_X} y={ROW_Y} width={132} height={112} label="links" />
      </g>

      <g opacity={fadeIn(frame, 28, 14)}>
        <Stat x={430} y={458} value="4 ms" label="p50" colour={palette.ok} />
        <Stat x={640} y={458} value="20 ms" label="p99" colour={palette.text} />
        <Stat x={870} y={458} value="? /s" label="capacity" colour={palette.danger} />
      </g>

      <Label
        x={WIDTH / 2}
        y={544}
        size={26}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, 44, 14)}
      >
        {'Next: find the limits on purpose'}
      </Label>
    </Stage>
  );
}

export default function AddACache() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.6} name="baseline">
        <BaselineScene />
      </Scene>

      <Scene from={18} durationInSeconds={22} name="cache-aside">
        <CacheAsideScene />
      </Scene>

      <Scene from={40} durationInSeconds={12} name="hit-rate">
        <HitRateScene />
      </Scene>

      <Scene from={52} durationInSeconds={18.5} name="result">
        <ResultScene />
      </Scene>

      <Scene from={70.5} durationInSeconds={18} name="staleness">
        <StalenessScene />
      </Scene>

      <Scene from={88.5} durationInSeconds={7.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
