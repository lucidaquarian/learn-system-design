'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { usePalette } from '../theme/theme';
import { withAlpha } from '../theme/palette';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type SagaScenario = 'happy' | 'rollback' | 'stuck';

export const SAGA_FRAMES = 230;

export interface SagaStep {
  /** 13-character ceiling at the compact layout. */
  name: string;
  compensation: string;
}

export const SAGA_STEPS: readonly SagaStep[] = [
  { name: 'Reserve seat', compensation: 'Release seat' },
  { name: 'Charge card', compensation: 'Refund' },
  { name: 'Book hotel', compensation: 'Cancel hotel' },
  { name: 'Issue ticket', compensation: 'Void ticket' },
];

/**
 * Status codes, one character per step, in order.
 *
 *   `.` not started      `>` running          `D` done
 *   `F` failed           `c` compensating     `C` compensated
 *   `X` compensation failed
 */
type Status = '.' | '>' | 'D' | 'F' | 'c' | 'C' | 'X';

interface Moment {
  /** First frame at which this moment is the current one. */
  at: number;
  codes: string;
  /** What a customer looking at their booking would see right now. */
  customer: string;
  /** Where the money is. The honest version, not the intended one. */
  money: string;
  note: readonly [string, string];
}

export interface SagaScenarioMeta {
  id: SagaScenario;
  label: string;
  moments: readonly Moment[];
}

export const SAGA_SCENARIOS: readonly SagaScenarioMeta[] = [
  {
    id: 'happy',
    label: 'All four succeed',
    moments: [
      {
        at: 0,
        codes: '>...',
        customer: 'Booking in progress',
        money: 'Not taken',
        note: [
          'Four steps in four services, each committing',
          'its own local transaction as it goes.',
        ],
      },
      {
        at: 40,
        codes: 'D>..',
        customer: 'Seat held, no ticket yet',
        money: 'Authorising',
        note: [
          'The seat is already committed and visible.',
          'There is no transaction holding it open.',
        ],
      },
      {
        at: 80,
        codes: 'DD>.',
        customer: 'Seat held, card charged',
        money: 'Taken',
        note: [
          'The customer has been charged for a trip',
          'that is not yet booked. This is a real state.',
        ],
      },
      {
        at: 120,
        codes: 'DDD>',
        customer: 'Seat and hotel, no ticket',
        money: 'Taken',
        note: [
          'Each service decides for itself and moves on.',
          'Nothing can roll the earlier ones back.',
        ],
      },
      {
        at: 160,
        codes: 'DDDD',
        customer: 'Booked',
        money: 'Taken',
        note: [
          'The saga completed. Every intermediate state',
          'above was visible to someone while it ran.',
        ],
      },
    ],
  },
  {
    id: 'rollback',
    label: 'Hotel is full',
    moments: [
      {
        at: 0,
        codes: '>...',
        customer: 'Booking in progress',
        money: 'Not taken',
        note: ['The same four steps, and the third one', 'is about to fail.'],
      },
      { at: 34, codes: 'D>..', customer: 'Seat held', money: 'Authorising', note: ['', ''] },
      {
        at: 68,
        codes: 'DD>.',
        customer: 'Seat held, card charged',
        money: 'Taken',
        note: ['Two local transactions have committed.', 'Both are visible to the customer.'],
      },
      {
        at: 102,
        codes: 'DDF.',
        customer: 'Seat held, card charged, no hotel',
        money: 'Taken',
        note: ['The hotel is full. There is no rollback:', 'the first two already happened.'],
      },
      {
        at: 134,
        codes: 'DcF.',
        customer: 'Refund pending',
        money: 'Refunding',
        note: ['So run compensations backwards. A refund is', 'a new transaction, not an undo.'],
      },
      {
        at: 168,
        codes: 'cCF.',
        customer: 'Refunded, seat releasing',
        money: 'Returned',
        note: [
          'The statement will show a charge and a refund.',
          'A rollback would have shown neither.',
        ],
      },
      {
        at: 200,
        codes: 'CCF.',
        customer: 'Booking failed',
        money: 'Returned',
        note: ['Back to a consistent state, by going forward', 'through four more transactions.'],
      },
    ],
  },
  {
    id: 'stuck',
    label: 'Refund fails',
    moments: [
      {
        at: 0,
        codes: '>...',
        customer: 'Booking in progress',
        money: 'Not taken',
        note: ['The failure everyone forgets to design for', 'is a compensation that fails.'],
      },
      { at: 34, codes: 'D>..', customer: 'Seat held', money: 'Authorising', note: ['', ''] },
      {
        at: 68,
        codes: 'DD>.',
        customer: 'Seat held, card charged',
        money: 'Taken',
        note: ['', ''],
      },
      {
        at: 100,
        codes: 'DDF.',
        customer: 'Seat held, card charged, no hotel',
        money: 'Taken',
        note: ['The hotel is full again, so the saga', 'starts compensating.'],
      },
      {
        at: 132,
        codes: 'DcF.',
        customer: 'Refund pending',
        money: 'Refunding',
        note: ['The refund goes to the payment provider.', ''],
      },
      {
        at: 168,
        codes: 'DXF.',
        customer: 'Refund pending, indefinitely',
        money: 'Still taken',
        note: [
          'The provider rejects it: the card is closed.',
          'There is no further compensation to run.',
        ],
      },
      {
        at: 200,
        codes: 'DXF.',
        customer: 'Refund pending, indefinitely',
        money: 'Still taken',
        note: [
          'Retry with backoff, then hand it to a person.',
          'A saga needs somewhere for this to land.',
        ],
      },
    ],
  },
];

interface Geometry {
  width: number;
  height: number;
  scale: number;
  stepY: number;
  stepH: number;
  stepW: number;
  compY: number;
  compH: number;
  compW: number;
  spacing: number;
  centreX: number;
  rowLabelY: number;
  tileY: number;
  tileW: number;
  tileH: number;
  tileGap: number;
  stacked: boolean;
  footerY: number;
}

const WIDE: Geometry = {
  width: 920,
  height: 452,
  scale: 1,
  stepY: 58,
  stepH: 68,
  stepW: 196,
  compY: 158,
  compH: 58,
  compW: 178,
  spacing: 212,
  centreX: 460,
  rowLabelY: 238,
  tileY: 262,
  tileW: 280,
  tileH: 92,
  tileGap: 20,
  stacked: false,
  footerY: 388,
};

const COMPACT: Geometry = {
  width: 560,
  height: 676,
  scale: 0.8,
  stepY: 66,
  stepH: 64,
  stepW: 122,
  compY: 160,
  compH: 54,
  compW: 112,
  spacing: 132,
  centreX: 280,
  rowLabelY: 234,
  tileY: 258,
  tileW: 470,
  tileH: 86,
  tileGap: 14,
  stacked: true,
  footerY: 576,
};

export type SagaOrchestratorProps = StaticFrameProps & {
  initialScenario?: SagaScenario;
  /** Drives the scenario from outside - used by the lesson video. */
  scenario?: SagaScenario;
};

export function momentAt(scenario: SagaScenario, frame: number): Moment {
  const meta =
    SAGA_SCENARIOS.find((s) => s.id === scenario) ?? (SAGA_SCENARIOS[0] as SagaScenarioMeta);
  let current = meta.moments[0] as Moment;
  for (const moment of meta.moments) {
    if (frame >= moment.at) current = moment;
  }
  return current;
}

/**
 * One saga, three endings.
 *
 * The four steps and their four compensations are on screen from the first
 * frame; what changes is which of them has happened. The point the diagram is
 * making is that a compensation is a fifth, sixth and seventh transaction
 * rather than an undo of the first ones, so the compensations are drawn as
 * boxes of their own and never as a reversal of the arrows above.
 */
export function SagaOrchestrator({
  staticFrame,
  presentation = false,
  initialScenario = 'rollback',
  scenario: scenarioProp,
}: SagaOrchestratorProps) {
  const palette = usePalette();
  const [scenarioState, setScenario] = useState<SagaScenario>(initialScenario);
  const [run, setRun] = useState(0);
  const scenario = scenarioProp ?? scenarioState;

  const frame = useFrame(staticFrame, {
    durationInFrames: SAGA_FRAMES,
    loop: false,
    settledFrame: SAGA_FRAMES,
    restartKey: run,
  });

  const moment = momentAt(scenario, frame);

  const drawing = ({ compact }: WidgetLayout) => {
    const G = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.max(9, Math.round(size * G.scale));
    const stepX = (i: number) => G.centreX + (i - 1.5) * G.spacing;

    const codes = moment.codes.split('') as Status[];

    const stepTone = (status: Status) => {
      if (status === 'D' || status === 'C' || status === 'c' || status === 'X') return palette.ok;
      if (status === 'F') return palette.danger;
      if (status === '>') return palette.accent;
      return palette.textMuted;
    };
    const compTone = (status: Status) => {
      if (status === 'c') return palette.warn;
      if (status === 'C') return palette.warn;
      if (status === 'X') return palette.danger;
      return palette.textMuted;
    };
    const compActive = (status: Status) => status === 'c' || status === 'C' || status === 'X';

    const TILES: readonly { label: string; value: string; tone: string }[] = [
      {
        label: 'What the customer sees',
        value: moment.customer,
        tone:
          moment.customer.includes('fail') || moment.customer.includes('indefinitely')
            ? palette.danger
            : palette.text,
      },
      {
        label: 'Where the money is',
        value: moment.money,
        tone:
          moment.money === 'Still taken'
            ? palette.danger
            : moment.money === 'Returned' || moment.money === 'Not taken'
              ? palette.ok
              : palette.warn,
      },
      {
        label: 'Local transactions committed',
        // A step whose compensation is running or has failed still committed
        // its forward work; each committed compensation is one more.
        value: `${
          codes.filter((c) => c === 'D' || c === 'c' || c === 'C' || c === 'X').length +
          codes.filter((c) => c === 'C').length
        }`,
        tone: palette.textMuted,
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
        title="A four-step saga, its four compensations, and what each moment looks like to a customer"
      >
        {SAGA_STEPS.map((step, i) => {
          const status = codes[i] as Status;
          const tone = stepTone(status);
          const done = status === 'D' || status === 'c' || status === 'C' || status === 'X';
          return (
            <g key={step.name}>
              {i > 0 ? (
                <Arrow
                  from={{ x: stepX(i - 1) + G.stepW / 2, y: G.stepY + G.stepH / 2 }}
                  to={{ x: stepX(i) - G.stepW / 2, y: G.stepY + G.stepH / 2 }}
                  color={palette.border}
                  width={1.6}
                />
              ) : null}
              <rect
                x={stepX(i) - G.stepW / 2}
                y={G.stepY}
                width={G.stepW}
                height={G.stepH}
                rx={10}
                fill={done || status === 'F' ? withAlpha(tone, 0.16) : palette.surface}
                stroke={tone}
                strokeWidth={status === '>' || status === 'F' ? 2.4 : 1.6}
              />
              <Label
                x={stepX(i)}
                y={G.stepY + fs(26)}
                size={fs(17)}
                weight={650}
                color={status === '.' ? palette.textMuted : tone}
              >
                {step.name}
              </Label>
              <Label
                x={stepX(i)}
                y={G.stepY + fs(50)}
                size={fs(14)}
                color={status === '.' ? palette.textMuted : tone}
              >
                {done
                  ? 'committed'
                  : status === 'F'
                    ? 'failed'
                    : status === '>'
                      ? 'running'
                      : 'not started'}
              </Label>

              {/* The compensation is a separate transaction, drawn as its own
                  box below rather than as a reversed arrow. */}
              <line
                x1={stepX(i)}
                y1={G.stepY + G.stepH}
                x2={stepX(i)}
                y2={G.compY}
                stroke={compActive(status) ? compTone(status) : palette.border}
                strokeWidth={1.4}
                opacity={compActive(status) ? 1 : 0.4}
              />
              <rect
                x={stepX(i) - G.compW / 2}
                y={G.compY}
                width={G.compW}
                height={G.compH}
                rx={9}
                fill={compActive(status) ? withAlpha(compTone(status), 0.16) : 'none'}
                stroke={compActive(status) ? compTone(status) : palette.border}
                strokeWidth={status === 'X' ? 2.4 : 1.5}
                opacity={compActive(status) ? 1 : 0.45}
              />
              <Label
                x={stepX(i)}
                y={G.compY + fs(24)}
                size={fs(15)}
                weight={600}
                color={compActive(status) ? compTone(status) : palette.textMuted}
                opacity={compActive(status) ? 1 : 0.6}
              >
                {step.compensation}
              </Label>
              {status === 'X' ? (
                <Label
                  x={stepX(i)}
                  y={G.compY + fs(45)}
                  size={fs(14)}
                  weight={650}
                  color={palette.danger}
                >
                  {'rejected'}
                </Label>
              ) : status === 'C' ? (
                <Label x={stepX(i)} y={G.compY + fs(45)} size={fs(14)} color={palette.warn}>
                  {'committed'}
                </Label>
              ) : null}
            </g>
          );
        })}

        <Label x={G.centreX} y={G.rowLabelY} size={fs(15)} color={palette.textMuted}>
          {'Each compensation is a new transaction, not an undo of the one above it'}
        </Label>

        {TILES.map((tile, i) => (
          <g key={tile.label}>
            <rect
              x={tileX(i)}
              y={tileTop(i)}
              width={G.tileW}
              height={G.tileH}
              rx={9}
              fill={palette.surface}
              stroke={tile.tone === palette.text ? palette.border : tile.tone}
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
            {/* 34 characters is the ceiling for a 280-wide tile at 17px. */}
            <Caption
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(56)}
              lines={[tile.value]}
              size={fs(17)}
              color={tile.tone}
              lineHeight={1.3}
            />
          </g>
        ))}

        <Caption
          x={G.width / 2}
          y={G.footerY}
          lines={moment.note.filter((line) => line.length > 0)}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="SagaOrchestrator"
      title="A saga, and the three ways it ends"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Each step commits locally and is immediately visible; there is no transaction spanning them. Compensations run backwards through the steps that succeeded, and each one is itself a transaction that can fail."
      controls={SAGA_SCENARIOS.map((s) => (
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
