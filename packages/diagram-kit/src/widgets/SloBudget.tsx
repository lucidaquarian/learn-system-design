'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { clamp01 } from '../anim/interpolate';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

const MINUTES = { year: 525_600, month: 43_200, week: 10_080 } as const;

/** An incident long enough to be a real one, used to price the budget. */
const INCIDENT_MINUTES = 20;

export interface AvailabilityTarget {
  id: string;
  label: string;
  value: number;
}

export const AVAILABILITY_TARGETS: readonly AvailabilityTarget[] = [
  { id: 'two', label: '99%', value: 0.99 },
  { id: 'three', label: '99.9%', value: 0.999 },
  { id: 'three-five', label: '99.95%', value: 0.9995 },
  { id: 'four', label: '99.99%', value: 0.9999 },
  { id: 'five', label: '99.999%', value: 0.99999 },
];

const SERIES_CHOICES = [1, 3, 5] as const;

const WIDE = {
  width: 880,
  height: 470,
  pad: 24,
  statY: 92,
  statH: 100,
  compY: 212,
  compH: 108,
  budgetY: 344,
  budgetH: 100,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 900,
  pad: 24,
  statY: 96,
  statH: 86,
  compY: 390,
  compH: 100,
  budgetY: 620,
  budgetH: 120,
  scale: 1.4,
} as const;

export interface SloBudgetProps extends StaticFrameProps {
  /** Target to show. Read directly in presentation; seeds the buttons otherwise. */
  target?: string;
  /** How many of that component sit in series on the request path. */
  series?: number;
}

/** Minutes of downtime as the unit someone would actually quote. */
export function formatDowntime(minutes: number): string {
  if (minutes < 1) return `${(minutes * 60).toFixed(1)} seconds`;
  if (minutes < 90) return `${minutes < 10 ? minutes.toFixed(1) : Math.round(minutes)} minutes`;
  const hours = minutes / 60;
  if (hours < 48) return `${hours < 10 ? hours.toFixed(1) : Math.round(hours)} hours`;
  return `${(hours / 24).toFixed(1)} days`;
}

/** Availability as the number of nines people say out loud. */
export function formatAvailability(a: number): string {
  const percent = a * 100;
  if (percent >= 99.9999) return '99.9999%';
  const digits = percent >= 99.99 ? 4 : percent >= 99.9 ? 3 : 2;
  // Trailing zeros read as false precision: 99.9900% is 99.99%.
  const fixed = percent
    .toFixed(digits)
    .replace(/(\.\d*?)0+$/, '$1')
    .replace(/\.$/, '');
  return `${fixed}%`;
}

/** Independent components all on the request path: every one has to be up. */
export const seriesAvailability = (a: number, n: number): number => a ** n;

/** Two of the same component, either of which can serve: both have to be down. */
export const parallelAvailability = (a: number, n = 2): number => 1 - (1 - a) ** n;

/**
 * What an availability target costs, in the three units that make it concrete:
 * minutes of downtime, what happens when components are chained, and how much
 * of a month's budget one ordinary incident consumes.
 *
 * The parallel figure carries its caveat in the drawing on purpose. It assumes
 * independent failure, which replicas in one rack, behind one config store, on
 * one deploy pipeline are not.
 */
export function SloBudget({
  staticFrame,
  presentation = false,
  target = 'three',
  series = 5,
}: SloBudgetProps) {
  const palette = usePalette();
  const [targetState, setTarget] = useState(target);
  const [seriesState, setSeries] = useState(series);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 40,
    loop: false,
    settledFrame: 40,
    restartKey: change,
  });

  const activeTargetId = presentation ? target : targetState;
  const activeSeries = presentation ? series : seriesState;
  const chosen =
    AVAILABILITY_TARGETS.find((t) => t.id === activeTargetId) ?? AVAILABILITY_TARGETS[1];
  const a = chosen?.value ?? 0.999;

  const budgetMinutes = (1 - a) * MINUTES.month;
  const consumed = clamp01(INCIDENT_MINUTES / budgetMinutes);
  const overBudget = INCIDENT_MINUTES > budgetMinutes;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;

    /** One figure in a bordered box: the only layout this widget uses. */
    const card = (
      key: string,
      x: number,
      y: number,
      w: number,
      h: number,
      title: string,
      value: string,
      note: string,
      colour: string,
    ) => (
      <g key={key}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={8}
          fill={withAlpha(colour, 0.08)}
          stroke={withAlpha(colour, 0.45)}
          strokeWidth={1.5}
        />
        <Label
          x={x + 14}
          y={y + fs(22)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {title}
        </Label>
        <text
          x={x + 14}
          y={y + fs(56)}
          fontSize={fs(30)}
          fontWeight={700}
          fill={colour}
          style={{ fontFamily: MONO_STACK }}
        >
          {value}
        </text>
        <Label
          x={x + 14}
          y={y + h - fs(14)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {note}
        </Label>
      </g>
    );

    const statW = compact ? inner : (inner - 32) / 3;
    const statX = (i: number) => (compact ? L.pad : L.pad + i * (statW + 16));
    const statY = (i: number) => (compact ? L.statY + i * (L.statH + 12) : L.statY);

    const compW = compact ? inner : (inner - 24) / 2;
    const compX = (i: number) => (compact ? L.pad : L.pad + i * (compW + 24));
    const compY = (i: number) => (compact ? L.compY + i * (L.compH + 12) : L.compY);

    const chained = seriesAvailability(a, activeSeries);
    const paired = parallelAvailability(a);

    // The bar grows from zero only when the reader changes a control.
    const grown = progress(frame, 0, 24, easeOutCubic);
    const barX = L.pad + 14;
    const barW = inner - 28;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="What an availability target costs"
      >
        <Label
          x={L.pad}
          y={compact ? 34 : 36}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {`A ${chosen?.label ?? ''} target, priced`}
        </Label>
        <Label
          x={L.pad}
          y={compact ? 66 : 64}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Downtime allowed, before anything is chained to anything'}
        </Label>

        {card(
          'year',
          statX(0),
          statY(0),
          statW,
          L.statH,
          'Per year',
          formatDowntime((1 - a) * MINUTES.year),
          'all outages, planned included',
          palette.accent,
        )}
        {card(
          'month',
          statX(1),
          statY(1),
          statW,
          L.statH,
          'Per month',
          formatDowntime((1 - a) * MINUTES.month),
          'the window most teams report on',
          palette.accent,
        )}
        {card(
          'week',
          statX(2),
          statY(2),
          statW,
          L.statH,
          'Per week',
          formatDowntime((1 - a) * MINUTES.week),
          'one bad deploy can be all of it',
          palette.accent,
        )}

        {card(
          'series',
          compX(0),
          compY(0),
          compW,
          L.compH,
          `${activeSeries} on the request path, in series`,
          formatAvailability(chained),
          `${formatDowntime((1 - chained) * MINUTES.year)} a year \u2014 every one must be up`,
          palette.danger,
        )}
        {card(
          'parallel',
          compX(1),
          compY(1),
          compW,
          L.compH,
          'Two in parallel, either will do',
          formatAvailability(paired),
          `${formatDowntime((1 - paired) * MINUTES.year)} a year, if failures are independent`,
          palette.ok,
        )}

        <g>
          <rect
            x={L.pad}
            y={L.budgetY}
            width={inner}
            height={L.budgetH}
            rx={8}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label
            x={barX}
            y={L.budgetY + fs(24)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {`One ${INCIDENT_MINUTES}-minute incident against this month's budget of ${formatDowntime(budgetMinutes)}`}
          </Label>
          <rect
            x={barX}
            y={L.budgetY + fs(38)}
            width={barW}
            height={fs(22)}
            rx={4}
            fill={palette.surfaceAlt}
            stroke={palette.border}
            strokeWidth={1}
          />
          <rect
            x={barX}
            y={L.budgetY + fs(38)}
            width={Math.max(2, barW * consumed * grown)}
            height={fs(22)}
            rx={4}
            fill={overBudget ? palette.danger : palette.warn}
            fillOpacity={0.9}
          />
          <text
            x={barX}
            y={L.budgetY + L.budgetH - fs(14)}
            fontSize={fs(FONT.label)}
            fontWeight={700}
            fill={overBudget ? palette.danger : palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {overBudget
              ? `over budget by ${formatDowntime(INCIDENT_MINUTES - budgetMinutes)}`
              : `${Math.round(consumed * 100)}% of the month's budget, in one incident`}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="SloBudget"
      title="What an availability target costs"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Downtime figures assume a 365-day year and a 30-day month. The parallel figure assumes the two copies fail independently, which replicas in one rack, behind one config store, on one deploy pipeline are not."
      controls={
        <>
          {AVAILABILITY_TARGETS.map((t) => (
            <WidgetButton
              key={t.id}
              active={targetState === t.id}
              onClick={() => {
                setTarget(t.id);
                setChange((n) => n + 1);
              }}
            >
              {t.label}
            </WidgetButton>
          ))}
          {SERIES_CHOICES.map((n) => (
            <WidgetButton
              key={`series-${n}`}
              active={seriesState === n}
              onClick={() => {
                setSeries(n);
                setChange((c) => c + 1);
              }}
              title="How many of these sit on the request path, one after another"
            >
              {`${n} in series`}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
