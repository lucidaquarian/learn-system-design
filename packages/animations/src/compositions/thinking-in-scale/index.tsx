import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Queue,
  Region,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Thinking in Orders of Magnitude';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

/** Scene starts, in seconds from the top of the video. */
const SCENE = {
  designs: 2.4,
  numbers: 19,
  little: 37.5,
  thresholds: 54.5,
  closing: 85.5,
} as const;

/** Frames from the start of a scene at which a given cue begins. */
const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/**
 * Scene 1 — the same requirement answered twice.
 *
 * Both answers are drawn in full from the first frame; the cue moves the
 * emphasis between them. Revealing the second panel on its own cue left half
 * the frame empty for five seconds while the narration described it.
 */
function DesignsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const LEFT_CUE = local(SCENE.designs, 7.0);
  const RIGHT_CUE = local(SCENE.designs, 9.8);
  const VERDICT = local(SCENE.designs, 12.5);

  const left = heldEmphasis(frame, LEFT_CUE, 0.6);
  const right = heldEmphasis(frame, RIGHT_CUE, 0.6);

  const PANEL_TOP = 176;
  const PANEL_H = 352;
  const PANEL_W = 552;
  const x0 = CONTENT.left;
  const x1 = CONTENT.right - PANEL_W;
  const rowY = PANEL_TOP + 178;

  const panel = (
    x: number,
    emphasis: number,
    heading: string,
    footnote: string,
    children: ReactNode,
  ) => (
    <g opacity={emphasis}>
      <rect
        x={x}
        y={PANEL_TOP}
        width={PANEL_W}
        height={PANEL_H}
        rx={14}
        fill={palette.surface}
        stroke={emphasis > 0.95 ? palette.accent : palette.border}
        strokeWidth={emphasis > 0.95 ? 2.5 : 1.5}
      />
      {/* 44 characters at size 22 is the ceiling inside a 552px panel. */}
      <Label x={x + PANEL_W / 2} y={PANEL_TOP + 38} size={22} color={palette.text}>
        {heading}
      </Label>
      {children}
      {/* 46 characters at size 21 is the ceiling inside a 552px panel. */}
      <Label x={x + PANEL_W / 2} y={PANEL_TOP + PANEL_H - 26} size={21} color={palette.textMuted}>
        {footnote}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Same requirement, two systems'}
      </Label>

      <g>
        <rect
          x={CONTENT.centreX - 282}
          y={104}
          width={564}
          height={50}
          rx={25}
          fill={withAlpha(palette.warn, 0.12)}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={136} size={26} color={palette.warn}>
          {'"it has to handle a lot of traffic"'}
        </Label>
      </g>

      {panel(
        x0,
        left,
        'One server and a managed database',
        'One of everything, and nothing to coordinate',
        <>
          <Client x={x0 + 96} y={rowY} width={92} height={70} label="client" />
          <Server x={x0 + 278} y={rowY} width={108} height={72} label="app" />
          <Database x={x0 + 456} y={rowY} width={92} height={84} label="database" />
          <Arrow
            from={{ x: x0 + 146, y: rowY }}
            to={{ x: x0 + 220, y: rowY }}
            color={palette.border}
            width={2.5}
          />
          <Arrow
            from={{ x: x0 + 336, y: rowY }}
            to={{ x: x0 + 406, y: rowY }}
            color={palette.border}
            width={2.5}
          />
        </>,
      )}

      {panel(
        x1,
        right,
        'Partitioned writes and a second region',
        'Six moving parts, and a region that can fail over',
        <>
          <Client x={x1 + 66} y={rowY} width={78} height={62} label="client" />
          <LoadBalancer x={x1 + 174} y={rowY} width={86} height={66} label="router" />
          <Region
            x={x1 + 222}
            y={rowY - 104}
            width={314}
            height={222}
            label="one of two regions"
            color={palette.route}
          />
          <Server x={x1 + 296} y={rowY - 40} width={86} height={50} label="app" />
          <Server x={x1 + 296} y={rowY + 58} width={86} height={50} label="app" />
          <Queue
            x={x1 + 428}
            y={rowY - 42}
            width={92}
            height={44}
            label="writes"
            slots={4}
            filled={2}
          />
          <Database x={x1 + 428} y={rowY + 56} width={78} height={62} label="shard" />
          <Arrow
            from={{ x: x1 + 108, y: rowY }}
            to={{ x: x1 + 128, y: rowY }}
            color={palette.border}
            width={2}
          />
          <Arrow
            from={{ x: x1 + 220, y: rowY - 14 }}
            to={{ x: x1 + 248, y: rowY - 34 }}
            color={palette.border}
            width={2}
          />
          <Arrow
            from={{ x: x1 + 220, y: rowY + 14 }}
            to={{ x: x1 + 248, y: rowY + 52 }}
            color={palette.border}
            width={2}
          />
          <Arrow
            from={{ x: x1 + 342, y: rowY - 40 }}
            to={{ x: x1 + 380, y: rowY - 42 }}
            color={palette.border}
            width={2}
          />
          <Arrow
            from={{ x: x1 + 342, y: rowY + 58 }}
            to={{ x: x1 + 386, y: rowY + 56 }}
            color={palette.border}
            width={2}
          />
        </>,
      )}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 14}
        lines={
          frame >= VERDICT
            ? ['Both read the requirement correctly. It was missing an exponent.']
            : ['Both are defensible. Only one of them is right for the traffic nobody stated.']
        }
        size={26}
        color={frame >= VERDICT ? palette.warn : palette.textMuted}
        opacity={fadeIn(frame, frame >= VERDICT ? VERDICT : 6, 14)}
      />
    </Stage>
  );
}

/**
 * Lines sit inside a 360px card at size 21, which is about 36 characters.
 * SVG neither wraps nor clips, so these are split by hand.
 */
const QUANTITIES = [
  {
    id: 'latency',
    title: 'Latency',
    unit: 'milliseconds',
    note: ['how long one operation', 'takes, start to finish'],
    cue: 25.0,
    kind: 'client' as const,
  },
  {
    id: 'throughput',
    title: 'Throughput',
    unit: 'operations / second',
    note: ['how many finish', 'per second'],
    cue: 27.8,
    kind: 'compute' as const,
  },
  {
    id: 'bandwidth',
    title: 'Bandwidth',
    unit: 'bytes / second',
    note: ['how much data moves', 'per second'],
    cue: 31.0,
    kind: 'edge' as const,
  },
];

/** Scene 2 — three quantities, one word. A complete set with a moving focus. */
function QuantitiesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CARD_W = 360;
  const CARD_H = 344;
  const GAP = 26;
  const firstX = CONTENT.centreX - (3 * CARD_W + 2 * GAP) / 2;
  const cardY = 132;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Three quantities, one word'}
      </Label>

      {QUANTITIES.map((q, i) => {
        const x = firstX + i * (CARD_W + GAP);
        const next = QUANTITIES[i + 1];
        const spoken = local(SCENE.numbers, q.cue);
        const speaking = frame >= spoken && (next ? frame < local(SCENE.numbers, next.cue) : true);
        const colour = palette[q.kind];

        return (
          <g key={q.id} opacity={heldEmphasis(frame, spoken, 0.66)}>
            <rect
              x={x}
              y={cardY}
              width={CARD_W}
              height={CARD_H}
              rx={14}
              fill={speaking ? withAlpha(colour, 0.1) : palette.surface}
              stroke={speaking ? colour : palette.border}
              strokeWidth={speaking ? 3 : 1.5}
            />
            <Label
              x={x + CARD_W / 2}
              y={cardY + 64}
              size={34}
              color={speaking ? colour : palette.textMuted}
            >
              {q.title}
            </Label>
            <text
              x={x + CARD_W / 2}
              y={cardY + 112}
              textAnchor="middle"
              fontSize={21}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {q.unit}
            </text>

            {/* A glyph per quantity, so the three cards differ before the type
                is read: one packet, three packets, a filled band. */}
            {q.id === 'latency' ? (
              <g>
                <Arrow
                  from={{ x: x + 88, y: cardY + 188 }}
                  to={{ x: x + CARD_W - 88, y: cardY + 188 }}
                  color={colour}
                  width={3.5}
                />
              </g>
            ) : null}
            {q.id === 'throughput'
              ? [0, 1, 2].map((row) => (
                  <Arrow
                    key={row}
                    from={{ x: x + 88, y: cardY + 164 + row * 24 }}
                    to={{ x: x + CARD_W - 88, y: cardY + 164 + row * 24 }}
                    color={colour}
                    width={3.5}
                  />
                ))
              : null}
            {q.id === 'bandwidth' ? (
              <rect
                x={x + 88}
                y={cardY + 162}
                width={CARD_W - 176}
                height={52}
                rx={8}
                fill={colour}
                fillOpacity={0.75}
              />
            ) : null}

            <Caption
              x={x + CARD_W / 2}
              y={cardY + 268}
              lines={q.note}
              size={22}
              color={speaking ? palette.text : palette.textMuted}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 50}
        lines={[
          'A lorry full of disks: superb bandwidth, eight-hour latency.',
          'Neither one is "faster".',
        ]}
        size={26}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.numbers, 31.0), 0.4)}
      />
    </Stage>
  );
}

/**
 * Scene 3 — Little's law, drawn as the hundred requests it predicts.
 *
 * The grid is complete from frame 0 and the second beat takes half of it away,
 * so the change is something you watch rather than a fresh diagram.
 */
function LittlesLawScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const HALVED = local(SCENE.little, 49.0);
  const halved = frame >= HALVED;

  const COLS = 20;
  const ROWS = 5;
  const CELL = 26;
  const GAP = 10;
  const gridW = COLS * CELL + (COLS - 1) * GAP;
  const gridH = ROWS * CELL + (ROWS - 1) * GAP;
  const gridX = CONTENT.centreX - gridW / 2;
  const gridY = 272;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'What the arithmetic is actually about'}
      </Label>

      {/* 48 characters at size 36 in mono is the full content width. */}
      <text
        x={CONTENT.centreX}
        y={152}
        textAnchor="middle"
        fontSize={36}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'in flight = arrival rate x time in system'}
      </text>

      <text
        x={CONTENT.centreX}
        y={212}
        textAnchor="middle"
        fontSize={30}
        fill={halved ? palette.ok : palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {halved ? '500 / s  x  0.1 s  =  50' : '500 / s  x  0.2 s  =  100'}
      </text>

      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        // The halving drops every other column, so the grid thins evenly
        // instead of emptying from one end.
        const dropped = halved && col % 2 === 1;
        return (
          <rect
            key={i}
            x={gridX + col * (CELL + GAP)}
            y={gridY + row * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx={4}
            fill={dropped ? 'none' : palette.packet}
            fillOpacity={dropped ? 0 : 0.85}
            stroke={dropped ? palette.border : palette.packet}
            strokeWidth={1.5}
            opacity={fadeIn(frame, 0, 1)}
          />
        );
      })}

      <Label x={CONTENT.centreX} y={gridY + gridH + 52} size={26} color={palette.textMuted}>
        {halved
          ? 'Half the latency, half the workers, same load'
          : 'One square is one request occupying a worker, a connection, a thread'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 44}
        lines={['A slow dependency costs capacity, not only patience.']}
        size={25}
        color={palette.text}
        opacity={heldEmphasis(frame, HALVED + 20, 0.35)}
      />
    </Stage>
  );
}

/**
 * The rungs where a design changes shape. The widest rate, `100,000 / s`, runs
 * to x = 320 at size 31, so the text column starts there; 42 characters at
 * size 23 is the ceiling in the 520px that leaves.
 */
const RUNGS = [
  {
    id: 'hundred',
    rate: '100 / s',
    lines: ['One process, one machine. Nothing here', 'is interesting except how you deploy it.'],
    cue: 54.5,
    colour: 'ok' as const,
  },
  {
    id: 'thousand',
    rate: '1,000 / s',
    lines: ['Still one machine — but the pool size,', 'the thread count and the limits now bite.'],
    cue: 60.5,
    colour: 'accent' as const,
  },
  {
    id: 'ten-thousand',
    rate: '10,000 / s',
    lines: ['More than one machine, so the app must', 'be stateless and something must route.'],
    cue: 66.5,
    colour: 'warn' as const,
  },
  {
    id: 'hundred-thousand',
    rate: '100,000 / s',
    lines: ['The data splits across machines, and how', 'it splits is now the design.'],
    cue: 72.5,
    colour: 'danger' as const,
  },
];

const ROW_H = 92;
const ROW_GAP = 16;

/** The two errors the right-hand card weighs, once its cue arrives. */
const OUTCOMES = [
  {
    id: 'small',
    premise: 'a 30% error',
    truth: '4,000 / s',
    verdict: 'same rung, same design',
    colour: 'ok' as const,
  },
  {
    id: 'large',
    premise: 'a 100x error',
    truth: '300,000 / s',
    verdict: 'nothing survives it',
    colour: 'danger' as const,
  },
];

/**
 * Scene 4 — the ladder, and then how wrong an estimate can be before it
 * matters. One object across five beats, so one scene: the rungs never move
 * and the right-hand card fills a slot that is outlined from the first frame.
 */
function ThresholdsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ERROR_CUE = local(SCENE.thresholds, 79.0);
  const errors = fadeIn(frame, ERROR_CUE, 16);

  const top = stackTop(RUNGS.length, ROW_H, ROW_GAP) + 24;
  const CARD_H = RUNGS.length * ROW_H + (RUNGS.length - 1) * ROW_GAP;
  const ROWS_RIGHT = 852;
  const CARD_X = 884;
  const CARD_W = CONTENT.right - CARD_X;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.left} y={HEADING_Y} size={24} color={palette.textMuted} anchor="start">
        {'Where the shape changes'}
      </Label>

      {RUNGS.map((rung, i) => {
        const next = RUNGS[i + 1];
        const spoken = local(SCENE.thresholds, rung.cue);
        const speaking =
          frame >= spoken && (next ? frame < local(SCENE.thresholds, next.cue) : frame < ERROR_CUE);
        const colour = palette[rung.colour];
        const y = top + i * (ROW_H + ROW_GAP);

        return (
          <g key={rung.id} opacity={heldEmphasis(frame, spoken, 0.62)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={ROWS_RIGHT - CONTENT.left}
              height={ROW_H}
              rx={12}
              fill={speaking ? withAlpha(colour, 0.1) : palette.surface}
              stroke={speaking ? colour : palette.border}
              strokeWidth={speaking ? 2.5 : 1.5}
            />
            <text
              x={CONTENT.left + 24}
              y={y + ROW_H / 2 + 11}
              fontSize={31}
              fontWeight={700}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {rung.rate}
            </text>
            <Caption
              x={CONTENT.left + 256}
              y={y + 38}
              lines={rung.lines}
              size={23}
              anchor="start"
              color={speaking ? palette.text : palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      {/*
        The card is occupied from the first frame: the heading and the estimate
        under test are the premise, and the two outcome slots are outlined so
        the reveal fills a shape the viewer is already looking at. An empty
        panel waiting twenty-four seconds for its cue is the defect D-029
        catalogues.
      */}
      <g>
        <rect
          x={CARD_X}
          y={top}
          width={CARD_W}
          height={CARD_H}
          rx={12}
          fill={palette.surface}
          stroke={errors > 0.5 ? palette.accent : palette.border}
          strokeWidth={errors > 0.5 ? 2.5 : 1.5}
        />
        <Caption
          x={CARD_X + CARD_W / 2}
          y={top + 36}
          lines={['How wrong can', 'the estimate be?']}
          size={23}
          color={palette.textMuted}
          lineHeight={1.4}
        />
        <Label x={CARD_X + CARD_W / 2} y={top + 108} size={20} color={palette.textMuted}>
          {'you estimated'}
        </Label>
        <text
          x={CARD_X + CARD_W / 2}
          y={top + 148}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'3,000 / s'}
        </text>

        {OUTCOMES.map((outcome, i) => {
          const slotY = top + 178 + i * 118;
          const colour = palette[outcome.colour];
          return (
            <g key={outcome.id}>
              <rect
                x={CARD_X + 18}
                y={slotY}
                width={CARD_W - 36}
                height={106}
                rx={10}
                fill={errors > 0.5 ? withAlpha(colour, 0.1) : 'none'}
                stroke={errors > 0.5 ? colour : palette.border}
                strokeWidth={1.5}
                strokeDasharray={errors > 0.5 ? undefined : '9 7'}
              />
              <Label
                x={CARD_X + CARD_W / 2}
                y={slotY + 26}
                size={20}
                color={errors > 0.5 ? colour : palette.textMuted}
              >
                {outcome.premise}
              </Label>
              <g opacity={errors}>
                <text
                  x={CARD_X + CARD_W / 2}
                  y={slotY + 62}
                  textAnchor="middle"
                  fontSize={26}
                  fontWeight={700}
                  fill={colour}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {outcome.truth}
                </text>
                <Label x={CARD_X + CARD_W / 2} y={slotY + 90} size={21} color={colour}>
                  {outcome.verdict}
                </Label>
              </g>
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/** Scene 5 — the question to take into the next requirements conversation. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['To what, and in which direction —', 'requests, bytes, or users?']}
          size={46}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function ThinkingInScale() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.designs} durationInSeconds={16.6} name="two-designs">
        <DesignsScene />
      </Scene>
      <Scene from={SCENE.numbers} durationInSeconds={18.5} name="three-quantities">
        <QuantitiesScene />
      </Scene>
      <Scene from={SCENE.little} durationInSeconds={17} name="littles-law">
        <LittlesLawScene />
      </Scene>
      <Scene from={SCENE.thresholds} durationInSeconds={31} name="thresholds">
        <ThresholdsScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
