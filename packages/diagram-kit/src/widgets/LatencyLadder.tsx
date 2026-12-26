'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn, heldEmphasis } from '../anim/helpers';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/**
 * One rung of the ladder.
 *
 * `ns` figures are rounded to the order of magnitude the lesson argues for
 * rather than to a benchmark: hardware moves, and every ratio here survives a
 * generation of it. `kind` is the course colour for *where the data is* —
 * inside the machine, on a disk, across a network — so the ladder reads as a
 * journey outward rather than as six unrelated bars.
 */
interface Rung {
  id: string;
  label: string;
  ns: number;
  kind: 'compute' | 'data' | 'route' | 'edge';
  /** Shown in the panel when this rung is the focused one. Keep under ~56 chars. */
  note: string;
}

export const LATENCY_RUNGS: readonly Rung[] = [
  {
    id: 'l1',
    label: 'L1 cache reference',
    ns: 1,
    kind: 'compute',
    note: 'Inside the core. The unit everything else is measured in.',
  },
  {
    id: 'memory',
    label: 'Main memory reference',
    ns: 100,
    kind: 'compute',
    note: 'Off the chip but still inside the box. 100x the cache.',
  },
  {
    id: 'ssd',
    label: 'SSD random read',
    ns: 100_000,
    kind: 'data',
    note: 'Leaving memory costs about a thousand memory reads.',
  },
  {
    id: 'dc',
    label: 'Same-datacentre round trip',
    ns: 500_000,
    kind: 'route',
    note: 'A call to another service in the same building.',
  },
  {
    id: 'seek',
    label: 'Spinning disk seek',
    ns: 10_000_000,
    kind: 'data',
    note: 'Why random reads moved off spinning disks entirely.',
  },
  {
    id: 'world',
    label: 'Cross-continent round trip',
    ns: 150_000_000,
    kind: 'edge',
    note: 'Mostly the speed of light. No engineering removes it.',
  },
];

/** Where the bars end: the slowest rung, in log10(ns). */
const LOG_MAX = Math.log10(150_000_000);

const WIDE = {
  width: 880,
  height: 470,
  rowHeight: 48,
  rowsTop: 102,
  nameX: 24,
  figureX: 408,
  barX: 428,
  barMax: 428,
  barHeight: 20,
  panelY: 396,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 800,
  rowHeight: 96,
  rowsTop: 108,
  nameX: 24,
  figureX: 536,
  barX: 24,
  barMax: 512,
  barHeight: 26,
  panelY: 700,
  scale: 1.45,
} as const;

export type LadderScale = 'real' | 'human';

export interface LatencyLadderProps extends StaticFrameProps {
  /**
   * Which column of figures to show. In presentation this is read directly,
   * so a composition can move it beat by beat; interactively it only seeds the
   * toggle.
   */
  scale?: LadderScale;
  /** Rung the panel describes. Same presentation/interactive split. */
  focus?: string;
  /** Page budget the panel divides by, in milliseconds. */
  budgetMs?: number;
}

/** Nanoseconds as the figure an engineer would quote. */
export function formatNanos(ns: number): string {
  if (ns < 1_000) return `${ns} ns`;
  if (ns < 1_000_000) return `${round(ns / 1_000)} \u00b5s`;
  if (ns < 1_000_000_000) return `${round(ns / 1_000_000)} ms`;
  return `${round(ns / 1_000_000_000)} s`;
}

const round = (n: number): string =>
  n < 10 ? n.toFixed(1).replace(/\.0$/, '') : String(Math.round(n));

/**
 * The same figure with one nanosecond stretched to one second — the conversion
 * that makes the ladder land, because a cross-continent round trip stops being
 * "150 ms" and becomes five years.
 */
export function formatHumanScale(ns: number): string {
  const unit = (value: number, name: string) =>
    `${round(value)} ${value === 1 ? name : `${name}s`}`;
  const seconds = ns; // 1 ns of machine time -> 1 s of human time
  if (seconds < 90) return unit(seconds, 'second');
  const minutes = seconds / 60;
  if (minutes < 90) return unit(minutes, 'minute');
  const hours = minutes / 60;
  if (hours < 48) return unit(hours, 'hour');
  const days = hours / 24;
  if (days < 730) return unit(days, 'day');
  return unit(days / 365, 'year');
}

/**
 * What a page budget buys, as a whole sentence. Composed here rather than at
 * the call site because the over-budget case is not a count, and reads as
 * nonsense when it is forced into one.
 */
export function fitsInBudget(ns: number, budgetMs: number, label: string): string {
  const count = Math.floor((budgetMs * 1_000_000) / ns);
  // Acronyms keep their capitals even when the rest of the label is lowered
  // into the middle of a sentence.
  const name = label
    .toLowerCase()
    .replace(/^l1\b/, 'L1')
    .replace(/^ssd\b/, 'SSD');
  if (count < 1) return `not even one ${name}`;
  return `${count.toLocaleString('en-GB')} \u00d7 ${name}`;
}

/**
 * The latency ladder: six operations, eight orders of magnitude, on a log scale
 * because a linear one would draw the first five rungs as a single pixel.
 *
 * The human-scale column is the teaching move. Nobody has an intuition for
 * 150 milliseconds, and everybody has one for five years.
 */
export function LatencyLadder({
  staticFrame,
  presentation = false,
  scale = 'real',
  focus = 'dc',
  budgetMs = 200,
}: LatencyLadderProps) {
  const palette = usePalette();
  const [scaleState, setScale] = useState<LadderScale>(scale);
  const [focusState, setFocus] = useState<string>(focus);
  const [budgetState, setBudget] = useState<number>(budgetMs);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 60,
    loop: false,
    settledFrame: 60,
    restartKey: change,
  });

  // A composition drives the beats through props and has no state between
  // frames; a reader drives them through the buttons.
  const activeScale = presentation ? scale : scaleState;
  const activeFocus = presentation ? focus : focusState;
  const activeBudget = presentation ? budgetMs : budgetState;

  const focused = LATENCY_RUNGS.find((rung) => rung.id === activeFocus) ?? LATENCY_RUNGS[3];

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const rowY = (i: number) => L.rowsTop + i * L.rowHeight;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="The latency ladder"
      >
        <Label
          x={L.nameX}
          y={compact ? 34 : 36}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {'How long each step takes'}
        </Label>
        <Label
          x={L.nameX}
          y={compact ? 68 : 62}
          size={fs(FONT.label)}
          color={palette.textMuted}
          anchor="start"
        >
          {activeScale === 'human'
            ? 'If one nanosecond were one second'
            : 'Rounded to the order of magnitude'}
        </Label>

        {LATENCY_RUNGS.map((rung, i) => {
          const y = rowY(i);
          const selected = rung.id === focused?.id;
          const colour = palette[rung.kind];
          const width = Math.max(10, (Math.log10(rung.ns) / LOG_MAX) * L.barMax);
          // Every row is drawn from the first frame; the focus moves, the set
          // does not assemble. D-029.
          const emphasis = heldEmphasis(frame, 0, selected ? 1 : 0.62, 1);
          const barY = compact ? y + 26 : y - L.barHeight / 2;

          return (
            <g
              key={rung.id}
              opacity={emphasis}
              onClick={
                presentation
                  ? undefined
                  : () => {
                      setFocus(rung.id);
                      setChange((n) => n + 1);
                    }
              }
              style={presentation ? undefined : { cursor: 'pointer' }}
            >
              {selected ? (
                <rect
                  x={L.nameX - 12}
                  y={compact ? y - 20 : y - L.rowHeight / 2 + 3}
                  width={L.width - (L.nameX - 12) * 2}
                  height={compact ? L.rowHeight - 12 : L.rowHeight - 6}
                  rx={8}
                  fill={withAlpha(colour, 0.1)}
                  stroke={withAlpha(colour, 0.55)}
                  strokeWidth={1.5}
                />
              ) : null}
              <Label
                x={L.nameX}
                y={compact ? y : y + 1}
                size={fs(FONT.label)}
                color={selected ? palette.text : palette.textMuted}
                anchor="start"
                weight={selected ? 600 : 500}
              >
                {rung.label}
              </Label>
              <text
                x={L.figureX}
                y={compact ? y + 1 : y + 5}
                textAnchor="end"
                fontSize={fs(FONT.label)}
                fontWeight={700}
                fill={selected ? colour : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {activeScale === 'human' ? formatHumanScale(rung.ns) : formatNanos(rung.ns)}
              </text>
              <rect
                x={L.barX}
                y={barY}
                width={width}
                height={L.barHeight}
                rx={4}
                fill={colour}
                fillOpacity={selected ? 0.95 : 0.6}
              />
            </g>
          );
        })}

        {/* Log scale, stated rather than implied: without this the bars look
            like a linear comparison and the whole point inverts. */}
        <Label
          x={L.barX}
          y={L.panelY - (compact ? 34 : 26)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Bar length is log scale \u2014 each 10x is a fixed step'}
        </Label>

        <g opacity={fadeIn(frame, 0, 1)}>
          <rect
            x={L.nameX - 12}
            y={L.panelY}
            width={L.width - (L.nameX - 12) * 2}
            height={compact ? 84 : 58}
            rx={8}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label
            x={L.nameX}
            y={L.panelY + (compact ? 28 : 23)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {`A ${activeBudget} ms budget buys`}
          </Label>
          <text
            x={L.nameX}
            y={L.panelY + (compact ? 62 : 46)}
            fontSize={fs(FONT.label)}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {fitsInBudget(focused?.ns ?? 1, activeBudget, focused?.label ?? '')}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="LatencyLadder"
      title="The latency ladder"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Figures rounded to the order of magnitude, not benchmarked. Hardware moves; the ratios between these rungs have survived every generation of it. Select a rung to divide a page budget by it."
      controls={
        <>
          <WidgetButton
            active={scaleState === 'real'}
            onClick={() => {
              setScale('real');
              setChange((n) => n + 1);
            }}
          >
            Real time
          </WidgetButton>
          <WidgetButton
            active={scaleState === 'human'}
            onClick={() => {
              setScale('human');
              setChange((n) => n + 1);
            }}
            title="One nanosecond stretched to one second"
          >
            If 1 ns were 1 s
          </WidgetButton>
          <WidgetButton
            active={budgetState === 200}
            onClick={() => {
              setBudget(200);
              setChange((n) => n + 1);
            }}
          >
            200 ms budget
          </WidgetButton>
          <WidgetButton
            active={budgetState === 1_000}
            onClick={() => {
              setBudget(1_000);
              setChange((n) => n + 1);
            }}
          >
            1 s budget
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
