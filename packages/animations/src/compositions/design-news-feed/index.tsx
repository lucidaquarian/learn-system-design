import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  countUp,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a News Feed';
export const durationInFrames = narrationDuration(cues);
export { cues };

const feedBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function feedWrap(text: string, maxChars: number): string[] {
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

interface FeedFigure {
  at: number;
  figure: string;
  what: string;
  detail: string;
  tone: 'accent' | 'muted' | 'warn';
}

const FEED_FIGURES: readonly FeedFigure[] = [
  {
    at: 5.6,
    figure: '100 k/s',
    what: 'Feed loads at peak',
    detail: '3 billion a day. This is the number everything is judged on.',
    tone: 'accent',
  },
  {
    at: 11.6,
    figure: '3.5 k/s',
    what: 'Posts at peak',
    detail: '100 million a day - three orders of magnitude rarer than reads.',
    tone: 'muted',
  },
  {
    at: 17.6,
    figure: '700 k/s',
    what: 'Feed inserts, if you fan out',
    detail: '200 followers each, so every post becomes 200 writes.',
    tone: 'warn',
  },
];

const NF_CARD_W = 368;
const NF_CARD_GAP = 24;
const NF_CARD_X0 = (WIDTH - (3 * NF_CARD_W + 2 * NF_CARD_GAP)) / 2;

/** Scene 1 — the three rates, all on screen, emphasis moving. */
function FeedNumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const toneOf = (t: FeedFigure['tone']) =>
    t === 'accent' ? palette.accent : t === 'warn' ? palette.warn : palette.textMuted;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 12} size={FONT.heading} color={palette.textMuted}>
        {'A feed is a join. The design is when you do it.'}
      </Label>

      {/* On screen at full from the first frame: the sentence the scene opens on. */}
      <rect
        x={CONTENT.left + 150}
        y={78}
        width={CONTENT.right - CONTENT.left - 300}
        height={54}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={105} size={22} weight={600} color={palette.text}>
        {'who you follow   x   what they posted'}
      </Label>

      {FEED_FIGURES.map((card, i) => {
        const x = NF_CARD_X0 + i * (NF_CARD_W + NF_CARD_GAP);
        const tone = toneOf(card.tone);
        return (
          <g key={card.what} opacity={feedBeat(frame, card.at, 0.45)}>
            <rect
              x={x}
              y={164}
              width={NF_CARD_W}
              height={254}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + NF_CARD_W / 2} y={204} size={18} color={palette.textMuted}>
              {card.what}
            </Label>
            <text
              x={x + NF_CARD_W / 2}
              y={282}
              textAnchor="middle"
              fontSize={52}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {card.figure}
            </text>
            <Caption
              x={x + NF_CARD_W / 2}
              y={334}
              lines={feedWrap(card.detail, 34)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={462}
        lines={[
          'Illustrative: 300 million daily users, ten feed loads each, a post every three days, 200 follows.',
        ]}
        size={17}
        color={palette.textMuted}
      />
      <Label x={CONTENT.centreX} y={520} size={24} weight={700} color={palette.text}>
        {'The fan-out multiplier is the central number of the design'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/**
 * Scene 2 — the two models, drawn together.
 *
 * The whole point is the comparison, so both halves are on screen throughout
 * and the cues move the emphasis across them.
 */
function FanoutModelsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 26s absolute.
  const onWrite = feedBeat(frame, 0.5, 0.55, 14);
  const onRead = feedBeat(frame, 7, 0.45);
  const moved = feedBeat(frame, 14, 0.3);

  const colW = 556;
  const gap = 32;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const dots = (cx: number, cy: number, count: number, tone: string) => (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={cx + (i % 7) * 34}
          cy={cy + Math.floor(i / 7) * 34}
          r={10}
          fill={withAlpha(tone, 0.3)}
          stroke={tone}
          strokeWidth={1.3}
        />
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 18} size={FONT.heading} color={palette.textMuted}>
        {'The same work, in two different places'}
      </Label>

      <g opacity={onWrite}>
        <rect
          x={x0}
          y={82}
          width={colW}
          height={400}
          rx={12}
          fill={palette.surface}
          stroke={palette.queue}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW / 2} y={120} size={23} weight={700} color={palette.queue}>
          {'Fan-out on write'}
        </Label>
        <Client x={x0 + 92} y={190} width={88} height={60} label="Bea posts" />
        <Arrow
          from={{ x: x0 + 136, y: 190 }}
          to={{ x: x0 + 206, y: 190 }}
          color={palette.client}
          width={1.8}
        />
        <Queue x={x0 + 300} y={190} width={158} height={58} filled={3} label="fan-out queue" />
        {dots(x0 + 92, 300, 14, palette.data)}
        <Label x={x0 + colW / 2} y={382} size={19} color={palette.text}>
          {'One post, 200 inserts'}
        </Label>
        <Caption
          x={x0 + colW / 2}
          y={420}
          lines={['A feed load is one range read of one list']}
          size={18}
          color={palette.textMuted}
        />
      </g>

      <g opacity={onRead}>
        <rect
          x={x0 + colW + gap}
          y={82}
          width={colW}
          height={400}
          rx={12}
          fill={palette.surface}
          stroke={palette.cache}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW + gap + colW / 2} y={120} size={23} weight={700} color={palette.cache}>
          {'Fan-out on read'}
        </Label>
        <Client x={x0 + colW + gap + 92} y={190} width={88} height={60} label="Ana loads" />
        <Arrow
          from={{ x: x0 + colW + gap + 136, y: 190 }}
          to={{ x: x0 + colW + gap + 240, y: 190 }}
          color={palette.client}
          width={1.8}
        />
        <Database
          x={x0 + colW + gap + 330}
          y={190}
          width={112}
          height={72}
          label="post store"
        />
        {dots(x0 + colW + gap + 92, 300, 14, palette.cache)}
        <Label x={x0 + colW + gap + colW / 2} y={382} size={19} color={palette.text}>
          {'One load, 200 lookups merged'}
        </Label>
        <Caption
          x={x0 + colW + gap + colW / 2}
          y={420}
          lines={['20 million lookups a second, under 200 ms']}
          size={18}
          color={palette.textMuted}
        />
      </g>

      <g opacity={moved}>
        <rect
          x={x0}
          y={504}
          width={2 * colW + gap}
          height={62}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={536} size={23} weight={700} color={palette.accent}>
          {'Neither number is small. They are the same work, moved.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — the celebrity, counted up, then the hybrid that answers it. */
function CelebrityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 47s absolute.
  const rate = feedBeat(frame, 7, 0.4);
  const compare = feedBeat(frame, 14, 0.4);
  const hybrid = feedBeat(frame, 21, 0.35);
  const threshold = feedBeat(frame, 28.5, 0.3);

  const count = countUp(frame, 0.6 * FPS, 40, 50);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 20} size={FONT.heading} color={palette.textMuted}>
        {'One account, fifty million followers, one post'}
      </Label>

      <rect
        x={CONTENT.left + 40}
        y={76}
        width={CONTENT.right - CONTENT.left - 80}
        height={158}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.centreX}
        y={160}
        textAnchor="middle"
        fontSize={62}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${count.toFixed(1)} million inserts`}
      </text>
      <g opacity={rate}>
        <Label x={CONTENT.centreX} y={206} size={22} color={palette.text}>
          {'To land within five seconds: 10 million a second, from one button'}
        </Label>
      </g>

      <g opacity={compare}>
        <rect
          x={CONTENT.left + 40}
          y={254}
          width={CONTENT.right - CONTENT.left - 80}
          height={64}
          rx={10}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.centreX} y={286} size={21} weight={600} color={palette.warn}>
          {'Several times the whole system\u2019s steady write rate, caused by one person'}
        </Label>
      </g>

      <g opacity={hybrid}>
        <rect
          x={CONTENT.left + 40}
          y={344}
          width={CONTENT.right - CONTENT.left - 80}
          height={210}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={382} size={24} weight={700} color={palette.ok}>
          {'So do not fan out the celebrities'}
        </Label>
        <Server
          x={CONTENT.left + 240}
          y={438}
          width={200}
          height={62}
          label="ordinary authors"
          sublabel="fan out on write"
          color={palette.queue}
        />
        <Server
          x={CONTENT.centreX + 260}
          y={438}
          width={200}
          height={62}
          label="high-follower accounts"
          sublabel="merge at read time"
          color={palette.cache}
        />
        <g opacity={threshold}>
          <Label x={CONTENT.centreX} y={438} size={19} weight={650} color={palette.accent}>
            {'threshold'}
          </Label>
          <Caption
            x={CONTENT.centreX}
            y={532}
            lines={['Set where the two costs cross, with hysteresis so an account cannot flip hourly']}
            size={18}
            color={palette.textMuted}
          />
        </g>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — delivery and ranking, and the boundary between them. */
function RankingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 82s absolute.
  const cost = feedBeat(frame, 7, 0.4);

  const colW = 500;
  const gap = 88;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const side = (i: number, heading: string, does: string, changes: string, tone: string) => {
    const x = x0 + i * (colW + gap);
    return (
      <g>
        <rect
          x={x}
          y={124}
          width={colW}
          height={236}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + colW / 2} y={164} size={24} weight={700} color={tone}>
          {heading}
        </Label>
        <Caption
          x={x + colW / 2}
          y={212}
          lines={feedWrap(does, 40)}
          size={19}
          color={palette.text}
          lineHeight={1.5}
        />
        <Label x={x + colW / 2} y={318} size={18} color={palette.textMuted}>
          {changes}
        </Label>
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 10} size={FONT.heading} color={palette.textMuted}>
        {'Two jobs that must not merge'}
      </Label>

      {side(
        0,
        'Delivery',
        'Decides which posts could appear in this feed',
        'Changes yearly',
        palette.queue,
      )}
      {side(
        1,
        'Ranking',
        'Decides which of them do, and in what order',
        'Changes weekly',
        palette.cache,
      )}

      {/* The boundary itself, on screen from the first frame. */}
      <line
        x1={CONTENT.centreX}
        y1={118}
        x2={CONTENT.centreX}
        y2={366}
        stroke={palette.accent}
        strokeWidth={2.4}
      />

      <g opacity={cost}>
        <rect
          x={x0}
          y={400}
          width={2 * colW + gap}
          height={128}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={440} size={24} weight={700} color={palette.danger}>
          {'Bake the score into the stored list'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={478}
          lines={[
            'and every ranking change rewrites 4.5 terabytes of feeds -',
            'for a signal that did not exist when the post was written.',
          ]}
          size={19}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function FeedClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={['What is the largest fan-out one event', 'can cause, and what happens in', 'the seconds after?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={466}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={feedBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignNewsFeed() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="numbers">
        <FeedNumbersScene />
      </Scene>

      <Scene from={26} durationInSeconds={21} name="models">
        <FanoutModelsScene />
      </Scene>

      <Scene from={47} durationInSeconds={35} name="celebrity">
        <CelebrityScene />
      </Scene>

      <Scene from={82} durationInSeconds={13.5} name="ranking">
        <RankingScene />
      </Scene>

      <Scene from={95.5} durationInSeconds={7.7} name="closing">
        <FeedClosingScene />
      </Scene>
    </LessonVideo>
  );
}
