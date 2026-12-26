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
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Replace a Cache Layer Under Load';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const cacheBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const cacheActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

function CacheBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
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
      {/* 24 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 26}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Three numbers and what they imply. The path and all three load bars are
 * drawn at frame 0; the beats move the emphasis along them.
 */
const LOAD_ROWS = [
  { key: 'today', label: 'Today, 97.4% hit rate', rps: 4700, tone: 'ok' as const, at: 5.6 },
  { key: 'ninety', label: 'At a 90% hit rate', rps: 18000, tone: 'warn' as const, at: 11.6 },
  { key: 'cold', label: 'Cold cache', rps: 180000, tone: 'danger' as const, at: 11.6 },
] as const;

const ORIGIN_CAPACITY = 9000;

const NUMBERS_BEATS = [0, 5.6, 11.6, 17.6] as const;

const NUMBERS_BAND = [
  {
    readout: '180,000 / 9,000',
    note: ['The cache is not an optimisation in front', 'of the origin. It is why the origin survives.'],
    tone: 'accent' as const,
  },
  {
    readout: '4,700 reach origin',
    note: ['Just over half the origin\u2019s capacity,', 'which is the headroom the whole plan spends.'],
    tone: 'ok' as const,
  },
  {
    readout: '20\u00d7 capacity',
    note: ['A cold cache is not a slow day. It is the', 'origin receiving twenty times what it can serve.'],
    tone: 'danger' as const,
  },
  {
    readout: 'the payload is a rate',
    note: ['A hit rate cannot be copied. It is rebuilt', 'by serving real traffic, and that takes hours.'],
    tone: 'accent' as const,
  },
] as const;

function NumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = cacheActive(seconds, NUMBERS_BEATS);
  const band = NUMBERS_BAND[index] as (typeof NUMBERS_BAND)[number];
  const bandTone =
    band.tone === 'danger' ? palette.danger : band.tone === 'ok' ? palette.ok : palette.accent;

  const barX = 332;
  const barMax = CONTENT.right - barX - 40;
  const perRps = 300 / ORIGIN_CAPACITY;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three numbers, and everything that follows from them'}
      </Label>

      {/* ---- the read path ---- */}
      <Client x={140} y={168} width={104} height={76} label="Clients" sublabel="180,000 / s" />
      <Arrow from={{ x: 196, y: 168 }} to={{ x: 408, y: 168 }} progress={1} color={palette.client} width={2.4} />
      <Cache x={492} y={168} width={168} height={84} label="Cache, 24 nodes" sublabel="97.4% hit rate" />
      <Arrow
        from={{ x: 578, y: 168 }}
        to={{ x: 828, y: 168 }}
        progress={1}
        color={palette.cache}
        width={2.4}
        label="4,700 / s"
      />
      <Server x={928} y={168} width={168} height={84} label="Product service" sublabel="9,000 / s ceiling" />
      <Database x={1160} y={168} width={88} height={78} label="Postgres" />

      {/* ---- what reaches the origin, against its ceiling ---- */}
      {LOAD_ROWS.map((row, i) => {
        const y = 310 + i * 66;
        const tone =
          row.tone === 'ok' ? palette.ok : row.tone === 'warn' ? palette.warn : palette.danger;
        const raw = row.rps * perRps;
        const clipped = Math.min(raw, barMax);
        return (
          <g key={row.key} opacity={cacheBeat(frame, row.at)}>
            {/* 24 characters at 17px in the label column. */}
            <Label x={CONTENT.left} y={y + 30} size={17} color={palette.text} anchor="start">
              {row.label}
            </Label>
            <rect x={barX} y={y + 8} width={clipped} height={38} rx={6} fill={withAlpha(tone, 0.75)} />
            <text
              x={raw > barMax ? barX + 16 : barX + clipped + 14}
              y={y + 34}
              fontSize={17}
              fontWeight={700}
              fill={raw > barMax ? palette.text : tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${row.rps.toLocaleString('en-GB')} / s`}
            </text>
            {raw > barMax ? (
              <Label x={barX + clipped - 16} y={y + 34} size={16} weight={700} color={palette.text} anchor="end">
                {'20\u00d7 capacity \u2192'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <line
        x1={barX + ORIGIN_CAPACITY * perRps}
        y1={276}
        x2={barX + ORIGIN_CAPACITY * perRps}
        y2={506}
        stroke={palette.danger}
        strokeWidth={2.6}
      />
      <Label
        x={barX + ORIGIN_CAPACITY * perRps + 12}
        y={292}
        size={15}
        color={palette.danger}
        anchor="start"
      >
        {'origin capacity, 9,000 / s'}
      </Label>

      <CacheBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Warming. The three methods, the origin's load against its ceiling, and the
 * hit rate climbing — all drawn complete at frame 0.
 */
const WARM_METHODS = [
  {
    key: 'copy',
    name: 'Copy the old contents',
    note: 'Rarely possible across implementations, and it copies the old mistakes.',
    tone: 'warn' as const,
  },
  {
    key: 'precompute',
    name: 'Precompute the top keys',
    note: 'Cheap, and it fills the head of the distribution while the tail stays cold.',
    tone: 'warn' as const,
  },
  {
    key: 'replay',
    name: 'Replay live reads',
    note: 'Warms the real working set, in the real proportions, including the tail.',
    tone: 'ok' as const,
  },
] as const;

const WARM_BEATS = [0, 5.6, 11.6, 17.6] as const;

const WARM_BAND = [
  {
    readout: 'replay, not copy',
    note: ['Every read served by the old layer is also', 'issued against the new one.'],
    tone: 'ok' as const,
  },
  {
    readout: 'a fill is a miss',
    note: ['Each fill is an origin request that would not', 'otherwise have happened.'],
    tone: 'warn' as const,
  },
  {
    readout: '9,000 \u2212 4,700',
    note: ['Leaves about 4,300. Use two thirds of it and', 'make the warmer obey it as a rate limit.'],
    tone: 'accent' as const,
  },
  {
    readout: '12m keys, ~70 min',
    note: ['The origin sets the schedule for this', 'migration, not the cache.'],
    tone: 'accent' as const,
  },
] as const;

/** Share of the working set warm at each ten-minute mark of the window. */
const WARM_CURVE = [0, 0.19, 0.36, 0.5, 0.63, 0.74, 0.83, 0.9, 0.95, 0.974] as const;

function WarmingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = cacheActive(seconds, WARM_BEATS);
  const band = WARM_BAND[index] as (typeof WARM_BAND)[number];
  const bandTone =
    band.tone === 'warn' ? palette.warn : band.tone === 'ok' ? palette.ok : palette.accent;

  const chartX = CONTENT.left;
  const chartW = 636;
  const chartTop = 216;
  const chartH = 254;
  const ceiling = 10000;
  const yFor = (rps: number) => chartTop + chartH * (1 - rps / ceiling);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Warming is paid for out of the origin\u2019s spare capacity'}
      </Label>

      {WARM_METHODS.map((method, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone = method.tone === 'ok' ? palette.ok : palette.warn;
        return (
          <g key={method.key}>
            <rect
              x={x}
              y={104}
              width={w}
              height={92}
              rx={10}
              fill={palette.surface}
              stroke={method.tone === 'ok' ? tone : palette.border}
              strokeWidth={method.tone === 'ok' ? 2 : 1.4}
            />
            <rect x={x} y={104} width={4} height={92} rx={2} fill={tone} />
            {/* 26 characters at 18px is the ceiling across this card. */}
            <Label x={x + 20} y={134} size={18} weight={700} color={palette.text} anchor="start">
              {method.name}
            </Label>
            <Caption
              x={x + 20}
              y={156}
              lines={wrapAt(method.note, 44)}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      {/* ---- origin load during warming ---- */}
      <rect
        x={chartX}
        y={chartTop}
        width={chartW}
        height={chartH}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={chartX + 1}
        y={yFor(4700)}
        width={chartW - 2}
        height={chartTop + chartH - yFor(4700)}
        fill={withAlpha(palette.cache, 0.45)}
      />
      <rect
        x={chartX + 1}
        y={yFor(7700)}
        width={chartW - 2}
        height={yFor(4700) - yFor(7700)}
        fill={withAlpha(palette.accent, 0.45)}
      />
      <line
        x1={chartX}
        y1={yFor(ORIGIN_CAPACITY)}
        x2={chartX + chartW}
        y2={yFor(ORIGIN_CAPACITY)}
        stroke={palette.danger}
        strokeWidth={2.4}
      />
      <Label x={chartX + 16} y={yFor(ORIGIN_CAPACITY) - 10} size={15} color={palette.danger} anchor="start">
        {'origin capacity 9,000 / s'}
      </Label>
      <Label x={chartX + 16} y={yFor(7700) + 26} size={15} color={palette.accent} anchor="start">
        {'fill budget, 3,000 / s'}
      </Label>
      <Label x={chartX + 16} y={yFor(2400)} size={15} color={palette.text} anchor="start">
        {'genuine misses, 4,700 / s'}
      </Label>
      <Label x={chartX + chartW - 16} y={chartTop + chartH + 22} size={14} color={palette.textMuted} anchor="end">
        {'90 minutes'}
      </Label>

      {/* ---- the new layer's hit rate ---- */}
      <rect
        x={chartX + chartW + 32}
        y={chartTop}
        width={CONTENT.right - chartX - chartW - 32}
        height={chartH}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={chartX + chartW + 52} y={chartTop + 30} size={17} weight={650} color={palette.text} anchor="start">
        {'New layer hit rate'}
      </Label>
      <polyline
        points={WARM_CURVE.map((v, i) => {
          const x = chartX + chartW + 52 + (i * (CONTENT.right - chartX - chartW - 104)) / (WARM_CURVE.length - 1);
          return `${x},${chartTop + 56 + (chartH - 110) * (1 - v)}`;
        }).join(' ')}
        fill="none"
        stroke={palette.ok}
        strokeWidth={3}
      />
      <text
        x={CONTENT.right - 32}
        y={chartTop + 86}
        fontSize={24}
        fontWeight={700}
        textAnchor="end"
        fill={palette.ok}
        style={{ fontFamily: MONO_STACK }}
      >
        {'97.4%'}
      </text>
      <Label
        x={chartX + chartW + 52}
        y={chartTop + chartH - 20}
        size={15}
        color={palette.textMuted}
        anchor="start"
      >
        {'0% at provisioning. Serving nobody yet.'}
      </Label>

      <CacheBand readout={band.readout} note={band.note} tone={bandTone} top={500} height={76} />
    </Stage>
  );
}

/** SVG does not wrap, so notes are split on word boundaries. */
function wrapAt(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/* ------------------------------------------------------------------ scene 3
 * The two ways to shift, side by side from frame 0, and the five steps below
 * them. Nothing is revealed late; the beats move the emphasis.
 */
/** Which layer serves each of 24 keys, under each shift rule. 1 is the new layer. */
const BY_REQUEST = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1] as const;
const BY_KEYSPACE = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
] as const;

const SHIFT_STEPS = ['1%', '5%', '25%', '50%', '100%'] as const;

const SHIFT_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SHIFT_BAND = [
  {
    readout: 'the usual rollout',
    note: ['One per cent of requests, then five, then', 'twenty-five. It is how everything else ships.'],
    tone: 'accent' as const,
  },
  {
    readout: 'both rates fall',
    note: ['Repeat requests for one key are split, so', 'neither layer is warm for what it is asked.'],
    tone: 'danger' as const,
  },
  {
    readout: 'one key, one home',
    note: ['Route on a hash of the key. The aggregate', 'hit rate does not move at all.'],
    tone: 'ok' as const,
  },
  {
    readout: 'revert = one value',
    note: ['Reverting sends keys back to a layer still', 'warm for them, so it costs nothing.'],
    tone: 'ok' as const,
  },
] as const;

function ShiftScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = cacheActive(seconds, SHIFT_BEATS);
  const band = SHIFT_BAND[index] as (typeof SHIFT_BAND)[number];
  const bandTone =
    band.tone === 'danger' ? palette.danger : band.tone === 'ok' ? palette.ok : palette.accent;

  const panels = [
    {
      key: 'request',
      x: 64,
      title: 'Shift by request',
      caption: '24 requests, sprayed across both layers',
      keys: BY_REQUEST,
      rates: ['every key split', 'neither stays warm'],
      verdict: 'Origin takes both sets of misses',
      tone: palette.danger,
      at: 5.6,
    },
    {
      key: 'keyspace',
      x: 644,
      title: 'Shift by key space',
      caption: '24 keys, each with exactly one home',
      keys: BY_KEYSPACE,
      rates: ['one key, one home', 'both stay warm'],
      verdict: 'Aggregate hit rate unchanged',
      tone: palette.ok,
      at: 11.6,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Half the reads moved, two different ways'}
      </Label>

      {panels.map((panel) => (
        <g key={panel.key} opacity={cacheBeat(frame, panel.at)}>
          <rect
            x={panel.x}
            y={104}
            width={572}
            height={242}
            rx={12}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.4}
          />
          <rect x={panel.x} y={104} width={572} height={4} rx={2} fill={panel.tone} />
          <Label x={panel.x + 22} y={140} size={21} weight={700} color={palette.text} anchor="start">
            {panel.title}
          </Label>
          {panel.keys.map((layer, i) => {
            const col = i % 12;
            const row = Math.floor(i / 12);
            return (
              <rect
                key={i}
                x={panel.x + 22 + col * 44}
                y={160 + row * 44}
                width={38}
                height={38}
                rx={6}
                fill={layer === 1 ? withAlpha(palette.accent, 0.85) : withAlpha(palette.cache, 0.6)}
              />
            );
          })}
          <Label x={panel.x + 22} y={272} size={15} color={palette.textMuted} anchor="start">
            {panel.caption}
          </Label>
          <text
            x={panel.x + 22}
            y={302}
            fontSize={17}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {panel.rates[0]}
          </text>
          <text
            x={panel.x + 252}
            y={302}
            fontSize={17}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {panel.rates[1]}
          </text>
          <Label x={panel.x + 22} y={330} size={16} color={panel.tone} anchor="start">
            {panel.verdict}
          </Label>
        </g>
      ))}

      {/* ---- the five steps ---- */}
      <g opacity={cacheBeat(frame, 17.6, 0.4)}>
        {SHIFT_STEPS.map((step, i) => {
          const w = 222;
          const x = CONTENT.left + i * (w + 10);
          return (
            <g key={step}>
              <rect
                x={x}
                y={370}
                width={w}
                height={78}
                rx={10}
                fill={palette.surfaceAlt}
                stroke={palette.ok}
                strokeWidth={1.5}
              />
              <Label x={x + w / 2} y={400} size={19} weight={700} color={palette.text}>
                {`${step} of the key space`}
              </Label>
              <text
                x={x + w / 2}
                y={428}
                fontSize={14}
                textAnchor="middle"
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {'revert: one value'}
              </text>
            </g>
          );
        })}
        <Label x={CONTENT.left} y={482} size={16} color={palette.danger} anchor="start">
          {'Abort if origin exceeds 7,000 / s, or p99 breaches its objective, for two minutes'}
        </Label>
      </g>

      <CacheBand readout={band.readout} note={band.note} tone={bandTone} top={506} height={72} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Who does the work and who takes the damage, plus the three agreements.
 */
const CALL_RULES = [
  {
    key: 'both',
    title: 'Both teams on every step',
    note: 'For the whole soak, not the moment of the change.',
  },
  {
    key: 'owner',
    title: 'One shift owner who may revert alone',
    note: 'A reversible step is worthless if reverting it needs a meeting.',
  },
  {
    key: 'handover',
    title: 'Every handover read aloud',
    note: 'State, last numbers, threshold. Steps span days and time zones.',
  },
] as const;

function OnCallScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const rules = cacheBeat(frame, 5.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The team doing the work is not the team that suffers'}
      </Label>

      <rect
        x={CONTENT.left}
        y={106}
        width={496}
        height={168}
        rx={12}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.8}
      />
      <Label x={CONTENT.left + 24} y={146} size={21} weight={700} color={palette.accent} anchor="start">
        {'Caching team'}
      </Label>
      <Caption
        x={CONTENT.left + 24}
        y={178}
        lines={['Owns both layers, the warmer,', 'the comparison job, the shift control.']}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <Label x={CONTENT.left + 24} y={252} size={16} weight={650} color={palette.text} anchor="start">
        {'Makes every change'}
      </Label>

      <rect
        x={720}
        y={106}
        width={496}
        height={168}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.8}
      />
      <Label x={744} y={146} size={21} weight={700} color={palette.danger} anchor="start">
        {'Product service team'}
      </Label>
      <Caption
        x={744}
        y={178}
        lines={['Owns the origin, which is where every', 'failure mode in this plan lands.']}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <Label x={744} y={252} size={16} weight={650} color={palette.text} anchor="start">
        {'Takes every consequence'}
      </Label>

      <Arrow
        from={{ x: 568, y: 190 }}
        to={{ x: 712, y: 190 }}
        progress={1}
        color={palette.danger}
        width={2.6}
        label="load"
      />

      {CALL_RULES.map((rule, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={rule.key} opacity={rules}>
            <rect
              x={x}
              y={306}
              width={w}
              height={140}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={306} width={w} height={4} rx={2} fill={palette.ok} />
            <Caption
              x={x + 20}
              y={344}
              lines={wrapAt(rule.title, 30)}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
            <Caption
              x={x + 20}
              y={404}
              lines={wrapAt(rule.note, 42)}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <CacheBand
        readout={seconds < 5.6 ? 'watched by nobody' : 'agreed in writing'}
        note={
          seconds < 5.6
            ? ['If only the caching team is on the call, the', 'first signal is a customer complaint.']
            : ['And on the last step, the old cluster gets a', 'decommission date and an owner, that day.']
        }
        tone={seconds < 5.6 ? palette.danger : palette.ok}
        top={470}
        height={100}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={232} size={FONT.heading} color={palette.textMuted}>
        {'Before the new cluster is provisioned'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'What is the origin\u2019s spare capacity?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Then: what fraction of the key space does one step move,',
          'and who may press rollback without asking anyone?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={432}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ReplaceTheCacheLayer() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="numbers">
        <NumbersScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="warming">
        <WarmingScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={22} name="shift">
        <ShiftScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="on-call">
        <OnCallScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
