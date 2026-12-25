'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { hash32 } from '../lib/hash-ring';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export const KP_PARTITIONS = 4;
const SLOTS = 6;

/**
 * Six keys, hashed into four partitions with the same function the hash ring
 * uses. Two characters each: the cell is 52px wide at the wide layout and
 * three characters is the ceiling.
 */
export const KP_KEYS = ['a1', 'b2', 'c3', 'd4', 'e5', 'f6'] as const;
export type KpKey = (typeof KP_KEYS)[number];

export const kpPartitionForKey = (key: string): number => hash32(key) % KP_PARTITIONS;

interface Record_ {
  key: KpKey;
  /** Offset within its partition. */
  offset: number;
}

/**
 * The log, built once: producers publish keys in a repeating round and each
 * lands in the partition its key hashes to, so a partition's contents are the
 * subset of the stream that shares its keys — which is exactly why ordering is
 * per partition and not per topic.
 */
const LOG: Record_[][] = (() => {
  const partitions: Record_[][] = Array.from({ length: KP_PARTITIONS }, () => []);
  for (let round = 0; round < 6; round += 1) {
    for (const key of KP_KEYS) {
      const p = kpPartitionForKey(key);
      const slot = partitions[p] as Record_[];
      if (slot.length < SLOTS) slot.push({ key, offset: slot.length });
    }
  }
  return partitions;
})();

/** Committed offset per partition, so the picture has a position to rewind to. */
const COMMITTED = [4, 3, 5, 2];

/** Round-robin assignment, which is what a range or round-robin assignor does
 *  closely enough for the point being made: partitions are divided, never
 *  shared. */
export const kpAssignmentFor = (consumers: number): number[] =>
  Array.from({ length: KP_PARTITIONS }, (_, p) => p % consumers);

interface Layout {
  width: number;
  height: number;
  labelX: number;
  cellX: number;
  cellW: number;
  cellGap: number;
  rowTop: number;
  rowGap: number;
  consumerX: number;
  consumerW: number;
  statsY: number;
  scale: number;
}

const WIDE: Layout = {
  width: 960,
  height: 470,
  labelX: 36,
  cellX: 94,
  cellW: 58,
  cellGap: 6,
  rowTop: 122,
  rowGap: 66,
  consumerX: 620,
  consumerW: 300,
  statsY: 400,
  scale: 1,
};

const COMPACT: Layout = {
  width: 560,
  height: 720,
  labelX: 24,
  cellX: 62,
  cellW: 40,
  cellGap: 4,
  rowTop: 200,
  rowGap: 80,
  consumerX: 336,
  consumerW: 190,
  statsY: 560,
  scale: 1.25,
};

const rowY = (L: Layout, p: number): number => L.rowTop + p * L.rowGap;

export interface KafkaPartitionsProps extends StaticFrameProps {
  /** Consumers in the group. Above four, one of them has nothing to do. */
  consumers?: number;
  /** Highlights every record carrying this key, across the whole topic. */
  focusKey?: KpKey | null;
  /** Draws the committed offset and what a restart would replay. */
  showOffsets?: boolean;
}

/**
 * One topic, four partitions, and a consumer group you can resize.
 *
 * Three facts are drawn rather than asserted: a key always lands in the same
 * partition, a partition is assigned to exactly one consumer in the group, and
 * a fifth consumer against four partitions is idle.
 */
export function KafkaPartitions({
  staticFrame,
  presentation = false,
  consumers: initialConsumers = 2,
  focusKey: initialFocus = null,
  showOffsets: initialShowOffsets = false,
}: KafkaPartitionsProps) {
  const palette = usePalette();
  const [consumers, setConsumers] = useState(initialConsumers);
  const [focusKey, setFocusKey] = useState<KpKey | null>(initialFocus);
  const [showOffsets, setShowOffsets] = useState(initialShowOffsets);
  const [run, setRun] = useState(0);

  const DURATION = 60;
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const assignment = kpAssignmentFor(consumers);
  const idle = Array.from({ length: consumers }, (_, c) => c).filter(
    (c) => !assignment.includes(c),
  );

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const cellH = fs(38);
    const logRight = L.cellX + SLOTS * (L.cellW + L.cellGap) - L.cellGap;
    const consumerH = fs(42);
    const span = L.rowGap * (KP_PARTITIONS - 1);
    const consumerY = (c: number) =>
      consumers === 1
        ? L.rowTop + span / 2
        : L.rowTop + (span * c) / (consumers - 1) + (consumers > KP_PARTITIONS ? 0 : 0);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="One topic of four partitions, assigned across a consumer group"
      >
        <Label
          x={L.labelX}
          y={fs(30)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {`Topic orders · ${KP_PARTITIONS} partitions · group of ${consumers}`}
        </Label>
        <Label x={L.labelX} y={fs(56)} size={fs(13)} color={palette.textMuted} anchor="start">
          {focusKey
            ? `Every ${focusKey} record is in partition ${kpPartitionForKey(focusKey)}, in order`
            : 'A partition goes to one consumer; a consumer may hold several'}
        </Label>

        {LOG.map((records, p) => {
          const y = rowY(L, p);
          const owner = assignment[p] as number;
          const partitionHasFocus = focusKey !== null && kpPartitionForKey(focusKey) === p;

          return (
            <g key={p}>
              <Label
                x={L.labelX}
                y={y}
                size={fs(14)}
                weight={700}
                color={partitionHasFocus ? palette.accent : palette.queue}
                anchor="start"
                mono
              >
                {`p${p}`}
              </Label>

              {Array.from({ length: SLOTS }, (_, i) => {
                const record = records[i];
                const x = L.cellX + i * (L.cellW + L.cellGap);
                const isFocus = record !== undefined && focusKey === record.key;
                const committed = (COMMITTED[p] as number) > i;
                const replayed = showOffsets && !committed && record !== undefined;
                const colour = isFocus ? palette.accent : replayed ? palette.warn : palette.queue;
                return (
                  <g key={i}>
                    <rect
                      x={x}
                      y={y - cellH / 2}
                      width={L.cellW}
                      height={cellH}
                      rx={5}
                      fill={record ? withAlpha(colour, isFocus ? 0.3 : 0.16) : 'none'}
                      stroke={colour}
                      strokeWidth={isFocus ? 2 : 1.4}
                      strokeOpacity={record ? 1 : 0.3}
                    />
                    {record ? (
                      <text
                        x={x + L.cellW / 2}
                        y={y + fs(5)}
                        textAnchor="middle"
                        fontSize={fs(13)}
                        fontWeight={isFocus ? 700 : 500}
                        fill={isFocus ? palette.accent : palette.text}
                        style={{ fontFamily: MONO_STACK }}
                      >
                        {record.key}
                      </text>
                    ) : null}
                  </g>
                );
              })}

              {showOffsets ? (
                <g>
                  <line
                    x1={L.cellX + (COMMITTED[p] as number) * (L.cellW + L.cellGap) - L.cellGap / 2}
                    y1={y - cellH / 2 - fs(5)}
                    x2={L.cellX + (COMMITTED[p] as number) * (L.cellW + L.cellGap) - L.cellGap / 2}
                    y2={y + cellH / 2 + fs(5)}
                    stroke={palette.accent}
                    strokeWidth={2.4}
                  />
                  <Label
                    x={L.cellX + (COMMITTED[p] as number) * (L.cellW + L.cellGap) - L.cellGap / 2}
                    y={y - cellH / 2 - fs(14)}
                    size={fs(10)}
                    color={palette.accent}
                    mono
                  >
                    {`committed ${COMMITTED[p]}`}
                  </Label>
                </g>
              ) : null}

              {/* Assignment. The line is the whole claim: one partition, one
                  consumer, never two. */}
              <Arrow
                from={{ x: logRight + fs(10), y }}
                to={{ x: L.consumerX - fs(8), y: consumerY(owner) }}
                progress={progress(frame, 4 + p * 5, 20, easeOutCubic)}
                color={palette.route}
                width={1.8}
                opacity={0.9}
              />
            </g>
          );
        })}

        {Array.from({ length: consumers }, (_, c) => {
          const y = consumerY(c);
          const mine = assignment
            .map((owner, p) => (owner === c ? `p${p}` : null))
            .filter((v): v is string => v !== null);
          const isIdle = mine.length === 0;
          const colour = isIdle ? palette.textMuted : palette.compute;
          return (
            <g key={c}>
              <rect
                x={L.consumerX}
                y={y - consumerH / 2}
                width={L.consumerW}
                height={consumerH}
                rx={7}
                fill={withAlpha(colour, isIdle ? 0.06 : 0.16)}
                stroke={colour}
                strokeWidth={isIdle ? 1.4 : 2}
                strokeDasharray={isIdle ? '7 6' : undefined}
              />
              <Label
                x={L.consumerX + fs(12)}
                y={y - fs(7)}
                size={fs(13)}
                weight={700}
                color={colour}
                anchor="start"
              >
                {`Consumer ${c + 1}`}
              </Label>
              <Label
                x={L.consumerX + fs(12)}
                y={y + fs(11)}
                size={fs(11)}
                color={isIdle ? palette.warn : palette.textMuted}
                anchor="start"
                mono
              >
                {isIdle ? 'idle — no partition' : mine.join(' ')}
              </Label>
            </g>
          );
        })}

        {(
          [
            {
              label: 'parallelism ceiling',
              value: `${KP_PARTITIONS} consumers`,
              colour: palette.text,
            },
            {
              label: 'idle consumers',
              value: String(idle.length),
              colour: idle.length > 0 ? palette.warn : palette.ok,
            },
            {
              label: 'ordering holds',
              value: 'within a partition',
              colour: palette.accent,
            },
          ] as const
        ).map((stat, i) => (
          <g
            key={stat.label}
            transform={
              compact
                ? `translate(${L.labelX} ${L.statsY + i * fs(44)})`
                : `translate(${L.labelX + i * 310} ${L.statsY})`
            }
          >
            <rect x={0} y={fs(-16)} width={3} height={fs(38)} rx={2} fill={palette.border} />
            <Label x={fs(14)} y={fs(-2)} size={fs(12)} color={palette.textMuted} anchor="start">
              {stat.label}
            </Label>
            <Label
              x={fs(14)}
              y={fs(18)}
              size={fs(15)}
              weight={700}
              color={stat.colour}
              anchor="start"
            >
              {stat.value}
            </Label>
          </g>
        ))}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="KafkaPartitions"
      title="Partitions, consumer groups, and where ordering actually holds"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Resize the group and watch the assignment: a partition is never shared, so a fifth consumer against four partitions sits idle. Pick a key to see every record carrying it land in one partition, which is the only place ordering is promised."
      controls={
        <>
          {[1, 2, 3, 4, 5].map((n) => (
            <WidgetButton
              key={n}
              active={consumers === n}
              onClick={() => {
                setConsumers(n);
                setRun((r) => r + 1);
              }}
              title={`A group of ${n}`}
            >
              {`${n} consumer${n === 1 ? '' : 's'}`}
            </WidgetButton>
          ))}
          {KP_KEYS.slice(0, 3).map((key) => (
            <WidgetButton
              key={key}
              active={focusKey === key}
              onClick={() => setFocusKey((current) => (current === key ? null : key))}
              title={`Highlight every ${key} record`}
            >
              {`key ${key}`}
            </WidgetButton>
          ))}
          <WidgetButton
            active={showOffsets}
            onClick={() => setShowOffsets((v) => !v)}
            title="Show the committed offset and what a restart would replay"
          >
            Offsets
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
