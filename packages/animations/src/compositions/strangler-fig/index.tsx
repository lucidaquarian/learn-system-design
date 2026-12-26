import { useCurrentFrame } from 'remotion';
import {
  Arrow,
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

export const title = 'The Strangler Fig Migration';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const figBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const figActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/**
 * The band along the bottom of a scene: one short readout and a two-line note.
 * Shared by four of the five scenes so the eye knows where the running
 * commentary lives.
 */
function FigBand({
  readout,
  note,
  tone,
  top = 532,
  height = 64,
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
        y={top + 24}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A tick or a cross, drawn rather than typed, beside a facade duty. */
function FigMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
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
 * One picture across five beats: the facade, five capabilities, and the share
 * that has moved. Every row and every destination slot is drawn at frame 0 —
 * the empty slots as outlines — so the frame is complete before anything
 * migrates, and the beats move cards rather than conjure them.
 */
interface Capability {
  name: string;
  /** Seconds into the scene at which this capability moves, or null. */
  movedAt: number | null;
}

const CAPABILITIES: readonly Capability[] = [
  { name: 'Invoice PDF', movedAt: 18.6 },
  { name: 'Create invoice', movedAt: 11.6 },
  { name: 'Refunds', movedAt: 18.0 },
  { name: 'Tax rules', movedAt: 23.6 },
  { name: 'Quarterly adjustment', movedAt: null },
];

const OLD_X = 620;
const NEW_X = 1026;
const CARD_W = 340;
const CARD_H = 56;
const ROW_Y = (i: number) => 180 + i * 70;

function CapabilityCard({ index, frame }: { index: number; frame: number }) {
  const palette = usePalette();
  const cap = CAPABILITIES[index] as Capability;
  const y = ROW_Y(index);
  const t = cap.movedAt === null ? 0 : progress(frame, cap.movedAt * FPS, 22, easeInOut);
  const cx = OLD_X + (NEW_X - OLD_X) * t;
  const tone = t > 0.5 ? palette.accent : palette.textMuted;

  return (
    <g>
      {/* The slot the card will land in, drawn from the first frame. */}
      <rect
        x={NEW_X - CARD_W / 2}
        y={y - CARD_H / 2}
        width={CARD_W}
        height={CARD_H}
        rx={10}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray="7 7"
      />
      <Label x={NEW_X} y={y + 6} size={17} color={palette.textMuted} opacity={0.34 * (1 - t)}>
        {cap.name}
      </Label>

      <g transform={`translate(${cx - OLD_X} 0)`}>
        <rect
          x={OLD_X - CARD_W / 2}
          y={y - CARD_H / 2}
          width={CARD_W}
          height={CARD_H}
          rx={10}
          fill={t > 0.5 ? withAlpha(palette.accent, 0.18) : palette.surfaceAlt}
          stroke={tone}
          strokeWidth={t > 0.5 ? 2 : 1.5}
        />
        <rect x={OLD_X - CARD_W / 2 + 14} y={y - 8} width={6} height={16} rx={2} fill={tone} />
        <Label x={OLD_X - CARD_W / 2 + 32} y={y + 6} size={18} color={palette.text} anchor="start">
          {cap.name}
        </Label>
      </g>
    </g>
  );
}

const FACADE_BEATS = [0, 5.6, 11.6, 18.0, 23.6] as const;

const FACADE_READOUT = [
  {
    readout: '0 of 5 moved',
    note: ['Every request still reaches the system', 'that was written in 2014.'],
  },
  {
    readout: 'one decision',
    note: [
      'For this request: the old path or the new one.',
      'The caller cannot tell which it got.',
    ],
  },
  {
    readout: '1 of 5 moved',
    note: ['Create invoice goes first, and it writes.', 'A read-only slice would prove nothing.'],
  },
  {
    readout: '3 of 5 moved',
    note: ['Each move is a value in a config file,', 'so each one can be put back in seconds.'],
  },
  {
    readout: '4 of 5 moved',
    note: ['Route and report. Nothing else.', 'Logic in the facade is a third system.'],
  },
] as const;

function FacadeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = figActive(seconds, FACADE_BEATS);
  const band = FACADE_READOUT[active] as (typeof FACADE_READOUT)[number];

  const duties = figBeat(frame, 5.6);
  const rollback = figBeat(frame, 18.0);
  const decides = figBeat(frame, 23.6, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One decision: the old path, or the new one'}
      </Label>

      <Client x={125} y={328} width={100} height={74} label="Clients" sublabel="unchanged" />
      <Arrow
        from={{ x: 177, y: 328 }}
        to={{ x: 226, y: 328 }}
        progress={1}
        color={palette.client}
        width={2.4}
      />

      {/* ---- the facade ---- */}
      <rect
        x={230}
        y={150}
        width={160}
        height={356}
        rx={12}
        fill={withAlpha(palette.route, 0.14)}
        stroke={palette.route}
        strokeWidth={2.2}
      />
      <Label x={310} y={190} size={22} weight={700} color={palette.route}>
        {'Facade'}
      </Label>
      <g opacity={duties}>
        <FigMark x={266} y={246} ok color={palette.ok} />
        <Label x={288} y={252} size={17} color={palette.text} anchor="start">
          {'Route'}
        </Label>
        <FigMark x={266} y={288} ok color={palette.ok} />
        <Label x={288} y={294} size={17} color={palette.text} anchor="start">
          {'Report'}
        </Label>
      </g>
      <g opacity={decides}>
        <FigMark x={266} y={330} ok={false} color={palette.danger} />
        <Label x={288} y={336} size={17} color={palette.textMuted} anchor="start">
          {'Decide'}
        </Label>
      </g>
      <g opacity={rollback}>
        <rect
          x={242}
          y={394}
          width={136}
          height={76}
          rx={8}
          fill={withAlpha(palette.route, 0.18)}
          stroke={palette.route}
          strokeWidth={1.3}
        />
        {/* 16 characters at 12px mono is the ceiling inside this box. */}
        <text
          x={252}
          y={422}
          fontSize={12}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'rollback:'}
        </text>
        <text x={252} y={448} fontSize={12} fill={palette.text} style={{ fontFamily: MONO_STACK }}>
          {'one config value'}
        </text>
      </g>

      {/* ---- the two destinations, both occupied from frame 0 ---- */}
      <Label x={OLD_X} y={124} size={19} weight={650} color={palette.text}>
        {'Billing monolith, 2014'}
      </Label>
      <Label x={NEW_X} y={124} size={19} weight={650} color={palette.accent}>
        {'New billing service'}
      </Label>
      <rect
        x={430}
        y={140}
        width={380}
        height={380}
        rx={12}
        fill={withAlpha(palette.compute, 0.07)}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={836}
        y={140}
        width={380}
        height={380}
        rx={12}
        fill={withAlpha(palette.compute, 0.07)}
        stroke={palette.border}
        strokeWidth={1.4}
      />

      {CAPABILITIES.map((cap, i) => (
        <CapabilityCard key={cap.name} index={i} frame={frame} />
      ))}

      <FigBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Two candidate first slices, both drawn in full from frame 0. The beats move
 * the emphasis between them rather than revealing the second one late.
 */
interface SliceRow {
  label: string;
  value: string;
}

function SlicePanel({
  x,
  title: panelTitle,
  subtitle,
  rows,
  verdict,
  tone,
  opacity,
  verdictOpacity,
}: {
  x: number;
  title: string;
  subtitle: string;
  rows: readonly SliceRow[];
  verdict: readonly string[];
  tone: string;
  opacity: number;
  verdictOpacity: number;
}) {
  const palette = usePalette();
  const w = 552;
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={130}
        width={w}
        height={340}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={2}
      />
      <Label x={x + 28} y={182} size={25} weight={700} color={tone} anchor="start">
        {panelTitle}
      </Label>
      <Label x={x + 28} y={210} size={16} color={palette.textMuted} anchor="start">
        {subtitle}
      </Label>
      {rows.map((row, i) => (
        <g key={row.label}>
          <line
            x1={x + 28}
            y1={232 + i * 46}
            x2={x + w - 28}
            y2={232 + i * 46}
            stroke={palette.border}
            strokeWidth={1}
          />
          <Label x={x + 28} y={262 + i * 46} size={16} color={palette.textMuted} anchor="start">
            {row.label}
          </Label>
          <Label x={x + w - 28} y={262 + i * 46} size={17} color={palette.text} anchor="end">
            {row.value}
          </Label>
        </g>
      ))}
      <g opacity={verdictOpacity}>
        <Caption
          x={x + 28}
          y={398}
          lines={[...verdict]}
          size={18}
          anchor="start"
          color={tone}
          lineHeight={1.45}
        />
      </g>
    </g>
  );
}

function FirstSliceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  // The easy candidate is the whole frame until its verdict lands, then it
  // steps back; the risky one is held at reduced emphasis throughout and takes
  // the foreground on the closing cue.
  const easyOpacity = seconds >= 11.6 ? 1 - 0.55 * progress(frame, 11.6 * FPS, 16, easeInOut) : 1;
  const riskyOpacity = figBeat(frame, 11.6, 0.5);
  const easyVerdict = figBeat(frame, 6.0, 0.3);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Which slice goes first'}
      </Label>

      <SlicePanel
        x={64}
        title="Invoice PDF"
        subtitle="the easiest slice"
        rows={[
          { label: 'Traffic', value: '0.4% of requests' },
          { label: 'Writes', value: 'nothing' },
          { label: 'Answers', value: 'can we serve a file' },
        ]}
        verdict={['Migrates in a week, and', 'settles nothing that was in doubt.']}
        tone={palette.textMuted}
        opacity={easyOpacity}
        verdictOpacity={easyVerdict}
      />

      <SlicePanel
        x={664}
        title="Create invoice"
        subtitle="the smallest risky slice"
        rows={[
          { label: 'Traffic', value: '9% of requests' },
          { label: 'Writes', value: 'the invoice row' },
          { label: 'Answers', value: 'who owns the data' },
        ]}
        verdict={['Two weeks, and a real answer', 'about the part that can fail.']}
        tone={palette.accent}
        opacity={riskyOpacity}
        verdictOpacity={1}
      />

      <FigBand
        readout="riskiest unknown"
        note={[
          'A slice that cannot fail teaches you nothing,',
          'and the approach is what is on trial.',
        ]}
        tone={palette.accent}
        top={494}
        height={84}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three ways to share one set of facts. All three are drawn complete at frame
 * 0; a focus ring walks across them, and the invariant test lands last.
 */
const DATA_PANELS = [
  {
    key: 'read-across',
    x: 64,
    title: 'Read across',
    edge: 'reads',
    cost: ['Fastest to build, and it keeps', 'the schema coupling you are escaping.'],
    top: 'service' as const,
    bottom: 'old-db' as const,
  },
  {
    key: 'keep-a-copy',
    x: 458,
    title: 'Keep a copy',
    edge: 'CDC',
    cost: ['The usual answer. Now someone has to', 'say how stale this slice may be.'],
    top: 'old-db' as const,
    bottom: 'new-db' as const,
  },
  {
    key: 'invert',
    x: 852,
    title: 'Invert the call',
    edge: 'calls',
    cost: ['Most work up front, least to unwind,', 'and finished when the slice is.'],
    top: 'monolith' as const,
    bottom: 'service' as const,
  },
] as const;

type DataNodeKind = (typeof DATA_PANELS)[number]['top' | 'bottom'];

/** Label and box height per kind, so a label can be placed outside the shape
 *  without asking the primitive where its own box ends. */
const DATA_NODE_SPEC: Record<DataNodeKind, { label: string; height: number }> = {
  'old-db': { label: 'Old database', height: 84 },
  'new-db': { label: 'Own copy', height: 84 },
  monolith: { label: 'Monolith', height: 72 },
  service: { label: 'New service', height: 72 },
};

/** Both nodes sit on the panel's centre line, and so does the connector between
 *  them — which is where the primitive puts a node's label, under the shape. The
 *  cyan line ran straight down through "Old database", "Monolith" and "New
 *  service". The upper node therefore carries its label above the shape, 8px
 *  clear of it, leaving the whole run of the line free of text; the lower node
 *  keeps the default placement, where nothing crosses it. */
function DataNode({
  kind,
  x,
  y,
  labelAbove = false,
}: {
  kind: DataNodeKind;
  x: number;
  y: number;
  labelAbove?: boolean;
}) {
  const palette = usePalette();
  const spec = DATA_NODE_SPEC[kind];
  const inner = labelAbove ? undefined : spec.label;

  return (
    <g>
      {kind === 'old-db' || kind === 'new-db' ? (
        <Database x={x} y={y} width={104} height={spec.height} label={inner} />
      ) : (
        <Server
          x={x}
          y={y}
          width={150}
          height={spec.height}
          label={inner}
          color={kind === 'service' ? palette.compute : undefined}
        />
      )}
      {labelAbove ? (
        <Label
          x={x}
          y={y - spec.height / 2 - 8}
          size={FONT.label}
          weight={600}
          baseline="auto"
          color={palette.text}
        >
          {spec.label}
        </Label>
      ) : null}
    </g>
  );
}

/** The upper node sits 10px below where it used to: that is the room its label
 *  needs above the shape without crowding the panel title. */
const DATA_TOP_Y = 252;
const DATA_BOTTOM_Y = 392;

function SharedDataScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringAt = [5.6, 7.8, 10.0] as const;
  const ringed = ringAt.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);
  const invariant = figBeat(frame, 11.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'While both are live, who owns the fact'}
      </Label>

      {DATA_PANELS.map((panel, i) => {
        const cx = panel.x + 182;
        const ring = i === ringed ? progress(frame, (ringAt[i] as number) * FPS, 14, easeInOut) : 0;
        const topIsDb = panel.top === 'old-db';
        const bottomIsDb = panel.bottom === 'old-db' || panel.bottom === 'new-db';
        return (
          <g key={panel.key}>
            <rect
              x={panel.x}
              y={118}
              width={364}
              height={402}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={panel.x - 5}
              y={113}
              width={374}
              height={412}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={cx} y={166} size={23} weight={700} color={palette.text}>
              {panel.title}
            </Label>

            <DataNode kind={panel.top} x={cx} y={DATA_TOP_Y} labelAbove />
            <DataNode kind={panel.bottom} x={cx} y={DATA_BOTTOM_Y} />
            <Arrow
              from={{ x: cx, y: DATA_TOP_Y + (topIsDb ? 46 : 38) }}
              to={{ x: cx, y: DATA_BOTTOM_Y - (bottomIsDb ? 46 : 38) }}
              progress={1}
              color={palette.queue}
              width={2.2}
            />
            {/* The primitive puts an edge label on the line when the line is
                vertical, so this one is placed beside it instead. */}
            <Label x={cx + 18} y={322} size={15} color={palette.queue} anchor="start">
              {panel.edge}
            </Label>

            <Caption
              x={cx}
              y={478}
              lines={[...panel.cost]}
              size={15}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={invariant}>
        <FigBand
          readout="write the invariant"
          note={[
            'If one transaction has to span both systems to hold it,',
            'the boundary is in the wrong place. Move the boundary.',
          ]}
          tone={palette.warn}
          top={536}
          height={62}
        />
      </g>
      {/* Keeps the band's region occupied before the cue reaches it. */}
      {seconds < 11.6 ? (
        <rect
          x={CONTENT.left}
          y={536}
          width={CONTENT.right - CONTENT.left}
          height={62}
          rx={10}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          opacity={0.6}
        />
      ) : null}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The two numbers, then the three signals of a stall. Both bars and all three
 * cards are on screen from frame 0; the cues move the emphasis.
 */
/* 365px of card at 19px takes about 30 characters, so the titles are
 * pre-split: SVG neither wraps nor clips. */
const STALL_CARDS = [
  {
    key: 'flat',
    title: ['Flat for two quarters'],
    note: [
      'The retired number has not moved,',
      'and traffic share still looks fine.',
      'Nobody has said the word stalled.',
    ],
  },
  {
    key: 'features',
    title: ['Features land in', 'the old system'],
    note: [
      'Whichever side is quicker to change',
      'this week wins the next feature,',
      'and each one is harder to move later.',
    ],
  },
  {
    key: 'facade',
    title: ['The facade starts deciding'],
    note: [
      'It is the only thing that sees both,',
      'so logic arrives there by gravity.',
      'That is a third system, unowned.',
    ],
  },
] as const;

function TwoNumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const barW = CONTENT.right - CONTENT.left;
  const retired = figBeat(frame, 6.0, 0.5);
  const signals = figBeat(frame, 11.6, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two numbers, and they disagree on purpose'}
      </Label>

      <Label x={CONTENT.left} y={148} size={20} weight={650} color={palette.text} anchor="start">
        {'Traffic on the new path'}
      </Label>
      <text
        x={CONTENT.right}
        y={148}
        fontSize={23}
        fontWeight={700}
        textAnchor="end"
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'88%'}
      </text>
      <rect x={CONTENT.left} y={164} width={barW} height={26} rx={13} fill={palette.surfaceAlt} />
      <rect
        x={CONTENT.left}
        y={164}
        width={barW * 0.88}
        height={26}
        rx={13}
        fill={withAlpha(palette.textMuted, 0.75)}
      />

      <g opacity={retired}>
        <Label x={CONTENT.left} y={236} size={20} weight={650} color={palette.text} anchor="start">
          {'Capability retired'}
        </Label>
        <text
          x={CONTENT.right}
          y={236}
          fontSize={23}
          fontWeight={700}
          textAnchor="end"
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'20%'}
        </text>
        <rect x={CONTENT.left} y={252} width={barW} height={26} rx={13} fill={palette.surfaceAlt} />
        <rect
          x={CONTENT.left}
          y={252}
          width={barW * 0.2}
          height={26}
          rx={13}
          fill={palette.accent}
        />
      </g>

      <g opacity={signals}>
        {STALL_CARDS.map((card, i) => {
          const x = CONTENT.left + i * 393;
          return (
            <g key={card.key}>
              <rect
                x={x}
                y={306}
                width={365}
                height={190}
                rx={12}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              <rect x={x} y={306} width={365} height={4} rx={2} fill={palette.danger} />
              <Caption
                x={x + 22}
                y={352}
                lines={[...card.title]}
                size={19}
                anchor="start"
                color={palette.text}
                lineHeight={1.3}
              />
              <Caption
                x={x + 22}
                y={card.title.length > 1 ? 420 : 396}
                lines={[...card.note]}
                size={15}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>

      <FigBand
        readout="two systems, one router"
        note={['None of the old risk is retired,', 'and none of the new benefit is collected.']}
        tone={palette.danger}
        top={514}
        height={66}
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
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.textMuted}>
        {'Before the first slice'}
      </Label>
      <Label x={CONTENT.centreX} y={304} size={40} weight={650} color={palette.text}>
        {'Who owns the decommission date?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={364}
        lines={[
          'A migration is finished when the old system is deleted,',
          'not when the new one serves most of the traffic.',
        ]}
        size={25}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function StranglerFig() {
  return (
    <LessonVideo title={title} eyebrow="Designing for Change" cues={cues}>
      <Scene from={2.4} durationInSeconds={28} name="facade">
        <FacadeScene />
      </Scene>

      <Scene from={30.4} durationInSeconds={16} name="first-slice">
        <FirstSliceScene />
      </Scene>

      <Scene from={46.4} durationInSeconds={18} name="shared-data">
        <SharedDataScene />
      </Scene>

      <Scene from={64.4} durationInSeconds={18} name="two-numbers">
        <TwoNumbersScene />
      </Scene>

      <Scene from={82.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
