'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { clamp01 } from '../anim/interpolate';
import { usePalette } from '../theme/theme';
import { withAlpha } from '../theme/palette';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Server } from '../primitives/Server';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type RaftScenario = 'steady' | 'failover' | 'split';

export const RAFT_SCENARIOS: readonly { id: RaftScenario; label: string }[] = [
  { id: 'steady', label: 'Steady state' },
  { id: 'failover', label: 'The leader fails' },
  { id: 'split', label: 'Split 3-2' },
];

export type RaftRole = 'leader' | 'follower' | 'candidate' | 'dead';

interface NodeState {
  role: RaftRole;
  term: number;
  /** 0..1 of the way to this node's own election timeout. */
  timer: number;
  /** True once this node has granted its vote to the candidate. */
  granted: boolean;
}

interface RaftState {
  nodes: NodeState[];
  /** Index of the node currently soliciting votes, if any. */
  candidate: number | null;
  phase: string;
  tiles: readonly [string, string, string];
  tones: readonly ['ok' | 'warn' | 'danger' | 'muted', ...('ok' | 'warn' | 'danger' | 'muted')[]];
  /** Where the partition sits, as a node index the break falls before. */
  splitBefore: number | null;
  footer: readonly [string, string];
}

/** Total frames of one run. 30fps, so a little under six seconds. */
export const RAFT_FRAMES = 180;

const NODE_COUNT = 5;
const MAJORITY = 3;

/**
 * Every node's election timeout is drawn from a range rather than fixed, which
 * is the mechanism that breaks symmetry: with identical timeouts all four
 * followers would become candidates in the same millisecond, split the vote,
 * and do it again. These are the frames at which each node would time out
 * after the leader stops sending heartbeats.
 */
const TIMEOUT_AT = [104, 112, 0, 120, 85];
/** When each follower's vote reaches the candidate. */
const VOTE_AT = [98, 104, 0, 92, 85];

const follower = (term: number, timer: number): NodeState => ({
  role: 'follower',
  term,
  timer,
  granted: false,
});

function steadyState(frame: number, leader: number, term: number): NodeState[] {
  // Heartbeats land every 30 frames and reset every follower's timer, so a
  // healthy cluster never gets near a timeout.
  const since = frame % 30;
  return Array.from({ length: NODE_COUNT }, (_, i) =>
    i === leader
      ? { role: 'leader' as const, term, timer: 0, granted: false }
      : follower(term, (since / 30) * 0.3),
  );
}

/** The cluster's state at `frame`, for one scenario. */
export function raftStateAt(scenario: RaftScenario, frameInput: number): RaftState {
  const frame = Math.max(0, Math.min(RAFT_FRAMES, frameInput));

  if (scenario === 'steady') {
    return {
      nodes: steadyState(frame, 2, 4),
      candidate: null,
      phase: 'One leader, four followers, a heartbeat every 50 ms',
      tiles: ['4', 'no election', 'yes — 3 of 5 acknowledge'],
      tones: ['muted', 'muted', 'ok'],
      splitBefore: null,
      footer: [
        'Every heartbeat resets each follower\u2019s election timer.',
        'While they keep arriving, nobody stands for election.',
      ],
    };
  }

  if (scenario === 'failover') {
    const DIED = 40;
    if (frame < DIED) {
      return {
        nodes: steadyState(frame, 2, 4),
        candidate: null,
        phase: 'Term 4. Node 3 is leader and the cluster is healthy',
        tiles: ['4', 'no election', 'yes — 3 of 5 acknowledge'],
        tones: ['muted', 'muted', 'ok'],
        splitBefore: null,
        footer: [
          'Watch the timers under each follower.',
          'Each heartbeat pushes them back to zero.',
        ],
      };
    }

    const firstOut = TIMEOUT_AT[4] as number; // 85
    const ELECTED = 110;

    if (frame < firstOut) {
      // The leader is gone and every timer is climbing, each at its own rate.
      return {
        nodes: Array.from({ length: NODE_COUNT }, (_, i) =>
          i === 2
            ? { role: 'dead' as const, term: 4, timer: 0, granted: false }
            : follower(4, clamp01((frame - DIED) / ((TIMEOUT_AT[i] as number) - DIED))),
        ),
        candidate: null,
        phase: 'The leader is gone. No heartbeats, so the timers climb',
        tiles: ['4', 'no election yet', 'no — there is no leader'],
        tones: ['muted', 'warn', 'danger'],
        splitBefore: null,
        footer: [
          'Nobody has been told the leader died. They notice',
          'only by the absence of a heartbeat.',
        ],
      };
    }

    if (frame < ELECTED) {
      const votes = VOTE_AT.filter((at, i) => i !== 2 && i !== 4 && frame >= at).length + 1;
      return {
        nodes: Array.from({ length: NODE_COUNT }, (_, i) => {
          if (i === 2) return { role: 'dead' as const, term: 4, timer: 0, granted: false };
          if (i === 4) return { role: 'candidate' as const, term: 5, timer: 0.4, granted: true };
          const granted = frame >= (VOTE_AT[i] as number);
          return {
            role: 'follower' as const,
            term: granted ? 5 : 4,
            timer: granted ? 0.1 : clamp01((frame - DIED) / ((TIMEOUT_AT[i] as number) - DIED)),
            granted,
          };
        }),
        candidate: 4,
        phase: 'Node 5 timed out first. Term 5, and it votes for itself',
        tiles: [
          '5',
          `${votes} of 5`,
          votes >= MAJORITY ? 'about to — majority reached' : 'not yet',
        ],
        tones: ['warn', votes >= MAJORITY ? 'ok' : 'warn', votes >= MAJORITY ? 'ok' : 'danger'],
        splitBefore: null,
        footer: [
          'A vote is granted only to a candidate whose log is at least',
          'as up to date as the voter\u2019s own. One vote per term, per node.',
        ],
      };
    }

    return {
      nodes: Array.from({ length: NODE_COUNT }, (_, i) => {
        if (i === 2) return { role: 'dead' as const, term: 4, timer: 0, granted: false };
        if (i === 4) return { role: 'leader' as const, term: 5, timer: 0, granted: false };
        return follower(5, ((frame % 30) / 30) * 0.3);
      }),
      candidate: null,
      phase: 'Node 5 has a majority and is leader for term 5',
      tiles: ['5', '4 of 5 granted', 'yes — 3 of 5 acknowledge'],
      tones: ['ok', 'ok', 'ok'],
      splitBefore: null,
      footer: [
        'The dead node is still counted in the majority: 3 of 5,',
        'not 3 of 4. That is why a cluster of five tolerates two failures.',
      ],
    };
  }

  // split
  const CUT = 30;
  const CANDIDATE = 70;
  const AGAIN = 130;
  if (frame < CUT) {
    return {
      nodes: steadyState(frame, 2, 4),
      candidate: null,
      phase: 'Term 4, one leader, everything reachable',
      tiles: ['4', 'no election', 'yes — 3 of 5 acknowledge'],
      tones: ['muted', 'muted', 'ok'],
      splitBefore: null,
      footer: [
        'The leader happens to sit in the group of three.',
        'Watch what the group of two does about it.',
      ],
    };
  }

  const term = frame >= AGAIN ? 6 : frame >= CANDIDATE ? 5 : 4;
  const minorityCandidate = frame >= CANDIDATE;

  return {
    nodes: Array.from({ length: NODE_COUNT }, (_, i) => {
      if (i < 3)
        return i === 2 ? steadyState(frame, 2, 4)[2]! : follower(4, ((frame % 30) / 30) * 0.3);
      if (i === 3)
        return minorityCandidate
          ? {
              role: 'candidate' as const,
              term,
              timer: clamp01(((frame - CANDIDATE) % 60) / 60),
              granted: true,
            }
          : follower(4, clamp01((frame - CUT) / (CANDIDATE - CUT)));
      return {
        role: 'follower' as const,
        term: minorityCandidate ? term : 4,
        timer: minorityCandidate ? 0.2 : clamp01((frame - CUT) / (CANDIDATE - CUT + 20)),
        granted: minorityCandidate,
      };
    }),
    candidate: minorityCandidate ? 3 : null,
    phase: minorityCandidate
      ? `Node 4 stands for election. Term ${term}, and two votes`
      : 'The link is cut. The group of two stops hearing heartbeats',
    tiles: [
      minorityCandidate ? `4 | ${term}` : '4',
      minorityCandidate ? '2 of 5 — short' : 'no election yet',
      'majority: yes. minority: no',
    ],
    tones: ['warn', minorityCandidate ? 'danger' : 'warn', 'warn'],
    splitBefore: 3,
    footer: minorityCandidate
      ? [
          'Two is not a majority of five, so node 4 can never win.',
          'It times out, raises its term, and tries again, forever.',
        ]
      : [
          'The two cannot hear the leader any more, so their timers climb.',
          'The three on the other side have noticed nothing at all.',
        ],
  };
}

type ChipTone = 'idle' | 'ok' | 'warn' | 'danger' | 'send';

/**
 * What one node is saying this frame, and in what colour.
 *
 * `source` is whoever is broadcasting *on this node's own side of the
 * partition* — a node in the majority is still hearing its leader perfectly
 * well while the minority campaigns, and labelling the whole cluster from one
 * sender read as though five nodes had all lost contact with each other.
 */
function voteChip(
  node: NodeState,
  index: number,
  source: number,
  partitioned: boolean,
  electing: boolean,
): { text: string; tone: ChipTone } {
  if (node.role === 'dead') return { text: 'no reply', tone: 'danger' };
  if (source < 0) {
    return partitioned ? { text: 'no contact', tone: 'danger' } : { text: 'waiting', tone: 'idle' };
  }
  if (electing) {
    if (index === source) return { text: 'votes for self', tone: 'warn' };
    if (node.granted) return { text: `voted node ${source + 1}`, tone: 'ok' };
    return { text: 'not yet', tone: 'idle' };
  }
  if (node.role === 'leader') return { text: 'heartbeat out', tone: 'send' };
  return { text: 'heartbeat in', tone: 'ok' };
}

interface Geometry {
  width: number;
  height: number;
  scale: number;
  nodeY: number;
  nodeW: number;
  nodeH: number;
  spacing: number;
  centreX: number;
  roleY: number;
  termY: number;
  timerY: number;
  voteY: number;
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
  nodeY: 118,
  nodeW: 132,
  nodeH: 76,
  spacing: 172,
  centreX: 460,
  roleY: 198,
  termY: 222,
  timerY: 236,
  voteY: 258,
  tileY: 306,
  tileW: 280,
  tileH: 96,
  tileGap: 20,
  stacked: false,
  footerY: 434,
};

const COMPACT: Geometry = {
  width: 560,
  height: 800,
  scale: 1.2,
  nodeY: 128,
  nodeW: 96,
  nodeH: 66,
  spacing: 106,
  centreX: 280,
  roleY: 208,
  termY: 234,
  timerY: 250,
  voteY: 274,
  tileY: 326,
  tileW: 470,
  tileH: 92,
  tileGap: 14,
  stacked: true,
  footerY: 714,
};

export type RaftElectionProps = StaticFrameProps & {
  initialScenario?: RaftScenario;
  /** Drives the scenario from outside — used by the lesson video. */
  scenario?: RaftScenario;
};

/**
 * Five nodes, one term counter, and the three things that can happen to them.
 *
 * The election is the part of Raft that reads as magic until you watch the
 * timers: they are the only asymmetry in an otherwise identical set of nodes,
 * and every property that follows — one leader per term, a minority that can
 * never commit — comes from counting votes against a fixed cluster size rather
 * than against the nodes that happen to be alive.
 */
export function RaftElection({
  staticFrame,
  presentation = false,
  initialScenario = 'failover',
  scenario: scenarioProp,
}: RaftElectionProps) {
  const palette = usePalette();
  const [scenarioState, setScenario] = useState<RaftScenario>(initialScenario);
  const [run, setRun] = useState(0);
  const scenario = scenarioProp ?? scenarioState;

  const frame = useFrame(staticFrame, {
    durationInFrames: RAFT_FRAMES,
    loop: false,
    settledFrame: RAFT_FRAMES,
    restartKey: run,
  });

  const state = raftStateAt(scenario, frame);

  const toneColour = (tone: 'ok' | 'warn' | 'danger' | 'muted') =>
    tone === 'ok'
      ? palette.ok
      : tone === 'warn'
        ? palette.warn
        : tone === 'danger'
          ? palette.danger
          : palette.text;

  const chipColour = (tone: ChipTone) =>
    tone === 'ok'
      ? palette.ok
      : tone === 'warn'
        ? palette.warn
        : tone === 'danger'
          ? palette.danger
          : tone === 'send'
            ? palette.compute
            : palette.textMuted;

  const roleColour = (role: RaftRole) =>
    role === 'leader'
      ? palette.compute
      : role === 'candidate'
        ? palette.warn
        : role === 'dead'
          ? palette.danger
          : palette.route;

  const drawing = ({ compact }: WidgetLayout) => {
    const G = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * G.scale);
    const nodeX = (i: number) => G.centreX + (i - 2) * G.spacing;

    const TILE_LABELS = ['Term', 'Votes for the candidate', 'Can a write commit?'] as const;

    const tileX = (i: number) =>
      G.stacked
        ? (G.width - G.tileW) / 2
        : (G.width - (3 * G.tileW + 2 * G.tileGap)) / 2 + i * (G.tileW + G.tileGap);
    const tileTop = (i: number) => (G.stacked ? G.tileY + i * (G.tileH + G.tileGap) : G.tileY);

    const splitX =
      state.splitBefore === null
        ? null
        : (nodeX(state.splitBefore - 1) + nodeX(state.splitBefore)) / 2;

    /** True when two nodes can reach each other at all. */
    const sameSide = (a: number, b: number) =>
      state.splitBefore === null || a < state.splitBefore === b < (state.splitBefore as number);
    const leaderIndex = state.nodes.findIndex((n) => n.role === 'leader');
    /** Whoever is broadcasting on node `i`'s own side, or -1. */
    const sourceFor = (i: number) => {
      if (state.candidate !== null && sameSide(i, state.candidate)) return state.candidate;
      if (leaderIndex >= 0 && sameSide(i, leaderIndex)) return leaderIndex;
      return -1;
    };

    return (
      <Stage
        width={G.width}
        height={G.height}
        background={!presentation}
        title="Five Raft nodes: election timers, terms, votes, and which side can commit"
      >
        <Label x={G.width / 2} y={fs(28)} size={fs(18)} weight={650} color={palette.text}>
          {state.phase}
        </Label>

        {/* The partition, drawn as a break with a cross rather than a line
            style: a dashed line carries no meaning. */}
        {splitX !== null ? (
          <g>
            <line
              x1={splitX}
              y1={G.nodeY - fs(58)}
              x2={splitX}
              y2={G.nodeY - fs(22)}
              stroke={palette.danger}
              strokeWidth={2.4}
            />
            <line
              x1={splitX}
              y1={G.nodeY + fs(22)}
              x2={splitX}
              y2={G.voteY + fs(34)}
              stroke={palette.danger}
              strokeWidth={2.4}
            />
            <line
              x1={splitX - fs(12)}
              y1={G.nodeY - fs(12)}
              x2={splitX + fs(12)}
              y2={G.nodeY + fs(12)}
              stroke={palette.danger}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <line
              x1={splitX + fs(12)}
              y1={G.nodeY - fs(12)}
              x2={splitX - fs(12)}
              y2={G.nodeY + fs(12)}
              stroke={palette.danger}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <Label
              x={splitX}
              y={G.nodeY - fs(72)}
              size={fs(14)}
              weight={650}
              color={palette.danger}
            >
              {'partition'}
            </Label>
          </g>
        ) : null}

        {/* What each node is saying, as a chip under it.
            Five crossing arrows between a row of five nodes is a scribble at
            this size; the chips carry the same information and read. */}
        {state.nodes.map((node, i) => {
          const source = sourceFor(i);
          const { text, tone } = voteChip(
            node,
            i,
            source,
            state.splitBefore !== null,
            state.candidate !== null && source === state.candidate,
          );
          const chipW = G.nodeW;
          return (
            <g key={`chip-${i}`}>
              <rect
                x={nodeX(i) - chipW / 2}
                y={G.voteY}
                width={chipW}
                height={fs(30)}
                rx={7}
                fill={tone === 'idle' ? 'none' : withAlpha(chipColour(tone), 0.16)}
                stroke={tone === 'idle' ? palette.border : chipColour(tone)}
                strokeWidth={1.4}
              />
              <Label
                x={nodeX(i)}
                y={G.voteY + fs(16)}
                size={fs(14)}
                weight={600}
                color={tone === 'idle' ? palette.textMuted : chipColour(tone)}
              >
                {text}
              </Label>
            </g>
          );
        })}

        {state.nodes.map((node, i) => {
          const tint = roleColour(node.role);
          const dead = node.role === 'dead';
          return (
            <g key={i} opacity={dead ? 0.55 : 1}>
              <Server
                x={nodeX(i)}
                y={G.nodeY}
                width={G.nodeW}
                height={G.nodeH}
                label={`node ${i + 1}`}
                color={tint}
                highlight={node.role === 'leader' ? 1 : node.role === 'candidate' ? 0.6 : 0}
                status={dead ? 'danger' : undefined}
              />
              <Label x={nodeX(i)} y={G.roleY} size={fs(15)} weight={650} color={tint}>
                {dead ? 'unreachable' : node.role}
              </Label>
              <text
                x={nodeX(i)}
                y={G.termY}
                textAnchor="middle"
                fontSize={fs(14)}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`term ${node.term}`}
              </text>
              {/* The election timer. The only asymmetry between the nodes. */}
              <rect
                x={nodeX(i) - (G.nodeW - 12) / 2}
                y={G.timerY}
                width={G.nodeW - 12}
                height={fs(9)}
                rx={4}
                fill="none"
                stroke={palette.border}
                strokeWidth={1.2}
              />
              {!dead ? (
                <rect
                  x={nodeX(i) - (G.nodeW - 12) / 2}
                  y={G.timerY}
                  width={(G.nodeW - 12) * node.timer}
                  height={fs(9)}
                  rx={4}
                  fill={node.timer > 0.75 ? palette.warn : withAlpha(palette.route, 0.85)}
                />
              ) : null}
            </g>
          );
        })}

        {TILE_LABELS.map((label, i) => {
          const tone = toneColour(state.tones[i] ?? 'muted');
          return (
            <g key={label}>
              <rect
                x={tileX(i)}
                y={tileTop(i)}
                width={G.tileW}
                height={G.tileH}
                rx={9}
                fill={palette.surface}
                stroke={tone}
                strokeWidth={1.6}
              />
              <Label
                x={tileX(i) + G.tileW / 2}
                y={tileTop(i) + fs(26)}
                size={fs(13)}
                color={palette.textMuted}
              >
                {label}
              </Label>
              {/* 30 characters is the ceiling for a 280-wide tile at 17px. */}
              <Caption
                x={tileX(i) + G.tileW / 2}
                y={tileTop(i) + fs(60)}
                lines={[state.tiles[i] ?? '']}
                size={i === 0 ? fs(26) : fs(17)}
                color={tone}
                lineHeight={1.3}
              />
            </g>
          );
        })}

        <Caption
          x={G.width / 2}
          y={G.footerY}
          lines={[...state.footer]}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="RaftElection"
      title="Terms, timers, and why only a majority can elect"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="A five-node cluster. Timeout values are illustrative; real deployments draw each node's election timeout at random from a range such as 150-300 ms, which is what stops every follower standing for election at the same instant."
      controls={RAFT_SCENARIOS.map((s) => (
        <WidgetButton
          key={s.id}
          active={scenario === s.id}
          onClick={() => {
            setScenario(s.id);
            setRun((n) => n + 1);
          }}
        >
          {s.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
