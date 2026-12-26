'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { usePalette } from '../theme/theme';
import { withAlpha } from '../theme/palette';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Database } from '../primitives/Database';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** Replicas in the diagram. Fixed, because R and W are the interesting dials. */
export const QUORUM_N = 5;

export interface QuorumPreset {
  id: string;
  label: string;
  r: number;
  w: number;
  /** Two lines of commentary. SVG does not wrap; these are pre-split. */
  note: readonly [string, string];
}

export const QUORUM_PRESETS: readonly QuorumPreset[] = [
  {
    id: 'quorum',
    label: 'W 3, R 3',
    r: 3,
    w: 3,
    note: [
      'The usual default. Any read set and any write set share at least one replica,',
      'so the newest version is always among the answers — if you pick it by version.',
    ],
  },
  {
    id: 'fast',
    label: 'W 1, R 1',
    r: 1,
    w: 1,
    note: [
      'The fastest possible pair, and the weakest. One acknowledgement each way,',
      'no overlap, and a read may land on a replica that has heard nothing.',
    ],
  },
  {
    id: 'read-fast',
    label: 'W 5, R 1',
    r: 1,
    w: 5,
    note: [
      'Reads are one hop and always current. Writes wait for the slowest replica,',
      'and one replica being down stops writes entirely.',
    ],
  },
  {
    id: 'write-fast',
    label: 'W 1, R 5',
    r: 5,
    w: 1,
    note: [
      'Writes are one hop. Reads must hear from every replica, so a read now fails',
      'whenever any single replica is unavailable. Rarely what anyone wants.',
    ],
  },
  {
    id: 'trap',
    label: 'W 2, R 2',
    r: 2,
    w: 2,
    note: [
      'Looks like a quorum and is not: 2 + 2 is 4, which is not more than 5.',
      'The read set can miss the write set completely, and nothing warns you.',
    ],
  },
];

interface Geometry {
  width: number;
  height: number;
  scale: number;
  nodeY: number;
  nodeW: number;
  nodeH: number;
  spacing: number;
  centreX: number;
  writeBandY: number;
  chipY: number;
  readBandY: number;
  bandH: number;
  tileY: number;
  tileW: number;
  tileH: number;
  tileGap: number;
  stacked: boolean;
  footerY: number;
}

const WIDE: Geometry = {
  width: 920,
  height: 500,
  scale: 1,
  nodeY: 166,
  nodeW: 110,
  nodeH: 86,
  spacing: 164,
  centreX: 460,
  writeBandY: 56,
  chipY: 242,
  readBandY: 288,
  bandH: 36,
  tileY: 342,
  tileW: 280,
  tileH: 92,
  tileGap: 20,
  stacked: false,
  footerY: 464,
};

const COMPACT: Geometry = {
  width: 560,
  height: 860,
  scale: 0.9,
  nodeY: 170,
  nodeW: 84,
  nodeH: 76,
  spacing: 100,
  centreX: 280,
  writeBandY: 62,
  chipY: 240,
  readBandY: 284,
  bandH: 34,
  tileY: 340,
  tileW: 470,
  tileH: 88,
  tileGap: 14,
  stacked: true,
  footerY: 716,
};

export type QuorumCalculatorProps = StaticFrameProps & {
  initialPreset?: string;
  /** Drives the preset from outside — used by the lesson video. */
  preset?: string;
};

/**
 * N replicas, a write set, a read set, and whether they touch.
 *
 * The write set is drawn as the first W replicas and the read set as the last
 * R, which is not how a real client chooses them — any W and any R will do —
 * but it puts the worst case on screen. If those two particular sets overlap
 * then every pair of sets does, which is exactly what R + W > N asserts.
 */
export function QuorumCalculator({
  staticFrame,
  presentation = false,
  initialPreset = 'quorum',
  preset: presetProp,
}: QuorumCalculatorProps) {
  const palette = usePalette();
  const [presetState, setPreset] = useState(initialPreset);
  const [run, setRun] = useState(0);
  const presetId = presetProp ?? presetState;
  const preset =
    QUORUM_PRESETS.find((p) => p.id === presetId) ?? (QUORUM_PRESETS[0] as QuorumPreset);

  const frame = useFrame(staticFrame, {
    durationInFrames: 70,
    loop: false,
    settledFrame: 70,
    restartKey: run,
  });

  const { r, w } = preset;
  const overlaps = r + w > QUORUM_N;
  /** Written replicas are the first W; read replicas are the last R. */
  const written = (i: number) => i < w;
  const read = (i: number) => i >= QUORUM_N - r;

  const drawing = ({ compact }: WidgetLayout) => {
    const G = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.max(9, Math.round(size * G.scale));
    const settle = progress(frame, 8, 20, easeOutCubic);
    const nodeX = (i: number) => G.centreX + (i - 2) * G.spacing;

    const band = (
      from: number,
      to: number,
      y: number,
      tone: string,
      text: string,
      above: boolean,
    ) => {
      const spanX1 = nodeX(from) - G.nodeW / 2 - fs(10);
      const spanX2 = nodeX(to) + G.nodeW / 2 + fs(10);
      // The band is sized from the replicas it covers, but its label is one
      // unwrappable line: R = 1 would draw a one-replica box around a twenty
      // character string, and the text ran out of both ends of it. Widen the
      // band to its own text where the span is the smaller of the two. 0.58em
      // is a deliberate over-estimate of the average advance at weight 650.
      const minWidth = text.length * fs(16) * 0.58 + fs(20);
      const centre = (spanX1 + spanX2) / 2;
      const margin = fs(8);
      let x1 = Math.min(spanX1, centre - minWidth / 2);
      let x2 = Math.max(spanX2, centre + minWidth / 2);
      // A widened band at either end of the row would hang off the stage, so
      // slide it back on. The ticks below still tie it to its own replicas.
      if (x2 > G.width - margin) {
        const shift = x2 - (G.width - margin);
        x1 -= shift;
        x2 -= shift;
      }
      if (x1 < margin) {
        const shift = margin - x1;
        x1 += shift;
        x2 += shift;
      }
      x1 = Math.max(margin, x1);
      x2 = Math.min(G.width - margin, x2);
      return (
        <g>
          <rect
            x={x1}
            y={y}
            width={x2 - x1}
            height={G.bandH}
            rx={8}
            fill={withAlpha(tone, 0.16)}
            stroke={tone}
            strokeWidth={1.6}
          />
          <Label x={(x1 + x2) / 2} y={y + G.bandH / 2} size={fs(16)} weight={650} color={tone}>
            {text}
          </Label>
          {/* A tick from the band down (or up) to the replica row, so the band
              is visibly about those replicas and not a floating caption. */}
          {Array.from({ length: to - from + 1 }, (_, k) => (
            <line
              key={k}
              x1={nodeX(from + k)}
              y1={above ? y + G.bandH : y}
              x2={nodeX(from + k)}
              y2={above ? G.nodeY - G.nodeH / 2 : G.nodeY + G.nodeH / 2 + fs(22)}
              stroke={tone}
              strokeWidth={1.3}
              opacity={0.5}
            />
          ))}
        </g>
      );
    };

    const TILES: readonly { label: string; value: string; tone: string; big?: boolean }[] = [
      {
        label: 'R + W against N',
        value: `${r} + ${w} = ${r + w} ${overlaps ? '>' : 'vs'} ${QUORUM_N}`,
        tone: overlaps ? palette.ok : palette.danger,
        big: true,
      },
      {
        label: 'The read returns',
        value: overlaps ? 'v7, the newest' : 'v6, one behind',
        tone: overlaps ? palette.ok : palette.danger,
      },
      {
        label: 'Replicas that may be down',
        value: `writes ${QUORUM_N - w}, reads ${QUORUM_N - r}`,
        tone: QUORUM_N - w === 0 || QUORUM_N - r === 0 ? palette.warn : palette.textMuted,
      },
    ];

    const tileX = (i: number) =>
      G.stacked
        ? (G.width - G.tileW) / 2
        : (G.width - (3 * G.tileW + 2 * G.tileGap)) / 2 + i * (G.tileW + G.tileGap);
    const tileTop = (i: number) => (G.stacked ? G.tileY + i * (G.tileH + G.tileGap) : G.tileY);

    return (
      <Stage
        width={G.width}
        height={G.height}
        background={!presentation}
        title="Five replicas, a write set, a read set, and whether the two overlap"
      >
        <Label
          x={G.width / 2}
          y={fs(26)}
          size={fs(18)}
          weight={650}
          color={overlaps ? palette.ok : palette.danger}
        >
          {`N = ${QUORUM_N}, W = ${w}, R = ${r}`}
        </Label>

        {band(0, w - 1, G.writeBandY, palette.data, `W = ${w} acknowledge the write`, true)}
        {band(
          QUORUM_N - r,
          QUORUM_N - 1,
          G.readBandY,
          palette.client,
          `R = ${r} answer the read`,
          false,
        )}

        {Array.from({ length: QUORUM_N }, (_, i) => {
          const isWritten = written(i);
          const isRead = read(i);
          const both = isWritten && isRead;
          const tint = both
            ? palette.ok
            : isWritten
              ? palette.data
              : isRead
                ? palette.client
                : undefined;
          return (
            <g key={i}>
              <Database
                x={nodeX(i)}
                y={G.nodeY}
                width={G.nodeW}
                height={G.nodeH}
                label={`replica ${i + 1}`}
                {...(tint ? { color: tint } : {})}
                dimmed={!isWritten && !isRead}
                highlight={both ? settle : 0}
              />
              {/* The version each replica actually holds: the read has to pick
                  the newest from what came back, which is the part R + W > N
                  does not do for you. */}
              <rect
                x={nodeX(i) - fs(36)}
                y={G.chipY}
                width={fs(72)}
                height={fs(30)}
                rx={7}
                fill={withAlpha(isWritten ? palette.ok : palette.warn, 0.16)}
                stroke={isWritten ? palette.ok : palette.warn}
                strokeWidth={1.4}
              />
              <text
                x={nodeX(i)}
                y={G.chipY + fs(21)}
                textAnchor="middle"
                fontSize={fs(16)}
                fontWeight={700}
                fill={isWritten ? palette.ok : palette.warn}
                style={{ fontFamily: MONO_STACK }}
              >
                {isWritten ? 'v7' : 'v6'}
              </text>
            </g>
          );
        })}

        {TILES.map((tile, i) => (
          <g key={tile.label}>
            <rect
              x={tileX(i)}
              y={tileTop(i)}
              width={G.tileW}
              height={G.tileH}
              rx={9}
              fill={palette.surface}
              stroke={tile.tone}
              strokeWidth={1.6}
            />
            <Label
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(24)}
              size={fs(13)}
              color={palette.textMuted}
            >
              {tile.label}
            </Label>
            {/* 24 characters is the ceiling for a 280-wide tile at 19px. */}
            <Caption
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(58)}
              lines={[tile.value]}
              size={tile.big ? fs(22) : fs(19)}
              color={tile.tone}
              lineHeight={1.3}
            />
          </g>
        ))}

        <Caption
          x={G.width / 2}
          y={G.footerY}
          lines={[...preset.note]}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="QuorumCalculator"
      title="R + W > N, and what each pair actually buys"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="The write set is drawn as the first W replicas and the read set as the last R, which puts the worst case on screen: if those two sets overlap, every choice of sets does. Versions shown assume the write of v7 reached exactly its W replicas and no read repair has run yet."
      controls={QUORUM_PRESETS.map((p) => (
        <WidgetButton
          key={p.id}
          active={preset.id === p.id}
          onClick={() => {
            setPreset(p.id);
            setRun((n) => n + 1);
          }}
        >
          {p.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
