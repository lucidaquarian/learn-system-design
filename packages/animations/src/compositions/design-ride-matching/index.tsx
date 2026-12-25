import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  hash32,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design Ride Matching';
export const durationInFrames = narrationDuration(cues);
export { cues };

const rideBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function rideWrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line.length === 0) line = word;
    else if (line.length + 1 + word.length <= maxChars) line = `${line} ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ------------------------------------------------------------------ scene 1 */

/** Scene 1 — the two rates, and the durability consequence of the larger one. */
function TwoRatesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const writes = rideBeat(frame, 6.1, 0.5);
  const matches = rideBeat(frame, 12.6, 0.5);
  const durability = rideBeat(frame, 18.6, 0.35);

  const panelW = 526;
  const gap = 44;
  const x0 = (WIDTH - (2 * panelW + gap)) / 2;

  const panel = (
    i: number,
    heading: string,
    figure: string,
    sub: string,
    note: string,
    tone: string,
    emphasis: number,
  ) => {
    const x = x0 + i * (panelW + gap);
    return (
      <g opacity={emphasis}>
        <rect
          x={x}
          y={104}
          width={panelW}
          height={262}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + panelW / 2} y={144} size={22} weight={700} color={tone}>
          {heading}
        </Label>
        <text
          x={x + panelW / 2}
          y={226}
          textAnchor="middle"
          fontSize={56}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {figure}
        </text>
        <Label x={x + panelW / 2} y={266} size={19} color={palette.text}>
          {sub}
        </Label>
        <Caption
          x={x + panelW / 2}
          y={308}
          lines={rideWrap(note, 46)}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 18} size={FONT.heading} color={palette.textMuted}>
        {'Two systems sharing a map'}
      </Label>

      {panel(
        0,
        'Location pings',
        '150 k/s',
        'writes a second',
        '600,000 drivers online, one ping every four seconds. 36 MB holds every current position.',
        palette.edge,
        writes,
      )}
      {panel(
        1,
        'Matches',
        '600/s',
        'decisions a second',
        '15 million trips a day. Each assigns one real car to one real person.',
        palette.ok,
        matches,
      )}

      <g opacity={durability}>
        <rect
          x={x0}
          y={400}
          width={2 * panelW + gap}
          height={142}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={440} size={26} weight={700} color={palette.accent}>
          {'A lost ping is replaced four seconds later'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={480}
          lines={[
            'So the highest-volume path in the system has no write-ahead log, no fsync and no backup.',
            'Nobody writes that in a specification. You get it by asking what breaks if a write is lost.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const GRID_COLS = 12;
const GRID_ROWS = 5;
const GRID_X = CONTENT.left;
const GRID_Y = 118;
const CELL_W = (CONTENT.right - CONTENT.left) / GRID_COLS;
const CELL_H = 58;

/** Deterministic driver count for a cell: dense downtown, thin at the edges. */
function driversIn(col: number, row: number): number {
  const downtown = Math.abs(col - 4) <= 1 && Math.abs(row - 2) <= 1;
  if (downtown) return 9 + (hash32(`${col}:${row}`) % 4);
  const near = Math.abs(col - 4) <= 3 && Math.abs(row - 2) <= 2;
  const roll = hash32(`cell-${col}-${row}`) % 10;
  if (near) return roll < 5 ? 2 : 1;
  return roll < 3 ? 1 : 0;
}

/**
 * Scene 2 — the cell index, with the whole map drawn from the first frame.
 *
 * The grid and its drivers are complete immediately; the cues move a focus ring
 * onto the query neighbourhood and then onto the dense cells, rather than
 * drawing the map a cell at a time.
 */
function CellIndexScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 26s absolute.
  const query = rideBeat(frame, 6.5, 0.3);
  const density = rideBeat(frame, 13, 0.3);
  const shard = rideBeat(frame, 19, 0.35);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Name the cells, then index drivers by cell name'}
      </Label>

      {Array.from({ length: GRID_ROWS }, (_, row) =>
        Array.from({ length: GRID_COLS }, (_, col) => {
          const x = GRID_X + col * CELL_W;
          const y = GRID_Y + row * CELL_H;
          const count = driversIn(col, row);
          const dense = count >= 9;
          return (
            <g key={`${col}-${row}`}>
              <rect
                x={x}
                y={y}
                width={CELL_W}
                height={CELL_H}
                fill={dense ? withAlpha(palette.danger, 0.16 * density + 0.04) : 'none'}
                stroke={palette.grid}
                strokeWidth={1.2}
              />
              {Array.from({ length: Math.min(count, 12) }, (_, d) => (
                <circle
                  key={d}
                  cx={x + 12 + ((d * 7 + (hash32(`${col}${row}${d}`) % 5)) % 8) * 10.5}
                  cy={y + 12 + ((d * 3 + (hash32(`${row}${col}${d}`) % 3)) % 4) * 11}
                  r={3.4}
                  fill={dense ? palette.danger : palette.compute}
                />
              ))}
            </g>
          );
        }),
      )}

      {/* The nine cells a proximity query reads. */}
      <g opacity={query}>
        <rect
          x={GRID_X + 7 * CELL_W}
          y={GRID_Y + CELL_H}
          width={3 * CELL_W}
          height={3 * CELL_H}
          fill="none"
          stroke={palette.accent}
          strokeWidth={3}
          rx={6}
        />
        <circle cx={GRID_X + 8.5 * CELL_W} cy={GRID_Y + 2.5 * CELL_H} r={7} fill={palette.client} />
        <Label x={GRID_X + 8.5 * CELL_W} y={GRID_Y - 22} size={18} color={palette.accent}>
          {'read the surrounding cells too'}
        </Label>
      </g>

      <g opacity={density}>
        <Label x={GRID_X + 4 * CELL_W} y={GRID_Y - 22} size={19} weight={650} color={palette.danger}>
          {'10,000 drivers'}
        </Label>
      </g>

      <g opacity={shard}>
        <rect
          x={CONTENT.left}
          y={448}
          width={CONTENT.right - CONTENT.left}
          height={110}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={484} size={24} weight={700} color={palette.text}>
          {'Density is the problem, not volume'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={520}
          lines={[
            'Subdivide a cell when it passes a driver count, and shard by market, so one city\u2019s peak stays in one city.',
          ]}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — greedy against batched, both drawn throughout. */
function MatchingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 50s absolute.
  const greedy = rideBeat(frame, 0.5, 0.55, 14);
  const locally = rideBeat(frame, 6.5, 0.45);
  const batched = rideBeat(frame, 13, 0.45);
  const knob = rideBeat(frame, 19, 0.35);

  const colW = 556;
  const gap = 32;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const riders = [0, 1, 2];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Match each request, or match the batch'}
      </Label>

      <g opacity={greedy}>
        <rect
          x={x0}
          y={100}
          width={colW}
          height={340}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW / 2} y={138} size={23} weight={700} color={palette.warn}>
          {'Greedy: first come, nearest car'}
        </Label>
        {riders.map((i) => (
          <g key={i}>
            <circle cx={x0 + 92} cy={196 + i * 62} r={11} fill={palette.client} />
            <Arrow
              from={{ x: x0 + 110, y: 196 + i * 62 }}
              to={{ x: x0 + 410, y: 196 + (i === 1 ? 2 : i === 2 ? 0 : 1) * 62 }}
              color={palette.warn}
              width={1.6}
              opacity={0.85}
            />
            <circle cx={x0 + 430} cy={196 + i * 62} r={11} fill={palette.compute} />
          </g>
        ))}
        <g opacity={locally}>
          <Caption
            x={x0 + colW / 2}
            y={394}
            lines={['Locally optimal, and the request one second later', 'waits for a car much further away.']}
            size={18}
            color={palette.textMuted}
            lineHeight={1.5}
          />
        </g>
      </g>

      <g opacity={batched}>
        <rect
          x={x0 + colW + gap}
          y={100}
          width={colW}
          height={340}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW + gap + colW / 2} y={138} size={23} weight={700} color={palette.ok}>
          {'Batched: solve the window at once'}
        </Label>
        <rect
          x={x0 + colW + gap + 66}
          y={166}
          width={424}
          height={190}
          rx={10}
          fill="none"
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        {riders.map((i) => (
          <g key={i}>
            <circle cx={x0 + colW + gap + 92} cy={196 + i * 62} r={11} fill={palette.client} />
            <Arrow
              from={{ x: x0 + colW + gap + 110, y: 196 + i * 62 }}
              to={{ x: x0 + colW + gap + 410, y: 196 + i * 62 }}
              color={palette.ok}
              width={1.6}
              opacity={0.85}
            />
            <circle cx={x0 + colW + gap + 430} cy={196 + i * 62} r={11} fill={palette.compute} />
          </g>
        ))}
        <Caption
          x={x0 + colW + gap + colW / 2}
          y={394}
          lines={['Lowest total pickup time across the set,', 'at the cost of the window everyone waits.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={knob}>
        <rect
          x={x0}
          y={464}
          width={2 * colW + gap}
          height={96}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={498} size={23} weight={700} color={palette.accent}>
          {'Fairness goes in the objective function, not in a special case downstream'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={532}
          lines={['A thin market at three in the morning gives a batch of one, and degrades into greedy on its own.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const TRIP_STATES: readonly string[] = [
  'requested',
  'offered',
  'accepted',
  'en route',
  'in progress',
  'completed',
];

const TRIP_FAILURES: readonly (readonly [string, string])[] = [
  ['Offer never answered', 'Expire it server-side. A phone with no signal cannot decline.'],
  ['Two drivers accept', 'The compare-and-set picks one. The loser is free again at once.'],
  ['Driver vanishes after accepting', 'The pings stop. Re-match after a grace period, and say so.'],
];

/** Scene 4 — the trip state machine, and the failures that live after the match. */
function TripStateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 74s absolute.
  const cheap = rideBeat(frame, 7, 0.4);
  const failures = rideBeat(frame, 14, 0.4);

  const boxW = 176;
  const gap = 20;
  const x0 = (WIDTH - (6 * boxW + 5 * gap)) / 2;
  const rowY = 168;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Every transition is a compare-and-set'}
      </Label>

      {TRIP_STATES.map((state, i) => {
        const x = x0 + i * (boxW + gap);
        return (
          <g key={state}>
            <Server
              x={x + boxW / 2}
              y={rowY}
              width={boxW}
              height={70}
              label={state}
              color={i === 2 ? palette.accent : palette.route}
            />
            {i < TRIP_STATES.length - 1 ? (
              <Arrow
                from={{ x: x + boxW + 2, y: rowY }}
                to={{ x: x + boxW + gap - 2, y: rowY }}
                color={palette.route}
                width={1.6}
              />
            ) : null}
          </g>
        );
      })}

      <g opacity={cheap}>
        <Label x={CONTENT.centreX} y={272} size={23} weight={700} color={palette.accent}>
          {'One driver, one trip - the only strict requirement, and the cheapest'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={306}
          lines={['600 decisions a second get a real database, a real transaction and real backups.']}
          size={18}
          color={palette.textMuted}
        />
      </g>

      <g opacity={failures}>
        {TRIP_FAILURES.map(([kind, what], i) => {
          const w = 368;
          const g2 = 24;
          const fx0 = (WIDTH - (3 * w + 2 * g2)) / 2;
          const x = fx0 + i * (w + g2);
          return (
            <g key={kind}>
              <rect
                x={x}
                y={356}
                width={w}
                height={176}
                rx={12}
                fill={palette.surface}
                stroke={palette.danger}
                strokeWidth={1.5}
              />
              <Caption
                x={x + w / 2}
                y={396}
                lines={rideWrap(kind, 26)}
                size={21}
                color={palette.danger}
                lineHeight={1.3}
              />
              <Caption
                x={x + w / 2}
                y={454}
                lines={rideWrap(what, 32)}
                size={17}
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function RideClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={['What breaks if this write is lost -', 'and if the answer is nothing, why is it', 'going anywhere durable?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={466}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={rideBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignRideMatching() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="two-rates">
        <TwoRatesScene />
      </Scene>

      <Scene from={26} durationInSeconds={24} name="cell-index">
        <CellIndexScene />
      </Scene>

      <Scene from={50} durationInSeconds={24} name="matching">
        <MatchingScene />
      </Scene>

      <Scene from={74} durationInSeconds={22} name="trip-state">
        <TripStateScene />
      </Scene>

      <Scene from={96} durationInSeconds={8.2} name="closing">
        <RideClosingScene />
      </Scene>
    </LessonVideo>
  );
}
