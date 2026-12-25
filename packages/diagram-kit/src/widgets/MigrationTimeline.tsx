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
import { Arrow } from '../primitives/Arrow';
import { Client } from '../primitives/Client';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type Served = 'old' | 'new' | 'both';
type Rollback = 'free' | 'cheap' | 'none';

interface Phase {
  /** Button label; also the track label, so keep it short. */
  short: string;
  heading: string;
  reads: Served;
  writes: Served;
  /** How complete the new copy is, 0-100. */
  filled: number;
  rollback: Rollback;
  /** Extra edge drawn for this phase. */
  extra?: 'backfill' | 'shadow';
  /** Pre-split: SVG does not wrap, and the frame is 960 wide. */
  note: string[];
}

const PHASES: readonly Phase[] = [
  {
    short: 'Plan',
    heading: 'Nothing has moved yet',
    reads: 'old',
    writes: 'old',
    filled: 0,
    rollback: 'free',
    note: [
      'Decide the new layout and which key range',
      'each new shard owns. This is the last moment',
      'the plan is cheap to change.',
    ],
  },
  {
    short: 'Dual write',
    heading: 'Writes go to both',
    reads: 'old',
    writes: 'both',
    filled: 9,
    rollback: 'free',
    note: [
      'Every write now lands on both sides.',
      'The new side holds only what has been written',
      'since this switch — the history is missing.',
    ],
  },
  {
    short: 'Backfill',
    heading: 'Copy the history, slowly',
    reads: 'old',
    writes: 'both',
    filled: 68,
    rollback: 'free',
    extra: 'backfill',
    note: [
      'Copy everything older than the dual-write switch,',
      'throttled hard. A rebalance that saturates the',
      'disks is an outage you scheduled yourself.',
    ],
  },
  {
    short: 'Verify',
    heading: 'Prove the copy matches',
    reads: 'old',
    writes: 'both',
    filled: 100,
    rollback: 'free',
    extra: 'shadow',
    note: [
      'Row counts per range, checksums per range, and',
      'shadow reads sent to the new side and compared',
      'without being served. Mismatches here are free.',
    ],
  },
  {
    short: 'Cut reads',
    heading: 'Reads move; writes still go to both',
    reads: 'new',
    writes: 'both',
    filled: 100,
    rollback: 'cheap',
    note: [
      'Move reads one range at a time, or one',
      'percentage at a time. Both copies are current,',
      'so going back is a configuration change.',
    ],
  },
  {
    short: 'Retire old',
    heading: 'The old copy begins to rot',
    reads: 'new',
    writes: 'new',
    filled: 100,
    rollback: 'none',
    note: [
      'The moment dual writes stop, the old copy is',
      'stale and going back means migrating in reverse.',
      'Everything before this was reversible.',
    ],
  },
];

const WIDE = {
  width: 960,
  height: 500,
  scale: 1,
  trackY: 66,
  trackX0: 70,
  trackX1: 700,
  clientX: 120,
  clientY: 286,
  boxX: 318,
  boxW: 300,
  oldY: 168,
  newY: 326,
  boxH: 104,
  chipX: 676,
  chipY: 160,
  chipW: 258,
  chipGap: 72,
  footerY: 452,
} as const;

const COMPACT = {
  width: 560,
  height: 1040,
  scale: 1.3,
  trackY: 72,
  trackX0: 50,
  trackX1: 500,
  clientX: 96,
  clientY: 420,
  boxX: 200,
  boxW: 320,
  oldY: 230,
  newY: 470,
  boxH: 130,
  chipX: 50,
  chipY: 650,
  chipW: 460,
  chipGap: 76,
  footerY: 918,
} as const;

export type MigrationTimelineProps = StaticFrameProps;

/**
 * The six phases of moving data while the system keeps serving it.
 *
 * The widget exists for one claim: five of the six phases are reversible with
 * a configuration change, and the sixth is not. Where that line falls is the
 * only genuinely irreversible decision in a rebalance, and it is routinely
 * crossed by accident, because turning off the dual write looks like cleanup.
 */
export function MigrationTimeline({ staticFrame, presentation = false }: MigrationTimelineProps) {
  const palette = usePalette();
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 50,
    loop: false,
    settledFrame: 50,
    restartKey: run,
  });

  const phase = PHASES[index] as Phase;
  const settle = progress(frame, 2, 20, easeOutCubic);

  const rollbackColour = (r: Rollback) =>
    r === 'free' ? palette.ok : r === 'cheap' ? palette.warn : palette.danger;
  const rollbackWord = (r: Rollback) =>
    r === 'free'
      ? 'free — nothing has moved'
      : r === 'cheap'
        ? 'one config change'
        : 'reverse migration only';

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    const stepX = (i: number) => L.trackX0 + (i * (L.trackX1 - L.trackX0)) / (PHASES.length - 1);
    const boxCentre = (y: number) => y + L.boxH / 2;
    const readTarget = phase.reads === 'new' ? L.newY : L.oldY;

    const sideBox = (y: number, label: string, fill: number, live: boolean) => (
      <g>
        <rect
          x={L.boxX}
          y={y}
          width={L.boxW}
          height={L.boxH}
          rx={10}
          fill={palette.surface}
          stroke={live ? palette.data : palette.border}
          strokeWidth={live ? 2.2 : 1.4}
        />
        <text
          x={L.boxX + fs(16)}
          y={y + fs(28)}
          fontSize={fs(16)}
          fontWeight={650}
          fill={live ? palette.text : palette.textMuted}
        >
          {label}
        </text>
        <rect
          x={L.boxX + fs(16)}
          y={y + fs(44)}
          width={L.boxW - fs(32)}
          height={fs(18)}
          rx={5}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.3}
        />
        <rect
          x={L.boxX + fs(16)}
          y={y + fs(44)}
          width={((L.boxW - fs(32)) * fill * settle) / 100}
          height={fs(18)}
          rx={5}
          fill={withAlpha(fill === 100 ? palette.ok : palette.data, 0.75)}
        />
        <text
          x={L.boxX + fs(16)}
          y={y + fs(82)}
          fontSize={fs(13)}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${fill}% of the rows`}
        </text>
      </g>
    );

    const chip = (i: number, title: string, value: string, colour: string) => (
      <g>
        <rect
          x={L.chipX}
          y={L.chipY + i * L.chipGap}
          width={L.chipW}
          height={fs(54)}
          rx={9}
          fill={palette.surface}
          stroke={colour}
          strokeWidth={1.6}
        />
        <text
          x={L.chipX + fs(14)}
          y={L.chipY + i * L.chipGap + fs(21)}
          fontSize={fs(12)}
          fill={palette.textMuted}
        >
          {title}
        </text>
        <text
          x={L.chipX + fs(14)}
          y={L.chipY + i * L.chipGap + fs(43)}
          fontSize={fs(15)}
          fontWeight={650}
          fill={colour}
        >
          {value}
        </text>
      </g>
    );

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="The phases of a live data move"
      >
        {/* --------------------------------------------------- phase track */}
        <line
          x1={stepX(0)}
          y1={L.trackY}
          x2={stepX(PHASES.length - 1)}
          y2={L.trackY}
          stroke={palette.border}
          strokeWidth={2}
        />
        <line
          x1={(stepX(4) + stepX(5)) / 2}
          y1={L.trackY - fs(22)}
          x2={(stepX(4) + stepX(5)) / 2}
          y2={L.trackY + fs(22)}
          stroke={palette.danger}
          strokeWidth={2.4}
        />
        <text
          x={(stepX(4) + stepX(5)) / 2}
          y={L.trackY - fs(30)}
          textAnchor="middle"
          fontSize={fs(12)}
          fontWeight={650}
          fill={palette.danger}
        >
          point of no return
        </text>
        {PHASES.map((p, i) => {
          const done = i <= index;
          return (
            <g key={p.short}>
              <circle
                cx={stepX(i)}
                cy={L.trackY}
                r={i === index ? fs(11) : fs(7)}
                fill={done ? palette.accent : palette.surface}
                stroke={done ? palette.accent : palette.border}
                strokeWidth={1.8}
              />
              <text
                x={stepX(i)}
                y={L.trackY + fs(32)}
                textAnchor="middle"
                fontSize={fs(12)}
                fontWeight={i === index ? 650 : 400}
                fill={i === index ? palette.text : palette.textMuted}
              >
                {p.short}
              </text>
            </g>
          );
        })}

        <Label
          x={L.width / 2}
          y={L.trackY + fs(76)}
          size={fs(19)}
          weight={650}
          color={palette.text}
        >
          {phase.heading}
        </Label>

        {/* ------------------------------------------------------ the move */}
        <Client x={L.clientX} y={L.clientY} width={fs(86)} height={fs(64)} label="traffic" />

        {sideBox(L.oldY, 'old shards', 100, phase.writes !== 'new' || phase.reads === 'old')}
        {sideBox(L.newY, 'new shards', phase.filled, phase.filled > 0)}

        <Arrow
          from={{ x: L.clientX + fs(48), y: L.clientY - fs(12) }}
          to={{ x: L.boxX - fs(8), y: readTarget + fs(32) }}
          color={palette.ok}
          label="reads"
          width={2.2}
        />
        {(phase.writes === 'old' || phase.writes === 'both') && (
          <Arrow
            from={{ x: L.clientX + fs(48), y: L.clientY + fs(10) }}
            to={{ x: L.boxX - fs(8), y: L.oldY + L.boxH - fs(22) }}
            color={palette.data}
            label={phase.writes === 'both' ? 'writes' : 'writes'}
            width={2}
          />
        )}
        {(phase.writes === 'new' || phase.writes === 'both') && (
          <Arrow
            from={{ x: L.clientX + fs(48), y: L.clientY + fs(18) }}
            to={{ x: L.boxX - fs(8), y: L.newY + L.boxH - fs(22) }}
            color={palette.data}
            label={phase.writes === 'both' ? 'and writes' : 'writes'}
            width={2}
          />
        )}

        {phase.extra === 'backfill' ? (
          <g>
            <Arrow
              from={{ x: L.boxX + L.boxW + fs(10), y: boxCentre(L.oldY) }}
              to={{ x: L.boxX + L.boxW + fs(10), y: boxCentre(L.newY) }}
              color={palette.warn}
              width={2.4}
            />
            <text
              x={L.boxX + L.boxW + fs(20)}
              y={(boxCentre(L.oldY) + boxCentre(L.newY)) / 2}
              fontSize={fs(13)}
              fontWeight={650}
              fill={palette.warn}
            >
              throttled
            </text>
          </g>
        ) : null}
        {phase.extra === 'shadow' ? (
          <g>
            <Arrow
              from={{ x: L.clientX + fs(48), y: L.clientY + fs(30) }}
              to={{ x: L.boxX - fs(8), y: boxCentre(L.newY) + fs(22) }}
              color={palette.accent}
              width={1.8}
              dashed
            />
            <text
              x={L.clientX + fs(52)}
              y={L.clientY + fs(58)}
              fontSize={fs(12)}
              fill={palette.accent}
            >
              shadow read, compared not served
            </text>
          </g>
        ) : null}

        {/* ---------------------------------------------------- the status */}
        {chip(
          0,
          'Reads served by',
          phase.reads === 'new' ? 'the new shards' : 'the old shards',
          phase.reads === 'new' ? palette.ok : palette.textMuted,
        )}
        {chip(
          1,
          'Writes land on',
          phase.writes === 'both'
            ? 'both copies'
            : phase.writes === 'new'
              ? 'the new shards'
              : 'the old shards',
          phase.writes === 'both' ? palette.data : palette.textMuted,
        )}
        {chip(2, 'Going back costs', rollbackWord(phase.rollback), rollbackColour(phase.rollback))}

        <Caption
          x={L.width / 2}
          y={L.footerY}
          lines={phase.note}
          size={fs(13)}
          color={palette.text}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="MigrationTimeline"
      title="Moving data while it is being served"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Step through the phases. Five of the six are reversible with a configuration change; retiring the old copy is not, which is why it is the one phase that deserves its own decision."
      controls={PHASES.map((p, i) => (
        <WidgetButton
          key={p.short}
          active={index === i}
          onClick={() => {
            setIndex(i);
            setRun((n) => n + 1);
          }}
        >
          {p.short}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
