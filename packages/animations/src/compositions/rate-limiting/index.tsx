import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  RATE_ARRIVALS,
  RATE_LIMIT,
  RATE_SPAN_SECONDS,
  RATE_WINDOW_SECONDS,
  Server,
  Stage,
  heldEmphasis,
  simulateLimiter,
  usePalette,
  withAlpha,
  type LimiterAlgorithm,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Rate Limiting Algorithms';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** The standing panel along the bottom of every scene in this lesson. */
function ReadoutBand({
  cost,
  note,
  tone,
  top = 516,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={84}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 26}
        y={top + 52}
        fontSize={25}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 26}
        y={top + 32}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const ALGORITHMS: readonly { id: LimiterAlgorithm; label: string }[] = [
  { id: 'fixed', label: 'Fixed window' },
  { id: 'sliding', label: 'Sliding window' },
  { id: 'token', label: 'Token bucket' },
  { id: 'leaky', label: 'Leaky bucket' },
];

/**
 * What the backend saw, second by second.
 *
 * Admitted above the axis, refused below it, and the arrivals the limiter was
 * offered as a thin outline behind both. A leaky bucket's queue is not drawn
 * here on purpose: holding a request is neither admitting nor refusing it, and
 * stacking it onto the bar would make the bar taller than the arrivals that
 * produced it.
 */
function BackendStrip({
  x,
  y,
  width,
  height,
  algorithm,
  pattern,
  peak,
  idleUntil,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  algorithm: LimiterAlgorithm;
  pattern: 'steady' | 'burst' | 'boundary';
  peak: number;
  idleUntil?: number;
}) {
  const palette = usePalette();
  const result = simulateLimiter(pattern, algorithm);
  const step = width / RATE_SPAN_SECONDS;
  const barW = step - 5;
  const axis = y + height * 0.76;
  const unit = (axis - y) / peak;
  const belowUnit = (height * 0.24 - 6) / peak;

  return (
    <g>
      {idleUntil ? (
        <g>
          <rect
            x={x}
            y={y}
            width={idleUntil * step}
            height={height}
            rx={6}
            fill={withAlpha(palette.textMuted, 0.07)}
          />
          <Label
            x={x + (idleUntil * step) / 2}
            y={y + height / 2}
            size={17}
            color={palette.textMuted}
          >
            {'idle'}
          </Label>
        </g>
      ) : null}
      <line x1={x} y1={axis} x2={x + width} y2={axis} stroke={palette.border} strokeWidth={1.4} />
      {result.seconds.map((second, t) => {
        const cx = x + t * step;
        return (
          <g key={t}>
            {second.arrivals > 0 ? (
              <rect
                x={cx}
                y={axis - second.arrivals * unit}
                width={barW}
                height={second.arrivals * unit}
                rx={2}
                fill="none"
                stroke={palette.border}
                strokeWidth={1.1}
              />
            ) : null}
            {second.admitted > 0 ? (
              <rect
                x={cx}
                y={axis - second.admitted * unit}
                width={barW}
                height={Math.max(2, second.admitted * unit)}
                rx={2}
                fill={withAlpha(palette.ok, 0.82)}
                stroke={palette.ok}
                strokeWidth={1}
              />
            ) : null}
            {second.rejected > 0 ? (
              <rect
                x={cx}
                y={axis + 2}
                width={barW}
                height={Math.max(2, second.rejected * belowUnit)}
                rx={2}
                fill={withAlpha(palette.danger, 0.82)}
                stroke={palette.danger}
                strokeWidth={1}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

const MECHANISM: Record<LimiterAlgorithm, string> = {
  fixed: 'one count per clock window, reset on the boundary',
  sliding: 'counts the trailing ten seconds, at every instant',
  token: 'a balance of ten, refilling at one a second',
  leaky: 'a queue of ten, releasing one a second',
};

/**
 * Scene 1 — four limiters, one arrival pattern, across four beats.
 *
 * The arrivals are drawn once at the top, because all four panels are judged on
 * them, and each panel then shows only its own verdict: how many requests it
 * let through in its worst ten-second window, against the ten it advertises.
 * Everything is on screen from the first frame and the cue moves the emphasis,
 * so no frame holds a heading describing a panel it has not drawn.
 */
function FourWaysScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  // Cue offsets inside this scene, in seconds from its own start.
  const AT = [5.2, 11.2, 17.2, 22.6] as const;
  const active = AT.reduce((best, at, i) => (seconds >= at ? i : best), -1);

  const timelineY = 180;
  const timelineLeft = CONTENT.left + 12;
  const timelineRight = CONTENT.right - 12;
  const tx = (t: number) =>
    timelineLeft + (t / RATE_SPAN_SECONDS) * (timelineRight - timelineLeft);

  const panelW = (CONTENT.right - CONTENT.left - 24) / 2;
  const panelH = 146;
  const panelX = (i: number) => CONTENT.left + (i % 2) * (panelW + 24);
  const panelY = (i: number) => 212 + Math.floor(i / 2) * (panelH + 14);

  const activeId = (ALGORITHMS[Math.max(0, active)] as { id: LimiterAlgorithm }).id;
  const activeWorst = simulateLimiter('boundary', activeId).worstWindow;

  const READOUT =
    active < 0
      ? {
          cost: 'limit: 10 per 10 s',
          note: [
            'Ten requests at the ninth second, ten more at the tenth.',
            'All four limiters below are judged on exactly these.',
          ],
          tone: palette.textMuted,
        }
      : {
          cost: `${activeWorst} in a 10 s window`,
          note:
            activeWorst > RATE_LIMIT
              ? [
                  'Twice the stated limit, and the counter was never wrong.',
                  'The boundary is the cliff, not the arithmetic.',
                ]
              : [
                  'The limit holds across every ten-second span,',
                  'which is what the documentation already claimed.',
                ],
          tone: activeWorst > RATE_LIMIT ? palette.danger : palette.ok,
        };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One limit, four meanings'}
      </Label>

      {/* ---- the arrivals every panel is judged on ---- */}
      <rect
        x={CONTENT.left}
        y={106}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <line
        x1={timelineLeft}
        y1={timelineY}
        x2={timelineRight}
        y2={timelineY}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      {Array.from({ length: RATE_SPAN_SECONDS + 1 }, (_, t) => (
        <g key={t}>
          <line
            x1={tx(t)}
            y1={timelineY}
            x2={tx(t)}
            y2={timelineY + 6}
            stroke={palette.border}
            strokeWidth={1.2}
          />
          {t % 5 === 0 && t !== 10 ? (
            <text
              x={tx(t)}
              y={timelineY + 22}
              textAnchor="middle"
              fontSize={14}
              fill={palette.textMuted}
            >
              {`${t}s`}
            </text>
          ) : null}
        </g>
      ))}
      {[9, 10].map((t) => (
        <g key={t}>
          <rect
            x={tx(t) + 2}
            y={timelineY - 50}
            width={tx(t + 1) - tx(t) - 4}
            height={50}
            rx={3}
            fill={withAlpha(palette.client, 0.78)}
            stroke={palette.client}
            strokeWidth={1.3}
          />
          <text
            x={tx(t) + (tx(t + 1) - tx(t)) / 2}
            y={timelineY - 58}
            textAnchor="middle"
            fontSize={16}
            fontWeight={700}
            fill={palette.client}
            style={{ fontFamily: MONO_STACK }}
          >
            {'10'}
          </text>
        </g>
      ))}
      <line
        x1={tx(10)}
        y1={timelineY - 62}
        x2={tx(10)}
        y2={timelineY + 10}
        stroke={palette.warn}
        strokeWidth={2}
      />
      <Label x={tx(10)} y={timelineY + 22} size={15} weight={650} color={palette.warn}>
        {'clock window boundary'}
      </Label>

      {/* ---- what each limiter did with them ---- */}
      {ALGORITHMS.map((algorithm, i) => {
        const lit = active < 0 ? 0.68 : active === i ? 1 : 0.42;
        const result = simulateLimiter('boundary', algorithm.id);
        const over = result.worstWindow > RATE_LIMIT;
        const tone = over ? palette.danger : palette.ok;
        const slots = 20;
        const gaugeX = panelX(i) + 20;
        const gaugeW = panelW - 40;
        const slotW = gaugeW / slots;
        return (
          <g key={algorithm.id} opacity={lit}>
            <rect
              x={panelX(i)}
              y={panelY(i)}
              width={panelW}
              height={panelH}
              rx={10}
              fill={palette.surface}
              stroke={active === i ? tone : palette.border}
              strokeWidth={active === i ? 2.4 : 1.3}
            />
            <Label
              x={gaugeX}
              y={panelY(i) + 28}
              size={21}
              weight={650}
              color={palette.text}
              anchor="start"
            >
              {algorithm.label}
            </Label>
            <text
              x={panelX(i) + panelW - 20}
              y={panelY(i) + 34}
              textAnchor="end"
              fontSize={23}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${result.worstWindow} / ${RATE_LIMIT}`}
            </text>

            {/* Twenty slots, ten of them past the limit: the gauge is the whole
                width of the panel from the first frame, and the fill is the
                only thing the beat changes. */}
            {Array.from({ length: slots }, (_, slot) => {
              const past = slot >= RATE_LIMIT;
              const filled = slot < result.worstWindow;
              return (
                <rect
                  key={slot}
                  x={gaugeX + slot * slotW + 1.5}
                  y={panelY(i) + 52}
                  width={slotW - 3}
                  height={40}
                  rx={3}
                  fill={filled ? withAlpha(past ? palette.danger : palette.ok, 0.8) : 'none'}
                  stroke={past ? palette.danger : palette.ok}
                  strokeWidth={1.2}
                  strokeOpacity={filled ? 1 : 0.4}
                />
              );
            })}
            <line
              x1={gaugeX + RATE_LIMIT * slotW}
              y1={panelY(i) + 46}
              x2={gaugeX + RATE_LIMIT * slotW}
              y2={panelY(i) + 98}
              stroke={palette.text}
              strokeWidth={2}
            />
            {/* About 50 characters fits on this line at 16px. */}
            <Caption
              x={gaugeX}
              y={panelY(i) + panelH - 22}
              lines={[MECHANISM[algorithm.id]]}
              size={16}
              anchor="start"
            />
          </g>
        );
      })}

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Scene 2 — burst tolerance against smoothing, on the same fourteen requests. */
function BurstScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const TOKEN = 6.0;
  const LEAKY = 11.0;
  const phase: 'both' | 'token' | 'leaky' =
    seconds >= LEAKY ? 'leaky' : seconds >= TOKEN ? 'token' : 'both';

  const token = simulateLimiter('burst', 'token');
  const leaky = simulateLimiter('burst', 'leaky');
  const halfW = (CONTENT.right - CONTENT.left - 40) / 2;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    both: {
      cost: 'idle, then 14 at once',
      note: [
        'A client that has banked its allowance and spends it.',
        'Both limiters allow the same long-run rate.',
      ],
      tone: palette.textMuted,
    },
    token: {
      cost: `${token.admitted} through, ${token.rejected} refused`,
      note: [
        'Ten go straight to the backend, which sees a spike of ten.',
        'The bucket size is the burst you chose to permit.',
      ],
      tone: palette.ok,
    },
    leaky: {
      cost: `one a second, ${leaky.waiting} waiting`,
      note: [
        'The backend never sees a spike at all.',
        'The tenth caller is served nine seconds after it asked.',
      ],
      tone: palette.warn,
    },
  };

  const mechanismY = 196;
  const stripY = 300;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A burst from a client that was idle'}
      </Label>

      {/* ---- token bucket ---- */}
      <g opacity={phase === 'leaky' ? 0.42 : phase === 'token' ? 1 : 0.62}>
        <Label x={CONTENT.left + halfW / 2} y={130} size={22} weight={650} color={palette.cache}>
          {'Token bucket'}
        </Label>
        <rect
          x={CONTENT.left + halfW / 2 - 164}
          y={mechanismY - 34}
          width={328}
          height={68}
          rx={10}
          fill={withAlpha(palette.cache, 0.1)}
          stroke={palette.cache}
          strokeWidth={1.6}
        />
        {Array.from({ length: RATE_LIMIT }, (_, i) => (
          <circle
            key={i}
            cx={CONTENT.left + halfW / 2 - 142 + i * 31}
            cy={mechanismY}
            r={11}
            fill={
              phase === 'both' ? withAlpha(palette.cache, 0.85) : withAlpha(palette.textMuted, 0.25)
            }
            stroke={palette.cache}
            strokeWidth={1.4}
          />
        ))}
        <Caption
          x={CONTENT.left + halfW / 2}
          y={mechanismY + 54}
          lines={[phase === 'both' ? '10 tokens banked, refilling at 1 a second' : 'balance spent']}
          size={17}
        />
        <BackendStrip
          x={CONTENT.left + 30}
          y={stripY}
          width={halfW - 60}
          height={150}
          algorithm="token"
          pattern="burst"
          peak={14}
          idleUntil={10}
        />
        <Caption
          x={CONTENT.left + halfW / 2}
          y={stripY + 176}
          lines={['to the backend, per second']}
          size={16}
        />
      </g>

      {/* ---- leaky bucket ---- */}
      <g opacity={phase === 'token' ? 0.42 : phase === 'leaky' ? 1 : 0.62}>
        <Label
          x={CONTENT.right - halfW / 2}
          y={130}
          size={22}
          weight={650}
          color={palette.queue}
        >
          {'Leaky bucket'}
        </Label>
        <Queue
          x={CONTENT.right - halfW / 2}
          y={mechanismY}
          width={288}
          height={68}
          slots={RATE_LIMIT}
          filled={phase === 'both' ? 0 : 9}
        />
        <Arrow
          from={{ x: CONTENT.right - halfW / 2 + 152, y: mechanismY }}
          to={{ x: CONTENT.right - halfW / 2 + 216, y: mechanismY }}
          color={palette.queue}
          width={2.2}
          label="1 / s"
        />
        <Caption
          x={CONTENT.right - halfW / 2}
          y={mechanismY + 54}
          lines={[phase === 'both' ? 'empty, draining at 1 a second' : '9 held, draining at 1 a second']}
          size={17}
        />
        <BackendStrip
          x={CONTENT.right - halfW + 30}
          y={stripY}
          width={halfW - 60}
          height={150}
          algorithm="leaky"
          pattern="burst"
          peak={14}
          idleUntil={10}
        />
        <Caption
          x={CONTENT.right - halfW / 2}
          y={stripY + 176}
          lines={['to the backend, per second']}
          size={16}
        />
      </g>

      <line
        x1={CONTENT.centreX}
        y1={110}
        x2={CONTENT.centreX}
        y2={stripY + 186}
        stroke={palette.border}
        strokeWidth={1.3}
      />

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — the counter is itself a distributed systems problem. */
function CounterScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LOCAL = 6.0;
  const APPROX = 12.0;
  const phase: 'shared' | 'local' | 'approx' =
    seconds >= APPROX ? 'approx' : seconds >= LOCAL ? 'local' : 'shared';

  const halfW = (CONTENT.right - CONTENT.left - 40) / 2;
  const gatewayY = (i: number) => stackTop(3, 76, 26) + i * 102 + 38;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    shared: {
      cost: 'exact, +1 round trip',
      note: [
        'Every request asks the counter, including the ones you allow.',
        'An optimisation has become a dependency on the request path.',
      ],
      tone: palette.warn,
    },
    local: {
      cost: 'free, exact on average',
      note: [
        'A caller pinned to one gateway gets a third of the limit.',
        'A caller spread evenly gets all of it.',
      ],
      tone: palette.warn,
    },
    approx: {
      cost: 'enforce now, correct later',
      note: [
        'Local buckets, with counts exchanged every second or two.',
        'Within a few percent over the window; any one second can run over.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the counter lives'}
      </Label>

      {/* ---- one shared counter ---- */}
      <g opacity={phase === 'shared' ? 1 : 0.42}>
        <Label x={CONTENT.left + halfW / 2} y={124} size={21} weight={650} color={palette.text}>
          {'One shared counter'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Server
              x={CONTENT.left + 110}
              y={gatewayY(i)}
              width={132}
              height={62}
              label={`gateway ${i + 1}`}
            />
            <Arrow
              from={{ x: CONTENT.left + 180, y: gatewayY(i) }}
              to={{ x: CONTENT.left + halfW - 70, y: CONTENT.centreY + 34 }}
              color={palette.cache}
              width={1.8}
              opacity={0.9}
            />
          </g>
        ))}
        <Cache
          x={CONTENT.left + halfW - 10}
          y={CONTENT.centreY + 34}
          width={120}
          height={72}
          label="INCR"
          sublabel="one counter"
        />
      </g>

      {/* ---- a counter per node ---- */}
      <g opacity={phase === 'shared' ? 0.42 : 1}>
        <Label x={CONTENT.right - halfW / 2} y={124} size={21} weight={650} color={palette.text}>
          {phase === 'approx' ? 'Local, corrected' : 'A counter per gateway'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Server
              x={CONTENT.right - halfW + 150}
              y={gatewayY(i)}
              width={132}
              height={62}
              label={`gateway ${i + 1}`}
            />
            <rect
              x={CONTENT.right - halfW + 232}
              y={gatewayY(i) - 18}
              width={104}
              height={36}
              rx={7}
              fill={withAlpha(palette.cache, 0.14)}
              stroke={palette.cache}
              strokeWidth={1.5}
            />
            <text
              x={CONTENT.right - halfW + 284}
              y={gatewayY(i) + 6}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={palette.cache}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${RATE_LIMIT} / 3`}
            </text>
            {/* The sync lines exist from the first frame as faint rails and are
                brought up on the cue, so the region is never blank. */}
            <Arrow
              from={{ x: CONTENT.right - halfW + 348, y: gatewayY(i) }}
              to={{ x: CONTENT.right - 80, y: CONTENT.centreY + 34 }}
              color={palette.route}
              width={1.6}
              opacity={0.18 + 0.72 * beat(frame, APPROX, 0, 16)}
            />
          </g>
        ))}
        <g opacity={0.2 + 0.8 * beat(frame, APPROX, 0, 16)}>
          <Cache
            x={CONTENT.right - 68}
            y={CONTENT.centreY + 34}
            width={104}
            height={72}
            label="every 1-2 s"
            sublabel="reconcile"
            color={palette.route}
          />
        </g>
      </g>

      <line
        x1={CONTENT.centreX}
        y1={110}
        x2={CONTENT.centreX}
        y2={492}
        stroke={palette.border}
        strokeWidth={1.3}
      />

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const KEYS = [
  { key: 'user id', misses: 'nobody is a user yet on the login endpoint' },
  { key: 'IP address', misses: 'one office, one campus, one carrier: one bucket' },
  { key: 'API key', misses: 'a cron job starves the customer’s own interactive traffic' },
  { key: 'tenant id', misses: 'says nothing about which of its users is at fault' },
] as const;

const RESPONSE = [
  'HTTP/1.1 429 Too Many Requests',
  'Retry-After: 7',
  'RateLimit-Limit: 10',
  'RateLimit-Remaining: 0',
  'RateLimit-Reset: 7',
] as const;

/** Scene 4 — who you count, and what you tell them. */
function KeyAndAnswerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const MISSES = 6.0;
  const COST = 12.0;
  const ANSWER = 18.0;
  const phase: 'keys' | 'misses' | 'cost' | 'answer' =
    seconds >= ANSWER ? 'answer' : seconds >= COST ? 'cost' : seconds >= MISSES ? 'misses' : 'keys';

  const rowH = 70;
  const top = stackTop(4, rowH, 14) - 4;
  const leftW = 620;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    keys: {
      cost: 'four keys, four answers',
      note: [
        'The key decides who is punished when a limit bites.',
        'Real limiters count against several at once.',
      ],
      tone: palette.route,
    },
    misses: {
      cost: 'each one misses something',
      note: [
        'None of them is wrong; each answers a different question.',
        'Per-tenant for capacity, per-user for fairness, per-IP for abuse.',
      ],
      tone: palette.warn,
    },
    cost: {
      cost: 'count cost, not requests',
      note: [
        'A key lookup and a ten-million-row scan are not one request each.',
        'Price them in rows, bytes, tokens or cents and spend from that.',
      ],
      tone: palette.ok,
    },
    answer: {
      cost: 'and tell the caller',
      note: [
        'A 429 with no Retry-After is a retry storm you asked for.',
        'Send the limit headers on successes too, so clients slow down early.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What you count, and what you say'}
      </Label>

      {KEYS.map((row, i) => {
        const y = top + i * (rowH + 14);
        const lit = phase === 'keys' ? 0.9 : phase === 'misses' ? 1 : 0.58;
        return (
          <g key={row.key} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={leftW}
              height={rowH}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <text
              x={CONTENT.left + 20}
              y={y + 30}
              fontSize={20}
              fontWeight={700}
              fill={palette.route}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.key}
            </text>
            {/* About 58 characters fits on this line at 16px. */}
            <Caption
              x={CONTENT.left + 20}
              y={y + 54}
              lines={[row.misses]}
              size={16}
              anchor="start"
              opacity={phase === 'keys' ? 0.35 : 1}
            />
          </g>
        );
      })}

      {/* The response is outlined from the first frame, so the right-hand half
          of the frame is occupied before the cue fills it in. */}
      <rect
        x={CONTENT.left + leftW + 30}
        y={top}
        width={CONTENT.right - CONTENT.left - leftW - 30}
        height={rowH * 4 + 42}
        rx={10}
        fill={phase === 'answer' ? palette.surface : 'none'}
        stroke={phase === 'answer' ? palette.ok : palette.border}
        strokeWidth={phase === 'answer' ? 2 : 1.3}
      />
      {RESPONSE.map((line, i) => (
        <text
          key={line}
          x={CONTENT.left + leftW + 52}
          y={top + 42 + i * 42}
          fontSize={i === 0 ? 20 : 19}
          fontWeight={i === 0 ? 700 : 500}
          fill={i === 0 ? palette.danger : palette.text}
          opacity={phase === 'answer' ? 1 : 0.4}
          style={{ fontFamily: MONO_STACK }}
        >
          {line}
        </text>
      ))}
      <Caption
        x={CONTENT.left + leftW + 52}
        y={top + rowH * 4 + 16}
        lines={['the whole answer, not just the status']}
        size={16}
        anchor="start"
        opacity={phase === 'answer' ? 1 : 0.4}
      />

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['What is a caller allowed to do', 'in the worst second, not the average one?']}
        size={38}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function RateLimiting() {
  // Keeps the strip and the prose honest about the same arrivals.
  void RATE_ARRIVALS;
  void RATE_WINDOW_SECONDS;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={28} name="four-ways">
        <FourWaysScene />
      </Scene>

      <Scene from={30.4} durationInSeconds={16} name="burst">
        <BurstScene />
      </Scene>

      <Scene from={46.4} durationInSeconds={18} name="counter">
        <CounterScene />
      </Scene>

      <Scene from={64.4} durationInSeconds={26} name="key-and-answer">
        <KeyAndAnswerScene />
      </Scene>

      <Scene from={90.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
