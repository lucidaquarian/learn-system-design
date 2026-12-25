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
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type Guarantee = 'at-most-once' | 'at-least-once' | 'effectively-once';

/** Rules are pre-split: SVG does not wrap, and at the width a lesson column
 *  gives this widget a single line of 70 characters runs off the stage. 36
 *  characters is the ceiling for a line here. */
const GUARANTEES: readonly { id: Guarantee; label: string; rule: string[] }[] = [
  {
    id: 'at-most-once',
    label: 'At most once',
    rule: ['Send it once; never retry.', 'A lost message is simply lost.'],
  },
  {
    id: 'at-least-once',
    label: 'At least once',
    rule: ['Retry until acknowledged.', 'A lost ack means a second delivery.'],
  },
  {
    id: 'effectively-once',
    label: 'Effectively once',
    rule: ['Retry, and let the receiver discard', 'ids it has already applied.'],
  },
];

/**
 * One fixed run of six messages over an unreliable channel, so the three
 * guarantees are compared on the same events rather than on three different
 * stories.
 *
 * Message 3's acknowledgement is lost after the receiver has applied it, and
 * message 5 never arrives at all. Those are the two failures that separate the
 * guarantees: the first produces a duplicate under retry, the second produces
 * a loss without it.
 */
const MESSAGE_COUNT = 6;
const ACK_LOST = 3;
const MESSAGE_LOST = 5;

type Outcome = 'applied' | 'lost' | 'duplicate' | 'suppressed';

interface Lane {
  id: number;
  /** What happened on the first attempt. */
  first: 'applied' | 'dropped' | 'ack-lost';
  /** Whether the sender tried again, and what came of it. */
  retried: boolean;
  outcome: Outcome;
}

function lanesFor(guarantee: Guarantee): Lane[] {
  const retries = guarantee !== 'at-most-once';
  return Array.from({ length: MESSAGE_COUNT }, (_, i) => {
    const id = i + 1;
    if (id === MESSAGE_LOST) {
      return {
        id,
        first: 'dropped',
        retried: retries,
        outcome: retries ? 'applied' : 'lost',
      };
    }
    if (id === ACK_LOST) {
      return {
        id,
        first: 'ack-lost',
        retried: retries,
        outcome: !retries
          ? 'applied'
          : guarantee === 'effectively-once'
            ? 'suppressed'
            : 'duplicate',
      };
    }
    return { id, first: 'applied', retried: false, outcome: 'applied' };
  });
}

const tally = (lanes: readonly Lane[]) => ({
  applied: lanes.filter((l) => l.outcome !== 'lost').length,
  lost: lanes.filter((l) => l.outcome === 'lost').length,
  duplicated: lanes.filter((l) => l.outcome === 'duplicate').length,
});

const WIDE = {
  width: 860,
  height: 470,
  laneTop: 96,
  laneHeight: 56,
  senderX: 54,
  receiverX: 404,
  panelX: 584,
  statsY: 70,
  ruleY: 414,
  scale: 1,
} as const;

/* A lesson column is around 520px wide, so this is the layout most readers
   actually see; it is laid out first and the wide one is the variant. */
const COMPACT = {
  width: 560,
  height: 700,
  laneTop: 126,
  laneHeight: 64,
  senderX: 24,
  receiverX: 300,
  panelX: 24,
  statsY: 506,
  ruleY: 620,
  scale: 1.35,
} as const;

const DURATION = 150;

/**
 * At most once, at least once, and effectively once, over one fixed run of six
 * messages on a channel that loses one acknowledgement and one message.
 *
 * The widget's argument is that the three are not three qualities of channel
 * but three choices about retrying, and that the third is the second plus a
 * receiver that remembers — which is why it is "effectively", not "exactly".
 */
export function DeliveryGuarantees({ staticFrame, presentation = false }: StaticFrameProps) {
  const palette = usePalette();
  const [guarantee, setGuarantee] = useState<Guarantee>('at-least-once');
  // Nothing on a lesson page moves unprompted: the run is painted finished and
  // replays only when the reader asks for it.
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const lanes = lanesFor(guarantee);
  const counts = tally(lanes);
  const chosen = GUARANTEES.find((g) => g.id === guarantee) as (typeof GUARANTEES)[number];

  const colourFor = (outcome: Outcome): string =>
    outcome === 'lost'
      ? palette.danger
      : outcome === 'duplicate'
        ? palette.warn
        : outcome === 'suppressed'
          ? palette.accent
          : palette.ok;

  const wordFor = (outcome: Outcome): string =>
    outcome === 'lost'
      ? 'never arrived'
      : outcome === 'duplicate'
        ? 'applied twice'
        : outcome === 'suppressed'
          ? 'second copy discarded'
          : 'applied once';

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const chipW = compact ? 118 : 104;
    const arrowFrom = L.senderX + chipW + 10;
    const arrowTo = L.receiverX - 12;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Delivery guarantees over an unreliable channel"
      >
        <Label
          x={L.senderX}
          y={fs(34)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {chosen.label}
        </Label>
        <Label x={L.senderX} y={fs(60)} size={fs(13)} color={palette.textMuted} anchor="start">
          {compact ? 'one channel, six messages' : 'the same six messages, the same two failures'}
        </Label>

        {lanes.map((lane, i) => {
          const y = L.laneTop + i * L.laneHeight;
          const colour = colourFor(lane.outcome);
          // Lanes arrive one after another, over the first two thirds of the
          // run, and the whole set is on screen by the settled frame.
          const t = progress(frame, 6 + i * 14, 22, easeOutCubic);
          const dropped = lane.first === 'dropped';

          return (
            <g key={lane.id}>
              <rect
                x={L.senderX}
                y={y - fs(15)}
                width={chipW}
                height={fs(30)}
                rx={6}
                fill={withAlpha(palette.client, 0.18)}
                stroke={palette.client}
                strokeWidth={1.4}
              />
              <Label x={L.senderX + chipW / 2} y={y} size={fs(13)} color={palette.text} mono>
                {`msg ${lane.id}`}
              </Label>

              {/* First attempt. A dropped message stops short of the receiver. */}
              <Arrow
                from={{ x: arrowFrom, y: y - (lane.retried ? fs(8) : 0) }}
                to={{
                  x: dropped ? arrowFrom + (arrowTo - arrowFrom) * 0.55 : arrowTo,
                  y: y - (lane.retried ? fs(8) : 0),
                }}
                progress={t}
                color={dropped ? palette.danger : palette.client}
                width={1.8}
              />
              {dropped ? (
                <Label
                  x={arrowFrom + (arrowTo - arrowFrom) * 0.58}
                  y={y - (lane.retried ? fs(8) : 0) - fs(14)}
                  size={fs(11)}
                  color={palette.danger}
                  anchor="start"
                >
                  dropped
                </Label>
              ) : null}
              {lane.first === 'ack-lost' ? (
                <Label
                  x={(arrowFrom + arrowTo) / 2}
                  y={y - (lane.retried ? fs(8) : 0) - fs(14)}
                  size={fs(11)}
                  color={palette.warn}
                >
                  ack lost
                </Label>
              ) : null}

              {/* The retry, when the guarantee has one. */}
              {lane.retried ? (
                <>
                  <Arrow
                    from={{ x: arrowFrom, y: y + fs(12) }}
                    to={{ x: arrowTo, y: y + fs(12) }}
                    progress={progress(frame, 12 + i * 14, 22, easeOutCubic)}
                    color={colour}
                    width={1.8}
                    dashed
                  />
                  <Label
                    x={(arrowFrom + arrowTo) / 2}
                    y={y + fs(12) + fs(13)}
                    size={fs(11)}
                    color={colour}
                  >
                    retry
                  </Label>
                </>
              ) : null}

              <rect
                x={L.receiverX}
                y={y - fs(15)}
                width={compact ? 210 : 156}
                height={fs(30)}
                rx={6}
                fill={withAlpha(colour, 0.16)}
                stroke={colour}
                strokeWidth={1.4}
                opacity={t}
              />
              <Label
                x={L.receiverX + (compact ? 105 : 78)}
                y={y}
                size={fs(12)}
                color={colour}
                opacity={t}
              >
                {wordFor(lane.outcome)}
              </Label>
            </g>
          );
        })}

        {/* Tally and rule. */}
        <g transform={`translate(${L.panelX} ${L.statsY})`}>
          {[
            { label: 'delivered', value: `${counts.applied}/${MESSAGE_COUNT}`, colour: palette.ok },
            { label: 'lost', value: String(counts.lost), colour: palette.danger },
            { label: 'duplicated', value: String(counts.duplicated), colour: palette.warn },
          ].map((stat, i) => (
            <g
              key={stat.label}
              transform={`translate(${compact ? i * 170 : 0} ${compact ? 0 : i * fs(74)})`}
            >
              <text
                x={0}
                y={fs(28)}
                fontSize={fs(30)}
                fontWeight={700}
                fill={stat.colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {stat.value}
              </text>
              <Label x={0} y={fs(48)} size={fs(12)} color={palette.textMuted} anchor="start">
                {stat.label}
              </Label>
            </g>
          ))}
        </g>

        {chosen.rule.map((line, i) => (
          <Label
            key={line}
            x={L.senderX}
            y={L.ruleY + i * fs(22)}
            size={fs(13)}
            color={palette.textMuted}
            anchor="start"
          >
            {line}
          </Label>
        ))}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="DeliveryGuarantees"
      title="Three delivery guarantees, one unreliable channel"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Message 3 is applied and its acknowledgement is lost; message 5 never arrives. Retrying fixes the loss and causes the duplicate, which is why the third option is the second plus a receiver that remembers."
      controls={
        <>
          {GUARANTEES.map((option) => (
            <WidgetButton
              key={option.id}
              active={guarantee === option.id}
              onClick={() => {
                setGuarantee(option.id);
                setRun((n) => n + 1);
              }}
            >
              {option.label}
            </WidgetButton>
          ))}
          <WidgetButton onClick={() => setRun((n) => n + 1)} title="Replay the run">
            Replay
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
