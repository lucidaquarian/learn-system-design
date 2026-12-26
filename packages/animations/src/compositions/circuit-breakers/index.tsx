import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  BREAKER_CALLS,
  BREAKER_CALLS_PER_SECOND,
  BREAKER_OUTAGE,
  Caption,
  Cache,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  heldEmphasis,
  interpolate,
  simulateBreaker,
  usePalette,
  withAlpha,
  type BreakerState,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Circuit Breakers and Bulkheads';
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

/** The worker pool, drawn as slots. Outlined whole from the first frame; only
 *  what is in each slot changes. */
function ThreadPool({
  x,
  y,
  width,
  height,
  columns,
  total,
  fill,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  columns: number;
  total: number;
  /** Colour for slot `i`, or null for an empty slot. */
  fill: (i: number) => string | null;
}) {
  const palette = usePalette();
  const rows = Math.ceil(total / columns);
  const cellW = (width - (columns - 1) * 7) / columns;
  const cellH = (height - (rows - 1) * 8) / rows;
  return (
    <g>
      {Array.from({ length: total }, (_, i) => {
        const colour = fill(i);
        return (
          <rect
            key={i}
            x={x + (i % columns) * (cellW + 7)}
            y={y + Math.floor(i / columns) * (cellH + 8)}
            width={cellW}
            height={cellH}
            rx={4}
            fill={colour ? withAlpha(colour, 0.78) : 'none'}
            stroke={colour ?? palette.border}
            strokeWidth={1.3}
            strokeOpacity={colour ? 1 : 0.5}
          />
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const THREADS = 40;

/**
 * Scene 1 — the outage that was not an outage of the thing that failed.
 *
 * The pool is drawn in full as empty slots at frame 0 and fills as the beats
 * land, so the frame is never a heading over nothing: the shape of the answer
 * is on screen before the answer is.
 */
function CascadeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const parked = Math.min(THREADS, Math.round(interpolate(seconds, [1.6, 11.5], [0, THREADS])));
  const working = Math.max(0, Math.min(10, THREADS - parked));
  const queued = Math.min(6, Math.round(interpolate(seconds, [6, 14], [0, 6])));

  const poolW = 560;
  const poolY = 136;
  // Pitch is 134, not the card height plus a caption: each card carries a node
  // label (baseline at depY + 61) and a caption under it, and 126 put the
  // caption's capitals through that label's descenders.
  const depY = (i: number) => 136 + i * 134;
  // Where the payments arrow stops, so the cross sits on the broken call.
  const ARROW_FROM = { x: CONTENT.left + 560 + 24, y: 136 + 110 };
  const ARROW_TO = { x: CONTENT.right - 230, y: depY(0) };
  const STOP = 0.72;

  const DEPS = [
    { label: 'payments', down: true },
    { label: 'inventory', down: false },
    { label: 'recommendations', down: false },
  ] as const;

  const READOUT =
    parked >= THREADS
      ? {
          cost: '0 threads left',
          note: [
            'Viewing a cart touches none of this and is queued anyway.',
            'A payments outage has become a checkout outage.',
          ],
          tone: palette.danger,
        }
      : parked > 6
        ? {
            cost: '20 / s \u00d7 2 s = 40',
            note: [
              'Demand for threads exactly meets the supply of them.',
              'Past that, the queue in front of the pool grows without limit.',
            ],
            tone: palette.warn,
          }
        : {
            cost: 'timeout: 2 s',
            note: [
              'The timeout worked. No call waited forever.',
              'The cost was never one call: it is 20 of them a second.',
            ],
            tone: palette.textMuted,
          };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Checkout, eight minutes into a payments outage'}
      </Label>

      <Label
        x={CONTENT.left}
        y={poolY - 16}
        size={19}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {`${THREADS} worker threads`}
      </Label>
      <ThreadPool
        x={CONTENT.left}
        y={poolY}
        width={poolW}
        height={238}
        columns={8}
        total={THREADS}
        fill={(i) => (i < parked ? palette.danger : i < parked + working ? palette.ok : null)}
      />
      <text
        x={CONTENT.left}
        y={poolY + 272}
        fontSize={22}
        fontWeight={700}
        fill={parked >= THREADS ? palette.danger : parked > 0 ? palette.warn : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${parked} parked on payments`}
      </text>

      {/* The queue's label is drawn at y + 51, so +316 keeps its baseline at
          503 and its descenders 10px clear of the readout band at 516. */}
      <Queue
        x={CONTENT.left + poolW / 2}
        y={poolY + 316}
        width={360}
        height={54}
        slots={6}
        filled={queued}
        label="requests waiting for a thread"
      />

      {DEPS.map((dep, i) => (
        <g key={dep.label} opacity={dep.down ? 1 : 0.75}>
          <Arrow
            from={ARROW_FROM}
            to={{ x: CONTENT.right - 230, y: depY(i) }}
            color={dep.down ? palette.danger : palette.compute}
            width={dep.down ? 2.6 : 1.6}
            progress={dep.down ? 0.72 : 1}
          />
          {dep.down ? (
            <g>
              <line
                x1={ARROW_FROM.x + (ARROW_TO.x - ARROW_FROM.x) * STOP - 10}
                y1={ARROW_FROM.y + (ARROW_TO.y - ARROW_FROM.y) * STOP - 10}
                x2={ARROW_FROM.x + (ARROW_TO.x - ARROW_FROM.x) * STOP + 10}
                y2={ARROW_FROM.y + (ARROW_TO.y - ARROW_FROM.y) * STOP + 10}
                stroke={palette.danger}
                strokeWidth={3}
              />
              <line
                x1={ARROW_FROM.x + (ARROW_TO.x - ARROW_FROM.x) * STOP + 10}
                y1={ARROW_FROM.y + (ARROW_TO.y - ARROW_FROM.y) * STOP - 10}
                x2={ARROW_FROM.x + (ARROW_TO.x - ARROW_FROM.x) * STOP - 10}
                y2={ARROW_FROM.y + (ARROW_TO.y - ARROW_FROM.y) * STOP + 10}
                stroke={palette.danger}
                strokeWidth={3}
              />
              <Label
                x={ARROW_FROM.x + (ARROW_TO.x - ARROW_FROM.x) * STOP}
                y={ARROW_FROM.y + (ARROW_TO.y - ARROW_FROM.y) * STOP - 26}
                size={16}
                weight={650}
                color={palette.danger}
              >
                {'2 s, then nothing'}
              </Label>
            </g>
          ) : null}
          <Server
            x={CONTENT.right - 150}
            y={depY(i)}
            width={168}
            height={74}
            label={dep.label}
            status={dep.down ? 'danger' : 'ok'}
            dimmed={false}
            color={dep.down ? palette.danger : palette.compute}
          />
          <Label
            x={CONTENT.right - 150}
            y={depY(i) + 77}
            size={16}
            color={dep.down ? palette.danger : palette.textMuted}
          >
            {dep.down ? 'every call takes the full timeout' : 'healthy, and unreachable'}
          </Label>
        </g>
      ))}

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const STATE_COLOUR = (palette: ReturnType<typeof usePalette>, state: BreakerState): string =>
  state === 'closed' ? palette.ok : state === 'open' ? palette.danger : palette.warn;

/**
 * Scene 2 — the state machine, as one object across five beats.
 *
 * The timeline is built once and runs for the whole scene. Splitting it at the
 * beats would rebuild the diagram under a viewer who is following a single run
 * of calls from left to right, which is exactly what DECISIONS.md D-028 is
 * about.
 */
function StateMachineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const result = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: true });
  const bare = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: false });

  // The strip advances across the whole scene rather than all at once.
  const shown = Math.min(BREAKER_CALLS, Math.round(interpolate(seconds, [0.8, 27], [0, BREAKER_CALLS])));

  const left = CONTENT.left + 128;
  const right = CONTENT.right;
  const step = (right - left) / BREAKER_CALLS;
  const callX = (i: number) => left + i * step;

  const healthY = 108;
  const stateY = 146;
  const stripY = 210;
  const waitTop = 316;
  const waitBase = 482;

  const partial = result.calls.slice(0, Math.max(1, shown));
  const waitMax = Math.max(bare.waitingSeconds, 1);
  const waitY = (value: number) => waitBase - (value / waitMax) * (waitBase - waitTop);

  let running = 0;
  const withBreaker = partial.map((call) => {
    running += call.costMs / 1_000;
    return `${callX(call.index) + step / 2},${waitY(running)}`;
  });
  // The whole curve is drawn faintly from frame 0 so the plot is never an empty
  // rectangle waiting for the sweep to reach it; the sweep lights its own part.
  let ghost = 0;
  const wholeCurve = result.calls.map((call) => {
    ghost += call.costMs / 1_000;
    return `${callX(call.index) + step / 2},${waitY(ghost)}`;
  });
  let bareRunning = 0;
  const withoutBreaker = bare.calls.map((call) => {
    bareRunning += call.costMs / 1_000;
    return `${callX(call.index) + step / 2},${waitY(bareRunning)}`;
  });

  const current = result.calls[Math.min(BREAKER_CALLS - 1, Math.max(0, shown - 1))];
  const state = current?.state ?? 'closed';

  const READOUT =
    state === 'open'
      ? {
          cost: 'open: fail in \u00b5s',
          note: [
            'No call is made, so no thread is held.',
            'The caller gets an answer it can act on immediately.',
          ],
          tone: palette.danger,
        }
      : current?.probe
        ? {
            cost: 'half-open: one call',
            note: [
              'Exactly one request is spent finding out.',
              'It succeeds and the breaker closes; it fails and the wait restarts.',
            ],
            tone: palette.warn,
          }
        : shown > 30
          ? {
              cost: `${result.waitingSeconds.toFixed(0)} s, not ${bare.waitingSeconds.toFixed(0)} s`,
              note: [
                'Caller time spent waiting, across the whole outage.',
                'The dependency was back at 14 s; the breaker noticed at 16 s.',
              ],
              tone: palette.ok,
            }
          : {
              cost: 'closed: counting',
              note: [
                'Calls go through and failures are counted.',
                'Five in a row is the threshold here.',
              ],
              tone: palette.ok,
            };

  const rowLabel = (y: number, text: string) => (
    <Label x={left - 14} y={y} size={16} color={palette.textMuted} anchor="end">
      {text}
    </Label>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Closed, open, half-open'}
      </Label>

      {/* What was actually true of the dependency, drawn whole from frame 0. */}
      {rowLabel(healthY + 13, 'dependency')}
      <rect
        x={left}
        y={healthY}
        width={right - left}
        height={26}
        rx={5}
        fill={withAlpha(palette.ok, 0.2)}
        stroke={withAlpha(palette.ok, 0.5)}
        strokeWidth={1.2}
      />
      <rect
        x={callX(BREAKER_OUTAGE.from)}
        y={healthY}
        width={callX(BREAKER_OUTAGE.to + 1) - callX(BREAKER_OUTAGE.from)}
        height={26}
        rx={5}
        fill={withAlpha(palette.danger, 0.5)}
        stroke={palette.danger}
        strokeWidth={1.2}
      />
      <Label
        x={(callX(BREAKER_OUTAGE.from) + callX(BREAKER_OUTAGE.to + 1)) / 2}
        y={healthY + 13}
        size={15}
        weight={700}
        color={palette.bg}
      >
        {'down'}
      </Label>

      {/* The breaker's own state, which lags it. */}
      {rowLabel(stateY + 22, 'breaker')}
      {result.calls.map((call) => {
        const visible = call.index < shown;
        const colour = STATE_COLOUR(palette, call.state);
        return (
          <rect
            key={call.index}
            x={callX(call.index)}
            y={stateY}
            width={step + 0.6}
            height={44}
            fill={withAlpha(colour, call.state === 'closed' ? 0.22 : 0.6)}
            opacity={visible ? 1 : 0.08}
          />
        );
      })}
      <rect
        x={left}
        y={stateY}
        width={right - left}
        height={44}
        rx={5}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.3}
      />
      {(['closed', 'open'] as const).map((name) => {
        const first = result.calls.find((c) => c.state === name);
        if (!first) return null;
        return (
          <text
            key={name}
            x={callX(first.index) + 10}
            y={stateY + 29}
            fontSize={17}
            fontWeight={700}
            fill={STATE_COLOUR(palette, name)}
            opacity={first.index < shown ? 1 : 0.15}
          >
            {name}
          </text>
        );
      })}
      {result.calls
        .filter((c) => c.probe)
        .map((c) => (
          <polygon
            key={c.index}
            points={`${callX(c.index) + step / 2 - 7},${stripY - 14} ${callX(c.index) + step / 2 + 7},${stripY - 14} ${callX(c.index) + step / 2},${stripY - 3}`}
            fill={palette.warn}
            opacity={c.index < shown ? 1 : 0.15}
          />
        ))}
      <Label
        x={left - 14}
        y={stripY - 10}
        size={15}
        weight={650}
        color={palette.warn}
        anchor="end"
      >
        {'half-open probe'}
      </Label>

      {/* What each caller got. */}
      {rowLabel(stripY + 24, 'each call')}
      {result.calls.map((call) => {
        const colour =
          call.outcome === 'ok'
            ? palette.ok
            : call.outcome === 'fail'
              ? palette.danger
              : palette.textMuted;
        const refused = call.outcome === 'rejected';
        return (
          <rect
            key={call.index}
            x={callX(call.index)}
            y={refused ? stripY + 16 : stripY}
            width={step - 3}
            height={refused ? 16 : 48}
            rx={3}
            fill={withAlpha(colour, 0.8)}
            stroke={colour}
            strokeWidth={1.1}
            opacity={call.index < shown ? 1 : 0.1}
          />
        );
      })}
      {[0, 6, 12, 18].map((second) => (
        <text
          key={second}
          x={callX(second * BREAKER_CALLS_PER_SECOND)}
          y={stripY + 72}
          textAnchor="middle"
          fontSize={15}
          fill={palette.textMuted}
        >
          {`${second}s`}
        </text>
      ))}

      {/* The cost the breaker exists to stop, running. */}
      {rowLabel(waitTop + 10, 'waiting')}
      <line
        x1={left}
        y1={waitBase}
        x2={right}
        y2={waitBase}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <polyline
        points={withoutBreaker.join(' ')}
        fill="none"
        stroke={palette.danger}
        strokeWidth={2}
        opacity={0.4}
      />
      <text
        x={right}
        y={waitY(bare.waitingSeconds) + 24}
        textAnchor="end"
        fontSize={16}
        fill={palette.danger}
        opacity={0.75}
        style={{ fontFamily: MONO_STACK }}
      >
        {`no breaker: ${bare.waitingSeconds.toFixed(0)} s`}
      </text>
      <polyline
        points={wholeCurve.join(' ')}
        fill="none"
        stroke={palette.accent}
        strokeWidth={2}
        strokeLinejoin="round"
        opacity={0.3}
      />
      <text
        x={right}
        y={waitY(result.waitingSeconds) + 24}
        textAnchor="end"
        fontSize={16}
        fill={palette.accent}
        opacity={0.8}
        style={{ fontFamily: MONO_STACK }}
      >
        {`with breaker: ${result.waitingSeconds.toFixed(0)} s`}
      </text>
      <polyline
        points={withBreaker.join(' ')}
        fill="none"
        stroke={palette.accent}
        strokeWidth={3}
        strokeLinejoin="round"
      />

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const FALLBACKS = [
  {
    kind: 'A stale value',
    detail: 'Yesterday’s exchange rate is fine. Yesterday’s balance is not.',
    tone: 'cache',
  },
  {
    kind: 'A default',
    detail: 'An empty carousel rather than an error page.',
    tone: 'compute',
  },
  {
    kind: 'A partial answer',
    detail: 'Omit the field and say you omitted it, so the client can decide.',
    tone: 'route',
  },
  {
    kind: 'An honest error',
    detail: 'A checkout that cannot reach fraud must not quietly approve.',
    tone: 'danger',
  },
] as const;

/** Scene 3 — the decision the pattern does not make for you. */
function FallbackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LIST = 5.6;
  const OWNER = 10.6;
  const phase: 'question' | 'list' | 'owner' =
    seconds >= OWNER ? 'owner' : seconds >= LIST ? 'list' : 'question';

  const cardW = (CONTENT.right - CONTENT.left - 24) / 2;
  const cardH = 168;
  const top = stackTop(2, cardH, 22) - 24;
  const cardX = (i: number) => CONTENT.left + (i % 2) * (cardW + 24);
  const cardY = (i: number) => top + Math.floor(i / 2) * (cardH + 22);
  const toneFor = (name: string) =>
    name === 'cache'
      ? palette.cache
      : name === 'compute'
        ? palette.compute
        : name === 'route'
          ? palette.route
          : palette.danger;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    question: {
      cost: 'fail fast \u2014 with what?',
      note: [
        'The breaker converts an unbounded wait into an immediate answer.',
        'Whether that answer is any good is a different question.',
      ],
      tone: palette.textMuted,
    },
    list: {
      cost: 'four honest options',
      note: [
        'Each is right somewhere and wrong somewhere else.',
        'Which one applies depends on what the field is for.',
      ],
      tone: palette.route,
    },
    owner: {
      cost: 'a product decision',
      note: [
        'Write the fallback down beside the dependency, in review.',
        'Not at two in the morning, by whoever happens to be on call.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What a tripped breaker returns'}
      </Label>

      {FALLBACKS.map((option, i) => {
        const tone = toneFor(option.tone);
        const lit = phase === 'question' ? 0.5 : 1;
        return (
          <g key={option.kind} opacity={lit}>
            <rect
              x={cardX(i)}
              y={cardY(i)}
              width={cardW}
              height={cardH}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={withAlpha(tone, phase === 'question' ? 0.35 : 0.6)}
              strokeWidth={1.6}
            />
            <Label
              x={cardX(i) + 24}
              y={cardY(i) + 42}
              size={26}
              weight={700}
              color={tone}
              anchor="start"
            >
              {option.kind}
            </Label>
            {/* 62 characters is the ceiling on this line at 18px. */}
            <Caption
              x={cardX(i) + 24}
              y={cardY(i) + 80}
              lines={[option.detail]}
              size={18}
              anchor="start"
              color={palette.text}
            />
            <rect
              x={cardX(i) + 24}
              y={cardY(i) + cardH - 36}
              width={cardW - 48}
              height={3}
              rx={2}
              fill={tone}
              opacity={phase === 'owner' ? 0.2 + 0.8 * beat(frame, OWNER, 0, 14) : 0.2}
            />
            <Label
              x={cardX(i) + 24}
              y={cardY(i) + cardH - 16}
              size={15}
              color={palette.textMuted}
              anchor="start"
            >
              {phase === 'owner' ? 'decided in review, by a named owner' : 'decided by whom?'}
            </Label>
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const BULKHEADS = [
  { label: 'payments', size: 20, used: 3, colour: 'data' },
  { label: 'inventory', size: 12, used: 2, colour: 'compute' },
  { label: 'recommendations', size: 8, used: 8, colour: 'route' },
] as const;

/** Scene 4 — one pool against three. */
function BulkheadScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SHARED = 5.6;
  const SPLIT = 11.6;
  const phase: 'intro' | 'shared' | 'split' =
    seconds >= SPLIT ? 'split' : seconds >= SHARED ? 'shared' : 'intro';

  const halfW = (CONTENT.right - CONTENT.left - 44) / 2;
  const colourFor = (name: string) =>
    name === 'data' ? palette.data : name === 'compute' ? palette.compute : palette.route;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    intro: {
      cost: 'one pool, three callees',
      note: [
        'A breaker is per dependency. The thread pool is not.',
        'Nothing in the pool knows which dependency a thread is waiting on.',
      ],
      tone: palette.textMuted,
    },
    shared: {
      cost: 'recommendations: 40',
      note: [
        'A slow carousel takes every thread before its breaker trips,',
        'and now payments fails too, for want of a thread to call it on.',
      ],
      tone: palette.danger,
    },
    split: {
      cost: 'recommendations: 8',
      note: [
        'Its worst case is its own allocation, whatever its breaker does.',
        'The cost is utilisation: reserved threads idle while it is quiet.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One pool, or one pool each'}
      </Label>

      {/* ---- shared ---- */}
      <g opacity={phase === 'split' ? 0.55 : 1}>
        <Label
          x={CONTENT.left + halfW / 2}
          y={124}
          size={21}
          weight={650}
          color={palette.text}
        >
          {'One shared pool of 40'}
        </Label>
        <ThreadPool
          x={CONTENT.left + 40}
          y={150}
          width={halfW - 80}
          height={210}
          columns={8}
          total={THREADS}
          fill={(i) =>
            phase === 'intro'
              ? i < 5
                ? palette.data
                : i < 9
                  ? palette.compute
                  : i < 14
                    ? palette.route
                    : null
              : palette.route
          }
        />
        <Caption
          x={CONTENT.left + halfW / 2}
          y={386}
          lines={[
            phase === 'intro'
              ? 'threads taken by whichever dependency asked'
              : 'every thread waiting on recommendations',
          ]}
          size={18}
          color={phase === 'intro' ? palette.textMuted : palette.danger}
        />
        {phase !== 'intro' ? (
          <Caption
            x={CONTENT.left + halfW / 2}
            y={420}
            lines={['payments has a working breaker', 'and no thread to call it on']}
            size={17}
            color={palette.danger}
            opacity={beat(frame, SHARED, 0.3, 16)}
          />
        ) : null}
      </g>

      {/* ---- bulkheaded ---- */}
      <g opacity={phase === 'split' ? 1 : 0.55}>
        <Label x={CONTENT.right - halfW / 2} y={124} size={21} weight={650} color={palette.text}>
          {'Twenty, twelve and eight'}
        </Label>
        {BULKHEADS.map((pool, i) => {
          const y = 150 + i * 102;
          const tone = colourFor(pool.colour);
          const full = pool.used >= pool.size;
          return (
            <g key={pool.label}>
              <Label
                x={CONTENT.right - halfW + 40}
                y={y + 12}
                size={17}
                weight={650}
                color={tone}
                anchor="start"
              >
                {pool.label}
              </Label>
              <ThreadPool
                x={CONTENT.right - halfW + 40}
                y={y + 26}
                width={((halfW - 160) * pool.size) / 20}
                height={40}
                columns={pool.size}
                total={pool.size}
                fill={(slot) => (slot < pool.used ? tone : null)}
              />
              <text
                x={CONTENT.right - 40}
                y={y + 52}
                textAnchor="end"
                fontSize={18}
                fontWeight={700}
                fill={full ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${pool.used} / ${pool.size}`}
              </text>
            </g>
          );
        })}
        <Caption
          x={CONTENT.right - halfW / 2}
          y={470}
          lines={['a hole floods one compartment']}
          size={18}
          color={palette.ok}
        />
      </g>

      <line
        x1={CONTENT.centreX}
        y1={110}
        x2={CONTENT.centreX}
        y2={486}
        stroke={palette.border}
        strokeWidth={1.3}
      />

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** Twenty-four ticks of breaker state, for the two ways it goes wrong. */
const STUCK: BreakerState[] = Array.from({ length: 24 }, (_, i) => (i < 5 ? 'closed' : 'open'));
const FLAPPING: BreakerState[] = Array.from({ length: 24 }, (_, i) =>
  i < 4 ? 'closed' : Math.floor((i - 4) / 3) % 2 === 0 ? 'open' : 'closed',
);

function FailureModesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const FLAP = 5.6;
  const phase: 'stuck' | 'flap' = seconds >= FLAP ? 'flap' : 'stuck';

  const rowH = 178;
  const top = stackTop(2, rowH, 26) - 24;
  const bandLeft = CONTENT.left + 28;
  const bandRight = CONTENT.right - 28;
  const step = (bandRight - bandLeft) / 24;

  const ROWS = [
    {
      title: 'The breaker that never closes',
      states: STUCK,
      why: 'Traffic drained to the fallback, so nothing is left to trigger the probe.',
      fix: 'Probe on a timer, not on a request. Require two successes to close.',
    },
    {
      title: 'The breaker that flaps',
      states: FLAPPING,
      why: 'One probe succeeds, the full load returns, the dependency falls over again.',
      fix: 'Let traffic back gradually: admit a few percent from half-open and ramp.',
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two ways a breaker goes wrong'}
      </Label>

      {ROWS.map((row, i) => {
        const lit = (phase === 'stuck') === (i === 0) ? 1 : 0.5;
        const y = top + i * (rowH + 26);
        return (
          <g key={row.title} opacity={lit}>
            <Label
              x={bandLeft}
              y={y + 14}
              size={23}
              weight={700}
              color={i === 0 ? palette.danger : palette.warn}
              anchor="start"
            >
              {row.title}
            </Label>
            {row.states.map((state, t) => (
              <rect
                key={t}
                x={bandLeft + t * step}
                y={y + 32}
                width={step + 0.6}
                height={52}
                fill={withAlpha(
                  state === 'closed' ? palette.ok : palette.danger,
                  state === 'closed' ? 0.26 : 0.62,
                )}
              />
            ))}
            <rect
              x={bandLeft}
              y={y + 32}
              width={bandRight - bandLeft}
              height={52}
              rx={5}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <Label
              x={bandLeft + 10}
              y={y + 58}
              size={17}
              weight={700}
              color={palette.ok}
              anchor="start"
            >
              {'closed'}
            </Label>

            {/* What a caller actually got in each of those ticks: an open
                breaker is not nothing, it is a fallback every time. */}
            {row.states.map((state, t) => (
              <rect
                key={`o${t}`}
                x={bandLeft + t * step + 2}
                y={y + 94}
                width={step - 4}
                height={18}
                rx={3}
                fill={withAlpha(state === 'closed' ? palette.ok : palette.textMuted, 0.75)}
              />
            ))}
            <Label
              x={bandRight}
              y={y + 122}
              size={15}
              color={palette.textMuted}
              anchor="end"
            >
              {i === 0 ? 'every caller gets the fallback, for good' : 'callers alternate, by the minute'}
            </Label>

            {/* 76 characters is the ceiling on these lines at 18px. */}
            <Caption
              x={bandLeft}
              y={y + 144}
              lines={[row.why]}
              size={18}
              anchor="start"
              color={palette.text}
            />
            <Caption
              x={bandLeft}
              y={y + 170}
              lines={[row.fix]}
              size={18}
              anchor="start"
              color={palette.ok}
            />
          </g>
        );
      })}

      <ReadoutBand
        cost={phase === 'stuck' ? 'stuck open' : 'open, closed, open'}
        note={[
          'A breaker is a control loop, and control loops oscillate',
          'when the feedback is one call wide.',
        ]}
        tone={palette.warn}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Build the bulkhead first'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['It is the one that still works', 'when your thresholds are wrong.']}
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

export default function CircuitBreakers() {
  // Drawn from the same primitives the rest of the course uses.
  void Cache;
  void Database;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={20} name="cascade">
        <CascadeScene />
      </Scene>

      <Scene from={22.4} durationInSeconds={30} name="state-machine">
        <StateMachineScene />
      </Scene>

      <Scene from={52.4} durationInSeconds={16} name="fallback">
        <FallbackScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="bulkheads">
        <BulkheadScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={12} name="failure-modes">
        <FailureModesScene />
      </Scene>

      <Scene from={98.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
