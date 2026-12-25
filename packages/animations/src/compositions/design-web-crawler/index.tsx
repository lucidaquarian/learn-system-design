import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Web Crawler';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const crawlBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** The loop, and the ratio that makes it a design problem. */
function LoopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ratio = crawlBeat(frame, 5.6, 0.35, 16);
  const scale = crawlBeat(frame, 11.1, 0.35, 16);

  const boxes = [
    { x: 260, label: 'fetch', tone: palette.compute },
    { x: 640, label: 'parse', tone: palette.compute },
    { x: 1020, label: 'frontier', tone: palette.queue },
  ] as const;
  const boxY = 236;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={92} size={FONT.heading} color={palette.textMuted}>
        {'A crawler is twenty lines of code'}
      </Label>

      {boxes.map((box, i) => (
        <g key={box.label}>
          <rect
            x={box.x - 94}
            y={boxY - 48}
            width={188}
            height={96}
            rx={12}
            fill={withAlpha(box.tone, 0.14)}
            stroke={box.tone}
            strokeWidth={2}
          />
          <Label x={box.x} y={boxY} size={24} weight={650} color={box.tone}>
            {box.label}
          </Label>
          {i < boxes.length - 1 ? (
            <Arrow
              from={{ x: box.x + 100, y: boxY }}
              to={{ x: (boxes[i + 1] as { x: number }).x - 100, y: boxY }}
              color={palette.textMuted}
              width={2}
            />
          ) : null}
        </g>
      ))}

      {/* The loop back to the fetcher is the whole picture, so it is drawn from
          the scene's first frame rather than arriving on a cue. */}
      <Arrow
        from={{ x: 1020, y: boxY + 50 }}
        to={{ x: 260, y: boxY + 50 }}
        via={[
          { x: 1020, y: 362 },
          { x: 260, y: 362 },
        ]}
        color={palette.queue}
        width={2}
      />

      <g opacity={ratio}>
        <rect
          x={540}
          y={122}
          width={200}
          height={50}
          rx={10}
          fill={withAlpha(palette.warn, 0.16)}
          stroke={palette.warn}
          strokeWidth={1.8}
        />
        <Label x={640} y={147} size={23} weight={700} color={palette.warn}>
          {'ten links out'}
        </Label>
        <Label x={640} y={404} size={20} weight={600} color={palette.warn}>
          {'one page in, ten URLs back'}
        </Label>
      </g>

      <g opacity={scale}>
        <line x1={CONTENT.left} y1={452} x2={CONTENT.right} y2={452} stroke={palette.border} strokeWidth={1.4} />
        <text
          x={CONTENT.centreX}
          y={496}
          textAnchor="middle"
          fontSize={25}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1,000,000,000 pages / 14 days = 830 fetches a second'}
        </text>
        <Caption
          x={CONTENT.centreX}
          y={538}
          lines={['Every later decision answers to that number, and it is an average.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const CRAWL_HOSTS: readonly { host: string; pending: number; ready: string; soon: boolean }[] = [
  { host: 'news.example', pending: 5, ready: 'ready now', soon: true },
  { host: 'shop.example', pending: 4, ready: 'in 0.4 s', soon: false },
  { host: 'blog.example', pending: 2, ready: 'in 1.1 s', soon: false },
  { host: 'wiki.example', pending: 3, ready: 'in 1.8 s', soon: false },
];

/** The frontier as one diagram across five beats: priority in, politeness out. */
function FrontierScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const priority = crawlBeat(frame, 6, 0.5, 16);
  const politeness = crawlBeat(frame, 12, 0.5, 16);
  const structure = crawlBeat(frame, 18, 0.5, 16);
  const throughput = crawlBeat(frame, 24, 0.4, 16);

  const rowY = (i: number) => 172 + i * 78;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'What should I fetch next?'}
      </Label>

      {/* Front queues: priority. */}
      <g opacity={priority}>
        <Label x={176} y={136} size={17} weight={650} color={palette.edge}>
          {'front queues - priority'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={64}
              y={172 + i * 76}
              width={224}
              height={56}
              rx={8}
              fill={withAlpha(palette.edge, 0.12 + 0.06 * (2 - i))}
              stroke={palette.edge}
              strokeWidth={1.5}
            />
            <Label x={176} y={200 + i * 76} size={17} color={palette.text}>
              {['high - hourly news', 'medium - active pages', 'low - the long tail'][i] as string}
            </Label>
          </g>
        ))}
      </g>

      <Arrow
        from={{ x: 296, y: 288 }}
        to={{ x: 356, y: 288 }}
        color={palette.textMuted}
        width={2}
        opacity={structure}
      />

      {/* Back queues: one per host, with the politeness timer beside each. */}
      <g opacity={politeness}>
        <Label x={660} y={136} size={17} weight={650} color={palette.queue}>
          {'back queues - one per host, released on a timer'}
        </Label>
        {CRAWL_HOSTS.map((entry, i) => (
          <g key={entry.host}>
            <Label x={368} y={rowY(i)} size={17} anchor="start" color={palette.text} mono>
              {entry.host}
            </Label>
            <Queue
              x={660}
              y={rowY(i)}
              width={176}
              height={44}
              slots={5}
              filled={entry.pending}
              color={palette.queue}
            />
            <rect
              x={880}
              y={rowY(i) - 16}
              width={116}
              height={32}
              rx={7}
              fill={withAlpha(entry.soon ? palette.ok : palette.warn, 0.16)}
            />
            <Label
              x={938}
              y={rowY(i)}
              size={16}
              weight={600}
              color={entry.soon ? palette.ok : palette.warn}
            >
              {entry.ready}
            </Label>
          </g>
        ))}
      </g>

      <Arrow
        from={{ x: 1008, y: 288 }}
        to={{ x: 1058, y: 288 }}
        color={palette.textMuted}
        width={2}
        opacity={structure}
      />
      <g opacity={structure}>
        <Server x={1134} y={288} width={140} height={78} label="fetchers" />
      </g>

      <g opacity={throughput}>
        <line x1={CONTENT.left} y1={496} x2={CONTENT.right} y2={496} stroke={palette.border} strokeWidth={1.4} />
        <text
          x={CONTENT.centreX}
          y={536}
          textAnchor="middle"
          fontSize={23}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'830 fetches/s x 2 s per host = 1,660 hosts in flight'}
        </text>
        <Caption
          x={CONTENT.centreX}
          y={572}
          lines={['More fetcher machines change nothing until that number moves.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const CRAWL_FUNNEL: readonly { value: number; label: string }[] = [
  { value: 10.0, label: '10.0B URL observations' },
  { value: 6.2, label: '6.2B after canonicalisation' },
  { value: 4.0, label: '4.0B new to the bloom filter' },
  { value: 3.1, label: '3.1B distinct documents' },
];

const CRAWL_DEDUP: readonly { at: number; title: string; lines: readonly string[] }[] = [
  {
    at: 6,
    title: 'Canonicalise',
    lines: [
      'Lowercase the host, drop the default',
      'port, strip tracking parameters, honour',
      'rel=canonical. Unglamorous string work,',
      'and the highest return in the crawler.',
    ],
  },
  {
    at: 12,
    title: 'Bloom filter',
    lines: [
      'Four billion URLs in about 5 GB at ten',
      'bits each. One per cent are wrongly',
      'believed seen and never fetched - a',
      'product decision, not a detail.',
    ],
  },
  {
    at: 19,
    title: 'Content hash',
    lines: [
      'Mirrors and printer views serve the same',
      'bytes under new addresses. Simhash finds',
      'the near-duplicates, where only an advert',
      'or a timestamp differs.',
    ],
  },
];

/** The deduplication funnel, narrowing stage by stage. */
function DedupScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const barTop = 140;
  const tones = [palette.client, palette.route, palette.cache, palette.compute] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Ten billion seen, four billion worth fetching'}
      </Label>

      {CRAWL_FUNNEL.map((bar, i) => {
        const w = 1000 * (bar.value / 10);
        const y = barTop + i * 46;
        const tone = tones[i] as string;
        // The whole funnel is drawn from the first frame; the cue below moves
        // the emphasis rather than adding a bar.
        const lit = i === 0 ? 1 : crawlBeat(frame, (CRAWL_DEDUP[i - 1] as { at: number }).at, 0.5, 14);
        return (
          <g key={bar.label} opacity={lit}>
            <rect
              x={CONTENT.centreX - w / 2}
              y={y}
              width={w}
              height={34}
              rx={6}
              fill={withAlpha(tone, 0.22)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.centreX} y={y + 17} size={17} weight={600} color={palette.text}>
              {bar.label}
            </Label>
          </g>
        );
      })}

      {CRAWL_DEDUP.map((card, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        const tone = tones[i + 1] as string;
        return (
          <g key={card.title} opacity={crawlBeat(frame, card.at, 0.5, 14)}>
            <rect
              x={x}
              y={344}
              width={w}
              height={212}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={382} size={21} weight={700} color={tone}>
              {card.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={424}
              lines={[...card.lines]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.6}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const CRAWL_TRAPS: readonly {
  at: number;
  title: string;
  example: string;
  lines: readonly string[];
}[] = [
  {
    at: 0,
    title: 'The infinite calendar',
    example: '/events/2141/09 ->',
    lines: ['Every month links to the next.', 'There is no last page, and every', 'page is valid.'],
  },
  {
    at: 3,
    title: 'A session id in the path',
    example: '/p/42;sid=9f3c1b',
    lines: ['A new address on every visit for', 'byte-identical content. The content', 'hash catches it; canonicalisation', 'fixes it.'],
  },
  {
    at: 6,
    title: 'Faceted navigation',
    example: '?size=m&colour=red&sort=new',
    lines: ['Millions of filter combinations', 'over a few thousand products, each', 'genuinely different. Hashing does', 'not help here.'],
  },
];

/** Traps, and the budget that bounds them. */
function TrapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const budget = crawlBeat(frame, 10.5, 0.4, 16);
  const tones = [palette.warn, palette.edge, palette.danger] as const;

  const barX = 180;
  const barW = 920;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'Pages that exist only because you asked'}
      </Label>

      {CRAWL_TRAPS.map((trap, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        const tone = tones[i] as string;
        return (
          <g key={trap.title} opacity={crawlBeat(frame, trap.at, 0.55, 14)}>
            <rect
              x={x}
              y={132}
              width={w}
              height={244}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={168} size={20} weight={700} color={tone}>
              {trap.title}
            </Label>
            <text
              x={x + w / 2}
              y={204}
              textAnchor="middle"
              fontSize={16}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {trap.example}
            </text>
            <line x1={x + 28} y1={226} x2={x + w - 28} y2={226} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + w / 2}
              y={256}
              lines={[...trap.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <g opacity={budget}>
        <Label x={CONTENT.centreX} y={420} size={19} weight={650} color={palette.text}>
          {'One defence for all of them: a budget per host per day'}
        </Label>
        <rect x={barX} y={448} width={barW} height={44} rx={8} fill={withAlpha(palette.ok, 0.14)} stroke={palette.ok} strokeWidth={1.6} />
        <rect x={barX} y={448} width={barW * 0.28} height={44} rx={8} fill={withAlpha(palette.danger, 0.4)} />
        <Label x={barX + barW * 0.14} y={470} size={16} weight={600} color={palette.text}>
          {'spent on rubbish'}
        </Label>
        <Label x={barX + barW * 0.64} y={470} size={16} weight={600} color={palette.ok}>
          {'still available for the rest of the web'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={524}
          lines={['A trap then costs a bounded amount instead of costing patience.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const CRAWL_SCHEDULE: readonly {
  site: string;
  interval: string;
  spacing: number;
  changed: number;
}[] = [
  { site: 'news homepage', interval: 'converged on the 1 h floor', spacing: 52, changed: 1 },
  { site: 'product listing', interval: 'settled at about 2 days', spacing: 104, changed: 2 },
  { site: 'conference page, 2019', interval: 'drifted to the 30 d ceiling', spacing: 272, changed: 99 },
];

/** Recrawl intervals driven by the observed change rate. */
function ScheduleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const bounds = crawlBeat(frame, 4.5, 0.4, 14);
  const lineX0 = 404;
  const lineX1 = 1180;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={86} size={FONT.heading} color={palette.textMuted}>
        {'The same budget, spent where pages change'}
      </Label>

      {CRAWL_SCHEDULE.map((row, i) => {
        const y = 182 + i * 104;
        const marks = Math.floor((lineX1 - lineX0) / row.spacing) + 1;
        return (
          <g key={row.site}>
            <Label x={CONTENT.left} y={y - 10} size={19} anchor="start" weight={650} color={palette.text}>
              {row.site}
            </Label>
            <Label x={CONTENT.left} y={y + 16} size={16} anchor="start" color={palette.textMuted}>
              {row.interval}
            </Label>
            <line x1={lineX0} y1={y} x2={lineX1} y2={y} stroke={palette.border} strokeWidth={2} />
            {Array.from({ length: marks }, (_, m) => {
              const x = lineX0 + m * row.spacing;
              const changed = (m + 1) % row.changed === 0;
              return (
                <g key={m}>
                  <line
                    x1={x}
                    y1={y - 14}
                    x2={x}
                    y2={y + 14}
                    stroke={changed ? palette.warn : palette.border}
                    strokeWidth={changed ? 3 : 2}
                  />
                  {changed ? <circle cx={x} cy={y - 22} r={4} fill={palette.warn} /> : null}
                </g>
              );
            })}
          </g>
        );
      })}

      <Label x={lineX0} y={468} size={16} anchor="start" color={palette.warn}>
        {'a dot marks a fetch that found the page changed'}
      </Label>

      <g opacity={bounds}>
        <line x1={CONTENT.left} y1={500} x2={CONTENT.right} y2={500} stroke={palette.border} strokeWidth={1.4} />
        <Caption
          x={CONTENT.centreX}
          y={540}
          lines={[
            'Halve on a change, extend when nothing moved - inside a floor and a ceiling,',
            'with jitter, or the scheduler lands thousands of pages on the same minute.',
          ]}
          size={18}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    {
      title: 'What it refuses',
      lines: ['Per-host budgets, bounded back queues,', 'and a global cap on URLs admitted', 'per host per day.'],
      tone: palette.warn,
    },
    {
      title: 'What it measures',
      lines: ['Coverage of the ranked set, staleness', 'of what is held, and the share of fetches', 'that returned a hash you already had.'],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={124} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={186}
        lines={['What does this crawler refuse', 'to fetch, and who decides?']}
        size={36}
        color={palette.text}
        lineHeight={1.4}
      />

      {cards.map((card, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={card.title} opacity={crawlBeat(frame, 1.2 + i * 0.4, 0.3, 14)}>
            <rect
              x={x}
              y={316}
              width={w}
              height={186}
              rx={14}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={354} size={22} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={x + w / 2}
              y={398}
              lines={[...card.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={552} size={19} color={palette.textMuted}>
        {'A crawler is never behind, so queue depth has no target value'}
      </Label>
    </Stage>
  );
}

export default function DesignWebCrawler() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={15.6} name="loop">
        <LoopScene />
      </Scene>

      <Scene from={18} durationInSeconds={30} name="frontier">
        <FrontierScene />
      </Scene>

      <Scene from={48} durationInSeconds={25} name="dedup">
        <DedupScene />
      </Scene>

      <Scene from={73} durationInSeconds={15} name="traps">
        <TrapScene />
      </Scene>

      <Scene from={88} durationInSeconds={9} name="schedule">
        <ScheduleScene />
      </Scene>

      <Scene from={97} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
