'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type AnomalyId = 'dirty' | 'nonrepeatable' | 'phantom' | 'lost' | 'skew';

/** prevented | possible | engine-dependent */
type Verdict = 'no' | 'yes' | 'varies';

interface Step {
  /** 0 is the left transaction, 1 the right one. */
  lane: 0 | 1;
  /** 20 characters is the ceiling: the column is 206 wide and SVG will not wrap. */
  text: string;
  bad?: boolean;
}

interface Anomaly {
  id: AnomalyId;
  label: string;
  steps: Step[];
  outcome: string;
  /** Per level, in the order of LEVELS. */
  verdicts: [Verdict, Verdict, Verdict, Verdict];
  /** Pre-split: the compact stage is 560 wide and SVG does not wrap. */
  note: string[];
}

const LEVELS = [
  { short: ['Read', 'uncommitted'], tight: ['Read', 'unc.'], cost: 1 },
  { short: ['Read', 'committed'], tight: ['Read', 'comm.'], cost: 2 },
  { short: ['Repeatable', 'read'], tight: ['Repeat.', 'read'], cost: 3 },
  { short: ['Serial-', 'izable'], tight: ['Serial.', ''], cost: 5 },
] as const;

const ANOMALIES: readonly Anomaly[] = [
  {
    id: 'dirty',
    label: 'Dirty read',
    steps: [
      { lane: 0, text: 'update bal = 50' },
      { lane: 1, text: 'read bal -> 50' },
      { lane: 0, text: 'rollback', bad: true },
      { lane: 1, text: 'acts on it', bad: true },
    ],
    outcome: 'The right transaction used a value that never existed.',
    verdicts: ['yes', 'no', 'no', 'no'],
    note: ['Reading uncommitted data.', 'Almost every engine prevents this by default.'],
  },
  {
    id: 'nonrepeatable',
    label: 'Non-repeatable read',
    steps: [
      { lane: 0, text: 'read bal -> 100' },
      { lane: 1, text: 'update bal = 50' },
      { lane: 1, text: 'commit' },
      { lane: 0, text: 'read bal -> 50', bad: true },
    ],
    outcome: 'The same row, read twice in one transaction, gave two answers.',
    verdicts: ['yes', 'yes', 'no', 'no'],
    note: ['Read committed allows this: each statement', 'sees a newer snapshot than the last.'],
  },
  {
    id: 'phantom',
    label: 'Phantom read',
    steps: [
      { lane: 0, text: 'count open -> 3' },
      { lane: 1, text: 'insert one open' },
      { lane: 1, text: 'commit' },
      { lane: 0, text: 'count open -> 4', bad: true },
    ],
    outcome: 'The same query matched a different set of rows the second time.',
    verdicts: ['yes', 'yes', 'varies', 'no'],
    note: [
      'Not a changed row but a changed row set.',
      'Snapshot engines prevent it; the standard does not.',
    ],
  },
  {
    id: 'lost',
    label: 'Lost update',
    steps: [
      { lane: 0, text: 'read n -> 10' },
      { lane: 1, text: 'read n -> 10' },
      { lane: 0, text: 'write n = 11' },
      { lane: 1, text: 'write n = 11', bad: true },
    ],
    outcome: 'Two increments were applied and one of them disappeared.',
    verdicts: ['yes', 'yes', 'varies', 'no'],
    note: [
      'Read-modify-write with nothing to conflict on.',
      'Fix with an atomic update, a lock, or a version.',
    ],
  },
  {
    id: 'skew',
    label: 'Write skew',
    steps: [
      { lane: 0, text: 'on call = 2, ok' },
      { lane: 1, text: 'on call = 2, ok' },
      { lane: 0, text: 'Ada off; commit' },
      { lane: 1, text: 'Grace off; commit', bad: true },
    ],
    outcome: 'Both checks passed, both writes committed, nobody is on call.',
    verdicts: ['yes', 'yes', 'yes', 'no'],
    note: [
      'Each transaction wrote a different row, so nothing',
      'conflicted — only serializable catches it.',
    ],
  },
];

const WIDE = {
  width: 960,
  height: 540,
  scale: 1,
  traceX: 24,
  colW: 206,
  colGap: 18,
  traceTop: 104,
  rowH: 46,
  matrixX: 486,
  matrixLabelW: 178,
  cellW: 64,
  matrixTop: 150,
  matrixRowH: 46,
  costTop: 396,
  footerY: 510,
  stacked: false,
} as const;

const COMPACT = {
  width: 560,
  height: 1040,
  scale: 1.2,
  traceX: 36,
  colW: 232,
  colGap: 20,
  traceTop: 104,
  rowH: 54,
  matrixX: 36,
  matrixLabelW: 190,
  cellW: 72,
  matrixTop: 480,
  matrixRowH: 50,
  costTop: 740,
  footerY: 890,
  stacked: true,
} as const;

export type IsolationLevelExplorerProps = StaticFrameProps;

/**
 * Five anomalies, each as the two-transaction interleaving that produces it,
 * beside the levels that prevent it.
 *
 * The matrix is the point: the levels are not "more correct" in a vague sense,
 * they are a list of specific interleavings each one rules out, and the price
 * is contention. The `varies` cells are deliberate — phantoms and lost updates
 * at repeatable read genuinely depend on the engine.
 */
export function IsolationLevelExplorer({
  staticFrame,
  presentation = false,
}: IsolationLevelExplorerProps) {
  const palette = usePalette();
  const [selected, setSelected] = useState<AnomalyId>('dirty');
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 60,
    loop: false,
    settledFrame: 60,
    restartKey: run,
  });

  const anomaly = ANOMALIES.find((a) => a.id === selected) as Anomaly;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const colX = (lane: number) => L.traceX + lane * (L.colW + L.colGap);
    const arrive = (i: number) => progress(frame, 6 + i * 7, 10, easeOutCubic);

    const verdictColour = (v: Verdict) =>
      v === 'no' ? palette.ok : v === 'varies' ? palette.warn : palette.danger;
    const verdictMark = (v: Verdict) =>
      v === 'no' ? 'prevented' : v === 'varies' ? 'engine' : 'possible';

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Two transactions, one anomaly, and the levels that rule it out"
      >
        {/* ---------------------------------------------------- the trace */}
        {[0, 1].map((lane) => (
          <g key={lane}>
            <text
              x={colX(lane) + L.colW / 2}
              y={fs(40)}
              textAnchor="middle"
              fontSize={fs(16)}
              fontWeight={650}
              fill={palette.text}
            >
              {lane === 0 ? 'Transaction 1' : 'Transaction 2'}
            </text>
            <line
              x1={colX(lane) + L.colW / 2}
              y1={fs(54)}
              x2={colX(lane) + L.colW / 2}
              y2={L.traceTop + 4 * L.rowH + fs(10)}
              stroke={palette.border}
              strokeWidth={1.4}
            />
          </g>
        ))}
        <text x={L.traceX} y={fs(72)} fontSize={fs(12)} fill={palette.textMuted}>
          time
        </text>

        {anomaly.steps.map((step, i) => {
          const colour = step.bad ? palette.danger : palette.accent;
          return (
            <g key={`${anomaly.id}-${i}`} opacity={0.35 + 0.65 * arrive(i)}>
              {/* opaque first, so the lane line does not show through the tint */}
              <rect
                x={colX(step.lane) + fs(10)}
                y={L.traceTop + i * L.rowH}
                width={L.colW - fs(20)}
                height={fs(34)}
                rx={6}
                fill={palette.bg}
              />
              <rect
                x={colX(step.lane) + fs(10)}
                y={L.traceTop + i * L.rowH}
                width={L.colW - fs(20)}
                height={fs(34)}
                rx={6}
                fill={withAlpha(colour, 0.14)}
                stroke={colour}
                strokeWidth={1.6}
              />
              <text
                x={colX(step.lane) + L.colW / 2}
                y={L.traceTop + i * L.rowH + fs(22)}
                textAnchor="middle"
                fontSize={fs(14)}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {step.text}
              </text>
            </g>
          );
        })}

        <rect
          x={L.traceX}
          y={L.traceTop + 4 * L.rowH + fs(18)}
          width={2 * L.colW + L.colGap}
          height={fs(56)}
          rx={8}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Caption
          x={L.traceX + (2 * L.colW + L.colGap) / 2}
          y={L.traceTop + 4 * L.rowH + fs(42)}
          lines={[anomaly.outcome]}
          size={fs(14)}
          color={palette.danger}
        />

        {/* -------------------------------------------------- the matrix */}
        {LEVELS.map((level, c) => {
          const head = compact ? level.tight : level.short;
          return (
            <g key={level.short.join(' ')}>
              <text
                x={L.matrixX + L.matrixLabelW + c * L.cellW + L.cellW / 2}
                y={L.matrixTop - fs(34)}
                textAnchor="middle"
                fontSize={fs(11)}
                fill={palette.textMuted}
              >
                {head[0]}
              </text>
              <text
                x={L.matrixX + L.matrixLabelW + c * L.cellW + L.cellW / 2}
                y={L.matrixTop - fs(20)}
                textAnchor="middle"
                fontSize={fs(11)}
                fill={palette.textMuted}
              >
                {head[1]}
              </text>
            </g>
          );
        })}

        {ANOMALIES.map((row, r) => {
          const y = L.matrixTop + r * L.matrixRowH;
          const active = row.id === anomaly.id;
          return (
            <g key={row.id}>
              <rect
                x={L.matrixX - fs(8)}
                y={y - fs(16)}
                width={L.matrixLabelW + 4 * L.cellW + fs(16)}
                height={L.matrixRowH - fs(6)}
                rx={6}
                fill={active ? withAlpha(palette.accent, 0.12) : 'none'}
                stroke={active ? palette.accent : 'none'}
                strokeWidth={1.6}
              />
              <text
                x={L.matrixX}
                y={y + fs(6)}
                fontSize={fs(14)}
                fontWeight={active ? 650 : 400}
                fill={active ? palette.text : palette.textMuted}
              >
                {row.label}
              </text>
              {row.verdicts.map((v, c) => (
                <g key={c}>
                  <circle
                    cx={L.matrixX + L.matrixLabelW + c * L.cellW + L.cellW / 2}
                    cy={y}
                    r={fs(9)}
                    fill={withAlpha(verdictColour(v), active ? 0.8 : 0.35)}
                    stroke={verdictColour(v)}
                    strokeWidth={1.4}
                  />
                </g>
              ))}
            </g>
          );
        })}

        {/* legend and the price of each level */}
        {(['no', 'varies', 'yes'] as Verdict[]).map((v, i) => (
          <g key={v}>
            <circle
              cx={L.matrixX + fs(8) + i * fs(96)}
              cy={L.costTop + fs(10)}
              r={fs(7)}
              fill={withAlpha(verdictColour(v), 0.8)}
              stroke={verdictColour(v)}
              strokeWidth={1.3}
            />
            <text
              x={L.matrixX + fs(22) + i * fs(96)}
              y={L.costTop + fs(15)}
              fontSize={fs(12)}
              fill={palette.textMuted}
            >
              {verdictMark(v)}
            </text>
          </g>
        ))}

        {LEVELS.map((level, c) => (
          <g key={`cost-${c}`}>
            <rect
              x={L.matrixX + L.matrixLabelW + c * L.cellW + L.cellW / 2 - fs(16)}
              y={L.costTop + fs(72) - level.cost * fs(9)}
              width={fs(32)}
              height={level.cost * fs(9)}
              rx={3}
              fill={withAlpha(palette.warn, 0.7)}
              stroke={palette.warn}
              strokeWidth={1.2}
            />
          </g>
        ))}
        <Label
          x={L.matrixX + L.matrixLabelW + 2 * L.cellW}
          y={L.costTop + fs(94)}
          size={fs(12)}
          color={palette.textMuted}
        >
          contention and aborts
        </Label>

        <Caption
          x={L.width / 2}
          y={L.footerY}
          lines={[...anomaly.note]}
          size={fs(14)}
          lineHeight={1.45}
          color={palette.text}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="IsolationLevelExplorer"
      title="The anomalies, and the levels that rule them out"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="An isolation level is a list of interleavings it forbids, bought with contention. The amber cells are genuinely engine-dependent: snapshot-based repeatable read behaves differently from the SQL standard's."
      controls={ANOMALIES.map((a) => (
        <WidgetButton
          key={a.id}
          active={selected === a.id}
          onClick={() => {
            setSelected(a.id);
            setRun((n) => n + 1);
          }}
        >
          {a.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
