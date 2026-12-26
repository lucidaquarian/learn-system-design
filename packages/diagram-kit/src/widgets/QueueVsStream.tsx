'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { clamp01, progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type QueueVsStreamModel = 'queue' | 'stream';

/** Eight records, published once, read under both models. */
export const QVS_RECORDS = 8;
/** Frames one record takes to be consumed. */
export const QVS_STEP_FRAMES = 13;
/** How far the second reader trails the first, in records. */
const LAG = 3;

/**
 * Two consumers of the same eight records.
 *
 * The whole argument is one row of cells read twice: under a queue each record
 * is claimed by exactly one consumer and then leaves, so the marks below
 * alternate between the two rows and the cells empty out. Under a stream the
 * record stays and each reader keeps its own offset, so both rows carry a mark
 * under every cell. The picture is the semantics.
 */
const CONSUMERS = [
  { id: 'a', label: 'Consumer A' },
  { id: 'b', label: 'Consumer B' },
] as const;

interface ModelCopy {
  /** Heading. Sentence case; the longest is 26 characters. */
  title: string;
  /** One line under it. 64-character ceiling at the wide layout. */
  rule: string;
  broker: string;
  /** What the row of marks under each consumer means. */
  readWord: string;
}

const COPY: Record<QueueVsStreamModel, ModelCopy> = {
  queue: {
    title: 'Queue: work to be done',
    rule: 'One consumer claims each message, acknowledges it, and it is gone',
    broker: 'Queue',
    readWord: 'claimed',
  },
  stream: {
    title: 'Stream: a log to be read',
    rule: 'Every reader sees every record and keeps its own offset',
    broker: 'Topic log',
    readWord: 'read',
  },
};

interface Layout {
  width: number;
  height: number;
  labelX: number;
  cellX: number;
  cellW: number;
  cellGap: number;
  logY: number;
  rowY: readonly [number, number];
  statsY: number;
  /** Row labels sit beside the cells when there is room, above them when not. */
  labelInline: boolean;
  scale: number;
}

const WIDE: Layout = {
  width: 960,
  height: 470,
  labelX: 40,
  cellX: 196,
  cellW: 84,
  cellGap: 8,
  logY: 146,
  rowY: [256, 344],
  statsY: 428,
  labelInline: true,
  scale: 1,
};

/* A lesson column is around 520px wide, so this is the layout most readers
   actually see. The cells keep their alignment under each other — that
   alignment is the comparison — and the row labels move above them. */
const COMPACT: Layout = {
  width: 560,
  height: 720,
  labelX: 30,
  cellX: 30,
  cellW: 59,
  cellGap: 6,
  logY: 190,
  rowY: [338, 470],
  statsY: 582,
  labelInline: false,
  scale: 1.3,
};

const cellCentre = (L: Layout, i: number): number =>
  L.cellX + i * (L.cellW + L.cellGap) + L.cellW / 2;

export interface QueueVsStreamProps extends StaticFrameProps {
  /** Which model the widget opens on. */
  model?: QueueVsStreamModel;
  /** Second reader starts at record 0 again, to show replay. */
  rewound?: boolean;
}

/**
 * A message queue and an event stream, consuming the same eight records.
 *
 * Reused by `batch-vs-stream` and `push-vs-pull`, which open it on the stream
 * side — so the props stay about the model rather than about any one lesson.
 */
export function QueueVsStream({
  staticFrame,
  presentation = false,
  model: initialModel = 'queue',
  rewound: initialRewound = false,
}: QueueVsStreamProps) {
  const palette = usePalette();
  const [model, setModel] = useState<QueueVsStreamModel>(initialModel);
  const [rewound, setRewound] = useState(initialRewound);
  const [run, setRun] = useState(0);

  const duration = (QVS_RECORDS + LAG + 1) * QVS_STEP_FRAMES;
  const frame = useFrame(staticFrame, {
    durationInFrames: duration,
    loop: false,
    settledFrame: duration,
    restartKey: run,
  });

  const copy = COPY[model];
  const isStream = model === 'stream';

  /** How many records each consumer has got through at this frame. */
  const progressFor = (index: number): number => {
    if (isStream) {
      // After a rewind, reader A has finished and reader B is working its way
      // back through the same records — which is the only way the picture can
      // show a replay rather than two readers that merely agree.
      if (rewound) {
        return index === 0
          ? QVS_RECORDS
          : Math.max(0, Math.min(QVS_RECORDS, Math.floor(frame / QVS_STEP_FRAMES)));
      }
      return Math.max(
        0,
        Math.min(QVS_RECORDS, Math.floor(frame / QVS_STEP_FRAMES) - (index === 0 ? 0 : LAG)),
      );
    }
    // Competing consumers: the pair share one pass over the queue.
    const claimed = Math.max(0, Math.min(QVS_RECORDS, Math.floor(frame / QVS_STEP_FRAMES)));
    let count = 0;
    for (let i = 0; i < claimed; i += 1) if (i % CONSUMERS.length === index) count += 1;
    return count;
  };

  /** Which consumer, if any, has taken record `i` by now. */
  const takenBy = (i: number): number | null => {
    const reached = Math.floor(frame / QVS_STEP_FRAMES) > i;
    if (!isStream) return reached ? i % CONSUMERS.length : null;
    return reached ? 0 : null;
  };

  const hasRead = (consumer: number, i: number): boolean => {
    if (isStream) {
      if (rewound) {
        return consumer === 0 ? true : Math.floor(frame / QVS_STEP_FRAMES) > i;
      }
      return Math.floor(frame / QVS_STEP_FRAMES) - (consumer === 0 ? 0 : LAG) > i;
    }
    return takenBy(i) === consumer;
  };

  const remaining = isStream
    ? QVS_RECORDS
    : QVS_RECORDS - Math.max(0, Math.min(QVS_RECORDS, Math.floor(frame / QVS_STEP_FRAMES)));

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const cellH = fs(50);
    const markR = fs(12);
    const rowRight = L.cellX + QVS_RECORDS * (L.cellW + L.cellGap) - L.cellGap;

    const rowLabel = (text: string, sub: string, y: number, colour: string) =>
      L.labelInline ? (
        <>
          <Label
            x={L.labelX}
            y={y - fs(8)}
            size={fs(15)}
            weight={700}
            color={colour}
            anchor="start"
          >
            {text}
          </Label>
          <Label x={L.labelX} y={y + fs(12)} size={fs(12)} color={palette.textMuted} anchor="start">
            {sub}
          </Label>
        </>
      ) : (
        <Label
          x={L.labelX}
          y={y - cellH / 2 - fs(16)}
          size={fs(14)}
          weight={700}
          color={colour}
          anchor="start"
        >
          {`${text} — ${sub}`}
        </Label>
      );

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title={`${copy.title}: eight records read by two consumers`}
      >
        <Label
          x={L.labelX}
          y={fs(30)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {copy.title}
        </Label>
        <Label x={L.labelX} y={fs(56)} size={fs(13)} color={palette.textMuted} anchor="start">
          {copy.rule}
        </Label>

        {/* The broker's row: every record is drawn from the first frame, so the
            region is never blank and consumption is a change to a cell rather
            than a cell arriving. */}
        {rowLabel(copy.broker, `${QVS_RECORDS} records`, L.logY, palette.queue)}
        {Array.from({ length: QVS_RECORDS }, (_, i) => {
          const owner = takenBy(i);
          const gone = !isStream && owner !== null;
          const x = cellCentre(L, i);
          return (
            <g key={i}>
              <rect
                x={x - L.cellW / 2}
                y={L.logY - cellH / 2}
                width={L.cellW}
                height={cellH}
                rx={6}
                fill={gone ? 'none' : withAlpha(palette.queue, 0.2)}
                stroke={palette.queue}
                strokeWidth={1.6}
                strokeOpacity={gone ? 0.35 : 1}
              />
              <text
                x={x}
                y={L.logY + fs(5)}
                textAnchor="middle"
                fontSize={fs(13)}
                fill={gone ? palette.textMuted : palette.text}
                opacity={gone ? 0.45 : 1}
                style={{ fontFamily: MONO_STACK }}
              >
                {`m${i + 1}`}
              </text>
              {gone ? (
                <line
                  x1={x - L.cellW / 2 + 8}
                  y1={L.logY}
                  x2={x + L.cellW / 2 - 8}
                  y2={L.logY}
                  stroke={palette.textMuted}
                  strokeWidth={1.4}
                  opacity={0.6}
                />
              ) : null}
            </g>
          );
        })}

        {/* One row per consumer. A mark under a cell means that consumer got
            that record — so the queue alternates and the stream doubles up. */}
        {CONSUMERS.map((consumer, c) => {
          const y = L.rowY[c] as number;
          const colour = palette.compute;
          const count = progressFor(c);
          return (
            <g key={consumer.id}>
              {rowLabel(
                consumer.label,
                rewound && c === 1 ? `replaying from 0 — at ${count}` : `${count} ${copy.readWord}`,
                y,
                count > 0 ? colour : palette.textMuted,
              )}
              <rect
                x={L.cellX - fs(10)}
                y={y - cellH / 2}
                width={rowRight - L.cellX + fs(20)}
                height={cellH}
                rx={8}
                fill={withAlpha(palette.compute, count > 0 ? 0.07 : 0.03)}
                stroke={palette.border}
                strokeWidth={1}
              />
              {Array.from({ length: QVS_RECORDS }, (_, i) => {
                const x = cellCentre(L, i);
                const read = hasRead(c, i);
                const arrival = Math.floor(frame / QVS_STEP_FRAMES) * QVS_STEP_FRAMES;
                const grow = read ? progress(frame, arrival, 8, easeOutCubic) : 0;
                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r={markR}
                      fill="none"
                      stroke={palette.border}
                      strokeWidth={1.2}
                    />
                    {read ? (
                      <circle
                        cx={x}
                        cy={y}
                        r={markR * (0.6 + 0.4 * clamp01(grow))}
                        fill={withAlpha(colour, 0.85)}
                      />
                    ) : null}
                  </g>
                );
              })}
              {isStream ? (
                <g>
                  <polygon
                    points={`${cellCentre(L, Math.min(QVS_RECORDS - 1, count))},${y + markR + fs(6)} ${
                      cellCentre(L, Math.min(QVS_RECORDS - 1, count)) - fs(7)
                    },${y + markR + fs(18)} ${
                      cellCentre(L, Math.min(QVS_RECORDS - 1, count)) + fs(7)
                    },${y + markR + fs(18)}`}
                    fill={palette.accent}
                  />
                  <Label
                    x={cellCentre(L, Math.min(QVS_RECORDS - 1, count))}
                    y={y + markR + fs(32)}
                    size={fs(11)}
                    color={palette.accent}
                    mono
                  >
                    {`offset ${count}`}
                  </Label>
                </g>
              ) : null}
            </g>
          );
        })}

        {/* The three consequences, stated rather than implied. */}
        {(
          [
            {
              label: 'read by',
              value: isStream ? 'every consumer' : 'exactly one',
              colour: palette.text,
            },
            {
              label: 'left on the broker',
              value: `${remaining} of ${QVS_RECORDS}`,
              colour: isStream ? palette.ok : palette.warn,
            },
            {
              label: 'a reader joining now',
              value: isStream ? 'can start at 0' : 'gets only new work',
              colour: isStream ? palette.ok : palette.textMuted,
            },
          ] as const
        ).map((stat, i) => (
          <g
            key={stat.label}
            transform={
              compact
                ? `translate(${L.labelX} ${L.statsY + i * fs(46)})`
                : `translate(${L.labelX + i * 310} ${L.statsY})`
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
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="QueueVsStream"
      title="A queue and a stream, consuming the same eight records"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="A mark under a cell means that consumer got that record. Under a queue the marks alternate and the cells empty out; under a stream both readers see all eight and each carries its own offset, which is what makes replay possible."
      controls={
        <>
          <WidgetButton
            active={model === 'queue'}
            onClick={() => {
              setModel('queue');
              setRewound(false);
              setRun((n) => n + 1);
            }}
          >
            Queue
          </WidgetButton>
          <WidgetButton
            active={model === 'stream'}
            onClick={() => {
              setModel('stream');
              setRun((n) => n + 1);
            }}
          >
            Stream
          </WidgetButton>
          <WidgetButton
            active={rewound}
            onClick={() => {
              setModel('stream');
              setRewound((v) => !v);
              setRun((n) => n + 1);
            }}
            title="Only a stream can do this: move a reader's offset back to zero"
          >
            Rewind consumer B
          </WidgetButton>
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
