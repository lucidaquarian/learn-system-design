import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Serverless Trade-offs';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 24 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={24}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ----------------------------------------------------------------- scene 1 */

/** Demand against what each bill actually pays for. 24 columns, one per hour. */
const IMAGE_DEMAND = [
  2, 2, 1, 1, 1, 2, 4, 9, 14, 18, 16, 12, 11, 10, 9, 8, 11, 16, 24, 21, 12, 6, 3, 2,
];
const WEBHOOK_DEMAND = [
  1, 0, 0, 1, 0, 2, 3, 6, 9, 7, 5, 4, 4, 3, 5, 4, 6, 8, 11, 9, 5, 2, 1, 1,
];

function TwoBillsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const COMPARE = 5.8;
  const phase: 'bills' | 'compare' = seconds >= COMPARE ? 'compare' : 'bills';

  const panels = [
    {
      name: 'Image processing',
      detail: 'four instances, held for the worst hour',
      demand: IMAGE_DEMAND,
      paid: 'every hour, every instance',
      figure: '$380',
      tone: palette.compute,
      x: CONTENT.left,
      filled: true,
    },
    {
      name: 'Webhook receiver',
      detail: '1.2 M invocations at about 40 ms',
      demand: WEBHOOK_DEMAND,
      paid: 'only the milliseconds that ran',
      figure: '$7',
      tone: palette.accent,
      x: 650,
      filled: false,
    },
  ];

  const PANEL_W = 502;
  const PLOT = { top: 206, bottom: 356 };
  const barH = (v: number) => (v / 24) * (PLOT.bottom - PLOT.top);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Two bills, same company, same month'}
      </Label>

      {panels.map((panel) => (
        <g key={panel.name}>
          <rect
            x={panel.x}
            y={112}
            width={PANEL_W}
            height={344}
            rx={12}
            fill={withAlpha(panel.tone, 0.06)}
            stroke={panel.tone}
            strokeWidth={1.6}
          />
          <Label x={panel.x + PANEL_W / 2} y={146} size={21} weight={650} color={panel.tone}>
            {panel.name}
          </Label>
          <Label x={panel.x + PANEL_W / 2} y={174} size={16} color={palette.textMuted}>
            {panel.detail}
          </Label>

          {/* Capacity held, drawn behind the demand it was sized for. */}
          {panel.filled ? (
            <rect
              x={panel.x + 28}
              y={PLOT.top}
              width={PANEL_W - 56}
              height={PLOT.bottom - PLOT.top}
              fill={withAlpha(palette.warn, 0.14)}
              stroke={palette.warn}
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
          ) : null}

          {panel.demand.map((v, i) => (
            <rect
              key={i}
              x={panel.x + 30 + i * 18.4}
              y={PLOT.bottom - barH(v)}
              width={13}
              height={Math.max(2, barH(v))}
              rx={2}
              fill={panel.tone}
              opacity={0.9}
            />
          ))}
          <line
            x1={panel.x + 28}
            y1={PLOT.bottom}
            x2={panel.x + PANEL_W - 28}
            y2={PLOT.bottom}
            stroke={palette.border}
            strokeWidth={1.4}
          />
          <Label x={panel.x + PANEL_W / 2} y={380} size={15} color={palette.textMuted}>
            {'one day, by the hour'}
          </Label>

          <g opacity={phase === 'compare' ? beat(frame, COMPARE, 0.3, 14) : 0.3}>
            <Label x={panel.x + 28} y={420} size={17} color={palette.text} anchor="start">
              {panel.paid}
            </Label>
            <text
              x={panel.x + PANEL_W - 28}
              y={428}
              textAnchor="end"
              fontSize={30}
              fontWeight={700}
              fill={panel.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {panel.figure}
            </text>
          </g>
        </g>
      ))}

      <ReadoutBand
        cost={phase === 'compare' ? 'not the same workload' : 'same month, same team'}
        note={
          phase === 'compare'
            ? [
                'The amber band is capacity held for the worst hour and paid for all day.',
                'The second bill has no band to pay for.',
              ]
            : [
                'One runs on four instances provisioned for the worst hour of the week.',
                'One is a handler the platform runs 1.2 million times.',
              ]
        }
        tone={phase === 'compare' ? palette.accent : palette.textMuted}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

function TwoUnitsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const BILLING = 6;
  const IDLE = 12.5;

  const phase: 'deploy' | 'billing' | 'idle' =
    seconds >= IDLE ? 'idle' : seconds >= BILLING ? 'billing' : 'deploy';

  const deployLit = phase === 'deploy' ? 1 : 0.5;
  const billingLit = phase === 'deploy' ? 0.45 : 1;

  const READOUT: Record<typeof phase, BandProps> = {
    deploy: {
      cost: 'a handler, not a host',
      note: [
        'No instances to patch, no autoscaling policy to tune,',
        'and no capacity held for the worst hour.',
      ],
      tone: palette.accent,
    },
    billing: {
      cost: 'per request, per ms',
      note: [
        'An instance costs the same whether or not anyone calls it.',
        'An invocation costs nothing until it happens.',
      ],
      tone: palette.accent,
    },
    idle: {
      cost: 'idle is free',
      note: [
        'A service handling 400 requests a day costs close to nothing.',
        'That is the single largest change to the economics.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Two units move at once'}
      </Label>

      <g opacity={deployLit}>
        <Label x={CONTENT.left} y={128} size={19} weight={650} color={palette.text} anchor="start">
          {'The unit of deployment'}
        </Label>
        <Server x={236} y={192} width={200} height={76} label="your app" />
        <Label x={236} y={276} size={15} color={palette.textMuted}>
          {'runs whether or not it is called'}
        </Label>
        <Label x={468} y={192} size={28} color={palette.textMuted}>
          {'\u2192'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={560 + i * 150}
              y={164}
              width={132}
              height={56}
              rx={9}
              fill={withAlpha(palette.accent, i === 2 ? 0.06 : 0.14)}
              stroke={palette.accent}
              strokeWidth={1.6}
              strokeDasharray={i === 2 ? '5 4' : undefined}
            />
            <Label x={626 + i * 150} y={192} size={16} weight={650} color={palette.accent}>
              {i === 2 ? 'not running' : 'handler'}
            </Label>
          </g>
        ))}
        <Label x={626 + 150} y={276} size={15} color={palette.textMuted}>
          {'the platform decides how many copies exist'}
        </Label>
      </g>

      <line x1={CONTENT.left} y1={302} x2={CONTENT.right} y2={302} stroke={palette.grid} strokeWidth={1} />

      <g opacity={billingLit}>
        <Label x={CONTENT.left} y={336} size={19} weight={650} color={palette.text} anchor="start">
          {'The unit of billing'}
        </Label>
        {/* 24 hours, all paid on the left; only the busy ones paid on the right. */}
        {Array.from({ length: 24 }, (_, i) => (
          <rect
            key={`h${i}`}
            x={92 + i * 15}
            y={372}
            width={11}
            height={38}
            rx={2}
            fill={withAlpha(palette.warn, 0.85)}
          />
        ))}
        <Label x={272} y={440} size={16} color={palette.text}>
          {'24 hours on, 24 hours billed'}
        </Label>
        {Array.from({ length: 24 }, (_, i) => {
          const busy = (WEBHOOK_DEMAND[i] ?? 0) > 3;
          return (
            <rect
              key={`r${i}`}
              x={700 + i * 15}
              y={372}
              width={11}
              height={38}
              rx={2}
              fill={busy ? withAlpha(palette.accent, 0.9) : withAlpha(palette.textMuted, 0.16)}
            />
          );
        })}
        <Label x={880} y={440} size={16} color={palette.text}>
          {phase === 'idle' ? 'the pale hours cost nothing' : 'only the requests that happened'}
        </Label>
      </g>

      <ReadoutBand {...READOUT[phase]} top={478} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

type SegmentTone = 'platform' | 'yours' | 'work';

const COLD_SEGMENTS: readonly { name: string; ms: number; tone: SegmentTone }[] = [
  { name: 'sandbox', ms: 90, tone: 'platform' },
  { name: 'runtime', ms: 120, tone: 'platform' },
  { name: 'your code', ms: 180, tone: 'yours' },
  { name: 'handler', ms: 40, tone: 'work' },
];

function ColdStartScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const RANGE = 6;
  const TAIL = 12.5;
  const WHEN = 19;

  const phase: 'anatomy' | 'range' | 'tail' | 'when' =
    seconds >= WHEN ? 'when' : seconds >= TAIL ? 'tail' : seconds >= RANGE ? 'range' : 'anatomy';

  const SCALE = 1.52; // pixels per millisecond
  const BAR_X = 268;

  const READOUT: Record<typeof phase, BandProps> = {
    anatomy: {
      cost: '430 ms, then 40',
      note: [
        'With no copy running, the platform builds one before your code runs.',
        'The request that triggers it waits for all of it.',
      ],
      tone: palette.warn,
    },
    range: {
      cost: '40 ms to 6 s',
      note: [
        'A small handler in a light runtime is tens of milliseconds.',
        'A large dependency tree on a virtual machine is seconds.',
      ],
      tone: palette.warn,
    },
    tail: {
      cost: 'p50 fine, p99 not',
      note: [
        'A few percent cold moves the tail and leaves the median alone —',
        'and a load test will not show it, because a load test keeps you warm.',
      ],
      tone: palette.danger,
    },
    when: {
      cost: 'at the worst moments',
      note: [
        'A traffic ramp, a deploy, and a scale-out:',
        'the three times the system is already under the most stress.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What a cold start is made of'}
      </Label>

      <Label x={252} y={148} size={17} color={palette.textMuted} anchor="end">
        {'warm'}
      </Label>
      <rect
        x={BAR_X}
        y={126}
        width={40 * SCALE}
        height={44}
        rx={5}
        fill={withAlpha(palette.ok, 0.75)}
        stroke={palette.ok}
        strokeWidth={1.4}
      />
      <Label x={BAR_X + 40 * SCALE + 16} y={148} size={17} weight={650} color={palette.ok} anchor="start">
        {'40 ms, handler only'}
      </Label>

      <Label x={252} y={214} size={17} color={palette.textMuted} anchor="end">
        {'cold'}
      </Label>
      {COLD_SEGMENTS.map((segment, i) => {
        const offset = COLD_SEGMENTS.slice(0, i).reduce((sum, s) => sum + s.ms, 0);
        const tone =
          segment.tone === 'work'
            ? palette.ok
            : segment.tone === 'yours'
              ? palette.warn
              : palette.textMuted;
        return (
          <g key={segment.name}>
            <rect
              x={BAR_X + offset * SCALE}
              y={192}
              width={segment.ms * SCALE - 3}
              height={44}
              rx={5}
              fill={withAlpha(tone, segment.tone === 'platform' ? 0.42 : 0.7)}
              stroke={tone}
              strokeWidth={1.4}
            />
            <Label
              x={BAR_X + offset * SCALE + (segment.ms * SCALE) / 2}
              y={214}
              size={14}
              weight={650}
              color={segment.tone === 'platform' ? palette.text : palette.bg}
            >
              {segment.ms >= 90 ? segment.name : ''}
            </Label>
            <Label
              x={BAR_X + offset * SCALE + (segment.ms * SCALE) / 2}
              y={256}
              size={14}
              color={palette.textMuted}
            >
              {`${segment.ms}`}
            </Label>
          </g>
        );
      })}
      <Label x={BAR_X + 430 * SCALE + 16} y={214} size={17} weight={650} color={palette.warn} anchor="start">
        {'430 ms'}
      </Label>
      <Label x={BAR_X + 215 * SCALE} y={284} size={14} color={palette.textMuted}>
        {'milliseconds, and every segment moves with your choices'}
      </Label>

      {/* The distribution: the shape the cold starts actually land in. */}
      <g opacity={phase === 'anatomy' || phase === 'range' ? 0.45 : 1}>
        <rect
          x={CONTENT.left}
          y={312}
          width={556}
          height={142}
          rx={10}
          fill={palette.surface}
          stroke={phase === 'tail' ? palette.danger : palette.border}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.left + 24} y={342} size={16} color={palette.textMuted} anchor="start">
          {'3% of invocations are cold'}
        </Label>
        {[
          { name: 'p50', value: '42 ms', tone: palette.ok },
          { name: 'p95', value: '58 ms', tone: palette.ok },
          { name: 'p99', value: '470 ms', tone: palette.danger },
        ].map((row, i) => (
          <g key={row.name}>
            <text
              x={CONTENT.left + 40 + i * 176}
              y={400}
              fontSize={15}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.name}
            </text>
            <text
              x={CONTENT.left + 40 + i * 176}
              y={428}
              fontSize={24}
              fontWeight={700}
              fill={row.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
          </g>
        ))}
      </g>

      <g opacity={phase === 'when' ? 1 : 0.4}>
        <rect
          x={656}
          y={312}
          width={CONTENT.right - 656}
          height={142}
          rx={10}
          fill={palette.surface}
          stroke={phase === 'when' ? palette.danger : palette.border}
          strokeWidth={1.5}
        />
        <Label x={680} y={342} size={16} color={palette.textMuted} anchor="start">
          {'and they cluster here'}
        </Label>
        {['a traffic ramp', 'after a deploy', 'a scale-out'].map((when, i) => (
          <g key={when}>
            <rect
              x={680 + i * 180}
              y={368}
              width={164}
              height={56}
              rx={8}
              fill={withAlpha(palette.danger, 0.12)}
              stroke={palette.danger}
              strokeWidth={1.4}
            />
            <Label x={762 + i * 180} y={400} size={16} weight={650} color={palette.danger}>
              {when}
            </Label>
          </g>
        ))}
      </g>

      <ReadoutBand {...READOUT[phase]} top={470} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

function ConstraintsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const POOL = 6.5;
  const phase: 'three' | 'pool' = seconds >= POOL ? 'pool' : 'three';

  const cards = [
    { title: 'No state between calls', body: 'A copy may not exist by the next request.' },
    { title: 'An execution time limit', body: 'Commonly a few minutes, up to about fifteen.' },
    { title: 'A connection per copy', body: 'Copies do not share a pool with each other.' },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three constraints that are not negotiable'}
      </Label>

      {cards.map((card, i) => {
        const hot = i === 2 && phase === 'pool';
        const tone = hot ? palette.danger : palette.route;
        return (
          <g key={card.title} opacity={phase === 'pool' && i !== 2 ? 0.5 : 1}>
            <rect
              x={CONTENT.left + i * 392}
              y={110}
              width={360}
              height={110}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={CONTENT.left + i * 392 + 180} y={146} size={19} weight={650} color={tone}>
              {card.title}
            </Label>
            <Label x={CONTENT.left + i * 392 + 180} y={182} size={16} color={palette.text}>
              {card.body}
            </Label>
          </g>
        );
      })}

      {/* The third one, drawn: a thousand copies against a limit of two hundred. */}
      <g opacity={phase === 'pool' ? 1 : 0.42}>
        {Array.from({ length: 24 }, (_, i) => (
          <rect
            key={i}
            x={200 + (i % 12) * 66}
            y={262 + Math.floor(i / 12) * 48}
            width={52}
            height={36}
            rx={6}
            fill={withAlpha(palette.accent, 0.5)}
            stroke={palette.accent}
            strokeWidth={1.2}
          />
        ))}
        <Label x={168} y={300} size={16} color={palette.accent} anchor="end">
          {'1,000'}
        </Label>
        <Label x={168} y={326} size={16} color={palette.accent} anchor="end">
          {'copies'}
        </Label>
        {Array.from({ length: 12 }, (_, i) => (
          <Arrow
            key={`a${i}`}
            from={{ x: 226 + i * 66, y: 350 }}
            to={{ x: 940, y: 376 }}
            color={palette.accent}
            width={1.1}
            opacity={0.45}
          />
        ))}
        <Database x={1012} y={376} width={150} height={76} label="accepts 200" />
        <Label x={1012} y={456} size={16} weight={650} color={phase === 'pool' ? palette.danger : palette.textMuted}>
          {'a proxy has to multiplex'}
        </Label>
      </g>

      <ReadoutBand
        cost={phase === 'pool' ? '1,000 want 200' : 'enforced, not advised'}
        note={
          phase === 'pool'
            ? [
                'Each concurrent copy wants its own connection, and copies share nothing.',
                'The answer is a proxy that multiplexes — in place before the spike, not after.',
              ]
            : [
                'The platform enforces what the previous lesson asked you to do by discipline.',
                'A twenty-minute job may not fit, and chunking it is real work.',
              ]
        }
        tone={phase === 'pool' ? palette.danger : palette.route}
        top={482}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

function CostCurveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const PREMIUM = 6.5;
  const SHAPE = 13;

  const phase: 'curve' | 'premium' | 'shape' =
    seconds >= SHAPE ? 'shape' : seconds >= PREMIUM ? 'premium' : 'curve';

  const PLOT = { left: 150, right: 690, top: 128, bottom: 404 };
  const x = (u: number) => PLOT.left + (u / 100) * (PLOT.right - PLOT.left);
  const y = (c: number) => PLOT.bottom - (c / 100) * (PLOT.bottom - PLOT.top);

  // Instances are provisioned for the peak, so the bill barely moves with
  // utilisation; functions bill the work, so the bill is close to linear.
  const INSTANCE_COST = 62;
  const functionCost = (u: number) => 4 + u * 0.92;
  const crossing = (INSTANCE_COST - 4) / 0.92;

  const READOUT: Record<typeof phase, BandProps> = {
    curve: {
      cost: 'a shape, not a verdict',
      note: [
        'Instances are provisioned for the peak, so the bill hardly moves.',
        'Functions bill the work, so the bill follows it.',
      ],
      tone: palette.textMuted,
    },
    premium: {
      cost: 'several times per unit',
      note: [
        'Per unit of compute a function invocation costs several times an instance.',
        'What the premium buys is paying nothing when nothing is happening.',
      ],
      tone: palette.warn,
    },
    shape: {
      cost: 'work out your own',
      note: [
        'The crossing depends on your prices and your request profile.',
        'The shape only tells you which side to check first.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The cost curve is a shape'}
      </Label>

      <line x1={PLOT.left} y1={PLOT.bottom} x2={PLOT.right} y2={PLOT.bottom} stroke={palette.border} strokeWidth={1.5} />
      <line x1={PLOT.left} y1={PLOT.top} x2={PLOT.left} y2={PLOT.bottom} stroke={palette.border} strokeWidth={1.5} />
      <Label x={(PLOT.left + PLOT.right) / 2} y={PLOT.bottom + 32} size={16} color={palette.textMuted}>
        {'utilisation \u2192'}
      </Label>
      <Label x={PLOT.left - 18} y={PLOT.top + 6} size={16} color={palette.textMuted} anchor="end">
        {'cost'}
      </Label>

      <line
        x1={PLOT.left}
        y1={y(INSTANCE_COST)}
        x2={PLOT.right}
        y2={y(INSTANCE_COST)}
        stroke={palette.compute}
        strokeWidth={3}
      />
      <Label x={PLOT.right + 12} y={y(INSTANCE_COST)} size={17} weight={650} color={palette.compute} anchor="start">
        {'instances'}
      </Label>

      <line
        x1={x(0)}
        y1={y(functionCost(0))}
        x2={x(100)}
        y2={y(functionCost(100))}
        stroke={palette.accent}
        strokeWidth={3}
      />
      <Label x={PLOT.right + 12} y={y(functionCost(100)) - 6} size={17} weight={650} color={palette.accent} anchor="start">
        {'functions'}
      </Label>

      <g opacity={phase === 'curve' ? 0.4 : 1}>
        <line
          x1={x(crossing)}
          y1={PLOT.top}
          x2={x(crossing)}
          y2={PLOT.bottom}
          stroke={palette.textMuted}
          strokeWidth={1.4}
          strokeDasharray="6 5"
        />
        <circle cx={x(crossing)} cy={y(INSTANCE_COST)} r={7} fill={palette.text} />
        <Label x={x(crossing)} y={PLOT.top - 14} size={16} weight={650} color={palette.text}>
          {'the crossing'}
        </Label>
      </g>

      <g opacity={phase === 'shape' ? 1 : 0.35}>
        <Label x={x(crossing / 2)} y={PLOT.bottom - 28} size={17} weight={650} color={palette.accent}>
          {'spiky, intermittent'}
        </Label>
        {/* Anchored just right of the crossing guide, which used to run through
            the middle of this label. About 14 characters fit at this size
            before the functions line rises into the text. */}
        <Label
          x={x(crossing) + 14}
          y={PLOT.top + 28}
          size={17}
          weight={650}
          color={palette.compute}
          anchor="start"
        >
          {'steady, high'}
        </Label>
      </g>

      <rect
        x={824}
        y={128}
        width={CONTENT.right - 824}
        height={300}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={848} y={162} size={17} weight={650} color={palette.text} anchor="start">
        {'Which side is this workload on?'}
      </Label>
      {[
        { label: 'event handler', side: 'functions', tone: palette.accent },
        { label: 'webhook, cron job', side: 'functions', tone: palette.accent },
        { label: 'new, no traffic yet', side: 'functions', tone: palette.accent },
        { label: 'steady API, 3k rps', side: 'instances', tone: palette.compute },
        { label: 'tail-latency critical', side: 'instances', tone: palette.compute },
      ].map((row, i) => (
        <g key={row.label}>
          <Label x={848} y={204 + i * 40} size={16} color={palette.text} anchor="start">
            {row.label}
          </Label>
          <Label x={CONTENT.right - 24} y={204 + i * 40} size={16} weight={650} color={row.tone} anchor="end">
            {row.side}
          </Label>
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} top={468} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const columnsLit = seconds >= QUESTION ? 0.5 : 1;

  const columns = [
    {
      title: 'You stop doing',
      tone: palette.ok,
      items: ['patching hosts', 'capacity planning', 'tuning a scaling policy', 'rolling deploys'],
    },
    {
      title: 'You stop controlling',
      tone: palette.warn,
      items: ['attaching a profiler', 'a warm in-process cache', 'a long-lived connection', 'the deployment shape'],
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Less to run, less to control'}
      </Label>

      <g opacity={columnsLit}>
        {columns.map((column, c) => (
          <g key={column.title}>
            <rect
              x={CONTENT.left + c * 592}
              y={108}
              width={560}
              height={236}
              rx={12}
              fill={withAlpha(column.tone, 0.06)}
              stroke={column.tone}
              strokeWidth={1.6}
            />
            <Label x={CONTENT.left + c * 592 + 280} y={142} size={20} weight={650} color={column.tone}>
              {column.title}
            </Label>
            {column.items.map((item, i) => (
              <g key={item}>
                <circle cx={CONTENT.left + c * 592 + 44} cy={182 + i * 40} r={4} fill={column.tone} />
                <Label
                  x={CONTENT.left + c * 592 + 62}
                  y={188 + i * 40}
                  size={17}
                  color={palette.text}
                  anchor="start"
                >
                  {item}
                </Label>
              </g>
            ))}
          </g>
        ))}
        <Caption
          x={CONTENT.centreX}
          y={376}
          lines={['The business logic ports. The shape around it does not \u2014 weeks of work, not never.']}
          size={18}
          color={palette.text}
        />
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={432} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={486}
          lines={['What is this workload\u2019s utilisation,', 'and what does a cold start do to the tail?']}
          size={31}
          color={palette.text}
          lineHeight={1.4}
        />
      </g>
    </Stage>
  );
}

export default function Serverless() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={11.6} name="two-bills">
        <TwoBillsScene />
      </Scene>

      <Scene from={14} durationInSeconds={18.5} name="two-units">
        <TwoUnitsScene />
      </Scene>

      <Scene from={32.5} durationInSeconds={25.5} name="cold-start">
        <ColdStartScene />
      </Scene>

      <Scene from={58} durationInSeconds={13} name="constraints">
        <ConstraintsScene />
      </Scene>

      <Scene from={71} durationInSeconds={19.5} name="cost-curve">
        <CostCurveScene />
      </Scene>

      <Scene from={90.5} durationInSeconds={13.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
