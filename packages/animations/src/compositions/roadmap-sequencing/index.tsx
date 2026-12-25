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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Sequencing a Technical Roadmap';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const roadBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const roadActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running band along the bottom of every scene. */
function RoadBand({
  readout,
  note,
  tone,
  top = 540,
  height = 58,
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
      {/* 26 characters at this size before the note's column starts. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={21}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 22}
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
 * Eight items and the three edges the graph can defend. Everything is on
 * screen at frame 0; the beats ring the free items, then the over-chained
 * version of the same plan.
 */
const PLAN_ITEMS = [
  { key: 'a', label: 'Schema audit', col: 0, row: 0 },
  { key: 'b', label: 'Dual write', col: 1, row: 0 },
  { key: 'c', label: 'Backfill', col: 2, row: 0 },
  { key: 'd', label: 'Cut over reads', col: 3, row: 0 },
  { key: 'e', label: 'Vendor spike', col: 0, row: 1 },
  { key: 'f', label: 'Reporting owner', col: 1, row: 1 },
  { key: 'g', label: 'Client library', col: 2, row: 1 },
  { key: 'h', label: 'Delete old path', col: 3, row: 1 },
] as const;

/** The edges a dependency graph can actually defend on this plan. */
const PLAN_EDGES = [
  ['b', 'c'],
  ['c', 'd'],
  ['d', 'h'],
] as const;

const FREE_ITEMS = ['a', 'e', 'f', 'g'] as const;

const GRAPH_BEATS = [0, 6.0, 12.0] as const;

const GRAPH_BAND = [
  {
    readout: '3 edges of 8 items',
    note: ['Dependency order is a real constraint,', 'and it is smaller than it looks.'],
  },
  {
    readout: 'four are free',
    note: ['Nothing forces when these happen.', 'That is where the judgement goes.'],
  },
  {
    readout: 'the tell',
    note: ['A plan where no two items could be swapped', 'has had an argument smuggled into it.'],
  },
] as const;

function GraphScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = roadActive(seconds, GRAPH_BEATS);
  const band = GRAPH_BAND[active] as (typeof GRAPH_BAND)[number];
  const ring = roadBeat(frame, 6.0, 0);
  const chain = roadBeat(frame, 12.0, 0.3);

  const nodeW = 236;
  const nodeH = 72;
  const colX = (c: number) => CONTENT.left + c * (nodeW + 68);
  const rowYs = [128, 248];
  const nodeY = (r: number) => rowYs[r] ?? 128;
  const byKey = (key: string) => PLAN_ITEMS.find((i) => i.key === key);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the dependency graph actually decides'}
      </Label>

      {PLAN_EDGES.map(([from, to]) => {
        const a = byKey(from);
        const b = byKey(to);
        if (!a || !b) return null;
        // Same column means the edge runs down the page; otherwise across it.
        const down = a.col === b.col;
        const ax = down ? colX(a.col) + nodeW / 2 : colX(a.col) + nodeW;
        const ay = down ? nodeY(a.row) + nodeH : nodeY(a.row) + nodeH / 2;
        const bx = down ? colX(b.col) + nodeW / 2 : colX(b.col);
        const by = down ? nodeY(b.row) : nodeY(b.row) + nodeH / 2;
        const tipX = down ? bx : bx - 11;
        const tipY = down ? by - 11 : by;
        return (
          <g key={`${from}-${to}`}>
            <line x1={ax} y1={ay} x2={tipX} y2={tipY} stroke={palette.text} strokeWidth={2} />
            <path
              d={
                down
                  ? `M ${tipX} ${by} l -5 -11 l 10 0 z`
                  : `M ${bx} ${by} l -11 -5 l 0 10 z`
              }
              fill={palette.text}
            />
          </g>
        );
      })}

      {PLAN_ITEMS.map((item) => {
        const free = (FREE_ITEMS as readonly string[]).includes(item.key);
        const x = colX(item.col);
        const y = nodeY(item.row);
        return (
          <g key={item.key}>
            <rect
              x={x}
              y={y}
              width={nodeW}
              height={nodeH}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {free ? (
              <rect
                x={x - 5}
                y={y - 5}
                width={nodeW + 10}
                height={nodeH + 10}
                rx={14}
                fill="none"
                stroke={palette.accent}
                strokeWidth={2}
                opacity={ring * 0.95}
              />
            ) : null}
            {/* 18 characters at 20px is the ceiling inside a node. */}
            <Label x={x + nodeW / 2} y={y + nodeH / 2 + 7} size={20} color={palette.text}>
              {item.label}
            </Label>
          </g>
        );
      })}

      <g opacity={chain}>
        <rect
          x={CONTENT.left}
          y={364}
          width={CONTENT.right - CONTENT.left}
          height={146}
          rx={12}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 26} y={398} size={21} weight={700} color={palette.danger} anchor="start">
          {'The same plan, as it is usually presented'}
        </Label>
        {PLAN_ITEMS.map((item, i) => {
          const x = CONTENT.left + 26 + i * 140;
          return (
            <g key={item.key}>
              <rect
                x={x}
                y={424}
                width={118}
                height={56}
                rx={8}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.2}
              />
              <Label x={x + 59} y={457} size={15} color={palette.textMuted}>
                {item.label}
              </Label>
              {i < PLAN_ITEMS.length - 1 ? (
                <path d={`M ${x + 122} 452 l 12 0 m -5 -4 l 5 4 l -5 4`} stroke={palette.danger} strokeWidth={1.8} fill="none" />
              ) : null}
            </g>
          );
        })}
      </g>
      {seconds < 12.0 ? (
        <rect
          x={CONTENT.left}
          y={364}
          width={CONTENT.right - CONTENT.left}
          height={146}
          rx={12}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          strokeDasharray="8 7"
          opacity={0.5}
        />
      ) : null}

      <RoadBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Four items, each with the belief it rests on, scored by how badly it would
 * hurt times how little is known. All four rows are present from frame 0.
 */
const ASSUMPTIONS = [
  {
    key: 'vendor',
    item: 'Vendor spike',
    fails: 'the API supports per-account rate limits',
    hurt: 3,
    unknown: 3,
  },
  {
    key: 'schema',
    item: 'Schema audit',
    fails: 'no legacy rows violate the new constraint',
    hurt: 3,
    unknown: 2,
  },
  {
    key: 'client',
    item: 'Client library',
    fails: 'the two consumers can adopt it this quarter',
    hurt: 2,
    unknown: 1,
  },
  {
    key: 'reporting',
    item: 'Reporting owner',
    fails: 'someone will own the cross-clinic pipeline',
    hurt: 2,
    unknown: 3,
  },
] as const;

const ASSUMPTION_BEATS = [0, 6.0, 12.0] as const;

const ASSUMPTION_BAND = [
  {
    readout: 'the unchecked belief',
    note: ['Every plan rests on something it has not', 'checked. Usually more than one thing.'],
  },
  {
    readout: 'hurt times unknown',
    note: ['Neither alone picks the right item.', 'A known risk is not the one to front-load.'],
  },
  {
    readout: 'week one',
    note: ['It is the ugly item: the vendor call, the data', 'audit, the measurement on live traffic.'],
  },
] as const;

function AssumptionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = roadActive(seconds, ASSUMPTION_BEATS);
  const band = ASSUMPTION_BAND[active] as (typeof ASSUMPTION_BAND)[number];
  const scored = progress(frame, 6.0 * FPS, 20, easeInOut);
  const chosen = roadBeat(frame, 12.0, 0);

  const top = stackTop(4, 86, 18);
  const rowY = (i: number) => top + i * 104 - 26;
  const scoreX = 880;
  const scoreMax = CONTENT.right - scoreX - 164;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'"This plan fails if ___ turns out to be false"'}
      </Label>

      {ASSUMPTIONS.map((row, i) => {
        const y = rowY(i);
        const score = row.hurt * row.unknown;
        const winner = score === 9;
        const tone = winner ? palette.danger : palette.textMuted;
        return (
          <g key={row.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={86}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {winner ? (
              <rect
                x={CONTENT.left - 5}
                y={y - 5}
                width={CONTENT.right - CONTENT.left + 10}
                height={96}
                rx={14}
                fill="none"
                stroke={palette.danger}
                strokeWidth={2}
                opacity={chosen * 0.95}
              />
            ) : null}
            <Label x={CONTENT.left + 24} y={y + 32} size={16} color={palette.textMuted} anchor="start">
              {row.item}
            </Label>
            {/* 46 characters at 21px is the ceiling before the score column. */}
            <Label x={CONTENT.left + 24} y={y + 62} size={21} color={palette.text} anchor="start">
              {row.fails}
            </Label>
            <text
              x={scoreX}
              y={y + 36}
              fontSize={14}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`hurt ${row.hurt}  unknown ${row.unknown}`}
            </text>
            <rect
              x={scoreX}
              y={y + 48}
              width={scoreMax}
              height={20}
              rx={6}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
              strokeDasharray="6 5"
            />
            <rect
              x={scoreX}
              y={y + 48}
              width={scoreMax * (score / 9) * scored}
              height={20}
              rx={6}
              fill={withAlpha(winner ? palette.danger : palette.accent, 0.5)}
              stroke={winner ? palette.danger : palette.accent}
              strokeWidth={1.4}
            />
            <text
              x={CONTENT.right - 24}
              y={y + 64}
              fontSize={21}
              fontWeight={700}
              textAnchor="end"
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
              opacity={scored}
            >
              {winner ? `${score}  first` : `${score}`}
            </text>
          </g>
        );
      })}

      <RoadBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The same work sliced two ways, both drawn at frame 0, with the stop line
 * arriving on its cue over a picture that is already complete.
 */
const LAYER_NAMES = ['Client', 'Service', 'Data model'] as const;
const SLICE_NAMES = ['One clinic', 'All reads', 'All writes'] as const;

function SliceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const stop = roadBeat(frame, 6.0, 0);
  const verdict = roadBeat(frame, 12.0, 0.4);

  const panelY = 118;
  const panelH = 280;
  const leftX = CONTENT.left;
  const rightX = 664;
  const panelW = 548;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same work, sliced two ways'}
      </Label>

      {/* Horizontal layers: nothing ships until the last one lands. */}
      <rect
        x={leftX}
        y={panelY}
        width={panelW}
        height={panelH}
        rx={12}
        fill={palette.surface}
        stroke={palette.warn}
        strokeWidth={1.8}
      />
      <Label x={leftX + 24} y={panelY + 36} size={22} weight={700} color={palette.warn} anchor="start">
        {'Horizontal layers'}
      </Label>
      {LAYER_NAMES.map((name, i) => (
        <g key={name}>
          <rect
            x={leftX + 24}
            y={panelY + 58 + i * 66}
            width={panelW - 48}
            height={54}
            rx={8}
            fill={withAlpha(palette.warn, 0.18)}
            stroke={palette.warn}
            strokeWidth={1.4}
          />
          <Label x={leftX + 44} y={panelY + 92 + i * 66} size={19} color={palette.text} anchor="start">
            {name}
          </Label>
        </g>
      ))}
      <g opacity={stop}>
        <line
          x1={leftX + 12}
          y1={panelY + 184}
          x2={leftX + panelW - 12}
          y2={panelY + 184}
          stroke={palette.danger}
          strokeWidth={2.4}
          strokeDasharray="10 6"
        />
        <rect
          x={leftX + 24}
          y={panelY + 248}
          width={panelW - 48}
          height={28}
          rx={7}
          fill={withAlpha(palette.danger, 0.3)}
          stroke={palette.danger}
          strokeWidth={1.4}
        />
        <Label x={leftX + panelW / 2} y={panelY + 268} size={16} weight={700} color={palette.danger}>
          {'Stopped at the line: nothing ships'}
        </Label>
      </g>

      {/* Vertical slices: each one ships. */}
      <rect
        x={rightX}
        y={panelY}
        width={panelW}
        height={panelH}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={rightX + 24} y={panelY + 36} size={22} weight={700} color={palette.ok} anchor="start">
        {'Vertical slices'}
      </Label>
      {SLICE_NAMES.map((name, i) => {
        const w = (panelW - 48 - 24) / 3;
        const x = rightX + 24 + i * (w + 12);
        return (
          <g key={name}>
            <rect
              x={x}
              y={panelY + 58}
              width={w}
              height={170}
              rx={8}
              fill={withAlpha(palette.ok, 0.18)}
              stroke={palette.ok}
              strokeWidth={1.4}
            />
            {[0, 1, 2].map((layer) => (
              <line
                key={layer}
                x1={x}
                y1={panelY + 58 + ((layer + 1) * 170) / 3}
                x2={x + w}
                y2={panelY + 58 + ((layer + 1) * 170) / 3}
                stroke={withAlpha(palette.ok, 0.4)}
                strokeWidth={1}
              />
            ))}
            {/* 12 characters at 18px is the ceiling inside a slice. */}
            <Label x={x + w / 2} y={panelY + 149} size={18} color={palette.text}>
              {name}
            </Label>
            <g opacity={stop}>
              <rect
                x={x}
                y={panelY + 248}
                width={w}
                height={28}
                rx={7}
                fill={withAlpha(palette.ok, 0.3)}
                stroke={palette.ok}
                strokeWidth={1.4}
              />
              <Label x={x + w / 2} y={panelY + 268} size={15} weight={700} color={palette.ok}>
                {'ships'}
              </Label>
            </g>
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={420}
          width={CONTENT.right - CONTENT.left}
          height={100}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.left + 26} y={454} size={21} weight={700} color={palette.text} anchor="start">
          {'Something interrupts most multi-quarter plans'}
        </Label>
        <Caption
          x={CONTENT.left + 26}
          y={482}
          lines={[
            'A reorganisation, an incident, a large customer, a change of strategy. Extra seams and a',
            'temporary adapter are the price of not holding 60% of something unusable when it happens.',
          ]}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <RoadBand
        readout="if we stopped here"
        note={['Go down the list and ask it after every item.', 'More than one "nothing" means the slicing is wrong.']}
        tone={palette.accent}
        top={536}
        height={60}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Two quarters of the same capacity, both drawn at frame 0: one fully
 * allocated, one holding a fifth back.
 */
const QUARTER_WEEKS = 13;

function ReserveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const unnamed = roadBeat(frame, 6.0, 0);

  const barX = CONTENT.left + 232;
  const barW = CONTENT.right - barX;
  const weekW = barW / QUARTER_WEEKS;

  const row = (y: number, label: string, sub: string, reserved: boolean) => (
    <g>
      <Label x={CONTENT.left} y={y + 30} size={21} weight={700} color={palette.text} anchor="start">
        {label}
      </Label>
      <Label x={CONTENT.left} y={y + 58} size={16} color={palette.textMuted} anchor="start">
        {sub}
      </Label>
      <rect
        x={barX}
        y={y}
        width={barW}
        height={78}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={barX}
        y={y}
        width={reserved ? barW * 0.8 : barW}
        height={78}
        rx={10}
        fill={withAlpha(palette.accent, 0.22)}
        stroke={palette.accent}
        strokeWidth={1.5}
      />
      <Label x={barX + (reserved ? barW * 0.4 : barW / 2)} y={y + 46} size={19} color={palette.text}>
        {reserved ? 'Planned work, 80%' : 'Planned work, 100%'}
      </Label>
      {reserved ? (
        <g>
          <rect
            x={barX + barW * 0.8}
            y={y}
            width={barW * 0.2}
            height={78}
            rx={10}
            fill={withAlpha(palette.ok, 0.2)}
            stroke={palette.ok}
            strokeWidth={1.5}
            strokeDasharray="7 6"
          />
          <Label x={barX + barW * 0.9} y={y + 46} size={18} weight={650} color={palette.ok}>
            {'Reserve'}
          </Label>
        </g>
      ) : null}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One quarter of capacity, allocated two ways'}
      </Label>

      {row(120, 'No reserve', 'every week spoken for', false)}
      <g opacity={unnamed}>
        <rect
          x={barX + weekW * 3}
          y={214}
          width={weekW * 2.4}
          height={34}
          rx={7}
          fill={withAlpha(palette.danger, 0.28)}
          stroke={palette.danger}
          strokeWidth={1.5}
        />
        <Label x={barX + weekW * 4.2} y={238} size={16} weight={650} color={palette.danger}>
          {'incident'}
        </Label>
        <Label x={CONTENT.right} y={272} size={17} color={palette.danger} anchor="end">
          {'Comes out of something. The last item quietly falls off, in the final fortnight.'}
        </Label>
      </g>

      {row(310, 'A fifth held back', 'stated, not discovered', true)}
      <g opacity={unnamed}>
        <rect
          x={barX + barW * 0.8 + 6}
          y={404}
          width={weekW * 2.4}
          height={34}
          rx={7}
          fill={withAlpha(palette.ok, 0.28)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label x={barX + barW * 0.8 + 6 + weekW * 1.2} y={428} size={16} weight={650} color={palette.ok}>
          {'incident'}
        </Label>
        <Label x={CONTENT.right} y={462} size={17} color={palette.ok} anchor="end">
          {'"Three weeks into the buffer by mid-quarter" is a signal early enough to act on.'}
        </Label>
      </g>

      <RoadBand
        readout="same work either way"
        note={['A reserve does not plan less. It says so in week one', 'instead of reporting behind from week two.']}
        tone={palette.accent}
        top={500}
        height={60}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Three habits, all present at frame 0, then the closing claim.
 */
const HABITS = [
  {
    key: 'confidence',
    title: 'Confidence per item',
    lines: [
      '"The first two are firm. The last',
      'three are the current ordering and',
      'I expect one of them to move."',
    ],
  },
  {
    key: 'triggers',
    title: 'Say what would reorder it',
    lines: [
      '"If the vendor\u2019s limits are per-',
      'account rather than per-key,',
      'items three and four swap."',
    ],
  },
  {
    key: 'artifact',
    title: 'Update one artifact',
    lines: [
      'A roadmap revised in place, with',
      'what moved and why, accrues trust.',
      'A fresh deck resets it each time.',
    ],
  },
] as const;

function CommunicateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const faith = roadBeat(frame, 6.0, 0.4);
  const closing = roadBeat(frame, 12.0, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Presenting a sequence that will change'}
      </Label>

      {HABITS.map((habit, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={habit.key}>
            <rect
              x={x}
              y={112}
              width={w}
              height={186}
              rx={12}
              fill={palette.surface}
              stroke={palette.accent}
              strokeWidth={1.6}
            />
            <rect x={x} y={112} width={w} height={4} rx={2} fill={palette.accent} />
            {/* 26 characters at 21px is the ceiling inside this card. */}
            <Label x={x + 22} y={152} size={21} weight={700} color={palette.text} anchor="start">
              {habit.title}
            </Label>
            <Caption
              x={x + 22}
              y={186}
              lines={[...habit.lines]}
              size={17}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <g opacity={faith}>
        <rect
          x={CONTENT.left}
          y={316}
          width={CONTENT.right - CONTENT.left}
          height={74}
          rx={12}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={348} size={22} weight={700} color={palette.text}>
          {'People do not lose faith in plans that change'}
        </Label>
        <Label x={CONTENT.centreX} y={376} size={19} color={palette.textMuted}>
          {'They lose it in plans that change without anyone saying so.'}
        </Label>
      </g>

      <g opacity={closing}>
        <Label x={CONTENT.centreX} y={452} size={FONT.heading} color={palette.textMuted}>
          {'What sequencing is for'}
        </Label>
        <Label x={CONTENT.centreX} y={504} size={31} weight={650} color={palette.text}>
          {'None of it makes the plan more likely to be right'}
        </Label>
        <Label x={CONTENT.centreX} y={548} size={25} weight={650} color={palette.accent}>
          {'It makes being wrong cheaper, which you can control'}
        </Label>
        <rect
          x={CONTENT.centreX - 38}
          y={576}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={progress(frame, 13.0 * FPS, 16, easeInOut)}
        />
      </g>
    </Stage>
  );
}

export default function RoadmapSequencing() {
  return (
    <LessonVideo title={title} eyebrow="Strategy and Communication" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="dependency-graph">
        <GraphScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={18} name="riskiest-assumption">
        <AssumptionScene />
      </Scene>

      <Scene from={38.4} durationInSeconds={18} name="slicing">
        <SliceScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={12} name="reserve">
        <ReserveScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="communicating">
        <CommunicateScene />
      </Scene>
    </LessonVideo>
  );
}
