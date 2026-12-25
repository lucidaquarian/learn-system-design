import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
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
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Cut Infrastructure Cost by 40%';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const costBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const costActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

function CostBand({
  readout,
  note,
  tone,
  top = 536,
  height = 62,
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
        y={top + 24}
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
 * The month's bill, sorted by size, complete at frame 0. The three readouts on
 * the right are drawn from the first frame at reduced emphasis and take the
 * foreground on their cue.
 */
const BILL_LINES = [
  { key: 'idle', label: 'Compute, idle', dollars: 450, tone: 'warn' as const },
  { key: 'egress', label: 'Egress', dollars: 256, tone: 'edge' as const },
  { key: 'used', label: 'Compute, serving', dollars: 203, tone: 'compute' as const },
  { key: 'storage', label: 'Object storage', dollars: 199, tone: 'data' as const },
  { key: 'managed', label: 'Managed databases', dollars: 170, tone: 'data' as const },
  { key: 'telemetry', label: 'Logs and metrics', dollars: 85, tone: 'queue' as const },
  { key: 'other', label: 'Everything else', dollars: 57, tone: 'muted' as const },
] as const;

const BILL_READOUTS = [
  {
    key: 'invoice',
    title: 'What the invoice says',
    lines: ['Compute  $653k', 'one line, no split'],
    at: 5.6,
  },
  {
    key: 'idle-share',
    title: 'Never served a request',
    lines: ['69% of compute', '31% average utilisation'],
    at: 11.6,
  },
  {
    key: 'per-unit',
    title: 'Per thousand requests',
    lines: ['$7.10 this month', '$6.60 a year ago'],
    at: 17.6,
  },
] as const;

const BILL_BEATS = [0, 5.6, 11.6, 17.6] as const;

const BILL_BAND = [
  {
    readout: '$1.42m / month',
    note: ['Two quarters to take 40% off it,', 'and 99.95% is in the contracts.'],
  },
  {
    readout: 'sorted by vendor product',
    note: ['The invoice groups by the one dimension', 'nobody on the team can act on.'],
  },
  {
    readout: 'the split nobody bills',
    note: ['Provisioned and never used is the largest', 'single thing this team can change.'],
  },
  {
    readout: 'divide by the traffic',
    note: ['A bill rising slower than the business is', 'a success the absolute number calls a failure.'],
  },
] as const;

function BillScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = BILL_BAND[costActive(seconds, BILL_BEATS)] as (typeof BILL_BAND)[number];

  const toneOf = (tone: string) =>
    tone === 'warn'
      ? palette.warn
      : tone === 'edge'
        ? palette.edge
        : tone === 'compute'
          ? palette.compute
          : tone === 'data'
            ? palette.data
            : tone === 'queue'
              ? palette.queue
              : palette.textMuted;

  const rowH = 44;
  const gap = 10;
  const top = 144;
  const barX = 240;
  const scale = 640 / 450;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One month, modelled by what somebody can change'}
      </Label>

      {BILL_LINES.map((line, i) => {
        const y = top + i * (rowH + gap);
        const w = line.dollars * scale;
        const tone = toneOf(line.tone);
        return (
          <g key={line.key}>
            {/* 18 characters at 17px is the ceiling in the label column. */}
            <Label x={CONTENT.left} y={y + 28} size={17} color={palette.text} anchor="start">
              {line.label}
            </Label>
            <rect x={barX} y={y + 8} width={w} height={28} rx={5} fill={withAlpha(tone, 0.85)} />
            <text
              x={barX + w + 12}
              y={y + 29}
              fontSize={16}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`$${line.dollars}k`}
            </text>
          </g>
        );
      })}

      {BILL_READOUTS.map((readout, i) => {
        const x = 990;
        const y = 144 + i * 128;
        return (
          <g key={readout.key} opacity={costBeat(frame, readout.at)}>
            <rect
              x={x}
              y={y}
              width={CONTENT.right - x}
              height={112}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={y} width={CONTENT.right - x} height={3} rx={2} fill={palette.accent} />
            {/* 22 characters at 16px is the ceiling inside a 226px tile. */}
            <Label x={x + 16} y={y + 34} size={16} color={palette.textMuted} anchor="start">
              {readout.title}
            </Label>
            <text
              x={x + 16}
              y={y + 66}
              fontSize={19}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {readout.lines[0]}
            </text>
            <Label x={x + 16} y={y + 92} size={14} color={palette.textMuted} anchor="start">
              {readout.lines[1]}
            </Label>
          </g>
        );
      })}

      <CostBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Where the 40% comes from. The whole bar and all six cards are on screen from
 * frame 0; the beats move a focus ring, so nothing is conjured late.
 */
const SAVINGS = [
  {
    key: 'idle',
    name: 'Idle capacity',
    points: 20,
    note: ['31% average utilisation to 55%, by rightsizing,', 'tighter autoscaling and bin-packing.'],
  },
  {
    key: 'egress',
    name: 'Egress',
    points: 6,
    note: ['Compress what was never compressed, and put', 'repeated payloads behind an edge cache.'],
  },
  {
    key: 'storage',
    name: 'Storage tiering',
    points: 6,
    note: ['70% of bytes unread for ninety days, moved to', 'archive with a stated restore time.'],
  },
  {
    key: 'managed',
    name: 'Managed databases',
    points: 4,
    note: ['Three clusters at 12% CPU, provisioned for a', 'launch that never arrived.'],
  },
  {
    key: 'telemetry',
    name: 'Logs and metrics',
    points: 3,
    note: ['Thirty days hot where no investigation has', 'read past day four.'],
  },
  {
    key: 'sweepings',
    name: 'Dead resources',
    points: 2,
    note: ['Stale environments, unattached volumes, orphan', 'load balancers. The best possible week one.'],
  },
] as const;

const SAVINGS_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SAVINGS_BAND = [
  {
    readout: '41 points, five places',
    note: ['No single change gets there, and the early', 'ones buy the patience for the later ones.'],
    tone: 'accent' as const,
  },
  {
    readout: 'nobody chose 31%',
    note: ['Every instance sized for its worst hour.', 'Rounding up is invisible; rounding down pages.'],
    tone: 'warn' as const,
  },
  {
    readout: 'four smaller lines',
    note: ['Each is ordinary work with an ordinary saving,', 'and together they are half the target.'],
    tone: 'accent' as const,
  },
  {
    readout: 'commit last',
    note: ['Committed pricing freezes the shape of the system', 'for years. Do it after you reshape it, not before.'],
    tone: 'danger' as const,
  },
] as const;

function SavingsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = costActive(seconds, SAVINGS_BEATS);
  const band = SAVINGS_BAND[index] as (typeof SAVINGS_BAND)[number];
  const bandTone =
    band.tone === 'warn' ? palette.warn : band.tone === 'danger' ? palette.danger : palette.accent;

  const barW = CONTENT.right - CONTENT.left;
  let offset = 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the 40% comes from'}
      </Label>

      {/* ---- the bill, with every saving marked on it from frame 0 ---- */}
      <rect x={CONTENT.left} y={112} width={barW} height={52} rx={8} fill={palette.surfaceAlt} />
      {SAVINGS.map((saving, i) => {
        const w = (barW * saving.points) / 100;
        const x = CONTENT.left + offset;
        offset += w;
        const lit = index === 0 || (index === 1 && i === 0) || (index === 2 && i > 0 && i < 5);
        return (
          <rect
            key={saving.key}
            x={x}
            y={112}
            width={w - 2}
            height={52}
            rx={4}
            fill={withAlpha(palette.accent, lit ? 0.9 : 0.42)}
          />
        );
      })}
      <Label x={CONTENT.left + barW * 0.1} y={144} size={17} weight={700} color={palette.bg}>
        {'41 points off'}
      </Label>
      <Label x={CONTENT.right - 20} y={144} size={17} color={palette.textMuted} anchor="end">
        {'what is left to pay for'}
      </Label>

      {SAVINGS.map((saving, i) => {
        const w = 374;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = CONTENT.left + col * (w + 15);
        const y = 190 + row * 166;
        const ring =
          (index === 1 && i === 0) || (index === 2 && i > 0 && i < 5)
            ? progress(frame, (index === 1 ? 5.6 : 11.6) * FPS, 14, easeInOut)
            : 0;
        return (
          <g key={saving.key}>
            <rect
              x={x}
              y={y}
              width={w}
              height={152}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={y - 5}
              width={w + 10}
              height={162}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            {/* 22 characters at 20px is the ceiling beside the points chip. */}
            <Label x={x + 20} y={y + 40} size={20} weight={700} color={palette.text} anchor="start">
              {saving.name}
            </Label>
            <text
              x={x + w - 20}
              y={y + 42}
              fontSize={24}
              fontWeight={700}
              textAnchor="end"
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${saving.points} pts`}
            </text>
            <line
              x1={x + 20}
              y1={y + 60}
              x2={x + w - 20}
              y2={y + 60}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption
              x={x + 20}
              y={y + 90}
              lines={[...saving.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <CostBand readout={band.readout} note={band.note} tone={bandTone} top={524} height={70} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One picture across four beats: what the provisioned fleet is actually for,
 * and the four trades to refuse. The column and all four cards exist at frame
 * 0 — the beats move emphasis along them.
 */
const REFUSALS = [
  {
    key: 'zones',
    title: 'Three zones down to two',
    trade: 'Trades: how many failures you survive, not money',
    at: 5.6,
  },
  {
    key: 'retention',
    title: 'Hot log retention below the investigation window',
    trade: 'Trades: time to resolve, every incident from now on',
    at: 11.6,
  },
  {
    key: 'rollback',
    title: 'Deleting the old cluster the week after a migration',
    trade: 'Trades: a rollback you will need rarely and badly',
    at: 11.6,
  },
  {
    key: 'autoscale',
    title: 'Autoscaling off, fixed fleet instead',
    trade: 'Trades: a known bill for an unbounded worst case',
    at: 17.6,
  },
] as const;

const HEADROOM_BANDS = [
  { key: 'served', label: 'Serving requests', share: 0.31, tone: 'compute' as const },
  { key: 'forecast', label: 'Forecast slack', share: 0.36, tone: 'warn' as const },
  { key: 'failure', label: 'One zone can be lost', share: 0.33, tone: 'client' as const },
] as const;

const REFUSAL_BEATS = [0, 5.6, 11.6, 17.6] as const;

const REFUSAL_BAND = [
  {
    readout: 'headroom is the product',
    note: ['Everything on the savings list is capacity that', 'is not working right now. So is the insurance.'],
    tone: 'accent' as const,
  },
  {
    readout: 'not a cost decision',
    note: ['A lost zone now takes half the fleet instead of', 'a third, and the rest has to carry it.'],
    tone: 'danger' as const,
  },
  {
    readout: 'read the last twenty',
    note: ['How far back did real investigations go?', 'Tier the storage; keep the window.'],
    tone: 'warn' as const,
  },
  {
    readout: 'raise the floor question',
    note: ['Shrinking the autoscaling floor is nearly the same', 'saving with a bounded worst case. Take that one.'],
    tone: 'ok' as const,
  },
] as const;

function HeadroomScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = costActive(seconds, REFUSAL_BEATS);
  const band = REFUSAL_BAND[index] as (typeof REFUSAL_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const colX = 96;
  const colW = 196;
  const colTop = 130;
  const colH = 352;
  let stacked = 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the provisioned fleet is actually for'}
      </Label>

      {/* ---- the capacity column, complete at frame 0 ---- */}
      <rect
        x={colX}
        y={colTop}
        width={colW}
        height={colH}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {HEADROOM_BANDS.map((bandSeg) => {
        const h = colH * bandSeg.share;
        const y = colTop + colH - stacked - h;
        stacked += h;
        const tone =
          bandSeg.tone === 'compute'
            ? palette.compute
            : bandSeg.tone === 'warn'
              ? palette.warn
              : palette.client;
        return (
          <g key={bandSeg.key}>
            <rect
              x={colX + 6}
              y={y + 4}
              width={colW - 12}
              height={h - 8}
              rx={6}
              fill={withAlpha(tone, 0.5)}
              stroke={tone}
              strokeWidth={1.4}
            />
            {/* 20 characters at 15px is the ceiling inside a 196px column. */}
            <Label x={colX + colW / 2} y={y + h / 2 - 2} size={15} color={palette.text}>
              {bandSeg.label}
            </Label>
            <Label x={colX + colW / 2} y={y + h / 2 + 20} size={14} color={palette.textMuted}>
              {`${Math.round(bandSeg.share * 100)}%`}
            </Label>
          </g>
        );
      })}
      <Label x={colX + colW / 2} y={colTop - 12} size={16} color={palette.textMuted}>
        {'Provisioned'}
      </Label>
      <Label x={colX + colW / 2} y={colTop + colH + 30} size={15} color={palette.accent}>
        {'Only the middle band is for sale'}
      </Label>

      {REFUSALS.map((refusal, i) => {
        const x = 356;
        const w = CONTENT.right - x;
        const y = 130 + i * 94;
        return (
          <g key={refusal.key} opacity={costBeat(frame, refusal.at)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={80}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={y} width={4} height={80} rx={2} fill={palette.danger} />
            {/* 54 characters at 20px is the ceiling across an 860px card. */}
            <Label x={x + 22} y={y + 34} size={20} weight={650} color={palette.text} anchor="start">
              {refusal.title}
            </Label>
            <Label x={x + 22} y={y + 62} size={16} color={palette.danger} anchor="start">
              {refusal.trade}
            </Label>
          </g>
        );
      })}

      <CostBand readout={band.readout} note={band.note} tone={bandTone} top={534} height={64} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The ratchet. Both eighteen-month curves are drawn at frame 0 — the owned one
 * at reduced emphasis — so the comparison is on screen before it is made.
 */
const UNOWNED_CURVE = [
  1.0, 0.94, 0.86, 0.78, 0.7, 0.63, 0.59, 0.6, 0.63, 0.66, 0.7, 0.74, 0.78, 0.81, 0.84, 0.86, 0.88,
  0.9,
] as const;

const OWNED_CURVE = [
  1.0, 0.94, 0.86, 0.78, 0.7, 0.63, 0.59, 0.59, 0.6, 0.6, 0.61, 0.61, 0.62, 0.62, 0.63, 0.63, 0.64,
  0.64,
] as const;

const KEEP_IT_DOWN = [
  {
    key: 'showback',
    title: 'Every team sees its own number',
    note: 'Beside its traffic, monthly. A showback, not a negotiation.',
    at: 5.6,
  },
  {
    key: 'model',
    title: 'One owner for the model',
    note: 'Accountable for the tags and the report, not for the budget.',
    at: 7.8,
  },
  {
    key: 'target',
    title: 'A unit cost target, read monthly',
    note: 'Dollars per thousand requests, with a ceiling, like an SLO.',
    at: 10.2,
  },
] as const;

function RatchetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const owned = costBeat(frame, 5.6, 0.4);

  const chartX = CONTENT.left;
  const chartW = 660;
  const chartTop = 120;
  const chartH = 312;
  const pointAt = (series: readonly number[], i: number) => ({
    x: chartX + (chartW * i) / (series.length - 1),
    y: chartTop + chartH * (1 - series[i]!) * 1.0,
  });
  const toPath = (series: readonly number[]) =>
    series.map((_, i) => `${pointAt(series, i).x},${pointAt(series, i).y}`).join(' ');

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Eighteen months, starting the day the project begins'}
      </Label>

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
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={chartX}
          y1={chartTop + chartH * g}
          x2={chartX + chartW}
          y2={chartTop + chartH * g}
          stroke={palette.grid}
          strokeWidth={1}
        />
      ))}
      <polyline points={toPath(UNOWNED_CURVE)} fill="none" stroke={palette.danger} strokeWidth={3} />
      <g opacity={owned}>
        <polyline points={toPath(OWNED_CURVE)} fill="none" stroke={palette.ok} strokeWidth={3} />
      </g>
      <rect x={chartX + 20} y={chartTop + chartH - 86} width={26} height={4} rx={2} fill={palette.danger} />
      <Label x={chartX + 56} y={chartTop + chartH - 78} size={16} color={palette.danger} anchor="start">
        {'No owner: back to 90% of the old bill'}
      </Label>
      <g opacity={owned}>
        <rect x={chartX + 20} y={chartTop + chartH - 50} width={26} height={4} rx={2} fill={palette.ok} />
        <Label x={chartX + 56} y={chartTop + chartH - 42} size={16} color={palette.ok} anchor="start">
          {'Owned: holds near 60%'}
        </Label>
      </g>
      <Label x={chartX + 14} y={chartTop + chartH + 26} size={14} color={palette.textMuted} anchor="start">
        {'month 0'}
      </Label>
      <Label x={chartX + chartW / 2} y={chartTop + chartH + 26} size={14} color={palette.textMuted}>
        {'the project ends at month 6'}
      </Label>
      <Label x={chartX + chartW - 14} y={chartTop + chartH + 26} size={14} color={palette.textMuted} anchor="end">
        {'month 18'}
      </Label>

      {KEEP_IT_DOWN.map((rule, i) => {
        const x = chartX + chartW + 32;
        const w = CONTENT.right - x;
        const y = 120 + i * 110;
        return (
          <g key={rule.key} opacity={costBeat(frame, rule.at)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={96}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={y} width={w} height={3} rx={2} fill={palette.ok} />
            {/* 34 characters at 18px is the ceiling across a 460px card. */}
            <Label x={x + 18} y={y + 36} size={18} weight={650} color={palette.text} anchor="start">
              {rule.title}
            </Label>
            <Caption
              x={x + 18}
              y={y + 60}
              lines={[rule.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
          </g>
        );
      })}

      <CostBand
        readout={seconds < 5.6 ? 'nobody decided this' : 'ownership, not tooling'}
        note={
          seconds < 5.6
            ? [
                'Four hundred small, individually reasonable choices,',
                'made by people who never see the figure.',
              ]
            : [
                'A team that cannot see its spend cannot manage it.',
                'A team that can see it usually does.',
              ]
        }
        tone={seconds < 5.6 ? palette.danger : palette.ok}
        top={482}
        height={96}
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
        {'Before the first instance is resized'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'Which headroom here is insurance?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Name the objective each cut draws on and the owner who agreed,',
          'and do the cuts that draw on none of them first.',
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

export default function CutInfraCost40() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="bill">
        <BillScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="savings">
        <SavingsScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={22} name="headroom">
        <HeadroomScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="ratchet">
        <RatchetScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
