import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Stage,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  interpolate,
  progress,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Why Caching Works';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The popularity curve, and the slice of it a cache holds.
 *
 * One scene across three beats, because the bars never go anywhere: the cue
 * moves the emphasis onto the hot end and then hands that same hot end to the
 * cache. Drawn complete at frame 0 — a curve that grows bar by bar would spend
 * its first seconds claiming a shape it has not drawn yet.
 */
const BAR_COUNT = 48;
const BAR_PITCH = 22;
const BAR_WIDTH = 15;
const BARS_LEFT = 92;
const AXIS_Y = 520;
const BAR_MAX = 330;
/** Zipf-ish, exponent near 1: rank 1 towers and the tail decays fast. */
const barHeight = (rank: number) => BAR_MAX / Math.pow(rank + 1, 0.85);
/** Bars the dashed box claims as "the hot end". */
const HOT = 5;

function LocalityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const HOT_CUE = 10.1 * FPS;
  const CACHE_CUE = 16.6 * FPS;

  const focus = progress(frame, HOT_CUE, 16, easeOutCubic);
  const cached = progress(frame, CACHE_CUE, 18, easeOutCubic);

  const hotBoxX = BARS_LEFT - 16;
  const hotBoxW = HOT * BAR_PITCH + 14;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'Requests concentrate on a small part of the data'}
      </Label>

      {/* The box the cache will claim is outlined from the first frame, so the
       *  moment it fills is a slot the viewer is already looking at. */}
      <Region
        x={hotBoxX}
        y={AXIS_Y - BAR_MAX - 36}
        width={hotBoxW}
        height={BAR_MAX + 62}
        color={palette.border}
        opacity={0.5 * (1 - cached)}
      />
      <Region
        x={hotBoxX}
        y={AXIS_Y - BAR_MAX - 36}
        width={hotBoxW}
        height={BAR_MAX + 62}
        color={palette.cache}
        opacity={cached}
      />

      {Array.from({ length: BAR_COUNT }, (_, i) => {
        const h = barHeight(i);
        const x = BARS_LEFT + i * BAR_PITCH;
        const hot = i < HOT;
        // The tail dims when the hot end takes focus; it never leaves the frame.
        const dim = hot ? 1 : 1 - 0.55 * focus;
        return (
          <g key={i}>
            <rect
              x={x}
              y={AXIS_Y - h}
              width={BAR_WIDTH}
              height={h}
              rx={2}
              fill={palette.data}
              opacity={dim * (hot ? 1 - cached : 1)}
            />
            {hot ? (
              <rect
                x={x}
                y={AXIS_Y - h}
                width={BAR_WIDTH}
                height={h}
                rx={2}
                fill={palette.cache}
                opacity={cached}
              />
            ) : null}
          </g>
        );
      })}

      <line x1={80} y1={AXIS_Y} x2={1184} y2={AXIS_Y} stroke={palette.border} strokeWidth={1.5} />
      <Label
        x={hotBoxX + hotBoxW / 2}
        y={AXIS_Y + 34}
        size={FONT.sublabel}
        weight={600}
        color={cached > 0.4 ? palette.cache : palette.textMuted}
      >
        {'the hot end'}
      </Label>
      <Caption
        x={660}
        y={AXIS_Y + 34}
        lines={['items ranked by how often they are asked for, most popular on the left']}
        size={FONT.caption}
      />

      {/* The same shape, stated as arithmetic. */}
      <g opacity={heldEmphasis(frame, HOT_CUE)}>
        <Label x={880} y={238} size={FONT.caption} color={palette.textMuted}>
          {'The same curve, as arithmetic'}
        </Label>
        <text
          x={880}
          y={284}
          textAnchor="middle"
          fontSize={26}
          fontWeight={600}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'top 1% of 1,000,000 keys'}
        </text>
        <text
          x={880}
          y={324}
          textAnchor="middle"
          fontSize={26}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'≈ 67% of requests'}
        </text>
        <Caption
          x={880}
          y={362}
          lines={['ln(10,000) / ln(1,000,000), for a Zipf curve', 'with exponent near 1']}
          size={FONT.caption}
        />
      </g>

      <Caption
        x={860}
        y={440}
        lines={['The long tail is most of the data', 'and few of the requests.']}
        size={17}
        color={palette.textMuted}
        opacity={heldEmphasis(frame, HOT_CUE + 30)}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The arithmetic. Three bars and one number: the hit rate sweeps and the bars
 * answer it, so every frame of the scene is the same picture in a different
 * position rather than a picture being built.
 */
const C_MS = 1;
const O_MS = 30;
const MS_PX = 20;
const BAR_X = 352;
const BAR_H = 34;
const ROW_TOP = stackTop(3, BAR_H, 96);
const rowY = (i: number) => ROW_TOP + i * (BAR_H + 96) + BAR_H / 2;
/** Where the uncached bar ends — also, exactly, the break-even length. */
const BREAK_EVEN_X = BAR_X + O_MS * MS_PX;

function hitRateAt(frame: number): number {
  const s = frame / FPS;
  if (s < 6) return 0;
  if (s < 12.5)
    return interpolate(frame, [6 * FPS, 10 * FPS], [0, 1 / O_MS], { easing: easeOutCubic });
  if (s < 19) return 1 / O_MS;
  return interpolate(frame, [19 * FPS, 21.5 * FPS], [1 / O_MS, 0.9], { easing: easeOutCubic });
}

interface MeterRow {
  label: string;
  value: string;
  width: number;
  color: string;
  emphasis: number;
}

function ArithmeticScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const h = hitRateAt(frame);
  const cachedMs = C_MS + (1 - h) * O_MS;

  const rows: MeterRow[] = [
    {
      label: 'Without a cache',
      value: `${O_MS} ms`,
      width: O_MS * MS_PX,
      color: palette.data,
      emphasis: 1,
    },
    {
      label: 'With a cache',
      value: `${cachedMs.toFixed(cachedMs < 10 ? 1 : 0)} ms`,
      width: cachedMs * MS_PX,
      color: palette.cache,
      emphasis: 1,
    },
    {
      label: 'Reads reaching the origin',
      value: `${Math.round((1 - h) * 100)}%`,
      width: (1 - h) * O_MS * MS_PX,
      color: palette.data,
      emphasis: heldEmphasis(frame, 25.5 * FPS),
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'Only the misses pay for the origin'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={104}
        textAnchor="middle"
        fontSize={26}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'latency = c + (1 - h) * o'}
      </text>

      {/* The hit rate is the only thing moving, so it is read as the cause. */}
      <g>
        <Label x={1184} y={74} size={FONT.caption} color={palette.textMuted} anchor="end">
          {'hit rate'}
        </Label>
        <text
          x={1184}
          y={118}
          textAnchor="end"
          fontSize={44}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {`h = ${Math.round(h * 100)}%`}
        </text>
      </g>

      {/* Break-even is where the cached bar is exactly as long as the bare one. */}
      <line
        x1={BREAK_EVEN_X}
        y1={rowY(0) - 52}
        x2={BREAK_EVEN_X}
        y2={rowY(1) + 52}
        stroke={palette.textMuted}
        strokeWidth={1.5}
        strokeDasharray="6 6"
        opacity={0.75}
      />
      <Label x={BREAK_EVEN_X} y={rowY(0) - 68} size={FONT.sublabel} color={palette.textMuted}>
        {'break-even: h = c / o = 3%'}
      </Label>
      <Label
        x={BREAK_EVEN_X}
        y={rowY(1) + 72}
        size={FONT.caption}
        color={cachedMs > O_MS ? palette.danger : palette.ok}
        weight={600}
      >
        {cachedMs > O_MS
          ? 'longer than no cache at all'
          : `${(O_MS - cachedMs).toFixed(1)} ms faster on average`}
      </Label>

      {rows.map((row, i) => (
        <g key={row.label} opacity={row.emphasis}>
          <Label
            x={BAR_X - 18}
            y={rowY(i)}
            size={17}
            color={palette.text}
            anchor="end"
            weight={500}
          >
            {row.label}
          </Label>
          <rect
            x={BAR_X}
            y={rowY(i) - BAR_H / 2}
            width={O_MS * MS_PX}
            height={BAR_H}
            rx={4}
            fill="none"
            stroke={palette.border}
            strokeWidth={1}
          />
          <rect
            x={BAR_X}
            y={rowY(i) - BAR_H / 2}
            width={Math.max(2, row.width)}
            height={BAR_H}
            rx={4}
            fill={withAlpha(row.color, 0.85)}
          />
          <text
            x={BAR_X + Math.max(2, row.width) + 16}
            y={rowY(i) + 8}
            fontSize={24}
            fontWeight={700}
            fill={row.color}
            style={{ fontFamily: MONO_STACK }}
          >
            {row.value}
          </text>
        </g>
      ))}

      <line x1={80} y1={534} x2={1184} y2={534} stroke={palette.border} strokeWidth={1.5} />
      <Caption
        x={CONTENT.centreX}
        y={562}
        lines={[
          'Illustrative figures: a 1 ms cache lookup in front of a 30 ms origin query, at a hit rate the workload decides',
        ]}
        size={FONT.caption}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * What it costs. Four cards, all four drawn from frame 0 at reduced emphasis;
 * the cue brings one forward at a time. Revealing them one per cue would leave
 * three quarters of the frame empty under a heading that says four.
 */
interface CostCard {
  title: string;
  lines: string[];
  /** Seconds into the scene where this card takes the foreground. */
  at: number;
  color: 'cache' | 'data' | 'danger' | 'warn';
}

const COSTS: readonly CostCard[] = [
  {
    title: 'Memory',
    lines: [
      'Caches are fast because they are in',
      'memory, and memory is the expensive',
      'storage. Which bytes deserve it?',
    ],
    at: 0,
    color: 'cache',
  },
  {
    title: 'A second copy of the truth',
    lines: [
      'Two answers to the same question,',
      'and from the write onwards they',
      'can disagree.',
    ],
    at: 6,
    color: 'data',
  },
  {
    title: 'A new failure mode',
    lines: [
      'An optimisation degrades to slower.',
      'A load-bearing cache degrades to',
      'down — and the change is quiet.',
    ],
    at: 12,
    color: 'danger',
  },
  {
    title: 'The miss penalty',
    lines: [
      'Every miss pays for the lookup it',
      'wasted and for storing the answer,',
      'on top of the origin query.',
    ],
    at: 18.5,
    color: 'warn',
  },
];

const CARD_W = 540;
const CARD_H = 170;
const CARD_GAP_X = 40;
const CARD_GAP_Y = 44;
const CARD_LEFT = (WIDTH - (CARD_W * 2 + CARD_GAP_X)) / 2;
const CARD_TOP = stackTop(2, CARD_H, CARD_GAP_Y) + 10;

function CostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'What the cache costs you'}
      </Label>

      {COSTS.map((card, i) => {
        const x = CARD_LEFT + (i % 2) * (CARD_W + CARD_GAP_X);
        const y = CARD_TOP + Math.floor(i / 2) * (CARD_H + CARD_GAP_Y);
        const accent = palette[card.color];
        const emphasis = heldEmphasis(frame, card.at * FPS, 0.45, 16);
        return (
          <g key={card.title} opacity={emphasis}>
            <rect
              x={x}
              y={y}
              width={CARD_W}
              height={CARD_H}
              rx={10}
              fill={withAlpha(accent, 0.07)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={emphasis > 0.9 ? 2 : 1.5}
            />
            <rect x={x} y={y + 16} width={3} height={CARD_H - 32} rx={2} fill={accent} />
            <Label x={x + 26} y={y + 40} size={20} weight={700} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 26}
              y={y + 76}
              lines={card.lines}
              size={16}
              anchor="start"
              color={palette.textMuted}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.accent}>
          {'Before you add one, ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={300}
          lines={[
            'What share of requests repeat,',
            'how stale may the answer be, and what',
            'happens on the day the cache is empty?',
          ]}
          size={36}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={470}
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

export default function WhyCache() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={22.6} name="locality">
        <LocalityScene />
      </Scene>

      <Scene from={25} durationInSeconds={31.5} name="arithmetic">
        <ArithmeticScene />
      </Scene>

      <Scene from={56.5} durationInSeconds={24} name="costs">
        <CostScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
