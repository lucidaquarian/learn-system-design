import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  IncidentReplay,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Cascading Failures';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const cascadeBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const cascadeActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface CascadeBandCopy {
  readout: string;
  note: readonly string[];
}

/**
 * The band along the bottom of a scene: one short readout and a two-line note.
 * Shared by three of the five scenes, so the eye knows where the running
 * commentary lives and that region of the frame is never empty.
 */
function CascadeBand({
  readout,
  note,
  tone,
  top = 492,
  height = 86,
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
      {/* 22 characters at this size is the ceiling before the note's column. */}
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
        y={top + 32}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A tick or a cross, drawn rather than typed. */
function CascadeMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 6},${y} ${x - 1},${y + 6} ${x + 7},${y - 7}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One picture across five beats: two hundred request threads, drawn as a
 * complete grid from frame 0, and what happens to them when one dependency
 * stops answering. The cells change colour rather than appear, so the frame is
 * the same fullness at second one and second twenty-eight.
 */
const POOL_COLS = 20;
const POOL_ROWS = 10;
const POOL_CELL = 18;
const POOL_PITCH = 22;
const POOL_X = 257;
const POOL_Y = 207;

const POOL_BEATS = [0, 5.6, 11.2, 17.2, 23.2] as const;

const POOL_COPY: readonly CascadeBandCopy[] = [
  {
    readout: '1,400 / s served',
    note: [
      'Two hundred threads serve every endpoint there is,',
      'and about a hundred and twenty are busy at once.',
    ],
  },
  {
    readout: '1,400 / s served',
    note: [
      'If recommendations failed it would return in a millisecond:',
      'the breaker would see it and the fallback would fire.',
    ],
  },
  {
    readout: '310 / s served',
    note: [
      'It is not failing. It returns nothing for eight seconds,',
      'and holds the thread that called it for all of them.',
    ],
  },
  {
    readout: '25 / s served',
    note: [
      'Two hundred threads divided by eight seconds is twenty-five.',
      'Nothing was overloaded, and nothing crashed.',
    ],
  },
  {
    readout: '25 / s served',
    note: [
      'Catalogue and price are healthy and unreachable. They share',
      'the pool, so they share the fate of the slowest caller.',
    ],
  },
];

/* The Server primitive puts its own label under the shape, which stacks three
 * of them into each other's readouts at this spacing. So the boxes carry no
 * label and the name sits in the text column beside them instead. */
const DEPENDENCIES = [
  { key: 'catalogue', label: 'Catalogue', y: 180, latency: '12 ms' },
  { key: 'price', label: 'Price', y: 310, latency: '20 ms' },
  { key: 'recommendations', label: 'Recommendations', y: 440, latency: '90 ms' },
] as const;

function PoolScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = POOL_COPY[cascadeActive(seconds, POOL_BEATS)] as CascadeBandCopy;

  // Threads held, and how many of them are waiting on the slow dependency.
  const filling = progress(frame, 11.2 * FPS, 6 * FPS, easeInOut);
  const taking = progress(frame, 17.2 * FPS, 3.3 * FPS, easeInOut);
  const busy = Math.round(126 + 74 * filling);
  const stuck = Math.round(42 + 108 * filling + 50 * taking);

  // The latency readouts are present from the first frame; only the verdicts
  // beside them arrive, so no region of the frame is ever waiting to be filled.
  const unreachable = progress(frame, 23.2 * FPS, 14, easeInOut);
  const slow = seconds >= 11.2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One pool of threads, shared by every endpoint'}
      </Label>

      <Client x={140} y={328} width={104} height={76} label="Shoppers" sublabel="1,400 / s" />
      <Arrow
        from={{ x: 194, y: 328 }}
        to={{ x: 246, y: 328 }}
        progress={1}
        color={palette.client}
        width={2.4}
      />

      {/* ---- the pool, complete from the first frame ---- */}
      <rect
        x={250}
        y={150}
        width={450}
        height={330}
        rx={12}
        fill={withAlpha(palette.compute, 0.07)}
        stroke={palette.compute}
        strokeWidth={2}
      />
      <Label x={475} y={178} size={19} weight={650} color={palette.text}>
        {'Product page: 200 request threads'}
      </Label>
      {Array.from({ length: POOL_COLS * POOL_ROWS }, (_, i) => {
        const held = i < stuck;
        const working = !held && i < busy;
        const colour = held ? palette.danger : palette.compute;
        return (
          <rect
            key={i}
            x={POOL_X + (i % POOL_COLS) * POOL_PITCH}
            y={POOL_Y + Math.floor(i / POOL_COLS) * POOL_PITCH}
            width={POOL_CELL}
            height={POOL_CELL}
            rx={3}
            fill={held || working ? withAlpha(colour, 0.85) : 'none'}
            stroke={held || working ? colour : palette.border}
            strokeWidth={1.3}
          />
        );
      })}
      <text
        x={475}
        y={458}
        textAnchor="middle"
        fontSize={15}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${stuck} of ${busy} held waiting on one call`}
      </text>

      {/* ---- the three dependencies, all drawn at frame 0 ---- */}
      {DEPENDENCIES.map((dep, i) => (
        <g key={dep.key}>
          <Arrow
            from={{ x: 704, y: 296 + i * 30 }}
            to={{ x: 812, y: dep.y }}
            progress={1}
            color={i === 2 ? palette.danger : palette.textMuted}
            width={i === 2 ? 2.6 : 1.8}
          />
          <Server
            x={900}
            y={dep.y}
            width={168}
            height={70}
            color={i === 2 && slow ? palette.danger : palette.compute}
          />
          {/* 17 characters at 17px, and 19 at 15px mono, are the ceilings in
              this column before the content edge. */}
          <text x={1000} y={dep.y - 4} fontSize={17} fontWeight={650} fill={palette.text}>
            {dep.label}
          </text>
          {i === 2 ? (
            <text
              x={1000}
              y={dep.y + 20}
              fontSize={15}
              fontWeight={700}
              fill={slow ? palette.danger : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {slow ? '8,000 ms, no error' : '90 ms, healthy'}
            </text>
          ) : (
            <g>
              <text
                x={1000}
                y={dep.y + 20}
                fontSize={15}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {dep.latency}
              </text>
              <g opacity={unreachable}>
                <CascadeMark x={1066} y={dep.y + 15} ok={false} color={palette.warn} />
                <text
                  x={1082}
                  y={dep.y + 20}
                  fontSize={15}
                  fill={palette.warn}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {'unreachable'}
                </text>
              </g>
            </g>
          )}
        </g>
      ))}

      <CascadeBand readout={copy.readout} note={copy.note} tone={palette.danger} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Two panels, both complete at frame 0: the load retries add, and where the
 * eight seconds a caller measures are actually spent.
 */
const AMPLIFY_BEATS = [0, 6, 12] as const;

const AMPLIFY_COPY: readonly CascadeBandCopy[] = [
  {
    readout: '3x offered load',
    note: [
      'The retries arrive precisely when the callee is least',
      'able to take them, and they are generated by the failure.',
    ],
  },
  {
    readout: '99% is waiting',
    note: [
      'A pool is a queue with a maximum. From outside, a long',
      'queue and a slow service are the same measurement.',
    ],
  },
  {
    readout: 'bound the queue',
    note: [
      'An unbounded queue turns a capacity problem into a latency',
      'problem, and points the investigation at the wrong service.',
    ],
  },
];

const AMPLIFY_LEFT = 92;
const AMPLIFY_RIGHT = 608;
const AMPLIFY_MAX = 4600;
const amplifyX = (rate: number) =>
  AMPLIFY_LEFT + (rate / AMPLIFY_MAX) * (AMPLIFY_RIGHT - AMPLIFY_LEFT);

function AmplificationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = AMPLIFY_COPY[cascadeActive(seconds, AMPLIFY_BEATS)] as CascadeBandCopy;

  const waiting = cascadeBeat(frame, 6, 0.42);
  const bounding = cascadeBeat(frame, 12, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Retries are load, and queues are where the waiting hides'}
      </Label>

      {/* ---- panel A: the load retries add ---- */}
      <rect
        x={64}
        y={128}
        width={572}
        height={342}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={92} y={166} size={22} weight={700} color={palette.client} anchor="start">
        {'One request becomes three'}
      </Label>

      {[
        { key: 'original', from: 0, to: 1400, alpha: 0.9, label: 'originals' },
        { key: 'retry-1', from: 1400, to: 2800, alpha: 0.5, label: 'first retry' },
        { key: 'retry-2', from: 2800, to: 4200, alpha: 0.28, label: 'second retry' },
      ].map((segment) => (
        <rect
          key={segment.key}
          x={amplifyX(segment.from)}
          y={214}
          width={amplifyX(segment.to) - amplifyX(segment.from)}
          height={52}
          fill={withAlpha(palette.client, segment.alpha)}
          stroke={palette.client}
          strokeWidth={1.2}
        />
      ))}
      <text
        x={AMPLIFY_LEFT}
        y={204}
        fontSize={15}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'offered: 4,200 / s'}
      </text>

      {/* Capacity, drawn down relative to the bars; the label carries the meaning. */}
      <line
        x1={amplifyX(1500)}
        y1={198}
        x2={amplifyX(1500)}
        y2={320}
        stroke={palette.text}
        strokeWidth={2}
      />
      <text x={amplifyX(1500) + 10} y={312} fontSize={15} fill={palette.text}>
        {'capacity 1,500 / s'}
      </text>

      <rect
        x={AMPLIFY_LEFT}
        y={336}
        width={amplifyX(AMPLIFY_MAX) - AMPLIFY_LEFT}
        height={30}
        rx={4}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <rect
        x={AMPLIFY_LEFT}
        y={336}
        width={Math.max(3, amplifyX(25) - AMPLIFY_LEFT)}
        height={30}
        rx={2}
        fill={palette.ok}
      />
      <text
        x={AMPLIFY_LEFT + 14}
        y={357}
        fontSize={15}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'served: 25 / s'}
      </text>
      <Caption
        x={92}
        y={402}
        lines={[
          'Offered load triples because the dependency is slow.',
          'None of the extra two thirds was ever asked for by a',
          'person, and all of it is counted as traffic.',
        ]}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* ---- panel B: where the eight seconds go ---- */}
      <rect
        x={668}
        y={128}
        width={548}
        height={342}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={696} y={166} size={22} weight={700} color={palette.queue} anchor="start">
        {'Where the eight seconds go'}
      </Label>

      <g opacity={waiting}>
        <text x={696} y={202} fontSize={15} fill={palette.textMuted}>
          {'The pool is a queue with a maximum, and it is full'}
        </text>
        <Queue x={942} y={246} width={460} height={52} slots={14} filled={13} label="" />
        <rect
          x={712}
          y={300}
          width={460}
          height={32}
          rx={4}
          fill={withAlpha(palette.queue, 0.3)}
          stroke={palette.queue}
          strokeWidth={1.3}
        />
        <rect x={712} y={300} width={6} height={32} fill={palette.ok} />
        <text x={712} y={354} fontSize={15} fill={palette.ok} style={{ fontFamily: MONO_STACK }}>
          {'90 ms of work'}
        </text>
        <text
          x={1172}
          y={354}
          textAnchor="end"
          fontSize={15}
          fill={palette.queue}
          style={{ fontFamily: MONO_STACK }}
        >
          {'7,910 ms of waiting'}
        </text>
      </g>

      {/* 50 characters at 16px is the ceiling before this panel's right edge. */}
      <g opacity={bounding}>
        <CascadeMark x={714} y={394} ok color={palette.ok} />
        <text x={734} y={400} fontSize={16} fill={palette.text}>
          {'Bounded: refuses when full, and names the refuser'}
        </text>
        <CascadeMark x={714} y={432} ok={false} color={palette.danger} />
        <text x={734} y={438} fontSize={16} fill={palette.text}>
          {'Unbounded: absorbs it, and reports it as latency'}
        </text>
      </g>

      <CascadeBand readout={copy.readout} note={copy.note} tone={palette.queue} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three defences, all three drawn in full from frame 0, with a focus ring
 * walking across them. Nothing arrives; only the emphasis moves.
 */
const DEFENCE_BEATS = [0, 6, 12, 17] as const;

const DEFENCE_COPY: readonly CascadeBandCopy[] = [
  {
    readout: 'three questions',
    note: [
      'A breaker set to trip after five failures, in front of a',
      'thirty-second timeout, trips after the pool has gone.',
    ],
  },
  {
    readout: 'stop calling',
    note: [
      'The only one of the three that helps the dependency as well',
      'as the caller: it gives it room to catch up.',
    ],
  },
  {
    readout: '30 of 200',
    note: [
      'The defence that denies the mechanism directly, and the one',
      'people skip, because it gives up the pooling efficiency.',
    ],
  },
  {
    readout: 'refuse at the door',
    note: [
      'A request refused in a millisecond holds nothing. Shedding',
      'four fifths is usually the fastest route back.',
    ],
  },
];

const DEFENCE_CARDS = [
  {
    key: 'breaker',
    question: 'Should I call this at all?',
    name: 'Circuit breaker',
    body: [
      'After a run of failures it stops',
      'calling for a cooldown, which',
      'returns the threads to the pool.',
    ],
  },
  {
    key: 'bulkhead',
    question: 'How much of my capacity?',
    name: 'Bulkhead',
    body: [
      'One dependency gets thirty threads',
      'of two hundred. When it saturates,',
      'it saturates thirty of them.',
    ],
  },
  {
    key: 'shedding',
    question: 'Should this be admitted?',
    name: 'Load shedding',
    body: [
      'A share of arriving traffic is',
      'refused in a millisecond, so the',
      'share accepted gets a real answer.',
    ],
  },
] as const;

/** The small drawing at the top of each defence card. */
function DefenceGlyph({ kind, x, y }: { kind: string; x: number; y: number }) {
  const palette = usePalette();
  if (kind === 'breaker') {
    return (
      <g>
        <rect
          x={x - 150}
          y={y - 22}
          width={76}
          height={44}
          rx={6}
          fill={withAlpha(palette.compute, 0.2)}
          stroke={palette.compute}
          strokeWidth={1.6}
        />
        <rect
          x={x + 74}
          y={y - 22}
          width={76}
          height={44}
          rx={6}
          fill={withAlpha(palette.danger, 0.18)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <line x1={x - 74} y1={y} x2={x - 22} y2={y} stroke={palette.text} strokeWidth={2.2} />
        <line x1={x + 22} y1={y} x2={x + 74} y2={y} stroke={palette.textMuted} strokeWidth={2.2} />
        <line
          x1={x - 16}
          y1={y + 18}
          x2={x + 16}
          y2={y - 18}
          stroke={palette.warn}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <text x={x} y={y + 48} textAnchor="middle" fontSize={14} fill={palette.warn}>
          {'open: the call is not made'}
        </text>
      </g>
    );
  }
  if (kind === 'bulkhead') {
    return (
      <g>
        <rect
          x={x - 150}
          y={y - 20}
          width={300}
          height={40}
          rx={6}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect
          x={x - 150}
          y={y - 20}
          width={45}
          height={40}
          fill={withAlpha(palette.danger, 0.75)}
        />
        <rect
          x={x - 105}
          y={y - 20}
          width={255}
          height={40}
          fill={withAlpha(palette.compute, 0.5)}
        />
        <line
          x1={x - 105}
          y1={y - 26}
          x2={x - 105}
          y2={y + 26}
          stroke={palette.text}
          strokeWidth={2.6}
        />
        <text x={x - 128} y={y + 48} textAnchor="middle" fontSize={14} fill={palette.danger}>
          {'30'}
        </text>
        <text x={x + 23} y={y + 48} textAnchor="middle" fontSize={14} fill={palette.compute}>
          {'170 for everything else'}
        </text>
      </g>
    );
  }
  return (
    <g>
      <line
        x1={x + 44}
        y1={y - 28}
        x2={x + 44}
        y2={y + 28}
        stroke={palette.text}
        strokeWidth={2.6}
      />
      {[-21, -7, 7, 21].map((dy) => (
        <g key={dy}>
          <line
            x1={x - 150}
            y1={y + dy}
            x2={x + 18}
            y2={y + dy}
            stroke={palette.danger}
            strokeWidth={1.8}
          />
          <line
            x1={x + 10}
            y1={y + dy - 6}
            x2={x + 22}
            y2={y + dy + 6}
            stroke={palette.danger}
            strokeWidth={1.8}
          />
          <line
            x1={x + 22}
            y1={y + dy - 6}
            x2={x + 10}
            y2={y + dy + 6}
            stroke={palette.danger}
            strokeWidth={1.8}
          />
        </g>
      ))}
      <line
        x1={x - 150}
        y1={y + 35}
        x2={x + 150}
        y2={y + 35}
        stroke={palette.ok}
        strokeWidth={2.4}
      />
      <text x={x - 150} y={y + 56} fontSize={14} fill={palette.danger}>
        {'four refused'}
      </text>
      <text x={x + 150} y={y + 56} textAnchor="end" fontSize={14} fill={palette.ok}>
        {'one answered'}
      </text>
    </g>
  );
}

function DefencesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = cascadeActive(seconds, DEFENCE_BEATS);
  const copy = DEFENCE_COPY[active] as CascadeBandCopy;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three defences, three different questions'}
      </Label>

      {DEFENCE_CARDS.map((card, i) => {
        const x = 64 + i * 393;
        const ringed = active === i + 1;
        const ring = ringed ? progress(frame, (DEFENCE_BEATS[i + 1] ?? 0) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={128}
              width={365}
              height={342}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={123}
              width={375}
              height={352}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ring * 0.9}
            />
            {/* 30 characters at 19px is the ceiling inside this card. */}
            <Label x={x + 24} y={164} size={19} weight={700} color={palette.accent} anchor="start">
              {card.question}
            </Label>
            <Label x={x + 24} y={196} size={24} weight={650} color={palette.text} anchor="start">
              {card.name}
            </Label>
            <DefenceGlyph kind={card.key} x={x + 182} y={262} />
            <Caption
              x={x + 24}
              y={372}
              lines={[...card.body]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <CascadeBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The same incident the lesson page lets the reader step through, rendered from
 * the same component so the video and the widget cannot drift apart. The
 * playhead moves between three beats rather than cutting, because the point is
 * that the trigger is repaired at eleven minutes and nothing improves.
 */
const REPLAY_WIDTH = 1044;
const REPLAY_HEIGHT = 580;

function MetastableScene() {
  const frame = useCurrentFrame();
  const minute =
    11 +
    4 * progress(frame, 5 * FPS, 1.5 * FPS, easeInOut) +
    4 * progress(frame, 10.5 * FPS, 1.5 * FPS, easeInOut);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: REPLAY_WIDTH, height: REPLAY_HEIGHT }}>
        <IncidentReplay presentation staticFrame={frame} scenario="cascade" atMinute={minute} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Ask this of the design, not of the dashboard'}
      </Label>
      <Label x={CONTENT.centreX} y={292} size={38} weight={650} color={palette.text}>
        {'Which bounded resource does every request share?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={352}
        lines={[
          'And what happens to the endpoints that never needed this',
          'dependency, on the day it is slow rather than down?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={424}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function CascadingFailures() {
  return (
    <LessonVideo title={title} eyebrow="Failure Analysis" cues={cues}>
      <Scene from={2.4} durationInSeconds={30} name="shared-pool">
        <PoolScene />
      </Scene>

      <Scene from={32.4} durationInSeconds={18} name="amplification">
        <AmplificationScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={22} name="defences">
        <DefencesScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={16} name="metastable">
        <MetastableScene />
      </Scene>

      <Scene from={88.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
