'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { easeOutCubic } from '../anim/easing';
import { progress } from '../anim/interpolate';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/**
 * One line of the document under review.
 *
 * `absent` is a section the document does not have, drawn as an outline. A
 * reviewer's most expensive marks are usually against something missing, and a
 * missing thing has no line to point at unless the layout gives it one.
 */
export interface DesignDocLine {
  kind: 'meta' | 'heading' | 'body' | 'blank' | 'absent';
  text: string;
}

/** One thing a reviewer marked, and what the mark is actually asking for. */
export interface DesignDocMark {
  id: string;
  /** Short label for the control strip — what kind of defect this is. */
  label: string;
  /** Lines of the document this mark covers, by index. */
  lines: readonly number[];
  /** The comment as a reviewer would leave it, pre-split for SVG. */
  comment: readonly string[];
  /** What the comment is asking the author to do, pre-split for SVG. */
  asks: readonly string[];
}

/**
 * A real first draft, with the five defects that account for most of the
 * comments a design doc collects.
 *
 * Written out rather than generated, and deliberately not a bad document: it
 * is a competent one, which is the point. Every line here is the kind of line
 * a careful engineer writes, and a reviewer still cannot approve it.
 *
 * Line text is capped at 48 characters — SVG neither wraps nor clips, and the
 * document pane is 500px wide at 15px.
 */
export const DESIGN_DOC_LINES: readonly DesignDocLine[] = [
  { kind: 'meta', text: 'Design: notification fan-out' },
  { kind: 'meta', text: 'Status: draft \u00b7 reviewers: 6' },
  { kind: 'blank', text: '' },
  { kind: 'heading', text: 'Background' },
  { kind: 'body', text: 'Notifications are sent by a cron job that' },
  { kind: 'body', text: 'has become slow and hard to maintain.' },
  { kind: 'blank', text: '' },
  { kind: 'heading', text: 'Proposal' },
  { kind: 'body', text: 'Move fan-out onto a queue with a worker' },
  { kind: 'body', text: 'pool, an outbox, and a per-user cap.' },
  { kind: 'blank', text: '' },
  { kind: 'heading', text: 'Alternatives considered' },
  { kind: 'body', text: '1. Keep the cron job \u2014 rejected.' },
  { kind: 'body', text: '2. Buy a hosted sender \u2014 too expensive.' },
  { kind: 'blank', text: '' },
  { kind: 'absent', text: 'Consequences \u2014 no such section' },
  { kind: 'blank', text: '' },
  { kind: 'heading', text: 'Rollout' },
  { kind: 'body', text: 'We will move traffic across gradually.' },
];

/** Comment lines are capped at 42 characters for the 320px panel at 14px. */
export const DESIGN_DOC_MARKS: readonly DesignDocMark[] = [
  {
    id: 'no-number',
    label: 'No number',
    lines: [4, 5],
    comment: [
      'Slow how? This is the figure the whole',
      'document argues from, and it is not here.',
      'Give the send delay today, the delay the',
      'product needs, and the date it stopped',
      'meeting it.',
    ],
    asks: [
      'A reviewer cannot tell whether the proposal',
      'is the right size without the number the',
      'problem is stated in. Unquantified problems',
      'get unquantified solutions approved.',
    ],
  },
  {
    id: 'buried',
    label: 'Decision buried',
    lines: [7, 8, 9],
    comment: [
      'The decision is seven lines in, under a',
      'heading that reads like a table of',
      'contents entry. Most reviewers will have',
      'formed a view before they reach it.',
    ],
    asks: [
      'Put the decision in the first three lines,',
      'in one sentence, with the one consequence',
      'you most want argued with. Background is',
      'what a reader checks after, not before.',
    ],
  },
  {
    id: 'options',
    label: 'Options not argued',
    lines: [11, 12, 13],
    comment: [
      'Both alternatives are rejected in half a',
      'line each. I happen to prefer the hosted',
      'sender and there is nothing here to push',
      'against \u2014 "too expensive" at what volume?',
    ],
    asks: [
      'An option listed only to be dismissed reads',
      'as a decision already made. State each one',
      'at its strongest, then the specific reason',
      'it loses, so a reviewer can contest that.',
    ],
  },
  {
    id: 'consequences',
    label: 'Consequences missing',
    lines: [15],
    comment: [
      'What gets worse? A queue adds a component',
      'to page on, at-least-once delivery the',
      'callers have to handle, and an outbox',
      'nobody has owned before.',
    ],
    asks: [
      'The section that is absent is the one that',
      'makes the document credible. A design with',
      'no stated cost has not been thought about',
      'long enough to approve.',
    ],
  },
  {
    id: 'owner',
    label: 'Nobody named',
    lines: [17, 18],
    comment: [
      '"Gradually" is not a plan anyone can',
      'approve. Who moves the first percent, on',
      'what date, watching which number, and what',
      'reading sends it back?',
    ],
    asks: [
      'A rollout without a name, a date and a stop',
      'condition is an intention. Approving it',
      'commits nobody to anything, which is why it',
      'is the easiest paragraph to wave through.',
    ],
  },
];

const DESIGN_DOC_WIDE = {
  width: 880,
  height: 470,
  pad: 24,
  gutterX: 34,
  textX: 60,
  rowsTop: 92,
  rowH: 18,
  panelX: 500,
  panelW: 356,
  panelY: 76,
  panelH: 370,
  scale: 1,
  stacked: false,
} as const;

/**
 * Stacked, and taller than it looks like it needs to be: the panel below the
 * document holds a five-line comment and a four-line note at 1.2 scale, which
 * is about 400px of text. Sized at 288 it ran the last two lines off the
 * bottom of the SVG, where nothing clips and nothing complains.
 */
const DESIGN_DOC_COMPACT = {
  width: 560,
  height: 1000,
  pad: 24,
  gutterX: 30,
  textX: 56,
  rowsTop: 118,
  rowH: 22,
  panelX: 24,
  panelW: 512,
  panelY: 538,
  panelH: 420,
  scale: 1.2,
  stacked: true,
} as const;

export interface DesignDocAnnotatorProps extends StaticFrameProps {
  /** Which mark is open, by index. Fixed in presentation mode. */
  mark?: number;
}

/**
 * A design document with a reviewer's marks on it, stepped through one at a
 * time.
 *
 * The document is drawn complete and every mark's number sits in the gutter
 * from the first frame, so stepping moves the emphasis rather than building the
 * page. What each step adds is the half a reviewer usually leaves out: not the
 * comment, which is easy, but what the comment is asking for.
 */
export function DesignDocAnnotator({
  staticFrame,
  presentation = false,
  mark = 0,
}: DesignDocAnnotatorProps) {
  const palette = usePalette();
  const [openMark, setOpenMark] = useState(mark);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 30,
    loop: false,
    settledFrame: 30,
    restartKey: change,
  });

  const activeIndex = presentation ? mark : openMark;
  const active = DESIGN_DOC_MARKS[activeIndex] ?? (DESIGN_DOC_MARKS[0] as DesignDocMark);
  const marked = new Set(active.lines);
  const underline = progress(frame, 0, 18, easeOutCubic);
  const activeIsAbsent = active.lines.every(
    (index) => DESIGN_DOC_LINES[index]?.kind === 'absent',
  );

  /** Which mark, if any, has a number in the gutter beside this line. */
  const gutterNumber = (index: number): number | null => {
    const found = DESIGN_DOC_MARKS.findIndex((m) => m.lines[0] === index);
    return found === -1 ? null : found + 1;
  };

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? DESIGN_DOC_COMPACT : DESIGN_DOC_WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const rowY = (i: number) => L.rowsTop + i * L.rowH;
    const docRight = L.stacked ? L.width - L.pad : L.panelX - 24;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="A design document with a reviewer's marks on it"
      >
        <Label
          x={L.pad}
          y={compact ? 42 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {'What a reviewer marks, and why'}
        </Label>
        <Label
          x={L.pad}
          y={compact ? 76 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {'A competent first draft. Five marks, none of them about the design.'}
        </Label>

        {/* One highlight across the whole marked span rather than one per
            line: adjacent translucent rects composite into a visible seam.
            The absent section is its own outline and takes the accent on the
            stroke instead, so it is left out of the fill. */}
        {activeIsAbsent ? null : (
          <rect
            x={L.textX - 10}
            y={rowY(Math.min(...active.lines)) - fs(12)}
            width={(docRight - L.textX + 10) * underline}
            height={(Math.max(...active.lines) - Math.min(...active.lines) + 1) * L.rowH}
            rx={5}
            fill={withAlpha(palette.accent, 0.16)}
          />
        )}

        {/* ---- the document ---- */}
        {DESIGN_DOC_LINES.map((line, i) => {
          if (line.kind === 'blank') return null;
          const y = rowY(i);
          const on = marked.has(i);
          const number = gutterNumber(i);
          const colour =
            line.kind === 'heading'
              ? palette.text
              : line.kind === 'meta'
                ? palette.textMuted
                : line.kind === 'absent'
                  ? palette.textMuted
                  : palette.text;

          if (line.kind === 'absent') {
            return (
              <g key={i} opacity={on ? 1 : 0.5}>
                <rect
                  x={L.textX - 10}
                  y={y - fs(13)}
                  width={docRight - L.textX + 10}
                  height={fs(26)}
                  rx={5}
                  fill="none"
                  stroke={on ? palette.accent : palette.border}
                  strokeWidth={1.4}
                  strokeDasharray="6 6"
                />
                <text
                  x={L.textX}
                  y={y + fs(5)}
                  fontSize={fs(14)}
                  fontStyle="italic"
                  fill={on ? palette.accent : colour}
                >
                  {line.text}
                </text>
                {number !== null ? (
                  <DesignDocGutterMark
                    x={L.gutterX}
                    y={y}
                    n={number}
                    on={on}
                    size={fs(9)}
                    fontSize={fs(11)}
                  />
                ) : null}
              </g>
            );
          }

          return (
            <g key={i}>
              <text
                x={L.textX}
                y={y + fs(5)}
                fontSize={fs(line.kind === 'heading' ? 15 : 14)}
                fontWeight={line.kind === 'heading' ? 700 : 400}
                fill={on ? palette.text : colour}
                opacity={on ? 1 : line.kind === 'meta' ? 0.85 : 0.72}
                style={line.kind === 'meta' ? { fontFamily: MONO_STACK } : undefined}
              >
                {line.text}
              </text>
              {number !== null ? (
                <DesignDocGutterMark
                  x={L.gutterX}
                  y={y}
                  n={number}
                  on={on}
                  size={fs(9)}
                  fontSize={fs(11)}
                />
              ) : null}
            </g>
          );
        })}

        {/* ---- the mark that is open ---- */}
        <rect
          x={L.panelX}
          y={L.panelY}
          width={L.panelW}
          height={L.panelH}
          rx={9}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text
          x={L.panelX + 18}
          y={L.panelY + fs(26)}
          fontSize={fs(FONT.small)}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`mark ${activeIndex + 1} of ${DESIGN_DOC_MARKS.length}`}
        </text>
        <Label
          x={L.panelX + 18}
          y={L.panelY + fs(52)}
          size={fs(19)}
          weight={700}
          color={palette.accent}
          anchor="start"
        >
          {active.label}
        </Label>
        <Caption
          x={L.panelX + 18}
          y={L.panelY + fs(84)}
          lines={[...active.comment]}
          size={fs(14)}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
        <line
          x1={L.panelX + 18}
          y1={L.panelY + fs(96) + active.comment.length * fs(21) + fs(6)}
          x2={L.panelX + L.panelW - 18}
          y2={L.panelY + fs(96) + active.comment.length * fs(21) + fs(6)}
          stroke={palette.border}
          strokeWidth={1}
        />
        <Label
          x={L.panelX + 18}
          y={L.panelY + fs(96) + active.comment.length * fs(21) + fs(30)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {'What the mark is asking for'}
        </Label>
        <Caption
          x={L.panelX + 18}
          y={L.panelY + fs(96) + active.comment.length * fs(21) + fs(54)}
          lines={[...active.asks]}
          size={fs(14)}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="DesignDocAnnotator"
      title="A design document with a reviewer's marks on it"
      presentation={presentation}
      ratio={DESIGN_DOC_WIDE.width / DESIGN_DOC_WIDE.height}
      compactRatio={DESIGN_DOC_COMPACT.width / DESIGN_DOC_COMPACT.height}
      caption="None of the five marks disputes the design. Four of them are about a number, a sentence order, an argument the author did not make, or a section that is not there — which is what review comments mostly are, and why a doc that is right on the engineering can still take three weeks to approve."
      controls={DESIGN_DOC_MARKS.map((m, i) => (
        <WidgetButton
          key={m.id}
          active={openMark === i}
          onClick={() => {
            setOpenMark(i);
            setChange((n) => n + 1);
          }}
        >
          {`${i + 1}. ${m.label}`}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}

/** The numbered square in the document's left gutter. */
function DesignDocGutterMark({
  x,
  y,
  n,
  on,
  size,
  fontSize,
}: {
  x: number;
  y: number;
  n: number;
  on: boolean;
  size: number;
  fontSize: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x - size}
        y={y - size}
        width={size * 2}
        height={size * 2}
        rx={4}
        fill={on ? palette.accent : 'none'}
        stroke={on ? palette.accent : palette.border}
        strokeWidth={1.4}
      />
      <text
        x={x}
        y={y + fontSize * 0.36}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight={700}
        fill={on ? palette.bg : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {String(n)}
      </text>
    </g>
  );
}
