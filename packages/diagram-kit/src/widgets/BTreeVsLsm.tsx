'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type Operation = 'point' | 'range' | 'write';

const OPERATIONS: readonly { id: Operation; label: string; query: string }[] = [
  { id: 'point', label: 'Point read', query: 'get(key = 4821)' },
  { id: 'range', label: 'Range scan', query: 'where key between 4000 and 4600' },
  { id: 'write', label: 'Write', query: 'put(key = 4821)' },
];

/**
 * What each structure does for one operation. The counts are the arithmetic of
 * the drawing beside them — four leaves on screen, six runs on screen — not
 * benchmark figures, and the lesson says so.
 */
const COST: Record<Operation, { btree: string[]; lsm: string[] }> = {
  point: {
    btree: ['3 page reads: root, internal, leaf', 'Each one a random seek', 'Depth is the cost'],
    lsm: [
      'Memtable first, then the runs',
      'Bloom filters skip 5 of 6 runs',
      '1 run actually opened',
    ],
  },
  range: {
    btree: [
      '1 seek, then follow leaf siblings',
      'Leaves are already in key order',
      'Sequential from there',
    ],
    lsm: [
      'Every run may hold part of the range',
      'Bloom filters cannot help a range',
      '6 runs read and merged',
    ],
  },
  write: {
    btree: [
      'Find the leaf, then rewrite that page',
      'A random write, in place',
      'A full page for a 40-byte row',
    ],
    lsm: [
      'Append to the memtable and the log',
      'Sequential, no seek',
      'Compaction pays for it later',
    ],
  },
};

const WIDE = {
  width: 880,
  height: 470,
  scale: 1,
  left: { x: 24, y: 76, w: 396 },
  right: { x: 460, y: 76, w: 396 },
  readoutY: 320,
} as const;

const COMPACT = {
  width: 560,
  height: 960,
  scale: 1.25,
  left: { x: 36, y: 86, w: 488 },
  right: { x: 36, y: 536, w: 488 },
  readoutY: 0,
} as const;

/** Frames each step of the trace takes to arrive. */
const STEP = 9;

/** 0..1 for step `n` of a trace, so a replay arrives in order. */
const stepOn = (frame: number, n: number): number =>
  progress(frame, 6 + n * STEP, STEP, easeOutCubic);

interface SideBox {
  x: number;
  y: number;
  w: number;
}

export type BTreeVsLsmProps = StaticFrameProps;

/**
 * A B-tree and an LSM tree side by side, doing the same operation.
 *
 * The teaching moment is that neither structure is better: switching the
 * operation moves the advantage from one side to the other, and the reader can
 * see why in the shape of the drawing rather than being told a figure.
 */
export function BTreeVsLsm({ staticFrame, presentation = false }: BTreeVsLsmProps) {
  const palette = usePalette();
  const [operation, setOperation] = useState<Operation>('point');
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 70,
    loop: false,
    settledFrame: 70,
    restartKey: run,
  });

  const chosen = OPERATIONS.find((o) => o.id === operation) as (typeof OPERATIONS)[number];

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    /* ---------------------------------------------------------------- B-tree */
    const bTree = (box: SideBox) => {
      const { x, y, w } = box;
      const rootW = Math.min(170, w * 0.42);
      const rootX = x + w / 2 - rootW / 2;
      const midW = Math.min(104, (w - 80) / 3);
      const midX = (i: number) => x + (w - 3 * midW - 2 * 36) / 2 + i * (midW + 36);
      const leafW = Math.min(54, (w - 75) / 6);
      const leafGap = (w - 6 * leafW) / 5;
      const leafX = (i: number) => x + i * (leafW + leafGap);
      const rootY = y;
      const midY = y + 62;
      const leafY = y + 126;

      // Which parts the operation touches, and in which order.
      const lit = (part: 'root' | 'mid' | 'leaf', i: number): number => {
        if (operation === 'range') {
          if (part === 'root') return stepOn(frame, 0);
          if (part === 'mid') return i === 1 ? stepOn(frame, 1) : 0;
          return i >= 2 && i <= 4 ? stepOn(frame, 2 + (i - 2)) : 0;
        }
        if (part === 'root') return stepOn(frame, 0);
        if (part === 'mid') return i === 1 ? stepOn(frame, 1) : 0;
        return i === 3 ? stepOn(frame, 2) : 0;
      };

      const accent = operation === 'write' ? palette.warn : palette.accent;

      return (
        <g>
          {/* edges, drawn first so nodes sit on top of them */}
          {[0, 1, 2].map((i) => (
            <line
              key={`e1-${i}`}
              x1={x + w / 2}
              y1={rootY + 30}
              x2={midX(i) + midW / 2}
              y2={midY}
              stroke={palette.border}
              strokeWidth={1.4}
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line
              key={`e2-${i}`}
              x1={midX(Math.floor(i / 2)) + midW / 2}
              y1={midY + 28}
              x2={leafX(i) + leafW / 2}
              y2={leafY}
              stroke={palette.border}
              strokeWidth={1.4}
            />
          ))}

          {/* the sibling chain: what makes a range scan cheap here */}
          <line
            x1={leafX(0) + leafW}
            y1={leafY + 44}
            x2={leafX(5)}
            y2={leafY + 44}
            stroke={operation === 'range' ? palette.ok : palette.border}
            strokeWidth={operation === 'range' ? 2.4 : 1.4}
            opacity={operation === 'range' ? stepOn(frame, 2) : 0.6}
          />
          <text
            x={x + w / 2}
            y={leafY + 62}
            textAnchor="middle"
            fontSize={fs(11)}
            fill={operation === 'range' ? palette.ok : palette.textMuted}
            opacity={operation === 'range' ? stepOn(frame, 2) : 0.75}
          >
            leaves linked in key order
          </text>

          <rect
            x={rootX}
            y={rootY}
            width={rootW}
            height={30}
            rx={5}
            fill={withAlpha(accent, 0.1 + 0.3 * lit('root', 0))}
            stroke={lit('root', 0) > 0.5 ? accent : palette.border}
            strokeWidth={lit('root', 0) > 0.5 ? 2 : 1.4}
          />
          <text
            x={x + w / 2}
            y={rootY + 20}
            textAnchor="middle"
            fontSize={fs(12)}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            root
          </text>

          {[0, 1, 2].map((i) => (
            <g key={`m-${i}`}>
              <rect
                x={midX(i)}
                y={midY}
                width={midW}
                height={28}
                rx={5}
                fill={withAlpha(accent, 0.1 + 0.3 * lit('mid', i))}
                stroke={lit('mid', i) > 0.5 ? accent : palette.border}
                strokeWidth={lit('mid', i) > 0.5 ? 2 : 1.4}
              />
            </g>
          ))}

          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={`l-${i}`}>
              <rect
                x={leafX(i)}
                y={leafY}
                width={leafW}
                height={34}
                rx={4}
                fill={withAlpha(
                  operation === 'range' && lit('leaf', i) > 0.5 ? palette.ok : accent,
                  0.1 + 0.34 * lit('leaf', i),
                )}
                stroke={
                  lit('leaf', i) > 0.5
                    ? operation === 'range'
                      ? palette.ok
                      : accent
                    : palette.border
                }
                strokeWidth={lit('leaf', i) > 0.5 ? 2 : 1.4}
              />
            </g>
          ))}

          {operation === 'write' ? (
            <text
              x={leafX(3) + leafW / 2}
              y={leafY - 8}
              textAnchor="middle"
              fontSize={fs(11)}
              fontWeight={600}
              fill={palette.warn}
              opacity={stepOn(frame, 2)}
            >
              page rewritten
            </text>
          ) : null}
        </g>
      );
    };

    /* ------------------------------------------------------------- LSM tree */
    const RUNS: readonly { level: string; count: number; height: number }[] = [
      { level: 'L0', count: 3, height: 22 },
      { level: 'L1', count: 2, height: 22 },
      { level: 'L2', count: 1, height: 22 },
    ];

    const lsmTree = (box: SideBox) => {
      const { x, y, w } = box;
      const memW = Math.min(190, w * 0.5);
      const trackX = x + 34;
      const trackW = w - 34;
      const levelY = (i: number) => y + 56 + i * 38;

      // Point reads are answered by one run; the others are skipped by their
      // Bloom filter. Range scans have to merge every run.
      const readRun = { level: 1, index: 0 };
      const runLit = (level: number, index: number): number => {
        if (operation === 'write') return 0;
        if (operation === 'range') return stepOn(frame, 1 + level);
        return level === readRun.level && index === readRun.index ? stepOn(frame, 2) : 0;
      };
      const skipped = (level: number, index: number): boolean =>
        operation === 'point' && !(level === readRun.level && index === readRun.index);

      const accent = operation === 'write' ? palette.ok : palette.accent;

      return (
        <g>
          <rect
            x={x + w / 2 - memW / 2}
            y={y}
            width={memW}
            height={30}
            rx={5}
            fill={withAlpha(
              palette.cache,
              0.12 + 0.32 * (operation === 'write' ? stepOn(frame, 0) : stepOn(frame, 0)),
            )}
            stroke={operation === 'write' ? palette.ok : palette.cache}
            strokeWidth={operation === 'write' ? 2.2 : 1.4}
          />
          <text
            x={x + w / 2}
            y={y + 20}
            textAnchor="middle"
            fontSize={fs(12)}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            memtable + log
          </text>
          {operation === 'write' ? (
            <text
              x={x + w / 2}
              y={y + 46}
              textAnchor="middle"
              fontSize={fs(11)}
              fontWeight={600}
              fill={palette.ok}
              opacity={stepOn(frame, 0)}
            >
              one sequential append
            </text>
          ) : null}

          {RUNS.map((row, level) => {
            const gap = 10;
            const runW = (trackW - (row.count - 1) * gap) / row.count;
            return (
              <g key={row.level}>
                <text
                  x={x}
                  y={levelY(level) + 16}
                  fontSize={fs(11)}
                  fill={palette.textMuted}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {row.level}
                </text>
                {Array.from({ length: row.count }, (_, i) => (
                  <g key={i}>
                    <rect
                      x={trackX + i * (runW + gap)}
                      y={levelY(level)}
                      width={runW}
                      height={row.height}
                      rx={4}
                      fill={withAlpha(palette.data, 0.12 + 0.34 * runLit(level, i))}
                      stroke={runLit(level, i) > 0.5 ? accent : palette.border}
                      strokeWidth={runLit(level, i) > 0.5 ? 2 : 1.4}
                      opacity={skipped(level, i) ? 0.45 : 1}
                    />
                    {skipped(level, i) ? (
                      <text
                        x={trackX + i * (runW + gap) + runW / 2}
                        y={levelY(level) + 15}
                        textAnchor="middle"
                        fontSize={fs(10)}
                        fill={palette.textMuted}
                        opacity={stepOn(frame, 1)}
                      >
                        skipped
                      </text>
                    ) : null}
                  </g>
                ))}
              </g>
            );
          })}

          <text
            x={x + w / 2}
            y={levelY(2) + 44}
            textAnchor="middle"
            fontSize={fs(11)}
            fill={operation === 'point' ? palette.ok : palette.textMuted}
            opacity={operation === 'point' ? stepOn(frame, 1) : 0.8}
          >
            {operation === 'point'
              ? 'a Bloom filter per run answers "definitely not here"'
              : 'compaction merges runs downward, later'}
          </text>
        </g>
      );
    };

    /* -------------------------------------------------------------- readout */
    const readout = (box: SideBox, lines: string[], tone: string, verdict: string) => (
      <g>
        <line
          x1={box.x}
          y1={box.y - 16}
          x2={box.x + box.w}
          y2={box.y - 16}
          stroke={palette.border}
          strokeWidth={1}
        />
        {lines.map((line, i) => (
          <text
            key={line}
            x={box.x}
            y={box.y + 6 + i * fs(22)}
            fontSize={fs(13)}
            fill={palette.text}
            opacity={0.55 + 0.45 * stepOn(frame, i)}
          >
            {line}
          </text>
        ))}
        <text
          x={box.x}
          y={box.y + 14 + lines.length * fs(22)}
          fontSize={fs(14)}
          fontWeight={700}
          fill={tone}
        >
          {verdict}
        </text>
      </g>
    );

    const verdicts: Record<Operation, { btree: string; lsm: string }> = {
      point: { btree: 'Predictable', lsm: 'Usually one run' },
      range: { btree: 'Cheap', lsm: 'Expensive' },
      write: { btree: 'Expensive', lsm: 'Cheap' },
    };
    const tone = (side: 'btree' | 'lsm') => {
      const v = verdicts[operation][side];
      return v === 'Expensive' ? palette.danger : palette.ok;
    };

    const readoutBox = (side: SideBox, compactOffset: number): SideBox =>
      compact
        ? { x: side.x, y: side.y + compactOffset, w: side.w }
        : { x: side.x, y: WIDE.readoutY, w: side.w };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="A B-tree and an LSM tree doing the same operation"
      >
        <text x={L.left.x} y={L.left.y - 42} fontSize={fs(17)} fontWeight={650} fill={palette.text}>
          B-tree
        </text>
        <text
          x={L.right.x}
          y={L.right.y - 42}
          fontSize={fs(17)}
          fontWeight={650}
          fill={palette.text}
        >
          LSM tree
        </text>
        <text
          x={L.left.x}
          y={L.left.y - 22}
          fontSize={fs(12)}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {chosen.query}
        </text>
        {compact ? null : (
          <text
            x={L.right.x}
            y={L.right.y - 22}
            fontSize={fs(12)}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {chosen.query}
          </text>
        )}

        {bTree(L.left)}
        {lsmTree(L.right)}

        {readout(
          readoutBox(L.left, 212),
          COST[operation].btree,
          tone('btree'),
          verdicts[operation].btree,
        )}
        {readout(
          readoutBox(L.right, 212),
          COST[operation].lsm,
          tone('lsm'),
          verdicts[operation].lsm,
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="BTreeVsLsm"
      title="One operation, two index structures"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Counts are the arithmetic of the drawing — six leaves, six runs — not benchmark figures. The point is which side gets cheaper when the operation changes."
      controls={OPERATIONS.map((op) => (
        <WidgetButton
          key={op.id}
          active={operation === op.id}
          onClick={() => {
            setOperation(op.id);
            setRun((n) => n + 1);
          }}
        >
          {op.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
