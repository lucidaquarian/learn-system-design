'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn, packetTravel } from '../anim/helpers';
import type { Point } from '../anim/geometry';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Packet } from '../primitives/Packet';
import { Client } from '../primitives/Client';
import { Server } from '../primitives/Server';
import { Cache } from '../primitives/Cache';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type DnsResolverProps = StaticFrameProps;

/**
 * One question-and-answer in a resolution. `ms` figures are representative of a
 * resolver in the same metropolitan area as its user, querying name servers
 * that are not; the point is which hops exist and how many round trips they
 * add, not the absolute numbers.
 */
interface Hop {
  id: string;
  /** Who the resolver is asking. */
  label: string;
  /** Shown in the panel as the question asked. */
  question: string;
  /** What comes back. */
  answer: string;
  ms: number;
  kind: 'client' | 'resolver' | 'authority';
  /** Skipped when the resolver already holds the answer. */
  onColdOnly?: boolean;
}

/*
 * Label ceiling: the node boxes are 118 units wide in the wide layout, which
 * holds about 14 characters at FONT.label. "Authoritative" is 13.
 */
const HOPS: Hop[] = [
  {
    id: 'stub',
    label: 'Your machine',
    question: 'shop.example.com?',
    answer: 'asks the resolver it was handed by DHCP',
    ms: 1,
    kind: 'client',
  },
  {
    id: 'root',
    label: 'Root',
    question: 'Who serves .com?',
    answer: 'referral to the .com name servers',
    ms: 14,
    kind: 'authority',
    onColdOnly: true,
  },
  {
    id: 'tld',
    label: 'TLD (.com)',
    question: 'Who serves example.com?',
    answer: 'referral to ns1.example.com',
    ms: 22,
    kind: 'authority',
    onColdOnly: true,
  },
  {
    id: 'auth',
    label: 'Authoritative',
    question: 'shop.example.com?',
    answer: 'A 203.0.113.42, TTL 60',
    ms: 28,
    kind: 'authority',
    onColdOnly: true,
  },
];

/** The resolver itself sits between the client and the authorities in both modes. */
const RESOLVER: Hop = {
  id: 'resolver',
  label: 'Resolver',
  question: 'shop.example.com?',
  answer: 'answers from cache, or goes and asks',
  ms: 2,
  kind: 'resolver',
};

const WIDE = { width: 860, height: 480 } as const;
const COMPACT = { width: 560, height: 880 } as const;

const NODE_FOR = {
  client: Client,
  resolver: Cache,
  authority: Server,
} as const;

/**
 * How a name becomes an address, and what the cache takes out of it.
 *
 * The warm/cold toggle is the teaching moment: the same question costs four
 * round trips or one, and which one you get is decided by a TTL somebody chose.
 */
export function DnsResolver({ staticFrame, presentation = false }: DnsResolverProps) {
  const palette = usePalette();
  const [cold, setCold] = useState(true);
  // Nothing on a lesson page moves unprompted (D-027): the chain holds its
  // finished state until the reader asks a question, then plays once.
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 150,
    loop: false,
    settledFrame: 150,
    restartKey: run,
  });

  const chain: Hop[] = [
    HOPS[0] as Hop,
    RESOLVER,
    ...HOPS.slice(1).filter((hop) => cold || !hop.onColdOnly),
  ];
  const total = chain.reduce((sum, hop) => sum + hop.ms, 0);
  const roundTrips = cold ? 4 : 1;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;

    // Wide runs the chain down the left with the panel beside it; compact
    // stacks the panel underneath.
    const nodeW = compact ? 150 : 118;
    const nodeH = compact ? 56 : 52;
    const rowGap = compact ? 74 : 82;
    const chainTop = compact ? 64 : 70;
    const chainX = compact ? 110 : 112;
    const positionOf = (index: number): Point => ({ x: chainX, y: chainTop + index * rowGap });

    const path = chain.map((_, i) => positionOf(i));
    const travel = packetTravel(frame, 14, 104, path);
    const panelX = compact ? 36 : 320;
    const panelY = compact ? 420 : 64;
    const panelW = compact ? 490 : 500;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="How a name becomes an address"
      >
        <Label
          x={chainX}
          y={compact ? 30 : 36}
          size={FONT.small}
          color={palette.textMuted}
          anchor="middle"
        >
          {cold ? 'Cold cache' : 'Warm cache'}
        </Label>

        {path.map((point, i) => {
          const next = path[i + 1];
          return next ? (
            <Arrow
              key={`edge-${i}`}
              from={{ x: point.x, y: point.y + nodeH / 2 }}
              to={{ x: next.x, y: next.y - nodeH / 2 }}
              color={palette.border}
              width={2}
              opacity={fadeIn(frame, 0, 10)}
              head={false}
            />
          ) : null;
        })}

        {chain.map((hop, i) => {
          const Node = NODE_FOR[hop.kind];
          const at = path[i] as Point;
          const reached = travel.t >= i / Math.max(1, chain.length - 1);
          return (
            <g key={hop.id} opacity={fadeIn(frame, i * 3, 12)}>
              <Node
                x={at.x}
                y={at.y}
                width={nodeW}
                height={nodeH}
                label={hop.label}
                highlight={reached ? 1 : 0}
              />
            </g>
          );
        })}

        {travel.visible ? (
          <Packet at={travel.point} size={compact ? 15 : 13} color={palette.packet} trail={16} />
        ) : null}

        {/* ---- what each hop asks, and what it costs ---- */}
        <g opacity={fadeIn(frame, 16, 14)} transform={`translate(${panelX} ${panelY})`}>
          <Label x={0} y={0} size={FONT.small} color={palette.textMuted} anchor="start">
            {cold ? 'Four questions, four round trips' : 'One question, answered from cache'}
          </Label>

          {chain.map((hop, i) => {
            const y = 30 + i * (compact ? 62 : 58);
            const reached = travel.t >= i / Math.max(1, chain.length - 1);
            return (
              <g key={hop.id} opacity={reached ? 1 : 0.38}>
                <text
                  x={0}
                  y={y}
                  fontSize={FONT.sublabel}
                  fontWeight={700}
                  fill={palette.text}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {hop.question}
                </text>
                <text x={0} y={y + 18} fontSize={FONT.sublabel} fill={palette.textMuted}>
                  {hop.answer}
                </text>
                <text
                  x={panelW}
                  y={y}
                  textAnchor="end"
                  fontSize={FONT.sublabel}
                  fill={hop.ms >= 14 ? palette.warn : palette.accent}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {`${hop.ms} ms`}
                </text>
              </g>
            );
          })}

          <line
            x1={0}
            y1={30 + chain.length * (compact ? 62 : 58)}
            x2={panelW}
            y2={30 + chain.length * (compact ? 62 : 58)}
            stroke={palette.border}
            strokeWidth={1}
          />
          <text
            x={0}
            y={30 + chain.length * (compact ? 62 : 58) + 32}
            fontSize={24}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${total} ms · ${roundTrips} round trip${roundTrips === 1 ? '' : 's'}`}
          </text>
          <text
            x={0}
            y={30 + chain.length * (compact ? 62 : 58) + 54}
            fontSize={FONT.small}
            fill={palette.textMuted}
          >
            {cold
              ? 'nothing cached anywhere on the path'
              : 'the resolver still held the answer, so no authority was asked'}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="DnsResolver"
      title="How a name becomes an address"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Representative figures for a resolver near its user and authorities that are not. The number of round trips is the point, not the millisecond counts."
      controls={
        <>
          <WidgetButton
            onClick={() => setRun((n) => n + 1)}
            title="Ask the question again from the top"
          >
            Resolve the name
          </WidgetButton>
          <WidgetButton
            active={cold}
            onClick={() => {
              setCold(true);
              setRun((n) => n + 1);
            }}
          >
            Cold cache
          </WidgetButton>
          <WidgetButton
            active={!cold}
            onClick={() => {
              setCold(false);
              setRun((n) => n + 1);
            }}
          >
            Warm cache
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
