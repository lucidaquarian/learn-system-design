'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label, Caption } from '../primitives/Label';
import { Server } from '../primitives/Server';
import { Database } from '../primitives/Database';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type Architecture = 'monolith' | 'modular' | 'services';

/** Availability assumed for one component, before any timeout, retry or
 *  fallback. Deliberately pessimistic: it is the bound a design starts from,
 *  not the number a well-built system ends up with. */
const COMPONENT_AVAILABILITY = 0.9995;
const MINUTES_IN_MONTH = 30 * 24 * 60;
/** Tail latency added by one call, in milliseconds. */
const IN_PROCESS_TAIL = 0.01;
const NETWORK_TAIL = 12;
/** Calls the example request makes beyond the module it enters. */
const CALLS = 3;

const MODULES = [
  { id: 'orders', name: 'Orders', entry: true },
  { id: 'catalogue', name: 'Catalogue', entry: false },
  { id: 'payments', name: 'Payments', entry: false },
  { id: 'recommend', name: 'Recommendations', entry: false },
] as const;

/** Components that must all be up for the example request to succeed. */
const componentsOnPath = (architecture: Architecture): number =>
  architecture === 'services' ? MODULES.length * 2 : 2;

export const downtimeMinutes = (components: number): number =>
  (1 - Math.pow(COMPONENT_AVAILABILITY, components)) * MINUTES_IN_MONTH;

export const tailMilliseconds = (architecture: Architecture): number =>
  CALLS * (architecture === 'services' ? NETWORK_TAIL : IN_PROCESS_TAIL);

const WIDE = {
  width: 880,
  height: 470,
  panelLeft: 500,
  panelRight: 862,
  rowTop: 92,
  rowHeight: 58,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 880,
  panelLeft: 24,
  panelRight: 536,
  rowTop: 496,
  rowHeight: 62,
  scale: 1.25,
} as const;

/** One column of capabilities beside one column of storage, so that switching
 *  architecture changes the drawing in place rather than rearranging it. */
const MODULE_X = 120;
const MODULE_W = 168;
const MODULE_H = 58;
const MODULE_Y = [96, 184, 272, 360];
const moduleY = (i: number) => MODULE_Y[i] as number;
/** Where the single store's arrows land: one point for a monolith, four for a
 *  modular monolith. The arrows are the only thing that differs. */
const SHARED_DB = { x: 372, y: 228, width: 120, height: 152 };
const SERVICE_DB = { x: 372, width: 90, height: 56 };

interface Row {
  label: string;
  value: (architecture: Architecture, failed: boolean) => string;
  tone: (architecture: Architecture, failed: boolean) => 'good' | 'bad' | 'plain';
}

const ROWS: readonly Row[] = [
  {
    label: 'Deploy units',
    value: (a) => (a === 'services' ? '4, independently' : '1, all of it'),
    tone: (a) => (a === 'services' ? 'good' : 'bad'),
  },
  {
    label: 'Calls on the request path',
    value: (a) => (a === 'services' ? '3 over the network' : '3 in process'),
    tone: (a) => (a === 'services' ? 'bad' : 'good'),
  },
  {
    label: 'Added at the tail',
    value: (a) => `+${tailMilliseconds(a).toFixed(a === 'services' ? 0 : 2)} ms`,
    tone: (a) => (a === 'services' ? 'bad' : 'good'),
  },
  {
    label: 'Components that must be up',
    value: (a) => `${componentsOnPath(a)}, so ${Math.round(downtimeMinutes(componentsOnPath(a)))} min a month`,
    tone: (a) => (a === 'services' ? 'bad' : 'good'),
  },
  {
    label: "Reaching another module's data",
    value: (a) =>
      a === 'monolith'
        ? 'any table, from anywhere'
        : a === 'modular'
          ? 'only through its interface'
          : 'only through its API',
    tone: (a) => (a === 'monolith' ? 'bad' : 'good'),
  },
  {
    label: 'Scale one capability alone',
    value: (a) => (a === 'services' ? 'yes' : 'no, scale all of it'),
    tone: (a) => (a === 'services' ? 'good' : 'bad'),
  },
  {
    label: 'One capability fails',
    value: (a, failed) =>
      !failed
        ? a === 'services'
          ? 'that capability only'
          : 'the whole process'
        : a === 'services'
          ? 'the rest still answer'
          : 'everything stops',
    tone: (a) => (a === 'services' ? 'good' : 'bad'),
  },
];

/**
 * The same four capabilities, arranged three ways, with what each arrangement
 * costs on one user request.
 *
 * The figures are deliberately the pessimistic bound — independent failures,
 * no timeout, no fallback, no cache. That is the arithmetic a split starts
 * from, and closing the gap is what the reliability work in a distributed
 * system actually is.
 */
export function MonolithVsServices({
  staticFrame,
  presentation = false,
  architecture = 'monolith',
  failed = false,
}: MonolithVsServicesProps) {
  const palette = usePalette();
  const [architectureState, setArchitecture] = useState<Architecture>(architecture);
  const [failedState, setFailed] = useState(failed);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 44,
    loop: false,
    settledFrame: 44,
    restartKey: change,
  });

  const active = presentation ? architecture : architectureState;
  const isFailed = presentation ? failed : failedState;
  const split = active === 'services';
  const drawn = progress(frame, 0, 30, easeOutCubic);

  const moduleTone = (i: number): string => {
    if (!isFailed) return palette.compute;
    if (split) return i === 3 ? palette.danger : palette.compute;
    return palette.danger;
  };

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const panelW = L.panelRight - L.panelLeft;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Four capabilities, arranged three ways"
      >
        <g transform={`translate(${compact ? 64 : 0} 0)`}>
          {/* One deploy unit, drawn around the capabilities rather than
              instead of them, so the boundary is the thing that changes. */}
          {!split ? (
            <rect
              x={24}
              y={54}
              width={192}
              height={376}
              rx={14}
              fill={withAlpha(isFailed ? palette.danger : palette.compute, 0.07)}
              stroke={isFailed ? palette.danger : palette.compute}
              strokeWidth={1.8}
            />
          ) : null}
          <Label
            x={120}
            y={38}
            size={fs(FONT.sublabel) + 3}
            color={split ? palette.route : isFailed ? palette.danger : palette.compute}
          >
            {split ? 'four deploy units' : 'one deploy unit'}
          </Label>
          <Label x={372} y={38} size={fs(FONT.sublabel) + 3} color={palette.data}>
            {split ? 'a store each' : 'one store'}
          </Label>

          {MODULES.map((module, i) => (
            <Server
              key={module.id}
              x={MODULE_X}
              y={moduleY(i)}
              width={MODULE_W}
              height={MODULE_H}
              label={module.name}
              color={moduleTone(i)}
              highlight={module.entry ? 0.9 : 0}
            />
          ))}

          {/* The storage column. A monolith lands every arrow on one point of
              one store; a modular monolith lands four; a split gives each
              capability a store of its own. */}
          {split ? (
            MODULES.map((module, i) => (
              <g key={`db-${module.id}`}>
                <Arrow
                  from={{ x: MODULE_X + MODULE_W / 2 + 6, y: moduleY(i) }}
                  to={{ x: SERVICE_DB.x - SERVICE_DB.width / 2 - 8, y: moduleY(i) }}
                  progress={drawn}
                  color={palette.data}
                  width={1.6}
                />
                <Database
                  x={SERVICE_DB.x}
                  y={moduleY(i)}
                  width={SERVICE_DB.width}
                  height={SERVICE_DB.height}
                />
              </g>
            ))
          ) : (
            <>
              {MODULES.map((module, i) => (
                <Arrow
                  key={`db-${module.id}`}
                  from={{ x: MODULE_X + MODULE_W / 2 + 6, y: moduleY(i) }}
                  to={{
                    x: SHARED_DB.x - SHARED_DB.width / 2 - 8,
                    y: active === 'modular' ? 186 + i * 28 : SHARED_DB.y,
                  }}
                  progress={drawn}
                  color={palette.data}
                  width={1.6}
                  opacity={0.9}
                />
              ))}
              <Database
                x={SHARED_DB.x}
                y={SHARED_DB.y}
                width={SHARED_DB.width}
                height={SHARED_DB.height}
              />
              {active === 'modular'
                ? MODULES.map((module, i) => (
                    <rect
                      key={`schema-${module.id}`}
                      x={SHARED_DB.x - SHARED_DB.width / 2 + 10}
                      y={178 + i * 28}
                      width={SHARED_DB.width - 20}
                      height={16}
                      rx={4}
                      fill={withAlpha(palette.data, 0.55)}
                    />
                  ))
                : null}
            </>
          )}

          <Caption
            x={248}
            y={456}
            lines={[
              active === 'monolith'
                ? 'one schema, and every module may read all of it'
                : active === 'modular'
                  ? 'one store, one schema per module, enforced by the build'
                  : 'no shared tables, so every question is a call',
            ]}
            size={fs(FONT.sublabel)}
            color={palette.text}
          />
        </g>

        {/* The panel is the comparison; the drawing only says which one. */}
        <Label
          x={L.panelLeft}
          y={compact ? L.rowTop - 36 : 56}
          size={fs(FONT.sublabel) + 3}
          color={palette.textMuted}
          anchor="start"
        >
          {'For one user request that touches all four'}
        </Label>

        {ROWS.map((row, i) => {
          const y = L.rowTop + i * L.rowHeight;
          const tone = row.tone(active, isFailed);
          const colour =
            tone === 'good' ? palette.ok : tone === 'bad' ? palette.danger : palette.text;
          const reveal = progress(frame, i * 3, 18, easeOutCubic);
          return (
            <g key={row.label} opacity={0.35 + 0.65 * reveal}>
              <line
                x1={L.panelLeft}
                y1={y - 16}
                x2={L.panelRight}
                y2={y - 16}
                stroke={palette.grid}
                strokeWidth={1}
              />
              <Label
                x={L.panelLeft}
                y={y + 2}
                size={fs(FONT.sublabel)}
                color={palette.textMuted}
                anchor="start"
              >
                {row.label}
              </Label>
              {/* 26 characters is the ceiling for a value at this size. */}
              <text
                x={L.panelLeft + panelW}
                y={y + 26}
                textAnchor="end"
                fontSize={fs(FONT.label) + 2}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.value(active, isFailed)}
              </text>
            </g>
          );
        })}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="MonolithVsServices"
      title="Four capabilities, arranged three ways"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Availability assumes components fail independently and the request has no timeout, fallback or cache — the bound a split starts from, not the number a well-built system settles at. Closing that gap is most of what reliability work in a distributed system is."
      controls={
        <>
          <WidgetButton
            active={architectureState === 'monolith'}
            onClick={() => {
              setArchitecture('monolith');
              setChange((n) => n + 1);
            }}
          >
            Monolith
          </WidgetButton>
          <WidgetButton
            active={architectureState === 'modular'}
            onClick={() => {
              setArchitecture('modular');
              setChange((n) => n + 1);
            }}
          >
            Modular monolith
          </WidgetButton>
          <WidgetButton
            active={architectureState === 'services'}
            onClick={() => {
              setArchitecture('services');
              setChange((n) => n + 1);
            }}
          >
            Microservices
          </WidgetButton>
          <WidgetButton
            active={failedState}
            onClick={() => {
              setFailed((f) => !f);
              setChange((n) => n + 1);
            }}
          >
            Fail recommendations
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}

export interface MonolithVsServicesProps extends StaticFrameProps {
  /** Which arrangement to draw. Read directly in presentation. */
  architecture?: Architecture;
  /** Takes the recommendations capability down. */
  failed?: boolean;
}
