'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn } from '../anim/helpers';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export interface TcpHandshakeProps extends StaticFrameProps {
  /**
   * Which exchange to show. The lesson video drives this from its own beats,
   * the way `consistent-hashing` drives the hash ring; on a page it is only
   * the starting mode and the reader takes it from there.
   */
  initialMode?: 'udp' | 'tcp' | 'tls' | 'resumed' | 'quic';
}

/** One message on the wire. `out` is client to server. */
interface Message {
  out: boolean;
  label: string;
  /** Shown under the label, smaller. Keep to about 34 characters. */
  note?: string;
  /** True once this message carries application data. */
  payload?: boolean;
}

interface Mode {
  id: string;
  /** Button text. Keep short — five of these share one control strip. */
  short: string;
  title: string;
  messages: Message[];
  /** Round trips completed before the server can act on application data. */
  roundTrips: number;
  verdict: string;
}

/** One round trip, for turning round-trip counts into milliseconds. */
const RTT_MS = 40;

const MODES: Mode[] = [
  {
    id: 'udp',
    short: 'UDP',
    title: 'UDP: no handshake at all',
    messages: [{ out: true, label: 'datagram', note: 'your data, sent blind', payload: true }],
    roundTrips: 0,
    verdict:
      'Nothing is agreed first, so nothing is confirmed after: no ordering, no retransmit, no congestion control. You build what you need yourself.',
  },
  {
    id: 'tcp',
    short: 'TCP',
    title: 'TCP: one round trip before data',
    messages: [
      { out: true, label: 'SYN', note: 'my sequence number is x' },
      { out: false, label: 'SYN-ACK', note: 'mine is y, and I saw x' },
      { out: true, label: 'ACK + request', note: 'I saw y — here is the data', payload: true },
    ],
    roundTrips: 1,
    verdict:
      'Both ends agree on sequence numbers before any data moves. That agreement is what makes retransmission and ordering possible.',
  },
  {
    id: 'tls',
    short: 'TCP + TLS',
    title: 'TLS 1.3 on top: one more round trip',
    messages: [
      { out: true, label: 'SYN' },
      { out: false, label: 'SYN-ACK' },
      { out: true, label: 'ACK + ClientHello', note: 'key share, offered ciphers' },
      { out: false, label: 'ServerHello, certificate', note: 'key share, and proof of identity' },
      { out: true, label: 'Finished + request', note: 'encrypted from here on', payload: true },
    ],
    roundTrips: 2,
    verdict:
      'TLS 1.3 settles keys and identity in one round trip. TLS 1.2 took two, which is why an old stack feels slower on exactly the same network.',
  },
  {
    id: 'resumed',
    short: 'Resumed',
    title: 'Resumption: the keys are already known',
    messages: [
      { out: true, label: 'SYN' },
      { out: false, label: 'SYN-ACK' },
      {
        out: true,
        label: 'ACK + ClientHello + data',
        note: 'early data, under a remembered key',
        payload: true,
      },
    ],
    roundTrips: 1,
    verdict:
      'A ticket from an earlier session plus early data removes the TLS round trip. Early data is replayable, so it is for safe, repeatable requests only.',
  },
  {
    id: 'quic',
    short: 'QUIC',
    title: 'QUIC: transport and keys together',
    messages: [
      { out: true, label: 'Initial', note: 'transport and TLS in one flight' },
      { out: false, label: 'Handshake, certificate' },
      { out: true, label: 'Request', note: 'encrypted, over UDP', payload: true },
    ],
    roundTrips: 1,
    verdict:
      'QUIC runs over UDP and does the transport and cryptographic setup in the same exchange, so a fresh connection costs one round trip instead of two.',
  },
];

const WIDE = { width: 820, height: 470 } as const;
const COMPACT = { width: 560, height: 820 } as const;

/**
 * What it costs to say hello, in round trips.
 *
 * The five modes are the same diagram with a different number of messages in
 * it, which is the point: every millisecond of difference between them is a
 * flight across the network, not computation.
 */
export function TcpHandshake({
  staticFrame,
  presentation = false,
  initialMode = 'tls',
}: TcpHandshakeProps) {
  const palette = usePalette();
  const [modeId, setModeId] = useState<string>(initialMode);
  const [run, setRun] = useState(0);
  const shown = presentation ? initialMode : modeId;
  const mode = MODES.find((m) => m.id === shown) ?? (MODES[2] as Mode);

  const frame = useFrame(staticFrame, {
    durationInFrames: 160,
    loop: false,
    settledFrame: 160,
    restartKey: `${shown}:${run}`,
  });

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const clientX = compact ? 96 : 150;
    const serverX = compact ? 464 : 650;
    const top = compact ? 96 : 104;
    const step = compact ? 104 : 62;
    const lastY = top + (mode.messages.length - 1) * step;
    const laneBottom = Math.max(lastY + 44, compact ? 560 : 370);

    return (
      <Stage width={L.width} height={L.height} background={!presentation} title={mode.title}>
        <Label x={L.width / 2} y={34} size={FONT.heading} color={palette.text}>
          {mode.title}
        </Label>

        {/* The two lanes, drawn before anything travels between them. */}
        {[
          { x: clientX, label: 'Client', color: palette.client },
          { x: serverX, label: 'Server', color: palette.compute },
        ].map((lane) => (
          <g key={lane.label}>
            <Label x={lane.x} y={68} size={FONT.label} color={lane.color} weight={700}>
              {lane.label}
            </Label>
            <line
              x1={lane.x}
              y1={82}
              x2={lane.x}
              y2={laneBottom}
              stroke={palette.border}
              strokeWidth={2}
            />
          </g>
        ))}

        {mode.messages.map((message, i) => {
          const y = top + i * step;
          const from = { x: message.out ? clientX + 10 : serverX - 10, y };
          const to = { x: message.out ? serverX - 10 : clientX + 10, y };
          const colour = message.payload
            ? palette.ok
            : message.out
              ? palette.client
              : palette.compute;
          const start = 10 + i * 20;

          return (
            <g key={`${mode.id}-${i}`}>
              <Arrow
                from={from}
                to={to}
                progress={Math.min(1, Math.max(0, (frame - start) / 18))}
                color={colour}
                width={message.payload ? 3 : 2.2}
              />
              <text
                x={(clientX + serverX) / 2}
                y={y - 12}
                textAnchor="middle"
                fontSize={FONT.sublabel}
                fontWeight={700}
                fill={colour}
                opacity={fadeIn(frame, start + 6, 10)}
                style={{ fontFamily: MONO_STACK }}
              >
                {message.label}
              </text>
              {message.note ? (
                <text
                  x={(clientX + serverX) / 2}
                  y={y + 20}
                  textAnchor="middle"
                  fontSize={FONT.small}
                  fill={palette.textMuted}
                  opacity={fadeIn(frame, start + 6, 10)}
                >
                  {message.note}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* The cost, which is the only number worth remembering. */}
        <g transform={`translate(${L.width / 2} ${laneBottom + (compact ? 60 : 44)})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontSize={compact ? 26 : 28}
            fontWeight={700}
            fill={mode.roundTrips >= 2 ? palette.warn : palette.ok}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${mode.roundTrips} round trip${mode.roundTrips === 1 ? '' : 's'} · ${mode.roundTrips * RTT_MS} ms`}
          </text>
          <text x={0} y={24} textAnchor="middle" fontSize={FONT.small} fill={palette.textMuted}>
            {`before the server can act on your request, at ${RTT_MS} ms per round trip`}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="TcpHandshake"
      title="What it costs to say hello"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption={mode.verdict}
      controls={
        <>
          {MODES.map((m) => (
            <WidgetButton
              key={m.id}
              active={m.id === modeId}
              onClick={() => {
                setModeId(m.id);
                setRun((n) => n + 1);
              }}
            >
              {m.short}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
