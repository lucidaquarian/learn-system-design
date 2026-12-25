import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Design a Metrics and Analytics Platform';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const tsdbBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const TSDB_INPUTS: readonly { value: string; label: string }[] = [
  { value: '12,000', label: 'hosts' },
  { value: '400', label: 'metrics each' },
  { value: '10 s', label: 'between samples' },
];

const TSDB_COSTS: readonly { value: string; label: string }[] = [
  { value: '41 billion', label: 'points a day' },
  { value: '663 GB', label: 'a day, at 16 bytes a point' },
  { value: '242 TB', label: 'a year, for one environment' },
];

/** The arithmetic that decides the whole design. */
function VolumeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rate = tsdbBeat(frame, 5.6, 0.3, 16);
  const costs = tsdbBeat(frame, 10.6, 0.35, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'The arithmetic, before anything else'}
      </Label>

      {TSDB_INPUTS.map((input, i) => {
        const w = 300;
        const x = 150 + i * (w + 40);
        return (
          <g key={input.label}>
            <rect
              x={x}
              y={126}
              width={w}
              height={92}
              rx={11}
              fill={withAlpha(palette.client, 0.14)}
              stroke={palette.client}
              strokeWidth={1.7}
            />
            <text
              x={x + w / 2}
              y={168}
              textAnchor="middle"
              fontSize={28}
              fontWeight={700}
              fill={palette.client}
              style={{ fontFamily: MONO_STACK }}
            >
              {input.value}
            </text>
            <Label x={x + w / 2} y={196} size={15} color={palette.textMuted}>
              {input.label}
            </Label>
            {i < 2 ? (
              <Label x={x + w + 20} y={178} size={24} weight={700} color={palette.textMuted}>
                {i === 0 ? '\u00d7' : '\u00f7'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <g opacity={rate}>
        <Arrow from={{ x: CONTENT.centreX, y: 226 }} to={{ x: CONTENT.centreX, y: 262 }} color={palette.textMuted} width={2} />
        <text
          x={CONTENT.centreX}
          y={312}
          textAnchor="middle"
          fontSize={44}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'480,000 points/s'}
        </text>
      </g>

      {TSDB_COSTS.map((cost, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        return (
          <g key={cost.label} opacity={costs}>
            <rect
              x={x}
              y={354}
              width={w}
              height={104}
              rx={11}
              fill={palette.surface}
              stroke={palette.warn}
              strokeWidth={1.5}
            />
            <text
              x={x + w / 2}
              y={396}
              textAnchor="middle"
              fontSize={28}
              fontWeight={700}
              fill={palette.warn}
              style={{ fontFamily: MONO_STACK }}
            >
              {cost.value}
            </text>
            <Label x={x + w / 2} y={426} size={15} color={palette.textMuted}>
              {cost.label}
            </Label>
          </g>
        );
      })}

      <g opacity={costs}>
        <Label x={CONTENT.centreX} y={510} size={23} weight={650} color={palette.accent}>
          {'So this is not a storage system'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={548}
          lines={['It is a sequence of decisions about what to discard, and when.']}
          size={19}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Why the storage engine is the first and largest decision. */
function StorageScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const moves = tsdbBeat(frame, 6, 0.4, 16);
  const result = tsdbBeat(frame, 12, 0.35, 16);

  const rowCols = ['ts', 'value', 'series', 'pad'] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Every property of this workload is one a table resists'}
      </Label>

      <Label x={300} y={132} size={20} weight={700} color={palette.danger}>
        {'A row per point'}
      </Label>
      {Array.from({ length: 5 }, (_, r) => (
        <g key={r}>
          {rowCols.map((col, c) => (
            <rect
              key={col}
              x={120 + c * 86}
              y={154 + r * 36}
              width={82}
              height={30}
              rx={4}
              fill={withAlpha(palette.danger, c === 3 ? 0.08 : 0.2)}
              stroke={palette.danger}
              strokeWidth={1}
            />
          ))}
        </g>
      ))}
      <Caption
        x={300}
        y={358}
        lines={['A B-tree that can place a row', 'anywhere, for writes that only ever', 'append. Similar values stored apart.']}
        size={16}
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <Arrow from={{ x: 500, y: 236 }} to={{ x: 580, y: 236 }} color={palette.textMuted} width={2} />

      <Label x={880} y={132} size={20} weight={700} color={palette.ok}>
        {'A column per field, per series'}
      </Label>
      <g opacity={moves}>
        {['timestamps: delta, then delta of delta', 'values: XOR with the previous value'].map((row, r) => (
          <g key={row}>
            <rect
              x={620}
              y={154 + r * 76}
              width={540}
              height={60}
              rx={6}
              fill={withAlpha(palette.ok, 0.16)}
              stroke={palette.ok}
              strokeWidth={1.2}
            />
            <Label x={890} y={190 + r * 76} size={16} color={palette.ok}>
              {row}
            </Label>
          </g>
        ))}
        <Caption
          x={890}
          y={326}
          lines={[
            'Grouped by series then by time, so a',
            'query reads one contiguous run instead',
            'of seeking once per point.',
          ]}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={result}>
        <line x1={CONTENT.left} y1={434} x2={CONTENT.right} y2={434} stroke={palette.border} strokeWidth={1.4} />
        <Label x={CONTENT.left} y={482} size={18} anchor="start" color={palette.textMuted}>
          {'16 bytes a point'}
        </Label>
        <rect x={280} y={464} width={620} height={30} rx={5} fill={withAlpha(palette.danger, 0.45)} stroke={palette.danger} strokeWidth={1.4} />
        <Label x={CONTENT.left} y={528} size={18} anchor="start" color={palette.textMuted}>
          {'1.4 bytes a point'}
        </Label>
        <rect x={280} y={510} width={54} height={30} rx={5} fill={withAlpha(palette.ok, 0.5)} stroke={palette.ok} strokeWidth={1.4} />
        <Label x={944} y={482} size={17} anchor="start" color={palette.danger}>
          {'663 GB a day'}
        </Label>
        <Label x={944} y={528} size={17} anchor="start" color={palette.ok}>
          {'58 GB a day'}
        </Label>
        <Label x={CONTENT.centreX} y={574} size={18} color={palette.textMuted}>
          {'Still 21 TB a year, which is why the next decision exists'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const TSDB_TIERS: readonly { name: string; res: string; kept: string; width: number; tone: 'hot' | 'warm' | 'cold' }[] = [
  { name: 'raw', res: '10 s', kept: '7 days', width: 720, tone: 'hot' },
  { name: 'medium', res: '1 minute', kept: '30 days', width: 420, tone: 'warm' },
  { name: 'coarse', res: '5 minutes', kept: '13 months', width: 180, tone: 'cold' },
];

/** The retention ladder, and the two aggregates it cannot carry. */
function TierScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const price = tsdbBeat(frame, 6, 0.4, 16);
  const loss = tsdbBeat(frame, 11, 0.4, 16);

  const tone = (t: 'hot' | 'warm' | 'cold') =>
    t === 'hot' ? palette.danger : t === 'warm' ? palette.cache : palette.data;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Resolution falls as the data ages'}
      </Label>

      {TSDB_TIERS.map((tier, i) => {
        const y = 134 + i * 74;
        return (
          <g key={tier.name}>
            <Label x={CONTENT.left} y={y + 30} size={19} anchor="start" weight={650} color={tone(tier.tone)}>
              {tier.name}
            </Label>
            <rect
              x={210}
              y={y}
              width={tier.width}
              height={56}
              rx={7}
              fill={withAlpha(tone(tier.tone), 0.32)}
              stroke={tone(tier.tone)}
              strokeWidth={1.6}
            />
            <Label x={226} y={y + 32} size={17} anchor="start" color={palette.text} mono>
              {tier.res}
            </Label>
            <Label x={210 + tier.width + 18} y={y + 30} size={17} anchor="start" color={palette.textMuted}>
              {`kept for ${tier.kept}`}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={388} size={21} weight={650} color={palette.accent} opacity={price}>
        {'Thirteen months of history for about the price of nine days of raw data'}
      </Label>

      {[
        {
          title: 'Percentiles do not average',
          tone: palette.warn,
          lines: ['The p99 of six buckets is not the', 'average of their p99s, and no', 'arithmetic recovers it.'],
        },
        {
          title: 'Distinct counts do not add',
          tone: palette.warn,
          lines: ['Unique users in an hour is not the', 'sum of the twelve five-minute', 'counts.'],
        },
        {
          title: 'So store a sketch',
          tone: palette.ok,
          lines: ['A histogram, a t-digest, a', 'HyperLogLog - a small structure', 'that merges correctly.'],
        },
      ].map((card, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        return (
          <g key={card.title} opacity={loss}>
            <rect
              x={x}
              y={420}
              width={w}
              height={146}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={x + w / 2} y={452} size={18} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={484}
              lines={card.lines}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const TSDB_GUARDS: readonly string[] = [
  'A per-metric series limit, enforced at write time, with a visible counter',
  'An allowlist for labels on the high-volume metrics',
  'Path-like labels normalised in the client library: /orders/{id}',
  'A cardinality report read regularly, not during an outage',
];

/** Cardinality: the failure that actually takes the platform down. */
function CardinalityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const unbounded = tsdbBeat(frame, 6, 0.3, 16);
  const guards = tsdbBeat(frame, 11, 0.4, 16);

  const factors = [
    { value: '12,000', label: 'hosts' },
    { value: '400', label: 'endpoints' },
    { value: '8', label: 'statuses' },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Volume is a budget. Cardinality is an outage.'}
      </Label>

      {factors.map((factor, i) => {
        const x = 200 + i * 230;
        return (
          <g key={factor.label}>
            <rect
              x={x - 95}
              y={126}
              width={190}
              height={76}
              rx={10}
              fill={withAlpha(palette.data, 0.15)}
              stroke={palette.data}
              strokeWidth={1.6}
            />
            <text
              x={x}
              y={162}
              textAnchor="middle"
              fontSize={24}
              fontWeight={700}
              fill={palette.data}
              style={{ fontFamily: MONO_STACK }}
            >
              {factor.value}
            </text>
            <Label x={x} y={188} size={14} color={palette.textMuted}>
              {factor.label}
            </Label>
            {i < 2 ? (
              <Label x={x + 115} y={172} size={22} weight={700} color={palette.textMuted}>
                {'\u00d7'}
              </Label>
            ) : null}
          </g>
        );
      })}
      <Label x={775} y={172} size={22} weight={700} color={palette.textMuted}>
        {'='}
      </Label>
      <text
        x={960}
        y={180}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={palette.warn}
        style={{ fontFamily: MONO_STACK }}
      >
        {'38.4M series'}
      </text>
      <Label x={960} y={208} size={15} color={palette.textMuted}>
        {'before anybody adds a label'}
      </Label>

      <g opacity={unbounded}>
        <rect
          x={CONTENT.left}
          y={244}
          width={CONTENT.right - CONTENT.left}
          height={110}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.7}
        />
        <text
          x={CONTENT.centreX}
          y={284}
          textAnchor="middle"
          fontSize={21}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'http_requests{host, endpoint, status, user_id}'}
        </text>
        <Label x={CONTENT.centreX} y={322} size={18} color={palette.textMuted}>
          {'Cost scales with the number of series, not the number of points in them'}
        </Label>
      </g>

      <g opacity={guards}>
        <Label x={CONTENT.centreX} y={398} size={20} weight={650} color={palette.ok}>
          {'Every guardrail that works is at ingest, because by query time it is too late'}
        </Label>
        {TSDB_GUARDS.map((guard, i) => (
          <g key={guard}>
            <circle cx={CONTENT.left + 18} cy={434 + i * 34} r={5} fill={palette.ok} />
            <Label x={CONTENT.left + 38} y={434 + i * 34} size={17} anchor="start" color={palette.textMuted}>
              {guard}
            </Label>
          </g>
        ))}
        <Label x={CONTENT.centreX} y={584} size={19} weight={650} color={palette.accent}>
          {'An identifier belongs in a log line or a trace, never in a metric label'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** A window that spans two tiers, and the two rules that keep it honest. */
function BoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rules = tsdbBeat(frame, 6, 0.4, 16);

  const x0 = 120;
  const x1 = 1160;
  const frontier = 760;
  const baseY = 330;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'One line, two resolutions, and nobody is told'}
      </Label>

      <rect x={x0} y={150} width={frontier - x0} height={180} fill={withAlpha(palette.data, 0.12)} />
      <rect x={frontier} y={150} width={x1 - frontier} height={180} fill={withAlpha(palette.danger, 0.12)} />
      <line x1={frontier} y1={140} x2={frontier} y2={352} stroke={palette.warn} strokeWidth={2.4} />
      <Label x={frontier} y={128} size={16} weight={650} color={palette.warn}>
        {'the rollup frontier'}
      </Label>

      {/* One series, drawn across both tiers: coarse on the left, raw on the right. */}
      <polyline
        points={Array.from({ length: 14 }, (_, i) => {
          const x = x0 + (i * (frontier - x0)) / 13;
          const y = baseY - 40 - Math.sin(i * 0.8) * 34;
          return `${x},${y}`;
        }).join(' ')}
        fill="none"
        stroke={palette.data}
        strokeWidth={2.4}
      />
      <polyline
        points={Array.from({ length: 70 }, (_, i) => {
          const x = frontier + (i * (x1 - frontier)) / 69;
          const y = baseY - 40 - Math.sin(i * 0.42) * 34 - Math.sin(i * 2.7) * 16;
          return `${x},${y}`;
        }).join(' ')}
        fill="none"
        stroke={palette.danger}
        strokeWidth={2.4}
      />

      <Label x={(x0 + frontier) / 2} y={364} size={17} color={palette.data}>
        {'5-minute buckets, 13 months'}
      </Label>
      <Label x={(frontier + x1) / 2} y={364} size={17} color={palette.danger}>
        {'10-second samples, 7 days'}
      </Label>

      <g opacity={rules}>
        <line x1={CONTENT.left} y1={400} x2={CONTENT.right} y2={400} stroke={palette.border} strokeWidth={1.4} />
        {[
          {
            title: 'Align to one grid',
            tone: palette.accent,
            lines: ['Generally the coarsest tier the window', 'touches, so the shape does not change', 'halfway along the chart.'],
          },
          {
            title: 'Put the tier in the response',
            tone: palette.ok,
            lines: ['A chart that silently changes resolution', 'is how a retention boundary gets', 'reported as a change in behaviour.'],
          },
        ].map((card, i) => (
          <g key={card.title}>
            <rect
              x={CONTENT.left + i * 592}
              y={432}
              width={560}
              height={140}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + i * 592 + 280} y={464} size={19} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={CONTENT.left + i * 592 + 280}
              y={496}
              lines={card.lines}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

const TSDB_SPANS: readonly { name: string; from: number; width: number; tone: 'edge' | 'compute' | 'data' }[] = [
  { name: 'POST /checkout', from: 0, width: 1, tone: 'edge' },
  { name: 'auth', from: 0.04, width: 0.08, tone: 'compute' },
  { name: 'cart.read', from: 0.14, width: 0.12, tone: 'compute' },
  { name: 'pricing.quote', from: 0.28, width: 0.54, tone: 'data' },
  { name: 'inventory.check', from: 0.84, width: 0.1, tone: 'compute' },
];

/** What the metric cannot say, and the exemplar that gets you there. */
function TraceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const trace = tsdbBeat(frame, 6, 0.35, 16);

  const chartX = 100;
  const chartW = 380;
  const chartBase = 300;
  const nameX = 614;           // 'inventory.check' at 15px is the longest: 118px
  const barX = 800;
  const barW = 380;

  const tone = (t: 'edge' | 'compute' | 'data') =>
    t === 'edge' ? palette.edge : t === 'compute' ? palette.compute : palette.data;

  const pointY = chartBase - 20 - 63 - Math.sin(35.1) * 8;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'The metric says slower. The trace says where.'}
      </Label>

      <Label x={chartX + chartW / 2} y={128} size={19} weight={650} color={palette.data}>
        {'checkout p99'}
      </Label>
      <polyline
        points={Array.from({ length: 40 }, (_, i) => {
          const x = chartX + (i * chartW) / 39;
          const y = chartBase - 20 - (i > 26 ? (i - 26) * 7 : 0) - Math.sin(i * 0.9) * 8;
          return `${x},${y}`;
        }).join(' ')}
        fill="none"
        stroke={palette.data}
        strokeWidth={2.6}
      />
      <line x1={chartX} y1={chartBase} x2={chartX + chartW} y2={chartBase} stroke={palette.border} strokeWidth={1.4} />
      <circle cx={chartX + 342} cy={pointY} r={8} fill={palette.accent} opacity={trace} />
      <Label x={chartX + chartW / 2} y={356} size={16} color={palette.textMuted}>
        {'one number moving, for every request at once'}
      </Label>

      <Arrow from={{ x: 506, y: 236 }} to={{ x: 590, y: 236 }} color={palette.accent} width={2.2} />

      <g opacity={trace}>
        {TSDB_SPANS.map((span, i) => {
          const y = 146 + i * 40;
          return (
            <g key={span.name}>
              <Label x={nameX} y={y + 14} size={15} anchor="start" color={palette.textMuted}>
                {span.name}
              </Label>
              <rect
                x={barX + span.from * barW}
                y={y}
                width={Math.max(8, span.width * barW)}
                height={26}
                rx={5}
                fill={withAlpha(tone(span.tone), 0.5)}
                stroke={tone(span.tone)}
                strokeWidth={1.4}
              />
            </g>
          );
        })}
        <Label x={897} y={356} size={16} color={palette.textMuted}>
          {'one request, and the dependency holding it'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={392} size={19} weight={650} color={palette.accent} opacity={trace}>
        {'The exemplar is the link: a trace id attached to a latency bucket'}
      </Label>

      <g opacity={trace}>
        <line x1={CONTENT.left} y1={416} x2={CONTENT.right} y2={416} stroke={palette.border} strokeWidth={1.4} />
        {[
          {
            title: 'Head sampling',
            tone: palette.cache,
            lines: ['Decide at the start and tell everything', 'downstream. Cheap and consistent -', 'and blind to what turned out to matter.'],
          },
          {
            title: 'Tail sampling',
            tone: palette.ok,
            lines: ['Buffer the spans and decide once the', 'request is done, so every error and slow', 'request is kept. Buffering is the bill.'],
          },
        ].map((card, i) => (
          <g key={card.title}>
            <rect
              x={CONTENT.left + i * 592}
              y={440}
              width={560}
              height={140}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + i * 592 + 280} y={472} size={19} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={CONTENT.left + i * 592 + 280}
              y={504}
              lines={card.lines}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    {
      title: 'What is your cardinality limit?',
      lines: ['Every platform that has fallen over fell', 'over this way, not on volume.'],
      tone: palette.warn,
    },
    {
      title: 'What resolution is this chart showing?',
      lines: ['A window spanning a retention boundary', 'reports two things with one line.'],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={136} size={FONT.heading} color={palette.accent}>
        {'The two questions to ask'}
      </Label>

      {cards.map((card, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={card.title} opacity={tsdbBeat(frame, 0.8 + i * 0.4, 0.3, 14)}>
            <rect
              x={x}
              y={198}
              width={w}
              height={214}
              rx={14}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Caption x={x + w / 2} y={252} lines={[card.title]} size={24} color={palette.text} lineHeight={1.35} />
            <line x1={x + 48} y1={300} x2={x + w - 48} y2={300} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + w / 2}
              y={336}
              lines={[...card.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={498} size={19} color={palette.textMuted}>
        {'Decide what to discard, and when - the rest is a consequence'}
      </Label>
    </Stage>
  );
}

export default function DesignMetricsPlatform() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.6} name="volume">
        <VolumeScene />
      </Scene>

      <Scene from={18} durationInSeconds={18} name="storage">
        <StorageScene />
      </Scene>

      <Scene from={36} durationInSeconds={16} name="tiers">
        <TierScene />
      </Scene>

      <Scene from={52} durationInSeconds={18} name="cardinality">
        <CardinalityScene />
      </Scene>

      <Scene from={70} durationInSeconds={14} name="boundary">
        <BoundaryScene />
      </Scene>

      <Scene from={84} durationInSeconds={12} name="trace">
        <TraceScene />
      </Scene>

      <Scene from={96} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
