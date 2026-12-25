'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type TenancyModel = 'shared' | 'rls' | 'database' | 'cluster';

/**
 * One fixed scenario, so the four models are compared on the same system
 * rather than on four different ones: 500 tenants, 12 million rows, and a
 * median tenant holding 24,000 of them.
 */
const TENANTS = 500;
const TOTAL_ROWS = 12_000_000;
const TENANT_ROWS = 24_000;

interface ModelSpec {
  id: TenancyModel;
  name: string;
  sub: string;
  /** Each meter runs 0..4. */
  isolation: number;
  costPerTenant: number;
  operations: number;
  noisyNeighbour: number;
  /** What a query that forgot its tenant predicate returns. */
  leak: { rows: number; tenants: number; stoppedBy: string | null };
  note: readonly string[];
}

const MODELS: readonly ModelSpec[] = [
  {
    id: 'shared',
    name: 'Shared everything',
    sub: 'One application, one database, one set of tables',
    isolation: 1,
    costPerTenant: 1,
    operations: 1,
    noisyNeighbour: 4,
    leak: { rows: TOTAL_ROWS, tenants: TENANTS, stoppedBy: null },
    note: [
      'Cheapest to run and cheapest to change:',
      'one migration, one backup, one upgrade.',
      'Separation lives only in the application.',
    ],
  },
  {
    id: 'rls',
    name: 'Isolated by the database',
    sub: 'One database, with a policy or a schema per tenant',
    isolation: 2,
    costPerTenant: 2,
    operations: 2,
    noisyNeighbour: 3,
    leak: { rows: TENANT_ROWS, tenants: 1, stoppedBy: 'the database policy' },
    note: [
      'The boundary moves below the application,',
      'so forgetting the predicate is a bug',
      'rather than a disclosure.',
    ],
  },
  {
    id: 'database',
    name: 'Database per tenant',
    sub: 'Shared application, a separate database each',
    isolation: 3,
    costPerTenant: 3,
    operations: 4,
    noisyNeighbour: 2,
    leak: { rows: TENANT_ROWS, tenants: 1, stoppedBy: 'the connection' },
    note: [
      'A query can only reach the database the',
      'connection opened. The cost is 500',
      'migrations, backups and restores.',
    ],
  },
  {
    id: 'cluster',
    name: 'Cluster per tenant',
    sub: 'Separate compute and storage, end to end',
    isolation: 4,
    costPerTenant: 4,
    operations: 4,
    noisyNeighbour: 1,
    leak: { rows: TENANT_ROWS, tenants: 1, stoppedBy: 'the deployment' },
    note: [
      'The strongest isolation and the only one',
      'that contains a bad deploy. Reserved for',
      'the tenants who are paying for it.',
    ],
  },
];

const METERS = [
  { key: 'isolation', label: 'Isolation', more: 'good' },
  { key: 'costPerTenant', label: 'Cost per tenant', more: 'bad' },
  { key: 'operations', label: 'Operational load', more: 'bad' },
  { key: 'noisyNeighbour', label: 'Noisy neighbour risk', more: 'bad' },
] as const;

const WIDE = {
  width: 980,
  height: 560,
  drawLeft: 24,
  drawWidth: 596,
  panelX: 640,
  panelW: 316,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 820,
  drawLeft: 16,
  drawWidth: 528,
  panelX: 16,
  panelW: 528,
  scale: 1.15,
} as const;

const DURATION = 90;

export type TenancyModelsProps = StaticFrameProps;

/**
 * Four tenancy models on one fixed system, with the question that separates
 * them: what does a query that forgot its tenant predicate return?
 *
 * The widget's argument is that isolation is not a slider you set once. It is
 * a choice about which layer refuses the bad query, and every rung up that
 * ladder is paid for in cost per tenant and in operational work.
 */
export function TenancyModels({ staticFrame, presentation = false }: TenancyModelsProps) {
  const palette = usePalette();
  const [modelId, setModelId] = useState<TenancyModel>('shared');
  const [leaky, setLeaky] = useState(false);
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const model = MODELS.find((m) => m.id === modelId) as ModelSpec;
  const tenantColours = [palette.client, palette.queue, palette.edge];

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const cx = L.drawLeft + L.drawWidth / 2;
    const arrive = progress(frame, 2, 20, easeOutCubic);

    /* --- the deployment shape ------------------------------------------- */
    const tenantChip = (i: number) => {
      const w = Math.min(150, (L.drawWidth - 40) / 3);
      const gap = (L.drawWidth - 3 * w) / 4;
      const x = L.drawLeft + gap + i * (w + gap);
      return { x, w, centre: x + w / 2 };
    };

    const appY = 212;
    const storeY = 352;

    const box = (
      x: number,
      y: number,
      w: number,
      h: number,
      colour: string,
      text: string,
      size = 15,
    ) => (
      <g>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={8}
          fill={withAlpha(colour, 0.16)}
          stroke={colour}
          strokeWidth={1.6}
        />
        <Label x={x + w / 2} y={y + h / 2} size={fs(size)} weight={600} color={palette.text}>
          {text}
        </Label>
      </g>
    );

    /** Rows of data, coloured by the tenant that owns them. */
    const rows = (x: number, y: number, w: number, owners: number[]) =>
      owners.map((owner, i) => (
        <rect
          key={i}
          x={x + 12}
          y={y + 8 + i * 12}
          width={w - 24}
          height={8}
          rx={3}
          fill={tenantColours[owner] as string}
          opacity={leaky ? 0.95 : 0.6}
        />
      ));

    const shape = () => {
      if (modelId === 'cluster') {
        const w = (L.drawWidth - 32) / 3;
        return (
          <g>
            {[0, 1, 2].map((i) => {
              const x = L.drawLeft + i * (w + 16);
              const colour = tenantColours[i] as string;
              return (
                <g key={i}>
                  {/* A tenant boundary is a hard edge you cannot redraw, so
                      it is solid — see DECISIONS.md D-030. */}
                  <rect
                    x={x}
                    y={168}
                    width={w}
                    height={252}
                    rx={10}
                    fill={withAlpha(colour, 0.06)}
                    stroke={colour}
                    strokeWidth={1.8}
                  />
                  {box(x + 16, appY, w - 32, 54, palette.compute, 'app', 14)}
                  {box(x + 16, storeY, w - 32, 54, palette.data, 'database', 14)}
                  <Arrow
                    from={{ x: x + w / 2, y: appY + 56 }}
                    to={{ x: x + w / 2, y: storeY - 4 }}
                    color={palette.textMuted}
                    width={1.4}
                  />
                </g>
              );
            })}
          </g>
        );
      }

      const appW = Math.min(300, L.drawWidth - 180);
      const appX = cx - appW / 2;
      return (
        <g>
          {box(appX, appY, appW, 56, palette.compute, 'application')}
          {modelId === 'database' ? (
            [0, 1, 2].map((i) => {
              const w = (L.drawWidth - 32) / 3;
              const x = L.drawLeft + i * (w + 16);
              const colour = tenantColours[i] as string;
              return (
                <g key={i}>
                  <Arrow
                    from={{ x: cx, y: appY + 58 }}
                    to={{ x: x + w / 2, y: storeY - 6 }}
                    color={colour}
                    width={1.5}
                  />
                  <rect
                    x={x}
                    y={storeY}
                    width={w}
                    height={88}
                    rx={8}
                    fill={withAlpha(colour, 0.14)}
                    stroke={colour}
                    strokeWidth={1.8}
                  />
                  <Label
                    x={x + w / 2}
                    y={storeY + 20}
                    size={fs(13)}
                    weight={600}
                    color={palette.text}
                  >
                    {`db ${i + 1}`}
                  </Label>
                  {rows(x, storeY + 20, w, [i, i, i, i])}
                </g>
              );
            })
          ) : (
            <g>
              <Arrow
                from={{ x: cx, y: appY + 58 }}
                to={{ x: cx, y: storeY - 6 }}
                color={palette.textMuted}
                width={1.5}
              />
              <rect
                x={cx - 180}
                y={storeY}
                width={360}
                height={110}
                rx={8}
                fill={withAlpha(palette.data, 0.12)}
                stroke={palette.data}
                strokeWidth={1.8}
              />
              {modelId === 'rls' ? (
                [0, 1, 2].map((i) => (
                  <g key={i}>
                    <rect
                      x={cx - 168}
                      y={storeY + 10 + i * 31}
                      width={336}
                      height={27}
                      rx={5}
                      fill={withAlpha(tenantColours[i] as string, 0.14)}
                      stroke={tenantColours[i] as string}
                      strokeWidth={1.4}
                    />
                    <Label
                      x={cx - 158}
                      y={storeY + 24 + i * 31}
                      size={fs(12)}
                      anchor="start"
                      color={palette.text}
                    >
                      {`tenant ${i + 1}, policy enforced`}
                    </Label>
                  </g>
                ))
              ) : (
                <g>{rows(cx - 180, storeY + 6, 360, [0, 2, 1, 0, 1, 2, 1, 0])}</g>
              )}
            </g>
          )}
        </g>
      );
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Four multi-tenancy isolation models on one system"
      >
        <Label
          x={L.drawLeft}
          y={fs(32)}
          size={fs(21)}
          weight={700}
          anchor="start"
          color={palette.text}
        >
          {model.name}
        </Label>
        <Label x={L.drawLeft} y={fs(56)} size={fs(13)} anchor="start" color={palette.textMuted}>
          {model.sub}
        </Label>

        {/* The tenants, always three of five hundred. */}
        {[0, 1, 2].map((i) => {
          const { x, w } = tenantChip(i);
          const colour = tenantColours[i] as string;
          return (
            <g key={i} opacity={0.35 + 0.65 * arrive}>
              <rect
                x={x}
                y={96}
                width={w}
                height={38}
                rx={7}
                fill={withAlpha(colour, 0.18)}
                stroke={colour}
                strokeWidth={1.5}
              />
              <Label x={x + w / 2} y={115} size={fs(13)} weight={600} color={palette.text}>
                {`tenant ${i + 1}`}
              </Label>
              <Arrow
                from={{ x: x + w / 2, y: 136 }}
                to={
                  modelId === 'cluster'
                    ? {
                        x: L.drawLeft + i * ((L.drawWidth - 32) / 3 + 16) + (L.drawWidth - 32) / 6,
                        y: 162,
                      }
                    : { x: cx, y: appY - 6 }
                }
                color={colour}
                width={1.4}
                opacity={0.8}
              />
            </g>
          );
        })}

        {shape()}

        <Label x={L.drawLeft} y={478} size={fs(13)} anchor="start" color={palette.textMuted}>
          {`and ${TENANTS - 3} more tenants behind the same shape`}
        </Label>
        {model.note.map((line, i) => (
          <Label
            key={line}
            x={L.drawLeft}
            y={504 + i * fs(21)}
            size={fs(14)}
            anchor="start"
            color={palette.text}
          >
            {line}
          </Label>
        ))}

        {/* The trade, as four meters and one readout. */}
        <rect
          x={L.panelX}
          y={compact ? 600 : 24}
          width={L.panelW}
          height={compact ? 204 : 300}
          rx={10}
          fill={withAlpha(palette.border, 0.18)}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        {METERS.map((meter, i) => {
          const value = model[meter.key];
          const tone = meter.more === 'good' ? palette.ok : palette.warn;
          const top = (compact ? 600 : 24) + fs(36) + i * fs(66);
          return (
            <g key={meter.key}>
              <Label
                x={L.panelX + 20}
                y={top}
                size={fs(13)}
                anchor="start"
                color={palette.textMuted}
              >
                {meter.label}
              </Label>
              {[0, 1, 2, 3].map((j) => (
                <rect
                  key={j}
                  x={L.panelX + 20 + j * ((L.panelW - 40) / 4)}
                  y={top + fs(12)}
                  width={(L.panelW - 40) / 4 - 8}
                  height={fs(14)}
                  rx={3}
                  fill={j < value ? tone : 'none'}
                  stroke={tone}
                  strokeWidth={1.3}
                  opacity={j < value ? 0.85 : 0.35}
                />
              ))}
            </g>
          );
        })}

        <rect
          x={L.panelX}
          y={compact ? 372 : 336}
          width={L.panelW}
          height={compact ? 196 : 200}
          rx={10}
          fill={withAlpha(leaky ? palette.danger : palette.border, leaky ? 0.14 : 0.18)}
          stroke={leaky ? palette.danger : palette.border}
          strokeWidth={leaky ? 1.8 : 1.3}
        />
        <Label
          x={L.panelX + 20}
          y={(compact ? 372 : 336) + fs(28)}
          size={fs(13)}
          anchor="start"
          color={palette.textMuted}
        >
          {'A query with no tenant predicate'}
        </Label>
        <text
          x={L.panelX + 20}
          y={(compact ? 372 : 336) + fs(54)}
          fontSize={fs(13)}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'SELECT * FROM invoices'}
        </text>
        {leaky ? (
          <g>
            <text
              x={L.panelX + 20}
              y={(compact ? 372 : 336) + fs(94)}
              fontSize={fs(26)}
              fontWeight={700}
              fill={model.leak.tenants > 1 ? palette.danger : palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              {model.leak.rows.toLocaleString('en-GB')}
            </text>
            <Label
              x={L.panelX + 20}
              y={(compact ? 372 : 336) + fs(118)}
              size={fs(13)}
              anchor="start"
              color={model.leak.tenants > 1 ? palette.danger : palette.ok}
            >
              {model.leak.tenants > 1
                ? `rows, from all ${model.leak.tenants} tenants`
                : 'rows, from this tenant only'}
            </Label>
            <Label
              x={L.panelX + 20}
              y={(compact ? 372 : 336) + fs(144)}
              size={fs(13)}
              anchor="start"
              color={palette.textMuted}
            >
              {model.leak.stoppedBy
                ? `Stopped by ${model.leak.stoppedBy}`
                : 'Nothing below the query refused it'}
            </Label>
          </g>
        ) : (
          <Label
            x={L.panelX + 20}
            y={(compact ? 372 : 336) + fs(104)}
            size={fs(13)}
            anchor="start"
            color={palette.textMuted}
          >
            {'Run it to see what comes back'}
          </Label>
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="TenancyModels"
      title="Four isolation models, and what each one does with a forgotten tenant filter"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="One system of 500 tenants and 12 million rows, drawn four ways. The meters are the price of each rung; the readout is what you are buying. Only the first model answers the bad query with every tenant's data."
      controls={
        <>
          {MODELS.map((option) => (
            <WidgetButton
              key={option.id}
              active={modelId === option.id}
              onClick={() => {
                setModelId(option.id);
                setRun((n) => n + 1);
              }}
            >
              {option.name}
            </WidgetButton>
          ))}
          <WidgetButton
            active={leaky}
            onClick={() => {
              setLeaky((v) => !v);
              setRun((n) => n + 1);
            }}
            title="Run a query that forgot its tenant predicate"
          >
            Drop the tenant filter
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
