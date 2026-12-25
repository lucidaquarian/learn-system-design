import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Region,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Notification Service';
export const durationInFrames = narrationDuration(cues);
export { cues };

const notifyBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function notifyWrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line.length === 0) line = word;
    else if (line.length + 1 + word.length <= maxChars) line = `${line} ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ------------------------------------------------------------------ scene 1 */

interface PipelineStage {
  /** Scene-local seconds this stage takes the foreground. */
  at: number;
  name: string;
  does: string;
}

const PIPELINE: readonly PipelineStage[] = [
  { at: 6.1, name: 'Trigger', does: 'Names the user and the category. Never the channel.' },
  { at: 12.6, name: 'Resolve', does: 'Preferences, channels, addresses, quiet hours.' },
  { at: 19.1, name: 'Template', does: 'Renders each channel, deterministically.' },
  { at: 25.6, name: 'Dispatch', does: 'One queue per provider, drained at their rate.' },
  { at: 25.6, name: 'Reconcile', does: 'Records the attempt; consumes receipts later.' },
];

const CHANNELS: readonly (readonly [string, string])[] = [
  ['push', '70%'],
  ['email', '20%'],
  ['SMS', '5%'],
  ['in-app', '5%'],
];

/**
 * Scene 1 — the pipeline, drawn complete from the first frame.
 *
 * All five stages and the provider edge are on screen immediately; the cues
 * move the emphasis along the chain rather than building it a box at a time.
 */
function PipelineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const boundary = notifyBeat(frame, 33.1, 0.3);

  const boxW = 196;
  const gap = 42;
  const x0 = (WIDTH - (5 * boxW + 4 * gap)) / 2;
  const rowY = 206;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Five stages, and the last hop belongs to somebody else'}
      </Label>

      {PIPELINE.map((stage, i) => {
        const x = x0 + i * (boxW + gap);
        const emphasis = notifyBeat(frame, stage.at, 0.45);
        return (
          <g key={stage.name} opacity={emphasis}>
            <Server
              x={x + boxW / 2}
              y={rowY}
              width={boxW}
              height={76}
              label={stage.name}
              color={i === 1 ? palette.accent : palette.compute}
            />
            <Caption
              x={x + boxW / 2}
              y={rowY + 92}
              lines={notifyWrap(stage.does, 26)}
              size={16}
              color={palette.textMuted}
              lineHeight={1.45}
            />
            {i < PIPELINE.length - 1 ? (
              <Arrow
                from={{ x: x + boxW + 2, y: rowY }}
                to={{ x: x + boxW + gap - 2, y: rowY }}
                color={palette.compute}
                width={1.8}
              />
            ) : null}
          </g>
        );
      })}

      {/* The provider edge, present throughout: it is the scene's first line. */}
      <g>
        <Region
          x={x0 + 3 * (boxW + gap) - 22}
          y={118}
          width={2 * boxW + gap + 44}
          height={240}
          color={palette.edge}
          solid
        />
        <Label
          x={x0 + 3 * (boxW + gap) + boxW + gap / 2}
          y={146}
          size={19}
          weight={650}
          color={palette.edge}
        >
          {'Their API, not yours'}
        </Label>
      </g>

      {/* Channel mix, at full from the first frame. */}
      {CHANNELS.map(([name, share], i) => {
        const w = 236;
        const g2 = 24;
        const cx0 = (WIDTH - (4 * w + 3 * g2)) / 2;
        const x = cx0 + i * (w + g2);
        return (
          <g key={name}>
            <rect
              x={x}
              y={392}
              width={w}
              height={76}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label x={x + 24} y={430} size={20} anchor="start" color={palette.text} weight={600}>
              {name}
            </Label>
            <text
              x={x + w - 24}
              y={437}
              textAnchor="end"
              fontSize={24}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {share}
            </text>
          </g>
        );
      })}

      <g opacity={boundary}>
        <Label x={CONTENT.centreX} y={512} size={23} weight={700} color={palette.text}>
          {'Resolve sits outside the trigger, so no product team can bypass a preference'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={548}
          lines={['Illustrative: 200 million users, fifteen notifications each a day, 100,000 a second at peak.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface FloodMechanism {
  at: number;
  name: string;
  job: string;
  detail: string;
  tone: 'ok' | 'accent' | 'warn';
}

const FLOOD: readonly FloodMechanism[] = [
  {
    at: 6.5,
    name: 'Deduplication',
    job: 'Correctness',
    detail: 'One idempotency key per event. The same thing never sends twice.',
    tone: 'ok',
  },
  {
    at: 13,
    name: 'Batching',
    job: 'Attention',
    detail: 'A short window per user and category. Five buzzes become one line.',
    tone: 'accent',
  },
  {
    at: 13,
    name: 'Digesting',
    job: 'Volume',
    detail: 'Hours, on a schedule. The only answer for a genuinely busy account.',
    tone: 'warn',
  },
];

/** Scene 2 — three mechanisms that are routinely confused for one. */
function FloodControlScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 41.5s absolute.
  const priority = notifyBeat(frame, 19.5, 0.35);

  const colW = 368;
  const gap = 28;
  const x0 = (WIDTH - (3 * colW + 2 * gap)) / 2;

  const toneOf = (t: FloodMechanism['tone']) =>
    t === 'ok' ? palette.ok : t === 'accent' ? palette.accent : palette.warn;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Three mechanisms, three different jobs'}
      </Label>

      {FLOOD.map((item, i) => {
        const x = x0 + i * (colW + gap);
        const tone = toneOf(item.tone);
        return (
          <g key={item.name} opacity={notifyBeat(frame, item.at, 0.45)}>
            <rect
              x={x}
              y={110}
              width={colW}
              height={290}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + colW / 2} y={152} size={25} weight={700} color={tone}>
              {item.name}
            </Label>
            <rect
              x={x + colW / 2 - 78}
              y={180}
              width={156}
              height={40}
              rx={8}
              fill={withAlpha(tone, 0.16)}
              stroke={tone}
              strokeWidth={1.4}
            />
            <Label x={x + colW / 2} y={200} size={19} weight={650} color={tone}>
              {item.job}
            </Label>
            <Caption
              x={x + colW / 2}
              y={262}
              lines={notifyWrap(item.detail, 32)}
              size={18}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={priority}>
        <rect
          x={x0}
          y={434}
          width={3 * colW + 2 * gap}
          height={118}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={472} size={24} weight={700} color={palette.danger}>
          {'Priority decides which of the three apply'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={510}
          lines={[
            'A login code is deduplicated and never batched, never digested, never held for quiet hours.',
            'Saying that out loud is what stops a digest swallowing it.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const FAILURES: readonly (readonly [string, string, string])[] = [
  ['Transient', 'Retry', 'Backoff and jitter, inside a budget, then a dead-letter queue'],
  ['Permanent', 'Never retry', 'A hard bounce is a state change: drop the token, mark the address'],
  ['Slow', 'Trip the breaker', 'It eats dispatch workers while appearing to work'],
];

const STATUSES: readonly string[] = [
  'accepted',
  'sent to provider',
  'provider acknowledged',
  'delivered',
];

/** Scene 3 — the three provider failures, and the honest status model. */
function ProviderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 68s absolute.
  const retrying = notifyBeat(frame, 7, 0.45);
  const slow = notifyBeat(frame, 13.5, 0.45);
  const receipts = notifyBeat(frame, 20.5, 0.35);

  const rowW = CONTENT.right - CONTENT.left;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 18} size={FONT.heading} color={palette.textMuted}>
        {'Three ways a provider fails'}
      </Label>

      {FAILURES.map(([kind, answer, why], i) => {
        const y = 92 + i * 96;
        const tone = i === 0 ? palette.warn : i === 1 ? palette.data : palette.danger;
        const emphasis = i === 0 ? retrying : i === 1 ? retrying : slow;
        return (
          <g key={kind} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={y}
              width={rowW}
              height={82}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label x={CONTENT.left + 28} y={y + 41} size={23} weight={700} anchor="start" color={tone}>
              {kind}
            </Label>
            <Label x={CONTENT.left + 250} y={y + 41} size={21} weight={650} anchor="start" color={palette.text}>
              {answer}
            </Label>
            <Label
              x={CONTENT.left + 520}
              y={y + 41}
              size={18}
              anchor="start"
              color={palette.textMuted}
            >
              {why}
            </Label>
          </g>
        );
      })}

      <g opacity={receipts}>
        <rect
          x={CONTENT.left}
          y={398}
          width={rowW}
          height={166}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={434} size={23} weight={700} color={palette.accent}>
          {'Delivered to the provider is not delivered to the phone'}
        </Label>
        {STATUSES.map((status, i) => {
          const w = 244;
          const g2 = 22;
          const sx0 = (WIDTH - (4 * w + 3 * g2)) / 2;
          const x = sx0 + i * (w + g2);
          const reached = i < 2;
          const tone = reached ? palette.ok : palette.border;
          return (
            <g key={status}>
              <rect
                x={x}
                y={466}
                width={w}
                height={46}
                rx={8}
                fill={reached ? withAlpha(tone, 0.18) : 'none'}
                stroke={tone}
                strokeWidth={1.5}
              />
              <Label x={x + w / 2} y={489} size={17} color={reached ? palette.ok : palette.textMuted}>
                {status}
              </Label>
            </g>
          );
        })}
        <Caption
          x={CONTENT.centreX}
          y={540}
          lines={['The last two arrive minutes later, over a separate callback - and sometimes never.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function NotifyClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={310}
        lines={['What exactly does their acknowledgement', 'mean, and what is true if', 'it never arrives?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={468}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={notifyBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignNotifications() {
  // Drawn from the same primitives the rest of the course uses.
  void Queue;
  void Database;

  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={39.1} name="pipeline">
        <PipelineScene />
      </Scene>

      <Scene from={41.5} durationInSeconds={26.5} name="flood-control">
        <FloodControlScene />
      </Scene>

      <Scene from={68} durationInSeconds={27.5} name="provider">
        <ProviderScene />
      </Scene>

      <Scene from={95.5} durationInSeconds={7.7} name="closing">
        <NotifyClosingScene />
      </Scene>
    </LessonVideo>
  );
}
