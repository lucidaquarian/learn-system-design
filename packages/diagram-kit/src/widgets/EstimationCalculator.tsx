'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { countUp } from '../anim/helpers';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** Seconds in a day, which the lesson rounds to 10^5 and this does not. */
const SECONDS_PER_DAY = 86_400;

const WIDE = {
  width: 880,
  height: 470,
  leftX: 24,
  rightX: 452,
  rowsTop: 110,
  rowHeight: 44,
  verdictY: 380,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 860,
  leftX: 24,
  rightX: 24,
  rowsTop: 104,
  rowHeight: 48,
  verdictY: 690,
  scale: 1.4,
} as const;

export interface EstimationInputs {
  /** Daily active users. */
  dau: number;
  writesPerUser: number;
  readsPerUser: number;
  /** Bytes stored per write. */
  bytesPerWrite: number;
  /** Peak-to-average ratio applied to the per-second figures. */
  peak: number;
  replication: number;
}

export const DEFAULT_ESTIMATE: EstimationInputs = {
  dau: 10_000_000,
  writesPerUser: 2,
  readsPerUser: 20,
  bytesPerWrite: 1_000,
  peak: 5,
  replication: 3,
};

export interface EstimationCalculatorProps extends StaticFrameProps {
  /**
   * Overrides for the worked example. Read directly in presentation so a
   * composition can move one input per beat; interactively they seed the
   * buttons.
   */
  inputs?: Partial<EstimationInputs>;
}

export interface Estimate {
  writesPerDay: number;
  readsPerDay: number;
  writesPerSecond: number;
  readsPerSecond: number;
  peakWrites: number;
  peakReads: number;
  bytesPerDay: number;
  storagePerYear: number;
}

/** The whole calculation, in the order the lesson does it by hand. */
export function estimate(input: EstimationInputs): Estimate {
  const writesPerDay = input.dau * input.writesPerUser;
  const readsPerDay = input.dau * input.readsPerUser;
  const writesPerSecond = writesPerDay / SECONDS_PER_DAY;
  const readsPerSecond = readsPerDay / SECONDS_PER_DAY;
  const bytesPerDay = writesPerDay * input.bytesPerWrite;
  return {
    writesPerDay,
    readsPerDay,
    writesPerSecond,
    readsPerSecond,
    peakWrites: writesPerSecond * input.peak,
    peakReads: readsPerSecond * input.peak,
    bytesPerDay,
    storagePerYear: bytesPerDay * 365 * input.replication,
  };
}

/** Decimal bytes, because storage vendors and capacity plans both use them. */
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1_000 && unit < units.length - 1) {
    value /= 1_000;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : String(Math.round(value))} ${units[unit]}`;
}

const compact = (n: number): string => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}bn`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0)}M`;
  if (n >= 1_000) return `${n < 10_000 ? (n / 1_000).toFixed(1) : Math.round(n / 1_000)}k`;
  return String(Math.round(n));
};

/**
 * What the number means for the shape of the system. Deliberately banded
 * rather than precise: the whole argument of the lesson is that an estimate
 * decides which band you are in and nothing finer.
 */
export function writeVerdict(peakWrites: number): string {
  if (peakWrites < 1_000) return 'One machine handles this rate';
  if (peakWrites < 10_000) return 'One machine, or a small fleet';
  if (peakWrites < 100_000) return 'The write path must partition';
  return 'Partitioning is the design';
}

export function storageVerdict(bytesPerYear: number): string {
  if (bytesPerYear < 1e12) return 'A year fits on one disk';
  if (bytesPerYear < 5e13) return 'A handful of machines, growing';
  if (bytesPerYear < 1e15) return 'Dozens of machines, and tiering';
  return 'Petabyte scale: layout is the design';
}

const DAU_CHOICES = [1_000_000, 10_000_000, 100_000_000] as const;
const SIZE_CHOICES = [1_000, 100_000, 1_000_000] as const;
const PEAK_CHOICES = [2, 5, 10] as const;

/**
 * A back-of-envelope estimate with every step visible, so the arithmetic is
 * the content rather than the answer.
 *
 * The tags under each headline are the part worth staying for: they say which
 * inputs that figure moves with, which is how you know whether an assumption
 * you are unsure of matters.
 */
export function EstimationCalculator({
  staticFrame,
  presentation = false,
  inputs,
}: EstimationCalculatorProps) {
  const palette = usePalette();
  const [state, setState] = useState<EstimationInputs>({ ...DEFAULT_ESTIMATE, ...inputs });
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 40,
    loop: false,
    settledFrame: 40,
    restartKey: change,
  });

  const active: EstimationInputs = presentation ? { ...DEFAULT_ESTIMATE, ...inputs } : state;
  const result = estimate(active);

  const set = (patch: Partial<EstimationInputs>) => {
    setState((current) => ({ ...current, ...patch }));
    setChange((n) => n + 1);
  };

  const drawing = ({ compact: narrow }: WidgetLayout) => {
    const L = narrow ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    const assumptions: [string, string][] = [
      ['Daily active users', compact(active.dau)],
      ['Writes per user per day', String(active.writesPerUser)],
      ['Reads per user per day', String(active.readsPerUser)],
      ['Bytes per write', formatBytes(active.bytesPerWrite)],
      ['Peak-to-average ratio', `${active.peak}x`],
      ['Replication factor', `${active.replication}x`],
    ];

    // Counting up from zero is the one animation here, and it only runs when
    // the reader changes an input.
    const shown = (target: number) => countUp(frame, 0, 24, target);

    const headlines: { label: string; value: string; working: string; movesWith: string }[] = [
      {
        label: 'Peak writes per second',
        value: compact(shown(result.peakWrites)),
        working: `${compact(result.writesPerDay)} / 86,400 x ${active.peak}`,
        movesWith: 'users, writes per user, peak',
      },
      {
        label: 'Peak reads per second',
        value: compact(shown(result.peakReads)),
        working: `${compact(result.readsPerDay)} / 86,400 x ${active.peak}`,
        movesWith: 'users, reads per user, peak',
      },
      {
        label: 'Stored after one year',
        value: formatBytes(shown(result.storagePerYear)),
        working: `${formatBytes(result.bytesPerDay)}/day x 365 x ${active.replication}`,
        movesWith: 'users, writes, bytes, replication',
      },
    ];

    const headlineTop = narrow ? L.rowsTop + 6 * L.rowHeight + 34 : L.rowsTop;
    const headlineStep = narrow ? 92 : 88;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="A back-of-envelope estimate"
      >
        <Label
          x={L.leftX}
          y={narrow ? 32 : 36}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {'Assumptions, then arithmetic'}
        </Label>
        <Label
          x={L.leftX}
          y={narrow ? 64 : 64}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Stated first, so a wrong answer can be traced to a wrong assumption'}
        </Label>

        {assumptions.map(([name, value], i) => {
          const y = L.rowsTop + i * L.rowHeight;
          return (
            <g key={name}>
              <Label
                x={L.leftX}
                y={y}
                size={fs(FONT.label)}
                color={palette.textMuted}
                anchor="start"
              >
                {name}
              </Label>
              <text
                x={L.leftX + (narrow ? 512 : 376)}
                y={y + 4}
                textAnchor="end"
                fontSize={fs(FONT.label)}
                fontWeight={700}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {value}
              </text>
              <line
                x1={L.leftX}
                y1={y + 14}
                x2={L.leftX + (narrow ? 512 : 376)}
                y2={y + 14}
                stroke={palette.border}
                strokeWidth={1}
              />
            </g>
          );
        })}

        {headlines.map((headline, i) => {
          const y = headlineTop + i * headlineStep;
          const colour = i === 2 ? palette.data : palette.compute;
          return (
            <g key={headline.label}>
              <rect
                x={L.rightX - 10}
                y={y - 24}
                width={narrow ? 522 : 414}
                height={headlineStep - 12}
                rx={8}
                fill={withAlpha(colour, 0.08)}
                stroke={withAlpha(colour, 0.4)}
                strokeWidth={1.5}
              />
              <Label
                x={L.rightX}
                y={y - 4}
                size={fs(FONT.sublabel)}
                color={palette.textMuted}
                anchor="start"
              >
                {headline.label}
              </Label>
              <text
                x={L.rightX}
                y={y + 32}
                fontSize={fs(34)}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {headline.value}
              </text>
              <text
                x={L.rightX + (narrow ? 502 : 394)}
                y={y + 10}
                textAnchor="end"
                fontSize={fs(FONT.sublabel)}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {headline.working}
              </text>
              <Label
                x={L.rightX + (narrow ? 502 : 394)}
                y={y + 38}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="end"
              >
                {`moves with: ${headline.movesWith}`}
              </Label>
            </g>
          );
        })}

        <g>
          <rect
            x={L.leftX - 10}
            y={L.verdictY}
            width={L.width - (L.leftX - 10) * 2}
            height={narrow ? 150 : 64}
            rx={8}
            fill={palette.surface}
            stroke={palette.accent}
            strokeWidth={1.5}
          />
          {/* Side by side on the wide layout, stacked when narrow: two
              verdicts on one line of a full-width strip left it half empty. */}
          <Label
            x={L.leftX + 4}
            y={L.verdictY + (narrow ? 34 : 26)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {'requests'}
          </Label>
          <Label
            x={L.leftX + 4}
            y={L.verdictY + (narrow ? 60 : 50)}
            size={fs(FONT.label)}
            color={palette.text}
            anchor="start"
          >
            {writeVerdict(result.peakWrites)}
          </Label>
          <Label
            x={narrow ? L.leftX + 4 : L.width / 2 + 24}
            y={L.verdictY + (narrow ? 96 : 26)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {'storage'}
          </Label>
          <Label
            x={narrow ? L.leftX + 4 : L.width / 2 + 24}
            y={L.verdictY + (narrow ? 122 : 50)}
            size={fs(FONT.label)}
            color={palette.text}
            anchor="start"
          >
            {storageVerdict(result.storagePerYear)}
          </Label>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="EstimationCalculator"
      title="A back-of-envelope estimate"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Change one assumption at a time and watch which headline moves. The figures are deliberately round: the estimate decides which band the system is in, not what to order."
      controls={
        <>
          {DAU_CHOICES.map((value) => (
            <WidgetButton
              key={`dau-${value}`}
              active={state.dau === value}
              onClick={() => set({ dau: value })}
            >
              {`${compact(value)} users`}
            </WidgetButton>
          ))}
          {SIZE_CHOICES.map((value) => (
            <WidgetButton
              key={`size-${value}`}
              active={state.bytesPerWrite === value}
              onClick={() => set({ bytesPerWrite: value })}
            >
              {formatBytes(value)}
            </WidgetButton>
          ))}
          {PEAK_CHOICES.map((value) => (
            <WidgetButton
              key={`peak-${value}`}
              active={state.peak === value}
              onClick={() => set({ peak: value })}
            >
              {`${value}x peak`}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
