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

export const title = 'Design a Proximity Service';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const geoBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Deterministic pseudo-random in 0..1, so every render draws the same scatter. */
const noise = (n: number): number => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ------------------------------------------------------------------ scene 1 */

const GEO_PANELS: readonly { at: number; title: string; lines: readonly string[]; ok: boolean }[] = [
  {
    at: 5.5,
    title: 'What the index does',
    lines: [
      'Latitude is the first column, so the tree',
      'narrows to rows in a 4.4 km band - and',
      'that band wraps the whole planet.',
    ],
    ok: true,
  },
  {
    at: 5.5,
    title: 'What it cannot do',
    lines: [
      'Longitude only breaks ties between equal',
      'latitudes, which for a continuous value',
      'never happens. So every row is filtered.',
    ],
    ok: false,
  },
];

/** Why a composite index on two coordinates does not answer "near me". */
function BandScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const panels = geoBeat(frame, 5.5, 0.45, 16);
  const verdict = geoBeat(frame, 11.5, 0.35, 16);

  const bandTop = 206;
  const bandH = 112;
  const boxX = 596;
  const boxW = 84;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Which drivers are within two kilometres?'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={142}
        textAnchor="middle"
        fontSize={20}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'WHERE lat BETWEEN 40.70 AND 40.74 AND lon BETWEEN -74.02 AND -73.98'}
      </text>

      <Label x={CONTENT.left} y={190} size={16} anchor="start" color={palette.danger}>
        {'rows the index narrows to'}
      </Label>
      <rect
        x={CONTENT.left}
        y={bandTop}
        width={CONTENT.right - CONTENT.left}
        height={bandH}
        rx={8}
        fill={withAlpha(palette.danger, 0.14)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      {Array.from({ length: 64 }, (_, i) => (
        <circle
          key={i}
          cx={CONTENT.left + 16 + noise(i) * (CONTENT.right - CONTENT.left - 32)}
          cy={bandTop + 14 + noise(i + 500) * (bandH - 28)}
          r={4}
          fill={palette.danger}
          opacity={0.75}
        />
      ))}

      <rect
        x={boxX}
        y={bandTop + 24}
        width={boxW}
        height={bandH - 48}
        rx={6}
        fill={withAlpha(palette.accent, 0.3)}
        stroke={palette.accent}
        strokeWidth={2}
      />
      <Label x={boxX + boxW / 2} y={bandTop + bandH + 24} size={16} weight={600} color={palette.accent}>
        {'the 4 km square you asked for'}
      </Label>

      {GEO_PANELS.map((panel, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        const tone = panel.ok ? palette.ok : palette.danger;
        return (
          <g key={panel.title} opacity={panels}>
            <rect
              x={x}
              y={366}
              width={w}
              height={158}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={398} size={21} weight={700} color={tone}>
              {panel.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={436}
              lines={[...panel.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={566} size={23} weight={650} color={palette.accent} opacity={verdict}>
        {'Proximity has two dimensions. A sorted structure has one.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const GEO_SIDE = 8;
const GEO_CELLS = GEO_SIDE * GEO_SIDE;
/** The run a single prefix selects: one quadrant of the grid, 16 contiguous ids. */
const GEO_RUN = { from: 16, to: 31 };

/** Morton (Z-order) position for an index: even bits are x, odd bits are y. */
function mortonCell(index: number): { col: number; row: number } {
  let col = 0;
  let row = 0;
  for (let bit = 0; bit < 3; bit += 1) {
    col |= ((index >> (2 * bit)) & 1) << bit;
    row |= ((index >> (2 * bit + 1)) & 1) << bit;
  }
  return { col, row };
}

/** Two dimensions flattened to one, and what a prefix selects on each. */
function CurveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const prefix = geoBeat(frame, 5.5, 0.4, 16);
  const scan = geoBeat(frame, 11, 0.4, 16);

  const cell = 44;
  const gridX = 128;
  const gridY = 168;
  const centre = (i: number) => {
    const { col, row } = mortonCell(i);
    return { x: gridX + col * cell + cell / 2, y: gridY + row * cell + cell / 2 };
  };
  const inRun = (i: number) => i >= GEO_RUN.from && i <= GEO_RUN.to;

  const stripX = 644;
  const stripW = 540;
  const segW = stripW / GEO_CELLS;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Flatten the map onto a line that keeps neighbours together'}
      </Label>

      {/* The grid, the curve and the strip are all drawn from the first frame;
          the cues move the emphasis onto the selected run. */}
      {Array.from({ length: GEO_CELLS }, (_, i) => {
        const { col, row } = mortonCell(i);
        return (
          <rect
            key={i}
            x={gridX + col * cell}
            y={gridY + row * cell}
            width={cell}
            height={cell}
            fill={inRun(i) ? withAlpha(palette.accent, 0.26 * prefix) : 'none'}
            stroke={palette.border}
            strokeWidth={1.2}
          />
        );
      })}
      <polyline
        points={Array.from({ length: GEO_CELLS }, (_, i) => {
          const p = centre(i);
          return `${p.x},${p.y}`;
        }).join(' ')}
        fill="none"
        stroke={palette.route}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Label x={gridX + (GEO_SIDE * cell) / 2} y={gridY + GEO_SIDE * cell + 30} size={17} color={palette.textMuted}>
        {'the curve visits every cell, in order'}
      </Label>

      <Arrow
        from={{ x: gridX + GEO_SIDE * cell + 24, y: 255 }}
        to={{ x: stripX - 24, y: 255 }}
        color={palette.textMuted}
        width={2}
      />

      <Label x={stripX + stripW / 2} y={200} size={18} weight={650} color={palette.route}>
        {'one sortable number per cell'}
      </Label>
      {Array.from({ length: GEO_CELLS }, (_, i) => (
        <rect
          key={i}
          x={stripX + i * segW}
          y={232}
          width={segW - 1.5}
          height={46}
          rx={2}
          fill={inRun(i) ? withAlpha(palette.accent, 0.85) : withAlpha(palette.border, 0.9)}
          opacity={inRun(i) ? prefix : 1}
        />
      ))}
      <g opacity={prefix}>
        <line
          x1={stripX + GEO_RUN.from * segW}
          y1={294}
          x2={stripX + (GEO_RUN.to + 1) * segW}
          y2={294}
          stroke={palette.accent}
          strokeWidth={2.4}
        />
        <Label x={stripX + ((GEO_RUN.from + GEO_RUN.to + 1) / 2) * segW} y={316} size={16} color={palette.accent}>
          {'16 ids, contiguous'}
        </Label>
      </g>

      <g opacity={scan}>
        <line x1={stripX} y1={366} x2={stripX + stripW} y2={366} stroke={palette.border} strokeWidth={1.4} />
        <text
          x={stripX + stripW / 2}
          y={416}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {"WHERE geohash LIKE 'dr5ru%'"}
        </text>
        <Caption
          x={stripX + stripW / 2}
          y={462}
          lines={['A square on the map is a range scan', 'on an index you already have.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const GEO_SCHEMES: readonly {
  at: number;
  title: string;
  lines: readonly string[];
  kind: 'grid' | 'quad' | 's2';
}[] = [
  {
    at: 0,
    title: 'Geohash',
    kind: 'grid',
    lines: ['Base-32 interleaved bits.', 'A prefix is a cell, and one', 'string column is the whole', 'implementation.'],
  },
  {
    at: 5.5,
    title: 'Quadtree',
    kind: 'quad',
    lines: ['Splits a square into four only', 'when it is too full, so leaves', 'hold equal counts rather than', 'equal areas.'],
  },
  {
    at: 10.5,
    title: 'S2',
    kind: 's2',
    lines: ['Hilbert order on a cube-mapped', 'sphere. Near-equal areas, and a', 'circle covered by a mix of', 'levels rather than one box.'],
  },
];

/** The three cell schemes, drawn complete with the cue moving the emphasis. */
function SchemeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const tones = [palette.cache, palette.compute, palette.route] as const;
  const tileW = 368;

  const sketch = (kind: 'grid' | 'quad' | 's2', x: number, y: number, tone: string) => {
    const s = 128;
    if (kind === 'grid') {
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => (
            <rect
              key={i}
              x={x + (i % 4) * (s / 4)}
              y={y + Math.floor(i / 4) * (s / 4)}
              width={s / 4}
              height={s / 4}
              fill="none"
              stroke={tone}
              strokeWidth={1.3}
            />
          ))}
        </g>
      );
    }
    if (kind === 'quad') {
      return (
        <g>
          <rect x={x} y={y} width={s} height={s} fill="none" stroke={tone} strokeWidth={1.3} />
          <line x1={x + s / 2} y1={y} x2={x + s / 2} y2={y + s} stroke={tone} strokeWidth={1.3} />
          <line x1={x} y1={y + s / 2} x2={x + s} y2={y + s / 2} stroke={tone} strokeWidth={1.3} />
          <line x1={x + s * 0.75} y1={y} x2={x + s * 0.75} y2={y + s / 2} stroke={tone} strokeWidth={1.3} />
          <line x1={x + s / 2} y1={y + s / 4} x2={x + s} y2={y + s / 4} stroke={tone} strokeWidth={1.3} />
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              cx={x + s * 0.52 + noise(i) * s * 0.44}
              cy={y + 4 + noise(i + 90) * s * 0.22}
              r={2.6}
              fill={tone}
            />
          ))}
        </g>
      );
    }
    return (
      <g>
        <rect x={x} y={y} width={s} height={s} fill="none" stroke={tone} strokeWidth={1.3} />
        <circle cx={x + s / 2} cy={y + s / 2} r={s * 0.34} fill="none" stroke={palette.accent} strokeWidth={1.6} />
        {[
          [0.5, 0.16, 0.34],
          [0.16, 0.5, 0.34],
          [0.5, 0.84, 0.34],
          [0.84, 0.5, 0.34],
          [0.5, 0.5, 0.5],
        ].map(([cx, cy, size], i) => (
          <rect
            key={i}
            x={x + (cx as number) * s - ((size as number) * s) / 2}
            y={y + (cy as number) * s - ((size as number) * s) / 2}
            width={(size as number) * s}
            height={(size as number) * s}
            fill="none"
            stroke={tone}
            strokeWidth={1.2}
            opacity={0.8}
          />
        ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to cut the map, and what each does to the query'}
      </Label>

      {GEO_SCHEMES.map((scheme, i) => {
        const x = CONTENT.left + i * (tileW + 24);
        const tone = tones[i] as string;
        return (
          <g key={scheme.title} opacity={geoBeat(frame, scheme.at, 0.55, 14)}>
            <rect
              x={x}
              y={128}
              width={tileW}
              height={356}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + tileW / 2} y={164} size={22} weight={700} color={tone}>
              {scheme.title}
            </Label>
            {sketch(scheme.kind, x + tileW / 2 - 64, 188, tone)}
            <Caption
              x={x + tileW / 2}
              y={352}
              lines={[...scheme.lines]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={540} size={21} weight={650} color={palette.accent}>
        {'Simplest to adopt, most even occupancy, best geometry - in that order'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** The boundary problem, the nine cells that answer it, and the exact filter. */
function BoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const neighbours = geoBeat(frame, 6, 0.3, 16);
  const exact = geoBeat(frame, 12, 0.3, 16);

  const cell = 100;
  const gridX = 236;
  const gridY = 150;
  const centreX = gridX + 1.5 * cell;
  const centreY = gridY + 1.5 * cell;
  const radius = 116;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Two points thirty metres apart, in different cells'}
      </Label>

      {Array.from({ length: 9 }, (_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const middle = i === 4;
        return (
          <rect
            key={i}
            x={gridX + col * cell}
            y={gridY + row * cell}
            width={cell}
            height={cell}
            fill={middle ? withAlpha(palette.accent, 0.16) : withAlpha(palette.queue, 0.16 * neighbours)}
            stroke={middle ? palette.accent : palette.queue}
            strokeWidth={middle ? 2.2 : 1.6}
            opacity={middle ? 1 : 0.35 + 0.65 * neighbours}
          />
        );
      })}

      <circle
        cx={centreX}
        cy={centreY}
        r={radius}
        fill="none"
        stroke={palette.edge}
        strokeWidth={2.4}
        opacity={0.4 + 0.6 * exact}
      />
      <circle cx={centreX} cy={centreY} r={8} fill={palette.edge} />

      {/* A driver just over the northern edge: inside the radius, outside the cell. */}
      <circle cx={centreX + 22} cy={gridY + cell - 16} r={7} fill={palette.compute} />
      <Label x={centreX + 38} y={gridY + cell - 16} size={15} anchor="start" weight={700} color={palette.compute}>
        {'A'}
      </Label>

      {/* A candidate in the corner of the nine cells, outside the circle. */}
      <circle cx={gridX + 24} cy={gridY + 24} r={7} fill={palette.warn} opacity={exact} />
      <Label x={gridX + 40} y={gridY + 24} size={15} anchor="start" weight={700} color={palette.warn} opacity={exact}>
        {'B'}
      </Label>

      <g>
        <circle cx={gridX + 8} cy={486} r={6} fill={palette.edge} />
        <Label x={gridX + 26} y={486} size={16} anchor="start" color={palette.textMuted}>
          {'the rider, at the centre of its cell'}
        </Label>
      </g>
      <g>
        <circle cx={gridX + 8} cy={514} r={6} fill={palette.compute} />
        <Label x={gridX + 26} y={514} size={16} anchor="start" color={palette.textMuted}>
          {'A - thirty metres away, in the cell to the north'}
        </Label>
      </g>
      <g opacity={exact}>
        <circle cx={gridX + 8} cy={542} r={6} fill={palette.warn} />
        <Label x={gridX + 26} y={542} size={16} anchor="start" color={palette.textMuted}>
          {'B - inside the nine cells, outside the circle'}
        </Label>
      </g>

      <rect
        x={716}
        y={150}
        width={484}
        height={322}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={958} y={186} size={21} weight={700} color={palette.text}>
        {'The query, in two steps'}
      </Label>
      <g opacity={neighbours}>
        <Label x={748} y={230} size={19} anchor="start" weight={650} color={palette.queue}>
          {'1. Scan nine cells'}
        </Label>
        <Caption
          x={958}
          y={262}
          lines={['The cell plus its eight neighbours, sized', 'so their width exceeds the radius. Nine', 'ranges on the index, and a bounded', 'amount of work.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
      <g opacity={exact}>
        <Label x={748} y={370} size={19} anchor="start" weight={650} color={palette.edge}>
          {'2. Measure the real distance'}
        </Label>
        <Caption
          x={958}
          y={402}
          lines={['Haversine on the few hundred candidates', 'the cells returned, discarding the corners.', 'The index narrows; the arithmetic decides.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <Label x={CONTENT.centreX} y={588} size={20} weight={650} color={palette.accent}>
        {'The index is never the answer - it makes the correct computation cheap enough'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** The same cell size over two populations. */
function SkewScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const fixes = geoBeat(frame, 6, 0.42, 16);
  const maps = [
    { title: 'Midtown, one cell', count: 240, tone: palette.danger, note: '38,000 drivers in this geohash' },
    { title: 'Rural Montana, same cell size', count: 4, tone: palette.ok, note: '2 drivers in this geohash' },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Fixed cells assume the population is spread evenly'}
      </Label>

      {maps.map((map, i) => {
        const size = 240;
        const x = i === 0 ? 180 : 860;
        const y = 136;
        return (
          <g key={map.title}>
            <rect
              x={x - size / 2}
              y={y}
              width={size}
              height={size}
              rx={8}
              fill={withAlpha(map.tone, 0.1)}
              stroke={map.tone}
              strokeWidth={1.8}
            />
            {Array.from({ length: map.count }, (_, n) => (
              <circle
                key={n}
                cx={x - size / 2 + 8 + noise(n + i * 777) * (size - 16)}
                cy={y + 8 + noise(n + 333 + i * 777) * (size - 16)}
                r={2.8}
                fill={map.tone}
                opacity={0.85}
              />
            ))}
            <Label x={x} y={y + size + 28} size={19} weight={650} color={palette.text}>
              {map.title}
            </Label>
            <Label x={x} y={y + size + 54} size={16} color={map.tone}>
              {map.note}
            </Label>
          </g>
        );
      })}

      {/* Sits in the gap between the two cell boxes (300..740, centred 520), so the
          panel never overlaps the Montana box; longest caption line is ~242px wide. */}
      <g opacity={fixes}>
        <rect
          x={340}
          y={150}
          width={360}
          height={212}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={520} y={186} size={20} weight={700} color={palette.accent}>
          {'It shows up twice'}
        </Label>
        <Caption
          x={520}
          y={226}
          lines={[
            'In the query: nine cells return 20',
            'rows here and 40,000 there.',
            '',
            'In the partitioning: the machine',
            'holding midtown takes both the',
            'writes and the reads.',
          ]}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={fixes}>
        <line x1={CONTENT.left} y1={468} x2={CONTENT.right} y2={468} stroke={palette.border} strokeWidth={1.4} />
        <Label x={CONTENT.centreX} y={508} size={22} weight={650} color={palette.accent}>
          {'Vary precision with density, and split the ranges that run hot'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={546}
          lines={[
            'A quadtree does it by construction; a geohash deployment keeps a density map.',
            'Smaller cells mean a query must touch more than nine to cover the radius.',
          ]}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

/** The write path, which is the number nobody quotes. */
function WriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const grid = geoBeat(frame, 7, 0.42, 16);

  const bars = [
    { label: 'position updates', value: 750, tone: palette.danger },
    { label: 'proximity queries', value: 200, tone: palette.client },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'A read problem with a write problem inside it'}
      </Label>

      {bars.map((bar, i) => {
        const y = 150 + i * 76;
        const w = (bar.value / 750) * 740;
        return (
          <g key={bar.label}>
            <Label x={CONTENT.left} y={y + 24} size={18} anchor="start" color={palette.text}>
              {bar.label}
            </Label>
            <rect x={300} y={y} width={w} height={48} rx={6} fill={withAlpha(bar.tone, 0.45)} stroke={bar.tone} strokeWidth={1.5} />
            <Label x={300 + w + 16} y={y + 24} size={19} anchor="start" weight={700} color={bar.tone} mono>
              {`${bar.value}k/s`}
            </Label>
          </g>
        );
      })}

      <g opacity={grid}>
        <line x1={CONTENT.left} y1={326} x2={CONTENT.right} y2={326} stroke={palette.border} strokeWidth={1.4} />
        {[
          { x: 196, label: 'driver', sub: 'reports every 4 s', tone: palette.client },
          { x: 540, label: 'in-memory grid', sub: 'cell id to driver ids', tone: palette.cache },
          { x: 900, label: 'durable store', sub: 'history and billing', tone: palette.data },
        ].map((node, i) => (
          <g key={node.label}>
            <rect
              x={node.x - 110}
              y={390}
              width={220}
              height={82}
              rx={11}
              fill={withAlpha(node.tone, 0.15)}
              stroke={node.tone}
              strokeWidth={1.8}
            />
            <Label x={node.x} y={420} size={19} weight={650} color={node.tone}>
              {node.label}
            </Label>
            <Label x={node.x} y={446} size={15} color={palette.textMuted}>
              {node.sub}
            </Label>
            {i < 2 ? (
              <Arrow
                from={{ x: node.x + 116, y: 431 }}
                to={{ x: node.x + 228, y: 431 }}
                color={palette.textMuted}
                width={2}
                label={i === 0 ? '750k/s' : 'slowly'}
              />
            ) : null}
          </g>
        ))}
        <Caption
          x={CONTENT.centreX}
          y={526}
          lines={[
            'A position is superseded in four seconds and worthless in thirty,',
            'so a node that loses its memory recovers by waiting.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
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
      title: 'How many cells, at the worst place?',
      lines: ['If the answer is "it depends", the', 'design has no bound on its worst query.'],
      tone: palette.warn,
    },
    {
      title: 'How old may the answer be?',
      lines: ['A stale grid answers fast, and sends', 'riders to drivers who left five minutes ago.'],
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
          <g key={card.title} opacity={geoBeat(frame, 0.8 + i * 0.4, 0.3, 14)}>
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
            <Caption
              x={x + w / 2}
              y={252}
              lines={[card.title]}
              size={26}
              color={palette.text}
              lineHeight={1.35}
            />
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
        {'Index lookup to narrow, exact arithmetic to decide'}
      </Label>
    </Stage>
  );
}

export default function DesignProximityService() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="band">
        <BandScene />
      </Scene>

      <Scene from={20} durationInSeconds={18} name="curve">
        <CurveScene />
      </Scene>

      <Scene from={38} durationInSeconds={16} name="schemes">
        <SchemeScene />
      </Scene>

      <Scene from={54} durationInSeconds={18} name="boundary">
        <BoundaryScene />
      </Scene>

      <Scene from={72} durationInSeconds={12} name="skew">
        <SkewScene />
      </Scene>

      <Scene from={84} durationInSeconds={13} name="writes">
        <WriteScene />
      </Scene>

      <Scene from={97} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
