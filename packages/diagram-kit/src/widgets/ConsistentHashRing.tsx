'use client';

import { useMemo, useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn, interpolate, stagger } from '../anim/helpers';
import { progress } from '../anim/interpolate';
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
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/**
 * Two layouts for one drawing. Wide puts the stats panel beside the ring;
 * compact stacks it underneath with room for readable type. Everything the
 * drawing code needs is read from here, so neither layout is special-cased
 * further down.
 */
const WIDE = {
  width: 800,
  height: 450,
  centre: { x: 268, y: 225 },
  radius: 148,
  panelX: 520,
  panelY: 62,
  panelWidth: 256,
  barWidth: 196,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  // Tall enough for the whole stats block beneath the ring: the servers legend
  // and the two comparison bars both end around y = 885.
  height: 920,
  centre: { x: 280, y: 240 },
  radius: 176,
  panelX: 40,
  panelY: 468,
  panelWidth: 480,
  barWidth: 300,
  scale: 1.25,
} as const;

const NODE_NAMES = ['node-a', 'node-b', 'node-c', 'node-d', 'node-e', 'node-f', 'node-g'];
const REPLICA_CHOICES = [1, 8, 64] as const;

export interface ConsistentHashRingProps extends StaticFrameProps {
  /**
   * How many physical nodes to start with. Interactively this seeds the state
   * the buttons then own; under `presentation` it is read live on every frame,
   * so a composition can change it across narration beats. See D-032.
   */
  initialNodes?: number;
  /**
   * Ring positions per physical node. 1 is the naive ring. Live under
   * `presentation`, seed-only interactively, exactly as `initialNodes`.
   */
  initialReplicas?: number;
  keyCount?: number;
  /**
   * Node set to compare against. Keys whose owner differs are drawn in the
   * "moved" colour and the remap figure is shown. Compositions drive this to
   * stage the "a node joins" beat; interactively it is set by the buttons.
   */
  comparedWith?: string[];
  /**
   * Configuration to sweep *from*, for a composition that holds one ring on
   * screen across several narration beats instead of cutting to a new one.
   * Interactively the widget tracks this itself; a composition has no state
   * between frames, so it passes both ends and the progress.
   */
  handoverFrom?: { nodes: number; replicas: number };
  /** 0..1 progress of that sweep. 1, or omitted, draws no handover. */
  handoverProgress?: number;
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
/** Frames an arc takes to change hands. Long enough to follow, short enough
 *  to feel like an answer to the click that caused it. */
const HANDOVER_FRAMES = 20;

export function ConsistentHashRing({
  staticFrame,
  presentation = false,
  initialNodes = 4,
  initialReplicas = 1,
  keyCount = 260,
  comparedWith,
  handoverFrom,
  handoverProgress,
}: ConsistentHashRingProps) {
  const palette = usePalette();
  const [nodeCountState, setNodeCount] = useState(initialNodes);
  const [replicasState, setReplicas] = useState(initialReplicas);
  const [previousNodes, setPreviousNodes] = useState<string[] | null>(null);
  // Bumped by every control. The clock replays from zero on each change, so the
  // drawing is still until the reader does something, and then it moves.
  const [change, setChange] = useState(0);
  // The ring as it was before that change, kept only to draw the handover.
  // Deliberately separate from `previousNodes`, which drives the *statistics*:
  // a virtual-node change should re-draw but must not claim keys moved.
  const [sweepFrom, setSweepFrom] = useState<RingEntry[] | null>(null);

  const frame = useFrame(staticFrame, {
    durationInFrames: 90,
    loop: false,
    settledFrame: 90,
    restartKey: change,
  });

  /*
   * The same presentation split `sweepRing` and `handover` take below, and for
   * the same reason. Interactively the buttons own this configuration, so it
   * has to live in state. But a composition keeps one instance of this widget
   * mounted for a whole <Scene> and drives the configuration by prop, and
   * state seeded from a prop never hears the second value: `useState` reads
   * its argument once. Reading the prop directly under `presentation` is what
   * lets one mounted ring follow several narration beats.
   *
   * D-032 has what that cost. The 62-second ring scene in `consistent-hashing`
   * drew the first beat's four nodes for all 62 seconds, so the video spent the
   * back half of its main scene arguing for virtual nodes over a panel reading
   * "4 nodes, 1 position each". No check in this repository could see it:
   * `stills` mounts fresh every frame and is always right, `coverage` sees a
   * completely full frame that is simply the wrong one, and `validate` does not
   * look at pixels. Only a frame pulled out of the encoded MP4 showed it.
   */
  const nodeCount = presentation ? initialNodes : nodeCountState;
  const replicas = presentation ? initialReplicas : replicasState;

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

  /*
   * A node's colour is its position in NODE_NAMES, and every node list here is
   * a prefix of that array — so this is stable across an add or a remove, and
   * a node that has just been removed still draws in the colour it had.
   */
  const colorFor = (node: string) => nodeColorFor(palette, Math.max(NODE_NAMES.indexOf(node), 0));

  /*
   * Handover, not a jump. For twenty frames after a change the ring holds its
   * previous colours and the new arcs sweep over them, so you watch the key
   * space change owner instead of finding that it already has. Arcs that did
   * not change owner sweep their own colour over itself and stay invisible,
   * which is why no arc needs special-casing.
   *
   * A composition drives the same sweep through `handoverFrom` and
   * `handoverProgress`: it has no state between frames, so it passes both ends
   * of the change and how far through it the narration is.
   */
  const sweepNodes = handoverFrom?.nodes;
  const sweepReplicas = handoverFrom?.replicas;
  const presentationSweep = useMemo(
    () =>
      presentation && sweepNodes !== undefined && sweepReplicas !== undefined
        ? buildRing(NODE_NAMES.slice(0, sweepNodes), sweepReplicas)
        : null,
    [presentation, sweepNodes, sweepReplicas],
  );

  const sweepRing = presentation ? presentationSweep : sweepFrom;
  const handing = sweepRing !== null;
  const handover = presentation
    ? (handoverProgress ?? 1)
    : progress(frame, 0, HANDOVER_FRAMES, easeOutCubic);

  const ringOpacity = fadeIn(frame, 0, 14);
  const keysOpacity = fadeIn(frame, 10, 16);

  // With many replicas the individual markers become noise; show the arcs only.
  const showMarkers = replicas <= 8;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    // Type scales with the layout, so compact stays legible on a phone.
    const fs = (size: number) => Math.round(size * L.scale);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title={`Consistent hash ring with ${nodes.length} nodes and ${replicas} position${replicas === 1 ? '' : 's'} per node`}
      >
        <circle
          cx={L.centre.x}
          cy={L.centre.y}
          r={L.radius}
          fill="none"
          stroke={palette.border}
          strokeWidth={fs(22)}
          opacity={ringOpacity * 0.5}
        />

        {handing && handover < 1 && sweepRing
          ? arcs(sweepRing).map(({ entry, from, to }, i) => (
              <path
                key={`was-${entry.node}-${entry.replica}-${i}`}
                d={arcPath(L.centre.x, L.centre.y, L.radius, from, to)}
                fill="none"
                stroke={colorFor(entry.node)}
                strokeWidth={fs(22)}
                opacity={ringOpacity * 0.85}
                strokeLinecap="butt"
              />
            ))
          : null}

        {arcs(ring).map(({ entry, from, to }, i) => (
          <path
            key={`${entry.node}-${entry.replica}-${i}`}
            d={arcPath(L.centre.x, L.centre.y, L.radius, from, to)}
            fill="none"
            stroke={colorFor(entry.node)}
            strokeWidth={fs(22)}
            opacity={ringOpacity * 0.85}
            strokeLinecap="butt"
            /* pathLength normalises every arc to 1, so one dash offset sweeps
               a short arc and a long one at the same rate. */
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - handover}
          />
        ))}

        {/* 0 at twelve o'clock, so the wrap-around point is where a reader expects it. */}
        <Label
          x={L.centre.x}
          y={L.centre.y - L.radius - 26}
          size={FONT.small}
          color={palette.textMuted}
          mono
        >
          0
        </Label>
        <Label
          x={L.centre.x}
          y={L.centre.y - L.radius - 40}
          size={FONT.small}
          color={palette.textMuted}
        >
          hash space wraps here
        </Label>

        {keys.map((key, i) => {
          const owner = ownerOf(ring, key);
          const wasOwner = compareRing ? ownerOf(compareRing, key) : owner;
          const didMove = owner !== wasOwner;
          const at = pointOnCircle(
            L.centre.x,
            L.centre.y,
            L.radius - fs(30),
            ringFraction(key) * 360,
          );
          const appear = fadeIn(frame, 10 + stagger(i % 24, 0.4), 12);
          return (
            <circle
              key={key}
              cx={at.x}
              cy={at.y}
              r={fs(didMove ? 3.6 : 2.4)}
              fill={didMove ? palette.danger : owner ? colorFor(owner) : palette.textMuted}
              opacity={keysOpacity * appear * (didMove ? 1 : 0.75)}
            />
          );
        })}

        {showMarkers
          ? ring.map((entry, i) => {
              const at = pointOnCircle(L.centre.x, L.centre.y, L.radius, entry.position * 360);
              const isNew = compareNodes ? !compareNodes.includes(entry.node) : false;
              const pop = interpolate(frame, [6 + stagger(i, 1.5), 22 + stagger(i, 1.5)], [0, 1], {
                easing: easeOutCubic,
              });
              return (
                <g key={`${entry.node}-${entry.replica}`} opacity={pop}>
                  <circle
                    cx={at.x}
                    cy={at.y}
                    r={fs(isNew ? 9 : 7)}
                    fill={palette.bg}
                    stroke={colorFor(entry.node)}
                    strokeWidth={fs(isNew ? 3.5 : 2.5)}
                  />
                  {replicas === 1 ? (
                    <text
                      x={
                        pointOnCircle(
                          L.centre.x,
                          L.centre.y,
                          L.radius + fs(26),
                          entry.position * 360,
                        ).x
                      }
                      y={
                        pointOnCircle(
                          L.centre.x,
                          L.centre.y,
                          L.radius + fs(26),
                          entry.position * 360,
                        ).y
                      }
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={fs(FONT.small)}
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

        {/* ---- stats panel: beside the ring when wide, beneath it when not ---- */}
        <g opacity={fadeIn(frame, 18, 14)} transform={`translate(${L.panelX} ${L.panelY})`}>
          <Label x={0} y={0} size={fs(FONT.small)} color={palette.textMuted} anchor="start">
            Ring
          </Label>
          <Label x={0} y={fs(26)} size={fs(20)} anchor="start">
            {`${nodes.length} nodes, ${replicas} position${replicas === 1 ? '' : 's'} each`}
          </Label>
          <Label x={0} y={fs(50)} size={fs(FONT.sublabel)} color={palette.textMuted} anchor="start">
            {`${ring.length} positions on the ring, ${keys.length} keys`}
          </Label>

          <Label x={0} y={fs(92)} size={fs(FONT.small)} color={palette.textMuted} anchor="start">
            Busiest node against fair share
          </Label>
          <text
            x={0}
            y={fs(124)}
            fontSize={fs(30)}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${stats.peakToMean.toFixed(2)}x`}
          </text>
          <Label
            x={0}
            y={fs(148)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {stats.peakToMean > 1.25 ? 'lopsided — add virtual nodes' : 'evenly spread'}
          </Label>

          <line
            x1={0}
            y1={fs(176)}
            x2={L.panelWidth}
            y2={fs(176)}
            stroke={palette.border}
            strokeWidth={1}
          />

          {moved !== null && moduloMoved !== null ? (
            <>
              <Label
                x={0}
                y={fs(202)}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="start"
              >
                Keys that moved
              </Label>

              {/* Percentages sit beside their bars, never inside: at small
                values the fill is narrower than the text. */}
              {(
                [
                  { y: fs(220), value: moved, color: palette.ok, label: 'hash ring' },
                  { y: fs(264), value: moduloMoved, color: palette.danger, label: 'hash(key) % n' },
                ] as const
              ).map((bar) => (
                <g key={bar.label}>
                  <rect
                    x={0}
                    y={bar.y}
                    width={L.barWidth}
                    height={fs(22)}
                    rx={5}
                    fill={withAlpha(palette.border, 0.5)}
                  />
                  <rect
                    x={0}
                    y={bar.y}
                    width={Math.max(3, L.barWidth * bar.value)}
                    height={fs(22)}
                    rx={5}
                    fill={bar.color}
                  />
                  <text
                    x={L.barWidth + 10}
                    y={bar.y + fs(16)}
                    fontSize={fs(16)}
                    fontWeight={700}
                    fill={bar.color}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {`${(bar.value * 100).toFixed(1)}%`}
                  </text>
                  <Label
                    x={0}
                    y={bar.y + fs(33)}
                    size={fs(FONT.small)}
                    color={palette.textMuted}
                    anchor="start"
                  >
                    {bar.label}
                  </Label>
                </g>
              ))}

              <Label
                x={0}
                y={fs(332)}
                size={fs(FONT.sublabel)}
                color={palette.textMuted}
                anchor="start"
              >
                {`${(moduloMoved / Math.max(moved, 0.0001)).toFixed(0)}x fewer keys move`}
              </Label>
            </>
          ) : (
            <>
              <Label
                x={0}
                y={fs(202)}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="start"
              >
                Servers
              </Label>
              {nodes.map((node, i) => (
                <g key={node}>
                  <rect
                    x={0}
                    y={fs(218) + i * fs(26)}
                    width={fs(14)}
                    height={fs(14)}
                    rx={4}
                    fill={colorFor(node)}
                  />
                  <Label
                    x={fs(24)}
                    y={fs(226) + i * fs(26)}
                    size={fs(FONT.sublabel)}
                    color={palette.text}
                    anchor="start"
                    mono
                  >
                    {node}
                  </Label>
                  <Label
                    x={L.panelWidth}
                    y={fs(226) + i * fs(26)}
                    size={fs(FONT.sublabel)}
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
  };

  return (
    <WidgetFrame
      id="ConsistentHashRing"
      title="Consistent hash ring"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Each key belongs to the first node clockwise from its hash. Adding a node only steals the arc behind it, so only the keys in that arc move."
      controls={
        <>
          <WidgetButton
            onClick={() => {
              if (nodeCount >= NODE_NAMES.length) return;
              setPreviousNodes(NODE_NAMES.slice(0, nodeCount));
              setSweepFrom(ring);
              setNodeCount(nodeCount + 1);
              setChange((n) => n + 1);
            }}
          >
            Add a node
          </WidgetButton>
          <WidgetButton
            onClick={() => {
              if (nodeCount <= 2) return;
              setPreviousNodes(NODE_NAMES.slice(0, nodeCount));
              setSweepFrom(ring);
              setNodeCount(nodeCount - 1);
              setChange((n) => n + 1);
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
                if (choice === replicas) return;
                setPreviousNodes(null);
                setSweepFrom(ring);
                setReplicas(choice);
                setChange((n) => n + 1);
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
