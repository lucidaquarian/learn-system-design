import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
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

export const title = 'Migrate a Monolith to Services With Zero Downtime';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0, never
 *  faded in: scenes cut, so an entrance fade at frame 0 is a dip (D-029). */
const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const activeBeat = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band every scene but the last one carries. */
function MigrateBand({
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
      {/* 26 characters at this size is the ceiling before the note's column. */}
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

/** A tick or a cross drawn rather than typed, so it carries no font risk. */
function MigrateMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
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
 * The two constraints and what each one forbids. The day's traffic profile and
 * all three cards are drawn at frame 0; the beats move the emphasis across
 * them, so no region of the frame is ever blank.
 */

/** Relative load for each hour of the day. The point of the shape is that no
 *  bar reaches zero, so the lowest hour is still 38% of the peak. */
const DAY_LOAD = [
  0.52, 0.47, 0.44, 0.78, 1.0, 0.92, 0.81, 0.74, 0.79, 0.83, 0.8, 0.76, 0.72, 0.7, 0.73, 0.71,
  0.66, 0.61, 0.58, 0.55, 0.53, 0.5, 0.48, 0.45,
] as const;

const CONSTRAINT_CARDS = [
  {
    key: 'no-window',
    title: 'No maintenance window',
    rules: ['Stopping is not one of', 'the available answers.'],
    forbids: 'Forbids: a lock you wait out',
    at: 5.6,
  },
  {
    key: 'reversible',
    title: 'Reversible while live',
    rules: ['Rollback must be shorter', 'than your error budget.'],
    forbids: 'Forbids: the big one-shot copy',
    at: 11.6,
  },
  {
    key: 'six-people',
    title: 'Six engineers, for good',
    rules: ['One extraction in flight,', 'four people on the monolith.'],
    forbids: 'Gives: six slices, not eight',
    at: 17.6,
  },
] as const;

const CONSTRAINT_BEATS = [0, 5.6, 11.6, 17.6] as const;

const CONSTRAINT_BAND = [
  {
    readout: 'lowest hour: 44%',
    note: ['Four thousand firms book loads around the clock.', 'The quiet hour is a myth about somebody else.'],
  },
  {
    readout: 'no window',
    note: ['Not "deploy carefully". There is no state of', 'the world in which serving nothing is allowed.'],
  },
  {
    readout: 'every step reverses',
    note: ['A step whose rollback is "wait for the lock"', 'is a step this project cannot take.'],
  },
  {
    readout: '6 slices in 18 months',
    note: ['Three extractions at once is three pairs,', 'and nobody left to answer the monolith.'],
  },
] as const;

function ConstraintScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = CONSTRAINT_BAND[activeBeat(seconds, CONSTRAINT_BEATS)] as (typeof CONSTRAINT_BAND)[number];

  const barW = (CONTENT.right - CONTENT.left - 23 * 6) / 24;
  const chartTop = 108;
  const chartH = 132;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Loads booked per hour, one weekday'}
      </Label>

      {/* ---- the day, complete from the first frame ---- */}
      {DAY_LOAD.map((load, hour) => {
        const x = CONTENT.left + hour * (barW + 6);
        const h = chartH * load;
        const peak = load === 1;
        return (
          <g key={hour}>
            <rect
              x={x}
              y={chartTop + (chartH - h)}
              width={barW}
              height={h}
              rx={3}
              fill={peak ? palette.accent : withAlpha(palette.client, 0.72)}
            />
            {hour % 6 === 0 ? (
              <text
                x={x + barW / 2}
                y={chartTop + chartH + 20}
                fontSize={13}
                textAnchor="middle"
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${String(hour).padStart(2, '0')}:00`}
              </text>
            ) : null}
          </g>
        );
      })}
      <line
        x1={CONTENT.left}
        y1={chartTop + chartH}
        x2={CONTENT.right}
        y2={chartTop + chartH}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.right} y={chartTop - 6} size={16} color={palette.accent} anchor="end">
        {'Peak at 04:00, when drivers plan the day'}
      </Label>

      {/* ---- what the constraints forbid ---- */}
      {CONSTRAINT_CARDS.map((card, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const emphasis = beat(frame, card.at);
        return (
          <g key={card.key} opacity={emphasis}>
            <rect
              x={x}
              y={290}
              width={w}
              height={222}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={290} width={w} height={4} rx={2} fill={palette.route} />
            {/* 28 characters at 22px is the ceiling across this card. */}
            <Label x={x + 24} y={336} size={22} weight={700} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 24}
              y={372}
              lines={[...card.rules]}
              size={17}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
            <line
              x1={x + 24}
              y1={434}
              x2={x + w - 24}
              y2={434}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 24} y={470} size={17} color={palette.warn} anchor="start">
              {card.forbids}
            </Label>
          </g>
        );
      })}

      <MigrateBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Four candidate first extractions, all four drawn in full at frame 0. A focus
 * ring walks across them; nothing arrives late.
 */
const CANDIDATES = [
  {
    key: 'notifications',
    name: 'Notifications',
    rows: [
      { label: 'Writes', value: 'own tables' },
      { label: 'Shared', value: 'none' },
      { label: 'Traffic', value: 'low' },
    ],
    proves: ['Proves the team can', 'deploy a service.'],
    verdict: 'Nobody doubted that',
    tone: 'muted' as const,
    at: 5.6,
  },
  {
    key: 'pricing',
    name: 'Pricing',
    rows: [
      { label: 'Writes', value: 'nothing' },
      { label: 'Shared', value: '11 tables' },
      { label: 'Traffic', value: 'every search' },
    ],
    proves: ['Would move eleven tables', 'at once, or none.'],
    verdict: 'Too much at once',
    tone: 'muted' as const,
    at: 11.6,
  },
  {
    key: 'matching',
    name: 'Load matching',
    rows: [
      { label: 'Writes', value: 'the booking' },
      { label: 'Shared', value: '9 tables' },
      { label: 'Traffic', value: 'the product' },
    ],
    proves: ['The thing that must', 'not break. Last.'],
    verdict: 'Not first',
    tone: 'muted' as const,
    at: 99,
  },
  {
    key: 'onboarding',
    name: 'Carrier onboarding',
    rows: [
      { label: 'Writes', value: '4 tables' },
      { label: 'Shared', value: 'carrier, read by 6' },
      { label: 'Traffic', value: 'moderate' },
    ],
    proves: ['Makes the monolith read', 'a table it used to own.'],
    verdict: 'Goes first',
    tone: 'accent' as const,
    at: 17.6,
  },
] as const;

const CANDIDATE_BEATS = [0, 5.6, 11.6, 17.6] as const;

const CANDIDATE_BAND = [
  {
    readout: 'what does it prove',
    note: ['Rank by the unknown each one resolves,', 'then take the cheapest in the top rank.'],
  },
  {
    readout: 'three weeks, no news',
    note: ['A slice that cannot fail is not cheap.', 'It spends a month and returns nothing.'],
  },
  {
    readout: '11 tables at once',
    note: ['Either read across the boundary for ever,', 'or move eleven tables in one step.'],
  },
  {
    readout: 'the real unknown',
    note: ['Can this monolith give up a table', 'and keep running? Nothing says yet.'],
  },
] as const;

function CandidateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = activeBeat(seconds, CANDIDATE_BEATS);
  const band = CANDIDATE_BAND[index] as (typeof CANDIDATE_BAND)[number];
  // Ring positions line up with the beats: none on the opening beat.
  const ringed = index === 0 ? -1 : [0, 1, 3][index - 1];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Four candidates for the first extraction'}
      </Label>

      {CANDIDATES.map((candidate, i) => {
        const w = 276;
        const x = CONTENT.left + i * (w + 16);
        const tone = candidate.tone === 'accent' ? palette.accent : palette.textMuted;
        const ring = i === ringed ? progress(frame, (candidate.at as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={candidate.key}>
            <rect
              x={x}
              y={110}
              width={w}
              height={392}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={105}
              width={w + 10}
              height={402}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            {/* 20 characters at 21px is the ceiling inside a 276px card. */}
            <Label x={x + 20} y={152} size={21} weight={700} color={tone} anchor="start">
              {candidate.name}
            </Label>
            {candidate.rows.map((row, r) => (
              <g key={row.label}>
                <line
                  x1={x + 20}
                  y1={174 + r * 52}
                  x2={x + w - 20}
                  y2={174 + r * 52}
                  stroke={palette.border}
                  strokeWidth={1}
                />
                <Label x={x + 20} y={198 + r * 52} size={14} color={palette.textMuted} anchor="start">
                  {row.label}
                </Label>
                <Label x={x + 20} y={218 + r * 52} size={16} color={palette.text} anchor="start">
                  {row.value}
                </Label>
              </g>
            ))}
            <line
              x1={x + 20}
              y1={330}
              x2={x + w - 20}
              y2={330}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Caption
              x={x + 20}
              y={358}
              lines={[...candidate.proves]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
            <rect
              x={x + 20}
              y={436}
              width={w - 40}
              height={46}
              rx={8}
              fill={withAlpha(tone, 0.16)}
              stroke={tone}
              strokeWidth={1.3}
            />
            <Label x={x + w / 2} y={465} size={17} weight={650} color={tone}>
              {candidate.verdict}
            </Label>
          </g>
        );
      })}

      <MigrateBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One picture across four beats: the carrier table changing owner. Both systems
 * and all six phase stops exist at frame 0, so the beats move a marker rather
 * than build the diagram. This is deliberately one <Scene> — a boundary here
 * would rebuild the diagram under the viewer (D-028).
 */
const PHASE_STOPS = [
  { short: 'Dual write', rollback: 'config' },
  { short: 'Backfill', rollback: 'config' },
  { short: 'Verify', rollback: 'config' },
  { short: 'Cut 1%', rollback: 'config' },
  { short: 'Cut 100%', rollback: 'config' },
  { short: 'Stop dual write', rollback: 'none' },
] as const;

const DATA_BEATS = [0, 5.6, 11.6, 17.6] as const;

const DATA_BAND = [
  {
    readout: 'code: 1 week',
    note: ['Moving the handlers is mechanical.', 'Moving the carrier table is the project.'],
    tone: 'accent' as const,
  },
  {
    readout: 'data: 1 quarter',
    note: ['Both sides hold the rows and stay in step', 'while reads move a percentage at a time.'],
    tone: 'accent' as const,
  },
  {
    readout: 'five of six reverse',
    note: ['Both copies are current, so going back', 'is one value in one config file.'],
    tone: 'ok' as const,
  },
  {
    readout: 'point of no return',
    note: ['The old copy starts to rot the moment', 'dual writes stop. It looks like cleanup.'],
    tone: 'danger' as const,
  },
] as const;

function DataOwnershipScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = activeBeat(seconds, DATA_BEATS);
  const band = DATA_BAND[index] as (typeof DATA_BAND)[number];
  const bandTone =
    band.tone === 'ok' ? palette.ok : band.tone === 'danger' ? palette.danger : palette.accent;

  // The marker walks the rail; the last stop is only reached on the last beat.
  const reached = [0, 2, 4, 5][index] as number;
  const railY = 392;
  const stopW = 180;
  const stopGap = 14;
  const railX = CONTENT.left + 11;

  const rollbackShown = beat(frame, 11.6, 0.4);
  const noReturn = beat(frame, 17.6, 0.3);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Who owns the carrier table'}
      </Label>

      {/* ---- the two systems, both present from the first frame ---- */}
      <Label x={330} y={112} size={19} weight={650} color={palette.text}>
        {'Dispatch monolith'}
      </Label>
      <Label x={950} y={112} size={19} weight={650} color={palette.accent}>
        {'Onboarding service'}
      </Label>
      <Server x={330} y={176} width={210} height={74} label="Dispatch" sublabel="nine other capabilities" />
      <Server
        x={950}
        y={176}
        width={210}
        height={74}
        label="Onboarding"
        sublabel="extracted in week 1"
        color={palette.compute}
      />
      {/* The cylinders sit at 308, not 292. A Server draws its sublabel at
          y + height / 2 + 41 (= 254 here) and a Database's top ellipse peaks at
          y - height / 2, so at 292 that arc struck through "nine other
          capabilities" and "extracted in week 1" end to end. 308 puts the apex
          at 265, clear of the sublabel's descenders, and still leaves 17px
          between the cylinder's own label and the phase rail at 392. */}
      <Database x={330} y={308} width={128} height={86} label="310 tables" />
      <Database x={950} y={308} width={128} height={86} label="carrier" />

      {/* Writes reach both stores from the dual-write beat onward; the line is
          drawn at reduced emphasis before it, so the region is never blank. */}
      <Arrow
        from={{ x: 394, y: 308 }}
        to={{ x: 886, y: 308 }}
        progress={1}
        color={palette.queue}
        width={2.4}
        label="writes land on both"
      />
      <Arrow
        from={{ x: 435, y: 176 }}
        to={{ x: 845, y: 176 }}
        progress={1}
        color={palette.route}
        width={2.2}
        label="monolith now reads across"
        curve={-26}
      />

      {/* ---- the phase rail ---- */}
      {PHASE_STOPS.map((stop, i) => {
        const x = railX + i * (stopW + stopGap);
        const done = i <= reached;
        const last = i === PHASE_STOPS.length - 1;
        const tone = last ? palette.danger : palette.ok;
        return (
          <g key={stop.short}>
            <rect
              x={x}
              y={railY}
              width={stopW}
              height={96}
              rx={10}
              fill={done ? withAlpha(tone, 0.16) : palette.surfaceAlt}
              stroke={done ? tone : palette.border}
              strokeWidth={done ? 2 : 1.4}
            />
            {/* 16 characters at 17px is the ceiling inside a 180px stop. */}
            <Label x={x + stopW / 2} y={railY + 30} size={17} weight={650} color={palette.text}>
              {stop.short}
            </Label>
            <g opacity={last ? noReturn : rollbackShown}>
              <MigrateMark
                x={x + 26}
                y={railY + 64}
                ok={!last}
                color={last ? palette.danger : palette.ok}
              />
              <text
                x={x + 44}
                y={railY + 70}
                fontSize={14}
                fill={last ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {last ? 'no way back' : 'one value'}
              </text>
            </g>
          </g>
        );
      })}
      {/* The irreversible boundary: solid and red, because a dashed line here
          would be read as meaning something it does not (D-030). */}
      <g opacity={noReturn}>
        <line
          x1={railX + 5 * (stopW + stopGap) - stopGap / 2}
          y1={railY - 10}
          x2={railX + 5 * (stopW + stopGap) - stopGap / 2}
          y2={railY + 116}
          stroke={palette.danger}
          strokeWidth={2.6}
        />
        <Label
          x={railX + 5 * (stopW + stopGap) - stopGap / 2 - 12}
          y={railY + 136}
          size={16}
          weight={650}
          color={palette.danger}
          anchor="end"
        >
          {'everything left of here goes back by changing a value'}
        </Label>
      </g>

      <MigrateBand readout={band.readout} note={band.note} tone={bandTone} top={540} height={58} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The ownership map. All four columns exist at frame 0; the monolith's owner
 * slot is an outlined placeholder that fills in on the cue, which is the
 * pattern CLAUDE.md asks for in place of a late reveal.
 */
const OWNED = [
  { key: 'monolith', name: 'Dispatch monolith', owner: null, note: 'nine years, 4,000 firms' },
  { key: 'onboarding', name: 'Onboarding service', owner: 'A', note: 'extraction pair' },
  { key: 'pricing', name: 'Pricing service', owner: 'B', note: 'next slice' },
  { key: 'notify', name: 'Notification service', owner: 'C', note: 'shipped, handed over' },
] as const;

const OWNERSHIP_RULES = [
  {
    key: 'named',
    title: 'The monolith has an owner',
    note: ['Not a rota. A person who can refuse', 'a change and must keep it deployable.'],
    at: 5.6,
  },
  {
    key: 'pair',
    title: 'One pair owns both sides',
    note: ['The same two write the service and', 'change the calls into it.'],
    at: 8.2,
  },
  {
    key: 'handover',
    title: 'Handover follows the data',
    note: ['A service whose rows still live next', 'door is a facade, not a service.'],
    at: 10.8,
  },
] as const;

function OwnershipScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const filled = progress(frame, 5.6 * FPS, 18, easeInOut);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Who answers for each part, during the migration'}
      </Label>

      {OWNED.map((item, i) => {
        const w = 276;
        const x = CONTENT.left + i * (w + 16);
        const unowned = item.owner === null;
        const tone = unowned ? palette.danger : palette.compute;
        return (
          <g key={item.key}>
            <rect
              x={x}
              y={112}
              width={w}
              height={158}
              rx={12}
              fill={palette.surface}
              stroke={unowned && filled < 0.5 ? palette.danger : palette.border}
              strokeWidth={unowned && filled < 0.5 ? 2 : 1.4}
            />
            {/* 21 characters at 19px is the ceiling inside a 276px card. */}
            <Label x={x + 20} y={148} size={19} weight={650} color={palette.text} anchor="start">
              {item.name}
            </Label>
            <Label x={x + 20} y={174} size={15} color={palette.textMuted} anchor="start">
              {item.note}
            </Label>

            {/* The owner chip, or the slot it will land in. */}
            <rect
              x={x + 20}
              y={200}
              width={44}
              height={44}
              rx={6}
              fill={unowned ? withAlpha(palette.compute, 0.18 * filled) : withAlpha(tone, 0.18)}
              stroke={unowned ? withAlpha(palette.compute, 0.3 + 0.7 * filled) : tone}
              strokeWidth={1.6}
              strokeDasharray={unowned && filled < 0.5 ? '6 6' : undefined}
            />
            <text
              x={x + 42}
              y={230}
              textAnchor="middle"
              fontSize={22}
              fontWeight={700}
              fill={palette.compute}
              opacity={unowned ? filled : 1}
              style={{ fontFamily: MONO_STACK }}
            >
              {unowned ? 'D' : item.owner}
            </text>
            <Label
              x={x + 78}
              y={228}
              size={16}
              color={unowned && filled < 0.5 ? palette.danger : palette.textMuted}
              anchor="start"
              opacity={unowned && filled < 0.5 ? 1 : 1}
            >
              {unowned ? (filled < 0.5 ? 'nobody' : 'named owner') : 'on call'}
            </Label>
          </g>
        );
      })}

      {OWNERSHIP_RULES.map((rule, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={rule.key} opacity={beat(frame, rule.at)}>
            <rect
              x={x}
              y={296}
              width={w}
              height={188}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={296} width={w} height={4} rx={2} fill={palette.compute} />
            {/* 29 characters at 20px is the ceiling across this card. */}
            <Label x={x + 24} y={344} size={20} weight={700} color={palette.text} anchor="start">
              {rule.title}
            </Label>
            <Caption
              x={x + 24}
              y={384}
              lines={[...rule.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <MigrateBand
        readout={seconds < 5.6 ? 'one part unowned' : 'every part owned'}
        note={
          seconds < 5.6
            ? ['Every move of a person onto an extraction is', 'correct, and the aggregate orphans the monolith.']
            : ['The monolith is somebody\u2019s product until the', 'day it is decommissioned, not before.']
        }
        tone={seconds < 5.6 ? palette.danger : palette.compute}
        top={508}
        height={78}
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
        {'Before the first extraction'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'Which step cannot be undone?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Name it, give it a date and a signatory, and keep the old',
          'copy readable for long enough to investigate what went wrong.',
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

export default function MigrateMonolithZeroDowntime() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="constraints">
        <ConstraintScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={22} name="candidates">
        <CandidateScene />
      </Scene>

      <Scene from={48.4} durationInSeconds={24} name="data-ownership">
        <DataOwnershipScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="ownership">
        <OwnershipScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
