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
import { FONT } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/**
 * Three ways to get a database write and a published event to agree.
 *
 * `dual-write` is the broken one and is on screen for comparison, not as an
 * option. `outbox` solves it inside the application's own schema; `cdc` solves
 * the same problem from the database's log, with nothing in the application.
 */
export type OutboxMode = 'dual-write' | 'outbox' | 'cdc';

interface ModeCopy {
  /** 30-character ceiling at the wide layout. */
  title: string;
  /** 74-character ceiling. */
  rule: string;
  button: string;
  /** Where a crash hurts, in words a reader can match to the marker. */
  crashNote: string;
  /** Verdict when no crash happens, and when one does. */
  verdict: string;
  crashVerdict: string;
  /** What the relay step is called, or null when there is none. */
  relay: string | null;
  relaySub: string;
}

const MODES: Record<OutboxMode, ModeCopy> = {
  'dual-write': {
    title: 'Dual write',
    rule: 'Commit the row, then publish the event — two writes, no shared fate',
    button: 'Dual write',
    crashNote: 'Crash here: the row exists and the event never will',
    verdict: 'They agree only if nothing fails between them',
    crashVerdict: 'Row written, event lost — and nothing knows',
    relay: null,
    relaySub: '',
  },
  outbox: {
    title: 'Transactional outbox',
    rule: 'One commit writes the row and the event; a relay publishes it later',
    button: 'Outbox',
    crashNote: 'Crash here: the event is published, the row is not yet marked',
    verdict: 'One commit covers both, so they cannot disagree',
    crashVerdict: 'Published twice on restart — a duplicate, not a loss',
    relay: 'Relay',
    relaySub: 'poll unsent, publish, mark sent',
  },
  cdc: {
    title: 'Change data capture',
    rule: 'Read the database log the commit already wrote — no outbox table',
    button: 'Log reader',
    crashNote: 'Crash here: the event is published, the position is not saved',
    verdict: 'The log is the outbox, and the commit wrote it',
    crashVerdict: 'Replays from the last saved position — a duplicate, not a loss',
    relay: 'Log reader',
    relaySub: 'tail the WAL, publish, save position',
  },
};

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Layout {
  width: number;
  height: number;
  marginX: number;
  stacked: boolean;
  app: Box;
  db: Box;
  relay: Box;
  broker: Box;
  statsY: number;
  noteY: number;
  scale: number;
}

const WIDE: Layout = {
  width: 960,
  height: 470,
  marginX: 36,
  stacked: false,
  app: { x: 36, y: 130, w: 154, h: 96 },
  db: { x: 238, y: 108, w: 214, h: 140 },
  relay: { x: 500, y: 130, w: 176, h: 96 },
  broker: { x: 730, y: 130, w: 194, h: 96 },
  statsY: 376,
  noteY: 300,
  scale: 1,
};

const COMPACT: Layout = {
  width: 560,
  height: 720,
  marginX: 26,
  stacked: true,
  app: { x: 26, y: 104, w: 220, h: 78 },
  db: { x: 26, y: 206, w: 300, h: 124 },
  relay: { x: 26, y: 354, w: 220, h: 78 },
  broker: { x: 26, y: 456, w: 220, h: 78 },
  statsY: 566,
  noteY: 530,
  scale: 1.2,
};

export interface OutboxPatternProps extends StaticFrameProps {
  mode?: OutboxMode;
  /** Plays the failure the mode is judged on. */
  crashed?: boolean;
}

/**
 * The two-writes problem and the two places it gets solved.
 *
 * The dashed boundary is the one thing in the drawing that carries meaning on
 * its own: it is the transaction, and everything inside it either happens or
 * does not. Under dual write the published event is outside it, which is the
 * whole defect; under the other two there is nothing outside it to lose.
 */
export function OutboxPattern({
  staticFrame,
  presentation = false,
  mode: initialMode = 'dual-write',
  crashed: initialCrashed = false,
}: OutboxPatternProps) {
  const palette = usePalette();
  const [mode, setMode] = useState<OutboxMode>(initialMode);
  const [crashed, setCrashed] = useState(initialCrashed);
  const [run, setRun] = useState(0);

  const DURATION = 90;
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const copy = MODES[mode];
  const isDual = mode === 'dual-write';
  const hasOutboxTable = mode === 'outbox';

  /* The event reaches the broker in every mode except a dual write that
     crashed between its two writes. That single difference is the lesson. */
  const eventPublished = !(isDual && crashed);
  const duplicated = !isDual && crashed;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    const node = (box: Box, colour: string, title: string, sub: string, strong = false) => (
      <g>
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          rx={8}
          fill={withAlpha(colour, 0.14)}
          stroke={colour}
          strokeWidth={strong ? 2.4 : 1.8}
        />
        <Label
          x={box.x + fs(14)}
          y={box.y + fs(24)}
          size={fs(14)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {title}
        </Label>
        {sub ? (
          <Label
            x={box.x + fs(14)}
            y={box.y + fs(44)}
            size={fs(11)}
            color={palette.textMuted}
            anchor="start"
          >
            {sub}
          </Label>
        ) : null}
      </g>
    );

    /* Edge points: the pipeline runs left to right when there is room and top
       to bottom when there is not, so every arrow is derived rather than
       placed twice. */
    const out = (box: Box) =>
      L.stacked
        ? { x: box.x + box.w / 2, y: box.y + box.h + fs(6) }
        : { x: box.x + box.w + fs(6), y: box.y + box.h / 2 };
    const into = (box: Box) =>
      L.stacked
        ? { x: box.x + box.w / 2, y: box.y - fs(6) }
        : { x: box.x - fs(6), y: box.y + box.h / 2 };

    const commitT = progress(frame, 4, 18, easeOutCubic);
    const relayT = progress(frame, 30, 20, easeOutCubic);
    const publishT = progress(frame, isDual ? 34 : 54, 20, easeOutCubic);
    const crashT = progress(frame, isDual ? 44 : 64, 10, easeOutCubic);

    // Inside the database: the rows a commit writes.
    const rowW = L.db.w - fs(28);
    const rowH = fs(26);
    const rowX = L.db.x + fs(14);
    const rows = hasOutboxTable
      ? [
          { label: 'orders: #4417', colour: palette.data },
          { label: 'outbox: OrderPaid', colour: palette.queue },
        ]
      : mode === 'cdc'
        ? [
            { label: 'orders: #4417', colour: palette.data },
            { label: 'WAL: insert #4417', colour: palette.accent },
          ]
        : [{ label: 'orders: #4417', colour: palette.data }];

    const txTop = L.db.y + fs(44);
    const txHeight = rows.length * (rowH + fs(8)) + fs(14);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title={`${copy.title}: keeping a database row and a published event in agreement`}
      >
        <Label
          x={L.marginX}
          y={fs(30)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {copy.title}
        </Label>
        <Label x={L.marginX} y={fs(56)} size={fs(13)} color={palette.textMuted} anchor="start">
          {copy.rule}
        </Label>

        {node(L.app, palette.compute, 'Application', 'handles the payment')}
        {node(L.db, palette.data, 'Database', '')}

        {/* The transaction. A dashed boundary is the one place in this course's
            vocabulary where the line style says something: a grouping chosen by
            the author, against a solid one that cannot be redrawn. */}
        <rect
          x={rowX - fs(7)}
          y={txTop - fs(7)}
          width={rowW + fs(14)}
          height={txHeight}
          rx={7}
          fill={withAlpha(palette.accent, 0.07)}
          stroke={palette.accent}
          strokeWidth={1.4}
          strokeDasharray="8 7"
          opacity={commitT}
        />
        <Label
          x={rowX - fs(7)}
          y={txTop + txHeight - fs(1)}
          size={fs(10)}
          color={palette.accent}
          anchor="start"
          opacity={commitT}
        >
          {mode === 'cdc' ? 'one commit' : 'one transaction'}
        </Label>
        {rows.map((row, i) => (
          <g key={row.label} opacity={commitT}>
            <rect
              x={rowX}
              y={txTop + i * (rowH + fs(8))}
              width={rowW}
              height={rowH}
              rx={4}
              fill={withAlpha(row.colour, 0.22)}
              stroke={row.colour}
              strokeWidth={1.3}
            />
            <Label
              x={rowX + fs(8)}
              y={txTop + i * (rowH + fs(8)) + rowH / 2}
              size={fs(11)}
              color={palette.text}
              anchor="start"
              mono
            >
              {row.label}
            </Label>
          </g>
        ))}

        {copy.relay ? node(L.relay, palette.compute, copy.relay, copy.relaySub) : null}
        {node(
          L.broker,
          palette.queue,
          'Broker',
          eventPublished ? (duplicated ? 'OrderPaid, twice' : 'OrderPaid') : 'nothing arrived',
          eventPublished,
        )}

        {/* App to database: the commit. */}
        <Arrow
          from={out(L.app)}
          to={into(L.db)}
          progress={commitT}
          color={palette.compute}
          width={2.2}
          label={L.stacked ? undefined : 'commit'}
        />

        {isDual ? (
          /* The second write. It goes round the database because it does not
             go through it — which is exactly why it can be lost. */
          <Arrow
            from={{ x: L.app.x + L.app.w / 2, y: L.app.y - fs(8) }}
            to={
              L.stacked
                ? { x: L.broker.x + L.broker.w + fs(20), y: L.broker.y + L.broker.h / 2 }
                : { x: L.broker.x + L.broker.w / 2, y: L.broker.y - fs(8) }
            }
            via={
              L.stacked
                ? [
                    { x: L.width - fs(22), y: L.app.y - fs(8) },
                    { x: L.width - fs(22), y: L.broker.y + L.broker.h / 2 },
                  ]
                : // Arrow puts its label at the path midpoint, so the height of
                  // this rail decides where "publish" lands. At fs(44) the rail
                  // sat on the subtitle's line and the label was drawn over the
                  // end of it; fs(24) keeps the label clear and still leaves the
                  // rail well above the database box.
                  [
                    { x: L.app.x + L.app.w / 2, y: L.db.y - fs(24) },
                    { x: L.broker.x + L.broker.w / 2, y: L.db.y - fs(24) },
                  ]
            }
            progress={crashed ? Math.min(publishT, 0.45) : publishT}
            color={crashed ? palette.danger : palette.warn}
            width={2.2}
            label={L.stacked ? undefined : 'publish'}
          />
        ) : (
          <>
            <Arrow
              from={out(L.db)}
              to={into(L.relay)}
              progress={relayT}
              color={palette.data}
              width={2.2}
              label={L.stacked ? undefined : mode === 'cdc' ? 'tail' : 'poll'}
            />
            <Arrow
              from={out(L.relay)}
              to={into(L.broker)}
              progress={publishT}
              color={palette.compute}
              width={2.2}
              label={L.stacked ? undefined : 'publish'}
            />
          </>
        )}

        {/* Where the crash lands. */}
        {crashed ? (
          <g opacity={crashT}>
            {(() => {
              const at = isDual
                ? L.stacked
                  ? { x: L.width - fs(22), y: (L.app.y + L.broker.y) / 2 }
                  : {
                      x: (L.app.x + L.app.w / 2 + L.broker.x + L.broker.w / 2) / 2,
                      y: L.db.y - fs(44),
                    }
                : L.stacked
                  ? { x: L.relay.x + L.relay.w + fs(40), y: L.relay.y + L.relay.h / 2 }
                  : { x: (L.relay.x + L.relay.w + L.broker.x) / 2, y: L.relay.y + L.relay.h / 2 };
              const r = fs(13);
              return (
                <g>
                  <circle cx={at.x} cy={at.y} r={r} fill={palette.bg} />
                  <circle
                    cx={at.x}
                    cy={at.y}
                    r={r}
                    fill={withAlpha(palette.danger, 0.2)}
                    stroke={palette.danger}
                    strokeWidth={2}
                  />
                  <line
                    x1={at.x - r * 0.45}
                    y1={at.y - r * 0.45}
                    x2={at.x + r * 0.45}
                    y2={at.y + r * 0.45}
                    stroke={palette.danger}
                    strokeWidth={2.2}
                  />
                  <line
                    x1={at.x + r * 0.45}
                    y1={at.y - r * 0.45}
                    x2={at.x - r * 0.45}
                    y2={at.y + r * 0.45}
                    stroke={palette.danger}
                    strokeWidth={2.2}
                  />
                </g>
              );
            })()}
          </g>
        ) : null}

        <Label
          x={L.marginX}
          y={L.noteY}
          size={fs(13)}
          weight={600}
          color={crashed ? palette.danger : palette.textMuted}
          anchor="start"
        >
          {crashed ? copy.crashVerdict : copy.crashNote}
        </Label>

        {(
          [
            { label: 'row written', value: 'yes', colour: palette.ok },
            {
              label: 'event published',
              value: eventPublished ? (duplicated ? 'yes, twice' : 'yes') : 'no',
              colour: eventPublished ? (duplicated ? palette.warn : palette.ok) : palette.danger,
            },
            {
              label: 'can they disagree?',
              value: isDual ? 'yes' : 'no',
              colour: isDual ? palette.danger : palette.ok,
            },
          ] as const
        ).map((stat, i) => (
          <g
            key={stat.label}
            transform={
              compact
                ? `translate(${L.marginX} ${L.statsY + i * fs(44)})`
                : `translate(${L.marginX + i * 310} ${L.statsY})`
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

        {/* On its own line under the stats. It used to share the baseline of
            the stat values (statsY + fs(18)) and, being anchored to the right
            edge, it was drawn straight across the third stat's value. */}
        <Label
          x={L.width - L.marginX}
          y={L.statsY + fs(50)}
          size={fs(12)}
          color={palette.textMuted}
          anchor="end"
          opacity={compact ? 0 : 1}
        >
          {copy.verdict}
        </Label>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="OutboxPattern"
      title="A database row and a published event, and whether they can disagree"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Turn the crash on under each option. A dual write loses the event silently; the outbox and the log reader both publish a second time instead, which is a duplicate for the consumer to absorb rather than a divergence nobody can see."
      controls={
        <>
          {(Object.keys(MODES) as OutboxMode[]).map((id) => (
            <WidgetButton
              key={id}
              active={mode === id}
              onClick={() => {
                setMode(id);
                setRun((n) => n + 1);
              }}
            >
              {MODES[id].button}
            </WidgetButton>
          ))}
          <WidgetButton
            active={crashed}
            onClick={() => {
              setCrashed((v) => !v);
              setRun((n) => n + 1);
            }}
            title="Kill the process at the worst moment for this option"
          >
            Crash
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
