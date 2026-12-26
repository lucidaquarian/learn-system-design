import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  IncidentReplay,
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
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Anatomy of a Thundering Herd';
export const durationInFrames = narrationDuration(cues);
export { cues };

const herdBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const herdActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface HerdBandCopy {
  readout: string;
  note: readonly string[];
}

function HerdBand({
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

/** A tiny line chart, 0..1 values evenly spaced across the box. */
function HerdSpark({
  x,
  y,
  w,
  h,
  points,
  colour,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  points: readonly number[];
  colour: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={5}
        fill={withAlpha(palette.bg, 0.75)}
        stroke={palette.border}
        strokeWidth={1.1}
      />
      <polyline
        points={points
          .map((v, i) => `${x + (i / (points.length - 1)) * w},${y + h - v * (h - 8) - 4}`)
          .join(' ')}
        fill="none"
        stroke={colour}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The four sources, all four on screen from frame 0. The only thing that moves
 * is a focus ring, which walks the first three and then settles on the fourth.
 */
const SOURCE_CARDS = [
  {
    key: 'expiry',
    name: 'An expiry',
    body: ['One lifetime, one instant,', 'every reader of a hot key.'],
    seen: 'hit rate off a cliff',
  },
  {
    key: 'restart',
    name: 'A restart',
    body: ['Empty caches and empty pools,', 'all needing filling at once.'],
    seen: 'every pool refills at once',
  },
  {
    key: 'schedule',
    name: 'A schedule',
    body: ['The top of the hour is a load', 'pattern, not a moment in time.'],
    seen: 'a spike on every hour',
  },
  {
    key: 'push',
    name: 'A push send',
    body: ['Several million people told to', 'open one screen, in one second.'],
    seen: '',
  },
] as const;

/** The small drawing at the top of each source card. */
function SourceGlyph({ kind, x, y }: { kind: string; x: number; y: number }) {
  const palette = usePalette();
  if (kind === 'expiry') {
    return (
      <g>
        <circle cx={x} cy={y} r={26} fill="none" stroke={palette.cache} strokeWidth={2.4} />
        <line x1={x} y1={y} x2={x} y2={y - 17} stroke={palette.cache} strokeWidth={2.4} />
        <line x1={x} y1={y} x2={x + 13} y2={y + 7} stroke={palette.cache} strokeWidth={2.4} />
      </g>
    );
  }
  if (kind === 'restart') {
    return (
      <g>
        {[-46, -15, 16, 47].map((dx) => (
          <rect
            key={dx}
            x={x + dx - 11}
            y={y - 20}
            width={22}
            height={40}
            rx={4}
            fill={withAlpha(palette.compute, 0.4)}
            stroke={palette.compute}
            strokeWidth={1.6}
          />
        ))}
      </g>
    );
  }
  if (kind === 'schedule') {
    return (
      <g>
        <rect
          x={x - 58}
          y={y - 22}
          width={116}
          height={44}
          rx={6}
          fill="none"
          stroke={palette.route}
          strokeWidth={1.6}
        />
        <text
          x={x}
          y={y + 6}
          textAnchor="middle"
          fontSize={17}
          fill={palette.route}
          style={{ fontFamily: MONO_STACK }}
        >
          {'0 * * * *'}
        </text>
      </g>
    );
  }
  return (
    <g>
      {[-24, -8, 8, 24].map((dy) => (
        <line
          key={dy}
          x1={x - 54}
          y1={y + dy}
          x2={x + 40}
          y2={y}
          stroke={palette.edge}
          strokeWidth={1.8}
        />
      ))}
      <circle cx={x + 46} cy={y} r={9} fill={withAlpha(palette.edge, 0.6)} stroke={palette.edge} />
    </g>
  );
}

function SourcesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringed = seconds < 6 ? -1 : seconds < 8 ? 0 : seconds < 10 ? 1 : seconds < 12 ? 2 : 3;
  const planned = herdBeat(frame, 12, 0.4);

  const copy: HerdBandCopy =
    seconds >= 12
      ? {
          readout: 'somebody plans it',
          note: [
            'The only source with an owner, a launch date and a metric',
            'that rewards a sharper send than the last one.',
          ],
        }
      : {
          readout: 'one schedule',
          note: [
            'Independent clients stop being independent because something',
            'they share put every one of them on the same clock.',
          ],
        };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Four ways a crowd gets synchronised'}
      </Label>

      {SOURCE_CARDS.map((card, i) => {
        const x = 64 + i * 294;
        const ring = ringed === i ? 1 : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={136}
              width={266}
              height={330}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={131}
              width={276}
              height={340}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ring * 0.9}
            />
            <SourceGlyph kind={card.key} x={x + 133} y={212} />
            {/* 22 characters at 24px is the ceiling inside this card. */}
            <Label x={x + 133} y={298} size={24} weight={650} color={palette.text}>
              {card.name}
            </Label>
            <Caption
              x={x + 133}
              y={340}
              lines={[...card.body]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.55}
            />
            {i < 3 ? (
              <g>
                <rect
                  x={x + 20}
                  y={404}
                  width={226}
                  height={42}
                  rx={8}
                  fill={withAlpha(palette.textMuted, 0.1)}
                  stroke={palette.border}
                  strokeWidth={1.3}
                />
                {/* 26 characters at 15px is the ceiling inside this chip. */}
                <Label x={x + 133} y={426} size={15} color={palette.textMuted}>
                  {card.seen}
                </Label>
              </g>
            ) : null}
            {i === 3 ? (
              <g opacity={planned}>
                <rect
                  x={x + 20}
                  y={404}
                  width={226}
                  height={42}
                  rx={8}
                  fill={withAlpha(palette.edge, 0.16)}
                  stroke={palette.edge}
                  strokeWidth={1.4}
                />
                <Label x={x + 133} y={426} size={16} weight={650} color={palette.edge}>
                  {'Deliberate, and owned'}
                </Label>
              </g>
            ) : null}
          </g>
        );
      })}

      <HerdBand readout={copy.readout} note={copy.note} tone={palette.edge} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */
const REPLAY_WIDTH = 1044;
const REPLAY_HEIGHT = 580;

function IncidentScene() {
  const frame = useCurrentFrame();
  // 7 -> 9 -> 11 -> 15 -> 20, eased, so the playhead travels between beats.
  const minute =
    7 +
    2 * progress(frame, 5.4 * FPS, 1.2 * FPS, easeInOut) +
    2 * progress(frame, 11.4 * FPS, 1.2 * FPS, easeInOut) +
    4 * progress(frame, 17.4 * FPS, 1.2 * FPS, easeInOut) +
    5 * progress(frame, 23.4 * FPS, 1.5 * FPS, easeInOut);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: REPLAY_WIDTH, height: REPLAY_HEIGHT }}>
        <IncidentReplay
          presentation
          staticFrame={frame}
          scenario="thundering-herd"
          atMinute={minute}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Two rows by three columns, complete at frame 0. The cues move the emphasis
 * between the rows; nothing is withheld, because the comparison is the point.
 */
const HERD_RATE = [0.1, 0.1, 0.11, 0.1, 0.92, 0.95, 0.88, 0.8, 0.7, 0.6];
const ORGANIC_RATE = [0.1, 0.16, 0.23, 0.31, 0.4, 0.5, 0.6, 0.71, 0.82, 0.92];

/** Two stacked bars, before and after, showing whether the mix moved. */
function MixPair({
  x,
  y,
  before,
  after,
}: {
  x: number;
  y: number;
  before: readonly number[];
  after: readonly number[];
}) {
  const palette = usePalette();
  const tones = [palette.client, palette.edge, palette.route];
  const bar = (shares: readonly number[], bx: number, label: string) => {
    let offset = 0;
    return (
      <g>
        {shares.map((share, i) => {
          const h = share * 96;
          const top = y + 96 - offset - h;
          offset += h;
          return (
            <rect
              key={i}
              x={bx}
              y={top}
              width={54}
              height={h}
              fill={withAlpha(tones[i] ?? palette.client, 0.75)}
              stroke={tones[i] ?? palette.client}
              strokeWidth={1.1}
            />
          );
        })}
        <text x={bx + 27} y={y + 118} textAnchor="middle" fontSize={13} fill={palette.textMuted}>
          {label}
        </text>
      </g>
    );
  };
  return (
    <g>
      {bar(before, x, 'before')}
      {bar(after, x + 74, 'after')}
    </g>
  );
}

/** Two bars side by side: how much traffic rose against how much the key space did. */
function KeyPair({
  x,
  y,
  requests,
  keys,
}: {
  x: number;
  y: number;
  requests: number;
  keys: number;
}) {
  const palette = usePalette();
  const bar = (value: number, bx: number, colour: string, label: string) => (
    <g>
      <rect
        x={bx}
        y={y + 96 - (value / 8) * 96}
        width={54}
        height={(value / 8) * 96}
        fill={withAlpha(colour, 0.75)}
        stroke={colour}
        strokeWidth={1.1}
      />
      <text x={bx + 27} y={y + 118} textAnchor="middle" fontSize={13} fill={palette.textMuted}>
        {label}
      </text>
    </g>
  );
  return (
    <g>
      {bar(requests, x, palette.client, `requests ${requests}x`)}
      {bar(keys, x + 74, palette.cache, `keys ${keys}x`)}
    </g>
  );
}

const SIGNATURE_BEATS = [0, 6, 12] as const;

const SIGNATURE_COPY: readonly HerdBandCopy[] = [
  {
    readout: 'ninety seconds',
    note: [
      'The right response to a herd and the right response to growth',
      'are opposite, so the two have to be told apart quickly.',
    ],
  },
  {
    readout: 'vertical, same, few',
    note: [
      'Baseline to peak inside one scrape interval, the same callers',
      'as five minutes ago, and a handful of distinct keys.',
    ],
  },
  {
    readout: 'growth has a slope',
    note: [
      'It doubles over hours, brings callers who were not there',
      'before, and spreads across the key space as it goes.',
    ],
  },
];

function SignatureScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = SIGNATURE_COPY[herdActive(seconds, SIGNATURE_BEATS)] as HerdBandCopy;
  const herdRow = herdBeat(frame, 6, 0.5);
  const organicRow = herdBeat(frame, 12, 0.5);

  const columns = ['Request rate', 'Mix of callers', 'Distinct keys'] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Telling a herd from a good afternoon'}
      </Label>

      {columns.map((heading, i) => (
        <Label
          key={heading}
          x={262 + i * 340}
          y={130}
          size={18}
          weight={650}
          color={palette.text}
          anchor="start"
        >
          {heading}
        </Label>
      ))}

      {/* ---- row 1: the herd ---- */}
      <g opacity={herdRow}>
        <text x={230} y={204} textAnchor="end" fontSize={21} fontWeight={700} fill={palette.edge}>
          {'Herd'}
        </text>
        <HerdSpark x={262} y={152} w={286} h={104} points={HERD_RATE} colour={palette.edge} />
        {/* 32 characters at 13px is the ceiling under a spark. */}
        <text x={262} y={270} fontSize={13} fill={palette.textMuted}>
          {'baseline to peak in one interval'}
        </text>
        <MixPair x={602} y={152} before={[0.5, 0.3, 0.2]} after={[0.5, 0.3, 0.2]} />
        <text x={748} y={208} fontSize={16} fill={palette.edge}>
          {'identical'}
        </text>
        <KeyPair x={942} y={152} requests={8} keys={1} />
      </g>

      {/* ---- row 2: ordinary growth ---- */}
      <g opacity={organicRow}>
        <text x={230} y={364} textAnchor="end" fontSize={21} fontWeight={700} fill={palette.ok}>
          {'Growth'}
        </text>
        <HerdSpark x={262} y={312} w={286} h={104} points={ORGANIC_RATE} colour={palette.ok} />
        <text x={262} y={430} fontSize={13} fill={palette.textMuted}>
          {'doubling over an hour'}
        </text>
        <MixPair x={602} y={312} before={[0.5, 0.3, 0.2]} after={[0.3, 0.26, 0.44]} />
        <text x={748} y={368} fontSize={16} fill={palette.ok}>
          {'a third are new'}
        </text>
        <KeyPair x={942} y={312} requests={2} keys={2} />
      </g>

      <HerdBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Five preventions and what each costs, all five rows drawn at frame 0. The
 * cost column is held at reduced emphasis and comes up on its cue; the ring
 * lands on the one row that needs an owner outside the team.
 */
const PREVENTIONS = [
  {
    key: 'ttl',
    fix: 'Randomised cache lifetimes',
    cost: 'More refreshes, so a slightly lower hit rate',
  },
  {
    key: 'coalesce',
    fix: 'Request coalescing',
    cost: 'A little latency for the waiters, a lock per key',
  },
  {
    key: 'schedules',
    fix: 'Staggered schedules',
    cost: 'Jobs no longer finish at a predictable time',
  },
  { key: 'sends', fix: 'Staged campaign sends', cost: 'A measurably worse conversion rate' },
  {
    key: 'restarts',
    fix: 'Rolling restarts',
    cost: 'A slower deploy, two versions live for longer',
  },
] as const;

const COST_BEATS = [0, 6, 12] as const;

const COST_COPY: readonly HerdBandCopy[] = [
  {
    readout: 'variance, on purpose',
    note: [
      'Each of these puts back an irregularity that some earlier',
      'change removed, and every one of them was removed for a reason.',
    ],
  },
  {
    readout: 'all of it is real',
    note: [
      'None of these costs is imaginary, and none of them is as',
      'expensive as the afternoon the database saw a hundred times.',
    ],
  },
  {
    readout: 'needs an owner',
    note: [
      'Make the send rate a limit inside the sending tool, not an',
      'agreement. An agreement does not survive the next launch.',
    ],
  },
];

function PreventionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = herdActive(seconds, COST_BEATS);
  const copy = COST_COPY[active] as HerdBandCopy;
  const costs = herdBeat(frame, 6, 0.42);
  const ring = active >= 2 ? progress(frame, 12 * FPS, 14, easeInOut) : 0;

  const rowH = 62;
  const gap = 8;
  const top = 128;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Every prevention is variance put back, and it costs'}
      </Label>

      <Label x={92} y={118} size={15} color={palette.textMuted} anchor="start">
        {'Fix'}
      </Label>
      <Label x={670} y={118} size={15} color={palette.textMuted} anchor="start">
        {'What it costs, every day, whether or not it ever saves you'}
      </Label>

      {PREVENTIONS.map((row, i) => {
        const y = top + i * (rowH + gap);
        const highlighted = row.key === 'sends';
        return (
          <g key={row.key}>
            <rect
              x={64}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            {highlighted ? (
              <rect
                x={60}
                y={y - 4}
                width={CONTENT.right - CONTENT.left + 8}
                height={rowH + 8}
                rx={11}
                fill="none"
                stroke={palette.edge}
                strokeWidth={2.2}
                opacity={ring * 0.9}
              />
            ) : null}
            <rect x={76} y={y + 16} width={5} height={30} rx={2.5} fill={palette.accent} />
            {/* 30 characters at 20px is the ceiling before the cost column. */}
            <text x={96} y={y + 38} fontSize={20} fontWeight={600} fill={palette.text}>
              {row.fix}
            </text>
            <text x={670} y={y + 38} fontSize={18} fill={palette.textMuted} opacity={costs}>
              {row.cost}
            </text>
          </g>
        );
      })}

      <HerdBand readout={copy.readout} note={copy.note} tone={palette.edge} />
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
        {'The audit worth doing before the next campaign'}
      </Label>
      <Label x={CONTENT.centreX} y={292} size={38} weight={650} color={palette.text}>
        {'What is synchronised that does not have to be?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={352}
        lines={[
          'And which of those was made uniform on purpose, by somebody',
          'who was right that it looked simpler that way?',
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

export default function ThunderingHerdPostmortem() {
  return (
    <LessonVideo title={title} eyebrow="Failure Analysis" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="sources">
        <SourcesScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={30} name="incident">
        <IncidentScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={18} name="signature">
        <SignatureScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="prevention">
        <PreventionScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
