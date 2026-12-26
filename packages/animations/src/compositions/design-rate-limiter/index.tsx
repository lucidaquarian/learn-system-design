import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Design a Distributed Rate Limiter';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: on screen from frame 0, foreground on its cue. */
const limiterBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function limiterWrap(text: string, maxChars: number): string[] {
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

interface LimiterFigure {
  at: number;
  figure: string;
  what: string;
  detail: string;
}

/** Illustrative: 2 M requests/s at peak, three limits each, 2 M active keys. */
const LIMITER_FIGURES: readonly LimiterFigure[] = [
  {
    at: 5.6,
    figure: '6 M/s',
    what: 'Counter operations',
    detail: '2 million requests a second, three limits evaluated on each',
  },
  {
    at: 11.6,
    figure: '600 MB',
    what: 'State for active keys',
    detail: '2 million active keys, three limits, about a hundred bytes each',
  },
  {
    at: 17.6,
    figure: '1 ms',
    what: 'Budget on every request',
    detail: 'The limiter sits in front of everything, so its latency is everything\u2019s',
  },
];

const RL_CARD_W = 368;
const RL_CARD_GAP = 24;
const RL_CARD_X0 = (WIDTH - (3 * RL_CARD_W + 2 * RL_CARD_GAP)) / 2;

/** Scene 1 — the three figures, and the three decisions they belong to. */
function LimiterBudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const verdict = limiterBeat(frame, 17.6, 0.4);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'One name, three decisions'}
      </Label>

      {/* At full from the first frame: this is the line the scene opens on. */}
      <rect
        x={CONTENT.left}
        y={72}
        width={CONTENT.right - CONTENT.left}
        height={52}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={98} size={21} weight={600} color={palette.text}>
        {'What you count   .   Where the count lives   .   What happens when you cannot reach it'}
      </Label>

      {LIMITER_FIGURES.map((card, i) => {
        const x = RL_CARD_X0 + i * (RL_CARD_W + RL_CARD_GAP);
        const emphasis = limiterBeat(frame, card.at, 0.45);
        return (
          <g key={card.what} opacity={emphasis}>
            <rect
              x={x}
              y={152}
              width={RL_CARD_W}
              height={250}
              rx={12}
              fill={palette.surface}
              stroke={i === 0 ? palette.accent : palette.border}
              strokeWidth={1.6}
            />
            <Label x={x + RL_CARD_W / 2} y={190} size={18} color={palette.textMuted}>
              {card.what}
            </Label>
            <text
              x={x + RL_CARD_W / 2}
              y={266}
              textAnchor="middle"
              fontSize={52}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {card.figure}
            </text>
            <Caption
              x={x + RL_CARD_W / 2}
              y={318}
              lines={limiterWrap(card.detail, 34)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left + 120}
          y={436}
          width={CONTENT.right - CONTENT.left - 240}
          height={104}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={472} size={26} weight={700} color={palette.warn}>
          {'Memory was never the problem'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={510}
          lines={['The operation rate is, and so is the millisecond you are allowed to spend.']}
          size={19}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface CounterPlace {
  /** Scene-local seconds. Null means at full from the first frame. */
  at: number | null;
  name: string;
  how: string;
  /** One line in a 312x46 pill at size 19 — 30 characters is the ceiling. */
  accuracy: string;
  accuracyTone: 'ok' | 'warn' | 'danger';
  costs: readonly string[];
}

const COUNTER_PLACES: readonly CounterPlace[] = [
  {
    at: null,
    name: 'Centralised',
    how: 'Every instance reads and writes one shared store, atomically',
    accuracy: 'Exact',
    accuracyTone: 'ok',
    costs: ['A round trip on every request', 'A dependency that must outlive you', 'Hot keys on the shard map'],
  },
  {
    at: 13,
    name: 'Local with reconciliation',
    how: 'Each instance counts in memory and syncs totals on an interval',
    accuracy: 'Overshoot, bounded',
    accuracyTone: 'warn',
    costs: ['Worst case about N x r x T over', 'Much worse under uneven traffic', 'No external dependency at all'],
  },
  {
    at: 26.5,
    name: 'Divide the limit by N',
    how: 'Each instance admits the limit over the instance count',
    accuracy: 'Wrong under uneven traffic',
    accuracyTone: 'danger',
    costs: ['Needs no coordination', 'A pinned caller gets one Nth', 'Traffic is never even'],
  },
];

const PLACE_W = 368;
const PLACE_GAP = 28;
const PLACE_X0 = (WIDTH - (3 * PLACE_W + 2 * PLACE_GAP)) / 2;

/**
 * Scene 2 — where the counter lives, as one comparison across four beats.
 *
 * All three columns are drawn from the first frame and the cues move the
 * emphasis. Three separate scenes would rebuild the comparison twice, and the
 * comparison is the content.
 */
function CounterPlacementScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const verdict = limiterBeat(frame, 33.5, 0.35);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the count lives'}
      </Label>

      {COUNTER_PLACES.map((place, i) => {
        const x = PLACE_X0 + i * (PLACE_W + PLACE_GAP);
        const emphasis = place.at === null ? 1 : limiterBeat(frame, place.at, 0.4);
        const tone =
          place.accuracyTone === 'ok'
            ? palette.ok
            : place.accuracyTone === 'warn'
              ? palette.warn
              : palette.danger;
        return (
          <g key={place.name} opacity={emphasis}>
            <rect
              x={x}
              y={86}
              width={PLACE_W}
              height={376}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Caption
              x={x + PLACE_W / 2}
              y={126}
              lines={limiterWrap(place.name, 24)}
              size={24}
              color={palette.accent}
              lineHeight={1.25}
            />
            <Caption
              x={x + PLACE_W / 2}
              y={182}
              lines={limiterWrap(place.how, 36)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.45}
            />

            <rect
              x={x + 28}
              y={236}
              width={PLACE_W - 56}
              height={46}
              rx={8}
              fill={withAlpha(tone, 0.14)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <Caption
              x={x + PLACE_W / 2}
              y={265}
              lines={limiterWrap(place.accuracy, 30)}
              size={19}
              color={tone}
              lineHeight={1.2}
            />

            {place.costs.map((cost, r) => (
              <g key={cost}>
                <rect x={x + 28} y={312 + r * 40} width={9} height={9} rx={2} fill={palette.border} />
                <Label
                  x={x + 50}
                  y={317 + r * 40}
                  size={16}
                  anchor="start"
                  color={palette.text}
                  weight={500}
                >
                  {cost}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={488}
          width={CONTENT.right - CONTENT.left}
          height={94}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={520} size={24} weight={700} color={palette.accent}>
          {'Choose by what the limit is for'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={554}
          lines={[
            'A limit protecting capacity tolerates overshoot. A limit that is a billing quota does not.',
          ]}
          size={19}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const FAIL_POLICY: readonly (readonly [string, string, string])[] = [
  ['Protective', 'Fail open', 'to a conservative local limit, never to no limit'],
  ['Security', 'Fail closed', 'an open door is the whole breach'],
  ['Quota and billing', 'Fail closed', 'or defer the work until the store returns'],
];

/**
 * Scene 3 — the store is gone, and the two answers, drawn together.
 *
 * Both outcomes and the per-limit table are on screen throughout; the cues move
 * the emphasis. The comparison only works if both halves are visible at once.
 */
function FailurePolicyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 67s absolute.
  const open = limiterBeat(frame, 6.5, 0.42);
  const closed = limiterBeat(frame, 13, 0.42);
  const perLimit = limiterBeat(frame, 20, 0.38);

  const leftX = CONTENT.left;
  const leftW = 576;
  const rightX = leftX + leftW + 32;
  const rightW = CONTENT.right - rightX;

  const branch = (
    y: number,
    heading: string,
    tone: string,
    backendLabel: string,
    backendNote: string,
    outcome: string,
    emphasis: number,
  ) => (
    <g opacity={emphasis}>
      <rect
        x={leftX}
        y={y}
        width={leftW}
        height={186}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.6}
      />
      <Label x={leftX + 26} y={y + 32} size={23} weight={700} anchor="start" color={tone}>
        {heading}
      </Label>
      <Caption
        x={leftX + leftW / 2}
        y={y + 62}
        lines={[outcome]}
        size={17}
        color={palette.textMuted}
      />
      {/* A node's sublabel hangs 70px below its centre, so the earlier +118 put
          "unprotected" across the card's bottom border at +186. Hence +104. */}
      <Client x={leftX + 90} y={y + 104} width={92} height={58} label="caller" />
      <Arrow
        from={{ x: leftX + 142, y: y + 104 }}
        to={{ x: leftX + 230, y: y + 104 }}
        color={palette.client}
        width={1.8}
      />
      <Server x={leftX + 288} y={y + 104} width={108} height={58} label="limiter" color={tone} />
      <Arrow
        from={{ x: leftX + 346, y: y + 104 }}
        to={{ x: leftX + 432, y: y + 104 }}
        color={tone}
        width={1.8}
      />
      <Server
        x={leftX + 490}
        y={y + 104}
        width={108}
        height={58}
        label={backendLabel}
        sublabel={backendNote}
        {...(tone === palette.warn ? { status: 'warn' as const } : { dimmed: true })}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 18} size={FONT.heading} color={palette.textMuted}>
        {'The counter store is unreachable'}
      </Label>

      {/* The dead dependency sits above both branches, at full throughout. */}
      <g>
        <Database
          x={CONTENT.centreX}
          y={116}
          width={116}
          height={78}
          label="counter store"
          status="danger"
        />
        <Label x={CONTENT.centreX + 110} y={116} size={19} anchor="start" color={palette.danger}>
          {'no answer'}
        </Label>
      </g>

      {branch(
        186,
        'Fail open',
        palette.warn,
        'backend',
        'unprotected',
        'The request goes through, and the thing the limit protects no longer is',
        open,
      )}
      {branch(
        386,
        'Fail closed',
        palette.danger,
        'backend',
        'untouched',
        'The request is refused, and so is everything else behind the limiter',
        closed,
      )}

      <g opacity={perLimit}>
        <rect
          x={rightX}
          y={190}
          width={rightW}
          height={364}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={rightX + rightW / 2} y={226} size={22} weight={700} color={palette.accent}>
          {'So decide per limit'}
        </Label>
        {FAIL_POLICY.map(([kind, choice, why], r) => {
          const y = 272 + r * 96;
          return (
            <g key={kind}>
              <Label x={rightX + 26} y={y} size={20} weight={650} anchor="start" color={palette.text}>
                {kind}
              </Label>
              <Label
                x={rightX + rightW - 26}
                y={y}
                size={20}
                weight={700}
                anchor="end"
                color={choice === 'Fail open' ? palette.warn : palette.danger}
              >
                {choice}
              </Label>
              <Caption
                x={rightX + 26}
                y={y + 30}
                lines={limiterWrap(why, 58)}
                size={16}
                color={palette.textMuted}
                lineHeight={1.4}
                anchor="start"
              />
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function LimiterClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={302}
        lines={[
          'When this limiter cannot reach its counter,',
          'what does it do - and is that what',
          'this particular limit is for?',
        ]}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={462}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={limiterBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignRateLimiter() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.1} name="budget">
        <LimiterBudgetScene />
      </Scene>

      <Scene from={26.5} durationInSeconds={40.5} name="placement">
        <CounterPlacementScene />
      </Scene>

      <Scene from={67} durationInSeconds={27} name="failure-policy">
        <FailurePolicyScene />
      </Scene>

      <Scene from={94} durationInSeconds={7.7} name="closing">
        <LimiterClosingScene />
      </Scene>
    </LessonVideo>
  );
}
