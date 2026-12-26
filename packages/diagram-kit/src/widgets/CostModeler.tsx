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

/*
 * Every exported name here is prefixed `costModel`/`COST_MODEL` on purpose: the
 * widgets barrel re-exports every file with `export *`, so a generic name like
 * `PRICING` or `formatMoney` collides with another widget's at build time.
 */

/** Hours in a 30.4-day month, which is what a monthly bill is actually metered over. */
const HOURS_PER_MONTH = 730;
const SECONDS_PER_MONTH = 2_592_000;

/**
 * Unit prices, in US dollars. These are illustrative figures of the right order
 * of magnitude rather than any provider's current list price — the point of the
 * widget is that the prices are *visible and arguable*, so they are drawn on
 * screen next to the result instead of being buried in the arithmetic.
 */
export interface CostModelPrices {
  /** Dollars per vCPU-hour of provisioned compute. */
  vcpuHour: number;
  /** Dollars per GB leaving the provider's network for the internet. */
  egressGb: number;
  /** Dollars per GB crossing an availability-zone boundary inside the region. */
  crossZoneGb: number;
  /** Dollars per GB-month of replicated primary storage. */
  storageGbMonth: number;
  /** Dollars per GB of logs and metrics ingested. */
  telemetryGb: number;
}

export type CostModelCommitment = 'on-demand' | 'committed' | 'spot';

export interface CostModelCommitmentTerms {
  id: CostModelCommitment;
  label: string;
  /** Multiplier applied to the on-demand vCPU-hour price. */
  computeFactor: number;
  /** The flexibility the discount costs, stated as plainly as the discount. */
  flexibility: string;
}

export const COST_MODEL_COMMITMENTS: readonly CostModelCommitmentTerms[] = [
  {
    id: 'on-demand',
    label: 'On demand',
    computeFactor: 1,
    flexibility: 'Nothing committed. Every hour can be given back.',
  },
  {
    id: 'committed',
    label: '1-year committed',
    computeFactor: 0.62,
    flexibility: 'Billed for a year whether the capacity is used or not.',
  },
  {
    id: 'spot',
    label: 'Spot-heavy',
    computeFactor: 0.35,
    flexibility: 'Capacity can be reclaimed at 30 seconds to two minutes of notice.',
  },
];

export const COST_MODEL_BASE_PRICES: CostModelPrices = {
  vcpuHour: 0.04,
  egressGb: 0.09,
  crossZoneGb: 0.01,
  storageGbMonth: 0.08,
  telemetryGb: 0.5,
};

export interface CostModelInputs {
  /** Requests served per month. */
  requestsPerMonth: number;
  /** Bytes of response body sent to the client, averaged. */
  responseBytes: number;
  /** Bytes of logs and metrics emitted per request. */
  telemetryBytesPerRequest: number;
  /** Requests one vCPU can serve per second. */
  requestsPerVcpuSecond: number;
  /** Average utilisation of the provisioned fleet across the month. */
  utilisation: number;
  /** Primary data held, in GB, before replication. */
  storedGb: number;
  replication: number;
  /** GB of cross-zone traffic generated per GB sent to the client. */
  crossZonePerEgressGb: number;
  commitment: CostModelCommitment;
}

export const COST_MODEL_DEFAULTS: CostModelInputs = {
  requestsPerMonth: 200_000_000,
  responseBytes: 60_000,
  telemetryBytesPerRequest: 2_000,
  requestsPerVcpuSecond: 20,
  utilisation: 0.35,
  storedGb: 50_000,
  replication: 3,
  crossZonePerEgressGb: 2,
  commitment: 'on-demand',
};

/** One line of the bill, with the arithmetic that produced it. */
export interface CostModelLine {
  id: 'compute-used' | 'compute-idle' | 'egress' | 'storage' | 'cross-zone' | 'telemetry';
  label: string;
  dollars: number;
  /** The sum, short enough to sit at the end of a bar. 30 characters is the ceiling. */
  working: string;
  /** What to do about it when it is the biggest line. */
  advice: string;
}

export interface CostModelResult {
  lines: CostModelLine[];
  total: number;
  /** Dollars per thousand requests served. */
  perThousand: number;
  egressGb: number;
  provisionedVcpu: number;
  usedVcpu: number;
  prices: CostModelPrices;
  terms: CostModelCommitmentTerms;
}

const gb = (bytes: number) => bytes / 1_000_000_000;

/**
 * The whole bill, built from unit economics in the order the lesson builds it:
 * a rate, a unit price, and a multiplication anyone can check.
 */
export function costModel(input: CostModelInputs): CostModelResult {
  const terms =
    COST_MODEL_COMMITMENTS.find((c) => c.id === input.commitment) ??
    (COST_MODEL_COMMITMENTS[0] as CostModelCommitmentTerms);
  const prices: CostModelPrices = {
    ...COST_MODEL_BASE_PRICES,
    vcpuHour: COST_MODEL_BASE_PRICES.vcpuHour * terms.computeFactor,
  };

  const averageRps = input.requestsPerMonth / SECONDS_PER_MONTH;
  const usedVcpu = averageRps / input.requestsPerVcpuSecond;
  const provisionedVcpu = usedVcpu / input.utilisation;
  const computeTotal = provisionedVcpu * HOURS_PER_MONTH * prices.vcpuHour;
  const computeUsed = computeTotal * input.utilisation;

  const egressGb = gb(input.requestsPerMonth * input.responseBytes);
  const crossZoneGb = egressGb * input.crossZonePerEgressGb;
  const replicatedGb = input.storedGb * input.replication;
  const telemetryGb = gb(input.requestsPerMonth * input.telemetryBytesPerRequest);

  const lines: CostModelLine[] = [
    {
      id: 'compute-used',
      label: 'Compute, serving requests',
      dollars: computeUsed,
      working: `${usedVcpu.toFixed(1)} vCPU x 730 h`,
      advice: 'A committed-use discount reduces this one.',
    },
    {
      id: 'compute-idle',
      label: 'Compute, idle headroom',
      dollars: computeTotal - computeUsed,
      working: `${(provisionedVcpu - usedVcpu).toFixed(1)} vCPU x 730 h`,
      advice: 'Raise utilisation before buying a discount.',
    },
    {
      id: 'egress',
      label: 'Egress to the internet',
      dollars: egressGb * prices.egressGb,
      working: `${costModelUnits(egressGb)} GB x $0.09`,
      advice: 'Compress, or cache it at the edge.',
    },
    {
      id: 'storage',
      label: 'Storage, after replication',
      dollars: replicatedGb * prices.storageGbMonth,
      working: `${costModelUnits(replicatedGb)} GB x $0.08`,
      advice: 'Tier or expire data before buying disk.',
    },
    {
      id: 'cross-zone',
      label: 'Cross-zone traffic',
      dollars: crossZoneGb * prices.crossZoneGb,
      working: `${costModelUnits(crossZoneGb)} GB x $0.01`,
      advice: 'Keep chatty calls inside one zone.',
    },
    {
      id: 'telemetry',
      label: 'Logs and metrics',
      dollars: telemetryGb * prices.telemetryGb,
      working: `${costModelUnits(telemetryGb)} GB x $0.50`,
      advice: 'Sample the logs nobody ever queries.',
    },
  ];

  const total = lines.reduce((sum, line) => sum + line.dollars, 0);
  return {
    lines,
    total,
    perThousand: total / (input.requestsPerMonth / 1_000),
    egressGb,
    provisionedVcpu,
    usedVcpu,
    prices,
    terms,
  };
}

/** Thousands separators, no unit — the unit is always stated beside it. */
export function costModelUnits(value: number): string {
  if (value >= 1_000) return Math.round(value).toLocaleString('en-GB');
  if (value >= 10) return value.toFixed(0);
  return value.toFixed(1);
}

/** Dollars, rounded the way a monthly bill is read rather than to the cent. */
export function costModelMoney(dollars: number): string {
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(2)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(1)}k`;
  return `$${Math.round(dollars)}`;
}

/** The biggest line, which is the only part of the model worth acting on first. */
export function costModelDominant(result: CostModelResult): CostModelLine {
  return result.lines.reduce((worst, line) => (line.dollars > worst.dollars ? line : worst));
}

const COST_MODEL_WIDE = {
  width: 880,
  height: 470,
  priceX: 24,
  barsX: 332,
  barsWidth: 524,
  /** Where the arithmetic for a bar sits, as an offset from `barsX`. */
  workingX: 206,
  rowsTop: 108,
  rowHeight: 38,
  barTop: 112,
  barStep: 44,
  barHeight: 13,
  verdictY: 380,
  verdictHeight: 66,
  scale: 1,
} as const;

const COST_MODEL_COMPACT = {
  width: 560,
  height: 900,
  priceX: 24,
  barsX: 24,
  barsWidth: 512,
  workingX: 272,
  rowsTop: 104,
  rowHeight: 44,
  barTop: 404,
  barStep: 58,
  barHeight: 18,
  verdictY: 758,
  verdictHeight: 128,
  scale: 1.4,
} as const;

const REQUEST_CHOICES = [10_000_000, 200_000_000, 2_000_000_000] as const;
const RESPONSE_CHOICES = [4_000, 60_000, 800_000] as const;
const STORAGE_CHOICES = [2_000, 50_000, 500_000] as const;
const UTILISATION_CHOICES = [0.15, 0.35, 0.7] as const;

const requestLabel = (n: number) =>
  n >= 1_000_000_000 ? `${n / 1_000_000_000}bn req` : `${n / 1_000_000}M req`;
const sizeLabel = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000} MB` : `${n / 1_000} KB`);
const storageLabel = (n: number) => `${n / 1_000} TB`;

export interface CostModelerProps extends StaticFrameProps {
  /** Overrides for the worked example, so a composition can move one input per beat. */
  inputs?: Partial<CostModelInputs>;
}

/**
 * A monthly infrastructure bill built from unit economics, with every price and
 * every multiplication on screen.
 *
 * Two things are deliberate. The bars are sorted by size, because the only
 * useful first question about a bill is which line is biggest. And compute is
 * split into the part that served requests and the part that sat idle, because
 * the idle part is invisible on a real invoice — it arrives as one compute
 * charge — and is routinely the largest thing a team can actually change.
 */
export function CostModeler({ staticFrame, presentation = false, inputs }: CostModelerProps) {
  const palette = usePalette();
  const [state, setState] = useState<CostModelInputs>({ ...COST_MODEL_DEFAULTS, ...inputs });
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 30,
    loop: false,
    settledFrame: 30,
    restartKey: change,
  });

  const active: CostModelInputs = presentation ? { ...COST_MODEL_DEFAULTS, ...inputs } : state;
  const result = costModel(active);
  const dominant = costModelDominant(result);

  const set = (patch: Partial<CostModelInputs>) => {
    setState((current) => ({ ...current, ...patch }));
    setChange((n) => n + 1);
  };

  const colourFor = (id: CostModelLine['id']): string => {
    switch (id) {
      case 'compute-used':
        return palette.compute;
      case 'compute-idle':
        return palette.danger;
      case 'egress':
        return palette.edge;
      case 'storage':
        return palette.data;
      case 'cross-zone':
        return palette.route;
      default:
        return palette.textMuted;
    }
  };

  const drawing = ({ compact: narrow }: WidgetLayout) => {
    const L = narrow ? COST_MODEL_COMPACT : COST_MODEL_WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    const assumptions: [string, string][] = [
      ['Requests per month', requestLabel(active.requestsPerMonth)],
      ['Average response body', sizeLabel(active.responseBytes)],
      ['Requests per vCPU-second', String(active.requestsPerVcpuSecond)],
      ['Average fleet utilisation', `${Math.round(active.utilisation * 100)}%`],
      ['Stored data x replication', `${storageLabel(active.storedGb)} x ${active.replication}`],
      ['Cross-zone per GB served', `${active.crossZonePerEgressGb} GB`],
    ];

    // Sorted largest first: the only useful first question about a bill is
    // which line is the biggest one.
    const ordered = [...result.lines].sort((a, b) => b.dollars - a.dollars);
    const widest = ordered[0]?.dollars ?? 1;
    const grown = Math.min(1, countUp(frame, 0, 20, 1));

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="A monthly infrastructure bill, built from unit prices"
      >
        <Label
          x={L.priceX}
          y={narrow ? 32 : 36}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {'Which line is biggest, and why'}
        </Label>
        <Label
          x={L.priceX}
          y={narrow ? 62 : 64}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Illustrative prices, shown so that every one of them can be argued with'}
        </Label>

        {assumptions.map(([name, value], i) => {
          const y = L.rowsTop + i * L.rowHeight;
          const right = L.priceX + (narrow ? 512 : 284);
          return (
            <g key={name}>
              <Label
                x={L.priceX}
                y={y}
                size={fs(FONT.sublabel)}
                color={palette.textMuted}
                anchor="start"
              >
                {name}
              </Label>
              <text
                x={right}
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
                x1={L.priceX}
                y1={y + 14}
                x2={right}
                y2={y + 14}
                stroke={palette.border}
                strokeWidth={1}
              />
            </g>
          );
        })}

        {!narrow ? (
          <g>
            <Label
              x={L.priceX}
              y={L.rowsTop + 6 * L.rowHeight + 6}
              size={fs(FONT.sublabel)}
              color={palette.textMuted}
              anchor="start"
            >
              {`${result.terms.label}: $${result.prices.vcpuHour.toFixed(3)} per vCPU-hour`}
            </Label>
            {/* 44 characters at 11px is the ceiling before the bar column. */}
            <Label
              x={L.priceX}
              y={L.rowsTop + 6 * L.rowHeight + 28}
              size={fs(FONT.small)}
              color={active.commitment === 'on-demand' ? palette.textMuted : palette.warn}
              anchor="start"
            >
              {result.terms.flexibility}
            </Label>
          </g>
        ) : null}

        {ordered.map((line, i) => {
          const y = L.barTop + i * L.barStep;
          const colour = colourFor(line.id);
          const full = (line.dollars / widest) * L.barsWidth;
          return (
            <g key={line.id}>
              {/* 26 characters is the ceiling before the arithmetic column. */}
              <Label
                x={L.barsX}
                y={y}
                size={fs(FONT.sublabel)}
                color={i === 0 ? palette.text : palette.textMuted}
                anchor="start"
              >
                {line.label}
              </Label>
              {/* The sum sits on the label's line rather than under the bar:
                  below it, it crowded the next row's label. */}
              <text
                x={L.barsX + L.workingX}
                y={y + 4}
                fontSize={fs(FONT.small)}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {line.working}
              </text>
              <text
                x={L.barsX + L.barsWidth}
                y={y + 4}
                textAnchor="end"
                fontSize={fs(FONT.label)}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${costModelMoney(line.dollars)} / mo`}
              </text>
              {/* The track is drawn whole so the row is never an empty strip. */}
              <rect
                x={L.barsX}
                y={y + 13}
                width={L.barsWidth}
                height={L.barHeight}
                rx={3}
                fill="none"
                stroke={palette.border}
                strokeWidth={1}
              />
              <rect
                x={L.barsX}
                y={y + 13}
                width={Math.max(2, full * grown)}
                height={L.barHeight}
                rx={3}
                fill={withAlpha(colour, 0.85)}
              />
            </g>
          );
        })}

        {/*
         * Three readings, each a muted label over a figure. They sit in their
         * own columns rather than on one line: a single row of total, rate and
         * advice ran the advice straight through the total as soon as the
         * dominant line changed.
         */}
        <g>
          <rect
            x={L.priceX - 10}
            y={L.verdictY}
            width={L.width - (L.priceX - 10) * 2}
            height={L.verdictHeight}
            rx={8}
            fill={palette.surface}
            stroke={palette.accent}
            strokeWidth={1.5}
          />
          {(
            [
              ['monthly total', costModelMoney(result.total), palette.text],
              ['per 1,000 requests', `$${result.perThousand.toFixed(3)}`, palette.text],
            ] as const
          ).map(([caption, value, tone], i) => (
            <g key={caption}>
              <Label
                x={L.priceX + 4 + i * (narrow ? 250 : 206)}
                y={L.verdictY + 22}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="start"
              >
                {caption}
              </Label>
              <text
                x={L.priceX + 4 + i * (narrow ? 250 : 206)}
                y={L.verdictY + (narrow ? 60 : 54)}
                fontSize={fs(26)}
                fontWeight={700}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {value}
              </text>
            </g>
          ))}
          <Label
            x={narrow ? L.priceX + 4 : L.width - L.priceX - 4}
            y={L.verdictY + (narrow ? 88 : 22)}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor={narrow ? 'start' : 'end'}
          >
            {`biggest line: ${Math.round((dominant.dollars / result.total) * 100)}% of the bill`}
          </Label>
          {/* 43 characters at 15px is the ceiling before the second column. */}
          <Label
            x={narrow ? L.priceX + 4 : L.width - L.priceX - 4}
            y={L.verdictY + (narrow ? 112 : 50)}
            size={fs(FONT.label)}
            color={palette.text}
            anchor={narrow ? 'start' : 'end'}
          >
            {dominant.advice}
          </Label>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CostModeler"
      title="A monthly infrastructure bill, built from unit prices"
      presentation={presentation}
      ratio={COST_MODEL_WIDE.width / COST_MODEL_WIDE.height}
      compactRatio={COST_MODEL_COMPACT.width / COST_MODEL_COMPACT.height}
      caption="Change the assumptions and watch the order of the bars change. Which line is biggest is a property of the workload, not of the provider: an 800 KB response makes this a bandwidth bill, and 2 TB stored with 4 KB responses at 15% utilisation makes it a bill for capacity nobody used."
      controls={
        <>
          {REQUEST_CHOICES.map((value) => (
            <WidgetButton
              key={`req-${value}`}
              active={state.requestsPerMonth === value}
              onClick={() => set({ requestsPerMonth: value })}
            >
              {requestLabel(value)}
            </WidgetButton>
          ))}
          {RESPONSE_CHOICES.map((value) => (
            <WidgetButton
              key={`size-${value}`}
              active={state.responseBytes === value}
              onClick={() => set({ responseBytes: value })}
            >
              {sizeLabel(value)}
            </WidgetButton>
          ))}
          {STORAGE_CHOICES.map((value) => (
            <WidgetButton
              key={`store-${value}`}
              active={state.storedGb === value}
              onClick={() => set({ storedGb: value })}
            >
              {storageLabel(value)}
            </WidgetButton>
          ))}
          {UTILISATION_CHOICES.map((value) => (
            <WidgetButton
              key={`util-${value}`}
              active={state.utilisation === value}
              onClick={() => set({ utilisation: value })}
            >
              {`${Math.round(value * 100)}% used`}
            </WidgetButton>
          ))}
          {COST_MODEL_COMMITMENTS.map((terms) => (
            <WidgetButton
              key={terms.id}
              active={state.commitment === terms.id}
              onClick={() => set({ commitment: terms.id })}
              title={terms.flexibility}
            >
              {terms.label}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
