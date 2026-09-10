'use client';

import { useMemo, useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn, interpolate, stagger } from '../anim/helpers';
import { easeOutCubic } from '../anim/easing';
import { arcPath, pointOnCircle } from '../anim/geometry';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import {
  buildRing,
  loadStats,
  moduloRemapFraction,
  ownerOf,
  remapFraction,
  ringFraction,
  sampleKeys,
  type RingEntry,
} from '../lib/hash-ring';
import { WidgetButton, WidgetFrame } from './WidgetFrame';

const WIDTH = 800;
const HEIGHT = 450;
const CENTRE = { x: 268, y: 225 };
const RADIUS = 148;
const BAR_WIDTH = 196;

const NODE_NAMES = ['node-a', 'node-b', 'node-c', 'node-d', 'node-e', 'node-f', 'node-g'];
const REPLICA_CHOICES = [1, 8, 64] as const;

export interface ConsistentHashRingProps extends StaticFrameProps {
  /** How many physical nodes to start with. */
  initialNodes?: number;
  /** Ring positions per physical node. 1 is the naive ring. */
  initialReplicas?: number;
  keyCount?: number;
  /**
   * Node set to compare against. Keys whose owner differs are drawn in the
   * "moved" colour and the remap figure is shown. Compositions drive this to
   * stage the "a node joins" beat; interactively it is set by the buttons.
   */
  comparedWith?: string[];
}

const nodeColorFor = (palette: ReturnType<typeof usePalette>, index: number): string =>
  [
    palette.compute,
    palette.data,
    palette.cache,
    palette.queue,
    palette.route,
    palette.edge,
    palette.client,
  ][index % 7] as string;

/** Arc each ring entry owns: from the previous entry, clockwise, to this one. */
function arcs(ring: readonly RingEntry[]): { entry: RingEntry; from: number; to: number }[] {
  return ring.map((entry, i) => {
    const previous = ring[(i - 1 + ring.length) % ring.length] as RingEntry;
    return { entry, from: previous.position * 360, to: entry.position * 360 };
  });
}

/**
 * The hash ring, drawn as it actually behaves: nodes at hashed positions, keys
 * at hashed positions, each key owned by the first node clockwise.
 *
 * The number it exists to make visible is the remap percentage — how much of
 * the keyspace moves when the cluster changes size — next to what modulo
 * hashing would have moved for the same change.
 */
export function ConsistentHashRing({
  staticFrame,
  presentation = false,
  initialNodes = 4,
  initialReplicas = 1,
  keyCount = 260,
  comparedWith,
}: ConsistentHashRingProps) {
  const palette = usePalette();
  const [nodeCount, setNodeCount] = useState(initialNodes);
  const [replicas, setReplicas] = useState(initialReplicas);
  const [previousNodes, setPreviousNodes] = useState<string[] | null>(null);

  const frame = useFrame(staticFrame, { durationInFrames: 90, loop: false });

  const nodes = useMemo(() => NODE_NAMES.slice(0, nodeCount), [nodeCount]);
  const keys = useMemo(() => sampleKeys(keyCount), [keyCount]);
  const ring = useMemo(() => buildRing(nodes, replicas), [nodes, replicas]);

  // Compositions pass `comparedWith`; the buttons set `previousNodes`.
  const compareNodes = comparedWith ?? previousNodes;
  const compareRing = useMemo(
    () => (compareNodes ? buildRing(compareNodes, replicas) : null),
    [compareNodes, replicas],
  );

  const stats = useMemo(() => loadStats(ring, keys), [ring, keys]);
  const moved = useMemo(
    () => (compareRing ? remapFraction(compareRing, ring, keys) : null),
    [compareRing, ring, keys],
  );
  const moduloMoved = useMemo(
    () => (compareNodes ? moduloRemapFraction(compareNodes, nodes, keys) : null),
    [compareNodes, nodes, keys],
  );

  const nodeIndex = new Map(nodes.map((node, i) => [node, i]));
  const colorFor = (node: string) => nodeColorFor(palette, nodeIndex.get(node) ?? 0);

  const ringOpacity = fadeIn(frame, 0, 14);
  const keysOpacity = fadeIn(frame, 10, 16);

  // With many replicas the individual markers become noise; show the arcs only.
  const showMarkers = replicas <= 8;

  const drawing = (
    <Stage
      width={WIDTH}
      height={HEIGHT}
      background={!presentation}
      title={`Consistent hash ring with ${nodes.length} nodes and ${replicas} position${replicas === 1 ? '' : 's'} per node`}
    >
      <circle
        cx={CENTRE.x}
        cy={CENTRE.y}
        r={RADIUS}
        fill="none"
        stroke={palette.border}
        strokeWidth={22}
        opacity={ringOpacity * 0.5}
      />

      {arcs(ring).map(({ entry, from, to }, i) => (
        <path
          key={`${entry.node}-${entry.replica}-${i}`}
          d={arcPath(CENTRE.x, CENTRE.y, RADIUS, from, to)}
          fill="none"
          stroke={colorFor(entry.node)}
          strokeWidth={22}
          opacity={ringOpacity * 0.85}
          strokeLinecap="butt"
        />
      ))}

      {/* 0 at twelve o'clock, so the wrap-around point is where a reader expects it. */}
      <Label
        x={CENTRE.x}
        y={CENTRE.y - RADIUS - 26}
        size={FONT.small}
        color={palette.textMuted}
        mono
      >
        0
      </Label>
      <Label x={CENTRE.x} y={CENTRE.y - RADIUS - 40} size={FONT.small} color={palette.textMuted}>
        hash space wraps here
      </Label>

      {keys.map((key, i) => {
        const owner = ownerOf(ring, key);
        const wasOwner = compareRing ? ownerOf(compareRing, key) : owner;
        const didMove = owner !== wasOwner;
        const at = pointOnCircle(CENTRE.x, CENTRE.y, RADIUS - 30, ringFraction(key) * 360);
        const appear = fadeIn(frame, 10 + stagger(i % 24, 0.4), 12);
        return (
          <circle
            key={key}
            cx={at.x}
            cy={at.y}
            r={didMove ? 3.6 : 2.4}
            fill={didMove ? palette.danger : owner ? colorFor(owner) : palette.textMuted}
            opacity={keysOpacity * appear * (didMove ? 1 : 0.75)}
          />
        );
      })}

      {showMarkers
        ? ring.map((entry, i) => {
            const at = pointOnCircle(CENTRE.x, CENTRE.y, RADIUS, entry.position * 360);
            const isNew = compareNodes ? !compareNodes.includes(entry.node) : false;
            const pop = interpolate(frame, [6 + stagger(i, 1.5), 22 + stagger(i, 1.5)], [0, 1], {
              easing: easeOutCubic,
            });
            return (
              <g key={`${entry.node}-${entry.replica}`} opacity={pop}>
                <circle
                  cx={at.x}
                  cy={at.y}
                  r={isNew ? 9 : 7}
                  fill={palette.bg}
                  stroke={colorFor(entry.node)}
                  strokeWidth={isNew ? 3.5 : 2.5}
                />
                {replicas === 1 ? (
                  <text
                    x={pointOnCircle(CENTRE.x, CENTRE.y, RADIUS + 26, entry.position * 360).x}
                    y={pointOnCircle(CENTRE.x, CENTRE.y, RADIUS + 26, entry.position * 360).y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={FONT.small}
                    fontWeight={700}
                    fill={colorFor(entry.node)}
                  >
                    {entry.node.replace('node-', '').toUpperCase()}
                  </text>
                ) : null}
              </g>
            );
          })
        : null}

      {/* ---- side panel ---- */}
      <g opacity={fadeIn(frame, 18, 14)}>
        <Label x={520} y={62} size={FONT.small} color={palette.textMuted} anchor="start">
          RING
        </Label>
        <Label x={520} y={86} size={20} anchor="start">
          {`${nodes.length} nodes, ${replicas} position${replicas === 1 ? '' : 's'} each`}
        </Label>
        <Label x={520} y={110} size={FONT.sublabel} color={palette.textMuted} anchor="start">
          {`${ring.length} positions on the ring, ${keys.length} keys`}
        </Label>

        <Label x={520} y={152} size={FONT.small} color={palette.textMuted} anchor="start">
          BUSIEST NODE vs FAIR SHARE
        </Label>
        <text
          x={520}
          y={182}
          fontSize={30}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${stats.peakToMean.toFixed(2)}x`}
        </text>
        <Label x={520} y={206} size={FONT.sublabel} color={palette.textMuted} anchor="start">
          {stats.peakToMean > 1.25 ? 'lopsided — add virtual nodes' : 'evenly spread'}
        </Label>

        {moved !== null && moduloMoved !== null ? (
          <>
            <line x1={520} y1={236} x2={776} y2={236} stroke={palette.border} strokeWidth={1} />
            <Label x={520} y={262} size={FONT.small} color={palette.textMuted} anchor="start">
              KEYS THAT MOVED
            </Label>

            {/* Percentages sit beside their bars, never inside: at small
                values the fill is narrower than the text. */}
            {(
              [
                { y: 280, value: moved, color: palette.ok, label: 'hash ring' },
                { y: 324, value: moduloMoved, color: palette.danger, label: 'hash(key) % n' },
              ] as const
            ).map((bar) => (
              <g key={bar.label}>
                <rect
                  x={520}
                  y={bar.y}
                  width={BAR_WIDTH}
                  height={22}
                  rx={5}
                  fill={withAlpha(palette.border, 0.5)}
                />
                <rect
                  x={520}
                  y={bar.y}
                  width={Math.max(3, BAR_WIDTH * bar.value)}
                  height={22}
                  rx={5}
                  fill={bar.color}
                />
                <text
                  x={520 + BAR_WIDTH + 10}
                  y={bar.y + 16}
                  fontSize={16}
                  fontWeight={700}
                  fill={bar.color}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {`${(bar.value * 100).toFixed(1)}%`}
                </text>
                <Label
                  x={520}
                  y={bar.y + 33}
                  size={FONT.small}
                  color={palette.textMuted}
                  anchor="start"
                >
                  {bar.label}
                </Label>
              </g>
            ))}

            <Label x={520} y={392} size={FONT.sublabel} color={palette.textMuted} anchor="start">
              {`${(moduloMoved / Math.max(moved, 0.0001)).toFixed(0)}x fewer keys move`}
            </Label>
          </>
        ) : (
          <>
            <line x1={520} y1={236} x2={776} y2={236} stroke={palette.border} strokeWidth={1} />
            <Label x={520} y={262} size={FONT.small} color={palette.textMuted} anchor="start">
              SERVERS
            </Label>
            {nodes.map((node, i) => (
              <g key={node}>
                <rect
                  x={520}
                  y={278 + i * 26}
                  width={14}
                  height={14}
                  rx={4}
                  fill={colorFor(node)}
                />
                <Label
                  x={544}
                  y={286 + i * 26}
                  size={FONT.sublabel}
                  color={palette.text}
                  anchor="start"
                  mono
                >
                  {node}
                </Label>
                <Label
                  x={776}
                  y={286 + i * 26}
                  size={FONT.sublabel}
                  color={palette.textMuted}
                  anchor="end"
                >
                  {`${((stats.shares.get(node) ?? 0) * 100).toFixed(1)}% of ring`}
                </Label>
              </g>
            ))}
          </>
        )}
      </g>
    </Stage>
  );

  return (
    <WidgetFrame
      id="ConsistentHashRing"
      title="Consistent hash ring"
      presentation={presentation}
      ratio={WIDTH / HEIGHT}
      caption="Each key belongs to the first node clockwise from its hash. Adding a node only steals the arc behind it, so only the keys in that arc move."
      controls={
        <>
          <WidgetButton
            onClick={() => {
              if (nodeCount >= NODE_NAMES.length) return;
              setPreviousNodes(NODE_NAMES.slice(0, nodeCount));
              setNodeCount(nodeCount + 1);
            }}
          >
            Add a node
          </WidgetButton>
          <WidgetButton
            onClick={() => {
              if (nodeCount <= 2) return;
              setPreviousNodes(NODE_NAMES.slice(0, nodeCount));
              setNodeCount(nodeCount - 1);
            }}
          >
            Remove a node
          </WidgetButton>
          <span style={{ fontSize: 13, color: palette.textMuted, marginLeft: 4 }}>
            Positions per node:
          </span>
          {REPLICA_CHOICES.map((choice) => (
            <WidgetButton
              key={choice}
              active={replicas === choice}
              onClick={() => {
                setPreviousNodes(null);
                setReplicas(choice);
              }}
            >
              {String(choice)}
            </WidgetButton>
          ))}
          {previousNodes ? (
            <WidgetButton onClick={() => setPreviousNodes(null)}>Clear highlight</WidgetButton>
          ) : null}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
