import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Platform Teams and Paved Roads';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from the first frame. */
const platformBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const platformActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band, in the same place in every scene. */
function PlatformBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 24}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One picture across four beats: the platform team, the twelve teams it is
 * meant to unburden, and the load it actually removes. Every tile and every
 * bar is drawn at frame 0; the beats shrink the accidental share and mark the
 * teams that declined, rather than adding tiles one cue at a time.
 */
const TEAM_TILES = [
  'Checkout',
  'Catalogue',
  'Search',
  'Pricing',
  'Fulfilment',
  'Returns',
  'Identity',
  'Notifications',
  'Reporting',
  'Partner API',
  'Mobile',
  'Growth',
] as const;

/** The three that chose something else, marked on the third beat. */
const DECLINED = new Set([2, 7, 10]);

const BET_BEATS = [0, 6.0, 12.0, 18.0] as const;

const BET_READOUT = [
  {
    readout: '8 not shipping',
    note: ['Every engineer on the platform is an', 'engineer not building the product.'],
  },
  {
    readout: 'absorb the accidental',
    note: [
      'Four pipelines, three log formats, twelve',
      'answers to secret rotation. All removable.',
    ],
  },
  {
    readout: '3 of 12 said no',
    note: [
      'That number is the whole feedback loop,',
      'and it only exists while saying no is allowed.',
    ],
  },
  {
    readout: 'captive learns nothing',
    note: ['Require adoption and the number becomes', 'compliance, which measures nothing at all.'],
  },
] as const;

function BetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = platformActive(seconds, BET_BEATS);
  const band = BET_READOUT[active] as (typeof BET_READOUT)[number];
  const absorbed = progress(frame, 6.0 * FPS, 24, easeInOut);
  const declining = platformBeat(frame, 12.0, 0);
  const captive = platformBeat(frame, 18.0, 0.4);

  const tileW = 190;
  const tileH = 98;
  const gridLeft = 414;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The bet a platform team is'}
      </Label>

      {/* ---- the platform team ---- */}
      <rect
        x={CONTENT.left}
        y={116}
        width={300}
        height={200}
        rx={12}
        fill={withAlpha(palette.route, 0.12)}
        stroke={palette.route}
        strokeWidth={2}
      />
      <Label
        x={CONTENT.left + 24}
        y={152}
        size={23}
        weight={700}
        color={palette.route}
        anchor="start"
      >
        {'Platform team'}
      </Label>
      <text
        x={CONTENT.left + 24}
        y={196}
        fontSize={34}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'8'}
      </text>
      <Label x={CONTENT.left + 24} y={226} size={16} color={palette.textMuted} anchor="start">
        {'engineers, not shipping product'}
      </Label>
      <Caption
        x={CONTENT.left + 24}
        y={258}
        lines={['It pays back only if it removes', 'more than eight from the rest.']}
        size={16}
        anchor="start"
        color={palette.text}
        lineHeight={1.5}
      />

      {/* ---- the option to decline, held from the first frame ---- */}
      <g opacity={captive}>
        <rect
          x={CONTENT.left}
          y={334}
          width={300}
          height={166}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 24}
          y={368}
          size={20}
          weight={650}
          color={palette.danger}
          anchor="start"
        >
          {'Remove the option'}
        </Label>
        {/* 30 characters at 16px is the ceiling in this column. */}
        <Caption
          x={CONTENT.left + 24}
          y={400}
          lines={[
            'and adoption stops measuring',
            'quality. The roadmap is then',
            'set by whoever escalates',
            'loudest, not by what hurts.',
          ]}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.62}
        />
      </g>

      <Arrow
        from={{ x: 368, y: 216 }}
        to={{ x: 404, y: 216 }}
        progress={1}
        color={palette.route}
        width={2.4}
      />

      {/* ---- the twelve teams, complete from frame 0 ---- */}
      {TEAM_TILES.map((name, i) => {
        const column = i % 4;
        const row = Math.floor(i / 4);
        const x = gridLeft + column * (tileW + 10);
        const y = 116 + row * (tileH + 10);
        const declined = DECLINED.has(i);
        const shrink = declined ? 0 : absorbed;
        const barW = tileW - 36;
        return (
          <g key={name}>
            <rect
              x={x}
              y={y}
              width={tileW}
              height={tileH}
              rx={9}
              fill={palette.surface}
              stroke={declined ? palette.danger : palette.border}
              strokeWidth={declined ? 1.3 + 0.9 * declining : 1.3}
            />
            {/* 15 characters at 17px is the ceiling on a tile this wide. */}
            <Label x={x + 18} y={y + 28} size={17} weight={600} color={palette.text} anchor="start">
              {name}
            </Label>
            <rect x={x + 18} y={y + 46} width={barW} height={16} rx={8} fill={palette.surfaceAlt} />
            <rect x={x + 18} y={y + 46} width={barW * 0.5} height={16} rx={8} fill={palette.data} />
            <rect
              x={x + 18 + barW * 0.5}
              y={y + 46}
              width={barW * 0.42 * (1 - 0.74 * shrink)}
              height={16}
              rx={8}
              fill={palette.warn}
            />
            <Label
              x={x + 18}
              y={y + 80}
              size={14}
              color={declined ? palette.danger : palette.textMuted}
              anchor="start"
              opacity={declined ? 0.5 + 0.5 * declining : 1}
            >
              {declined ? 'chose something else' : 'on the paved road'}
            </Label>
          </g>
        );
      })}

      <Label x={gridLeft} y={448} size={16} color={palette.data} anchor="start">
        {'Intrinsic: the domain\u2019s own difficulty'}
      </Label>
      <Label x={gridLeft + 400} y={448} size={16} color={palette.warn} anchor="start">
        {'Extraneous: what a platform can absorb'}
      </Label>
      <Label x={gridLeft} y={478} size={16} color={palette.textMuted} anchor="start">
        {'New services are the cleanest signal: no migration cost clouds the choice.'}
      </Label>

      <PlatformBand readout={band.readout} note={band.note} tone={palette.route} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The two routes to production, the shadow path a mandate produces, and the
 * shape a legitimate mandate takes. All three regions are on screen from
 * frame 0; the beats move the emphasis across them.
 */
const ROAD_STEPS = ['Clone template', 'Push', 'Pipeline runs', 'Serving traffic'] as const;
const OWN_STEPS = [
  'Pick runtime',
  'Write pipeline',
  'Ask for a cert',
  'Wire logging',
  'Ask for a database',
  'Build dashboard',
  'Serving traffic',
] as const;
const OBLIGATIONS = [
  'Workload identity',
  'TLS between services',
  'Audit logging',
  'Alert on a rotation',
] as const;

const ROAD_BEATS = [0, 6.0, 12.0, 18.0] as const;

const ROAD_READOUT = [
  {
    readout: 'easier on the day',
    note: ['Fewer steps, fewer decisions, and nothing', 'you have to go and ask a person for.'],
  },
  {
    readout: 'comply, then route around',
    note: ['Registered with the platform, and the real', 'work happening in a job nobody tracks.'],
  },
  {
    readout: 'carried, not adopted',
    note: [
      'Nobody takes on audit logging for its own',
      'sake. It arrives because the template had it.',
    ],
  },
  {
    readout: 'the outcome, not the tool',
    note: ['Mandate an implementation and you spend', 'the year negotiating exceptions to it.'],
  },
] as const;

function RoadScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = platformActive(seconds, ROAD_BEATS);
  const band = ROAD_READOUT[active] as (typeof ROAD_READOUT)[number];
  const shadow = platformBeat(frame, 6.0, 0.42);
  const obligations = platformBeat(frame, 12.0, 0.45);
  const mandate = platformBeat(frame, 18.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two routes to production, and what a mandate adds'}
      </Label>

      {/* ---- the paved road ---- */}
      <Label x={CONTENT.left} y={116} size={19} weight={650} color={palette.ok} anchor="start">
        {'The paved road'}
      </Label>
      {ROAD_STEPS.map((step, i) => {
        const x = CONTENT.left + i * 190;
        return (
          <g key={step}>
            <rect
              x={x}
              y={132}
              width={166}
              height={48}
              rx={9}
              fill={withAlpha(palette.ok, 0.13)}
              stroke={palette.ok}
              strokeWidth={1.6}
            />
            {/* 17 characters at 16px is the ceiling in a step this wide. */}
            <Label x={x + 83} y={157} size={16} color={palette.text}>
              {step}
            </Label>
            {i < ROAD_STEPS.length - 1 ? (
              <Arrow
                from={{ x: x + 168, y: 156 }}
                to={{ x: x + 188, y: 156 }}
                progress={1}
                color={palette.ok}
                width={1.8}
              />
            ) : null}
          </g>
        );
      })}
      <g opacity={obligations}>
        {OBLIGATIONS.map((item, i) => {
          const x = CONTENT.left + 772 + (i % 2) * 206;
          const y = 132 + Math.floor(i / 2) * 26;
          return (
            <g key={item}>
              <rect
                x={x}
                y={y}
                width={196}
                height={22}
                rx={11}
                fill={withAlpha(palette.ok, 0.12)}
                stroke={palette.ok}
                strokeWidth={1}
              />
              {/* 22 characters at 13px is the ceiling in a chip this wide. */}
              <Label x={x + 98} y={y + 12} size={13} color={palette.ok}>
                {item}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.left + 772} y={198} size={14} color={palette.textMuted} anchor="start">
          {'already in the template, which is the only reason they are there'}
        </Label>
      </g>

      {/* ---- doing it yourself ---- */}
      <Label
        x={CONTENT.left}
        y={234}
        size={19}
        weight={650}
        color={palette.textMuted}
        anchor="start"
      >
        {'Your own way'}
      </Label>
      {OWN_STEPS.map((step, i) => {
        const x = CONTENT.left + i * 158;
        return (
          <g key={step}>
            <rect
              x={x}
              y={250}
              width={140}
              height={44}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            {/* 18 characters at 14px is the ceiling in a step this wide. */}
            <Label x={x + 70} y={272} size={14} color={palette.textMuted}>
              {step}
            </Label>
            {i < OWN_STEPS.length - 1 ? (
              <Arrow
                from={{ x: x + 142, y: 272 }}
                to={{ x: x + 156, y: 272 }}
                progress={1}
                color={palette.border}
                width={1.4}
              />
            ) : null}
          </g>
        );
      })}
      <Label x={CONTENT.left} y={314} size={14} color={palette.textMuted} anchor="start">
        {'Three of these require asking a human, and that is where the days go.'}
      </Label>

      {/* ---- what a mandate without a road produces ---- */}
      <g opacity={shadow}>
        <rect
          x={CONTENT.left}
          y={336}
          width={560}
          height={168}
          rx={11}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.7}
        />
        <rect x={CONTENT.left} y={336} width={560} height={4} rx={2} fill={palette.danger} />
        <Label
          x={CONTENT.left + 22}
          y={372}
          size={21}
          weight={700}
          color={palette.danger}
          anchor="start"
        >
          {'Mandate without a road'}
        </Label>
        {/* 50 characters at 16px is the ceiling inside this panel. */}
        <Caption
          x={CONTENT.left + 22}
          y={404}
          lines={[
            'The service is registered with the platform.',
            'The real work happens in a hand-rolled job.',
            'You get the overhead and none of the consistency,',
            'plus shadow infrastructure nobody is tracking.',
          ]}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.6}
        />
      </g>

      {/* ---- the shape a legitimate mandate takes ---- */}
      <g opacity={mandate}>
        <rect
          x={656}
          y={336}
          width={560}
          height={168}
          rx={11}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={678} y={372} size={21} weight={700} color={palette.text} anchor="start">
          {'When a mandate is legitimate'}
        </Label>
        <rect
          x={678}
          y={390}
          width={516}
          height={46}
          rx={8}
          fill={withAlpha(palette.ok, 0.1)}
          stroke={palette.ok}
          strokeWidth={1.4}
        />
        {/* 54 characters at 15px is the ceiling in this row. */}
        <Label x={694} y={413} size={15} color={palette.ok} anchor="start">
          {'Outcome: audit logging that satisfies the requirement'}
        </Label>
        <rect
          x={678}
          y={444}
          width={516}
          height={46}
          rx={8}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.4}
        />
        <Label x={694} y={467} size={15} color={palette.danger} anchor="start">
          {'Tool: every service must use platform logging v4'}
        </Label>
      </g>

      <PlatformBand readout={band.readout} note={band.note} tone={palette.ok} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Four candidate metrics, all drawn at frame 0, with the focus ring moving
 * from the one that misleads to the three that carry information.
 */
const METRICS = [
  {
    key: 'tickets',
    name: ['Tickets closed'],
    verdict: 'tells you nothing',
    note: ['400 requests may be a good', 'quarter or a bad product,', 'and the number cannot say.'],
    figure: '412',
    figureNote: ['closed last quarter, and', 'nobody can read it either way'],
    good: false,
  },
  {
    key: 'adoption',
    name: ['New services', 'on the road'],
    verdict: 'the cleanest signal',
    note: [
      'No migration cost clouds the',
      'choice \u2014 but only while',
      'declining is still possible.',
    ],
    figure: '9 of 12',
    figureNote: ['new services chose it,', 'with three free to decline'],
    good: true,
  },
  {
    key: 'first-success',
    name: ['Time to', 'first success'],
    verdict: 'most predictive',
    note: ['Nothing to a real request in', 'production. Measure it by', 'watching someone do it.'],
    figure: '3 d \u2192 40 min',
    figureNote: ['after three steps that needed', 'a human were removed'],
    good: true,
  },
  {
    key: 'repeats',
    name: ['The same question,', 'again'],
    verdict: 'names a defect',
    note: [
      'Asked thirty times means one',
      'missing default or one error',
      'message that does not help.',
    ],
    figure: '30\u00d7',
    figureNote: ['\u201cwhere do I get a database\u201d:', 'one default, asked thirty times'],
    good: true,
  },
] as const;

const METRIC_BEATS = [0, 6.0, 12.0] as const;
const METRIC_FOCUS: readonly (readonly number[])[] = [[0], [1, 2], [3]];

const METRIC_READOUT = [
  {
    readout: 'rewards confusion',
    note: ['A platform that answered four hundred', 'questions may have a very bad product.'],
  },
  {
    readout: 'share, and elapsed time',
    note: ['What share of new services chose it,', 'and how long before one serves a request.'],
  },
  {
    readout: 'retire the question',
    note: ['Fixing the default removes the question', 'permanently. Closing the ticket does not.'],
  },
] as const;

function MetricScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = platformActive(seconds, METRIC_BEATS);
  const band = METRIC_READOUT[active] as (typeof METRIC_READOUT)[number];
  const focused = METRIC_FOCUS[active] as readonly number[];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What to measure, and what not to'}
      </Label>

      {METRICS.map((metric, i) => {
        const x = CONTENT.left + i * 286;
        const ring = focused.includes(i);
        const tone = metric.good ? palette.ok : palette.danger;
        const lift = ring ? 1 : 0.52;
        return (
          <g key={metric.key}>
            <rect
              x={x}
              y={114}
              width={266}
              height={372}
              rx={12}
              fill={ring ? palette.surfaceAlt : palette.surface}
              stroke={ring ? tone : palette.border}
              strokeWidth={ring ? 2 : 1.3}
            />
            <rect x={x} y={114} width={266} height={4} rx={2} fill={tone} />
            {/* 24 characters at 20px is the ceiling on a card this wide. */}
            <Caption
              x={x + 20}
              y={158}
              lines={[...metric.name]}
              size={20}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
              opacity={lift}
            />
            <Label
              x={x + 20}
              y={224}
              size={16}
              weight={650}
              color={tone}
              anchor="start"
              opacity={lift}
            >
              {metric.verdict}
            </Label>
            <line
              x1={x + 20}
              y1={244}
              x2={x + 246}
              y2={244}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 28 characters at 15px is the ceiling on a card this wide. */}
            <Caption
              x={x + 20}
              y={274}
              lines={[...metric.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.68}
              opacity={lift}
            />
            <line
              x1={x + 20}
              y1={366}
              x2={x + 246}
              y2={366}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 13 characters at 26px mono is the ceiling on a card this wide. */}
            <text
              x={x + 20}
              y={404}
              fontSize={26}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
              opacity={lift}
            >
              {metric.figure}
            </text>
            {/* 30 characters at 14px is the ceiling on a card this wide. */}
            <Caption
              x={x + 20}
              y={428}
              lines={[...metric.figureNote]}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
              opacity={lift}
            />
            {metric.good ? null : (
              <line
                x1={x + 20}
                y1={152}
                x2={x + 180}
                y2={152}
                stroke={palette.danger}
                strokeWidth={2}
                opacity={lift}
              />
            )}
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={508} size={16} color={palette.textMuted}>
        {
          'Also worth watching: whether teams on the road recover faster than teams off it. If not, it is not yet carrying its weight.'
        }
      </Label>

      <PlatformBand readout={band.readout} note={band.note} tone={palette.ok} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The golden path with its escape hatch, drawn whole at frame 0. The branch
 * is there from the first frame at reduced emphasis, so the beat that lands
 * on it fills a slot the viewer has already seen.
 */
const PATH_STEPS = ['Template', 'Pipeline', 'Runtime', 'Database', 'In production'] as const;

const HATCH_BEATS = [0, 6.0, 12.0] as const;

const HATCH_READOUT = [
  {
    readout: 'walk it each quarter',
    note: ['A route nobody has taken from scratch', 'this quarter is a document, not a path.'],
  },
  {
    readout: 'replace one piece',
    note: ['Keep the pipeline, the identity, the', 'dashboards. Change only what must change.'],
  },
  {
    readout: '5 escapes, one feature',
    note: ['One escape is an exception. Five at the', 'same point is the road missing something.'],
  },
] as const;

function HatchScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = platformActive(seconds, HATCH_BEATS);
  const band = HATCH_READOUT[active] as (typeof HATCH_READOUT)[number];
  const hatch = platformBeat(frame, 6.0, 0.42);
  const many = platformBeat(frame, 12.0, 0);

  const stepY = 184;
  const hatchY = 320;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The golden path, and the way off it'}
      </Label>

      <Label x={CONTENT.left} y={140} size={19} weight={650} color={palette.ok} anchor="start">
        {'Golden path: the one tested route'}
      </Label>
      {PATH_STEPS.map((step, i) => {
        const x = CONTENT.left + i * 226;
        return (
          <g key={step}>
            <rect
              x={x}
              y={stepY - 26}
              width={196}
              height={52}
              rx={9}
              fill={withAlpha(palette.ok, 0.13)}
              stroke={palette.ok}
              strokeWidth={1.7}
            />
            {/* 16 characters at 18px is the ceiling in a step this wide. */}
            <Label x={x + 98} y={stepY} size={18} color={palette.text}>
              {step}
            </Label>
            {i < PATH_STEPS.length - 1 ? (
              <Arrow
                from={{ x: x + 198, y: stepY }}
                to={{ x: x + 224, y: stepY }}
                progress={1}
                color={palette.ok}
                width={2}
              />
            ) : null}
          </g>
        );
      })}

      {/* ---- the escape hatch, drawn from frame 0 at reduced emphasis ---- */}
      <g opacity={hatch}>
        <Arrow
          from={{ x: CONTENT.left + 550, y: stepY + 28 }}
          to={{ x: CONTENT.left + 550, y: hatchY - 26 }}
          progress={1}
          color={palette.warn}
          width={2}
        />
        <rect
          x={CONTENT.left + 452}
          y={hatchY - 26}
          width={196}
          height={52}
          rx={9}
          fill={withAlpha(palette.warn, 0.14)}
          stroke={palette.warn}
          strokeWidth={1.7}
        />
        <Label x={CONTENT.left + 550} y={hatchY} size={18} color={palette.text}>
          {'Own runtime'}
        </Label>
        <Arrow
          from={{ x: CONTENT.left + 650, y: hatchY }}
          to={{ x: CONTENT.left + 886, y: stepY + 30 }}
          progress={1}
          color={palette.warn}
          width={2}
        />
        <Label x={CONTENT.left + 452} y={hatchY + 46} size={15} color={palette.warn} anchor="start">
          {'Escape hatch: the one piece that must change'}
        </Label>
        <Label
          x={CONTENT.left + 452}
          y={hatchY + 70}
          size={15}
          color={palette.textMuted}
          anchor="start"
        >
          {'Pipeline, identity, dashboards and alerting all kept'}
        </Label>
      </g>

      {/* ---- five teams escaping at the same point ---- */}
      <g opacity={many}>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={CONTENT.left + 452 + i * 20}
            y={hatchY - 48}
            width={14}
            height={14}
            rx={3}
            fill={palette.warn}
            opacity={0.85}
          />
        ))}
        <Label x={CONTENT.left + 562} y={hatchY - 41} size={15} color={palette.warn} anchor="start">
          {'five teams, same point \u2014 a missing feature, not five exceptions'}
        </Label>
      </g>

      {/* ---- the test for whether any of this is due yet ---- */}
      <rect
        x={CONTENT.left}
        y={238}
        width={420}
        height={170}
        rx={11}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={CONTENT.left + 22}
        y={270}
        size={20}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'Premature unless all three hold'}
      </Label>
      {/* 44 characters at 15px is the ceiling in this panel. */}
      <Caption
        x={CONTENT.left + 22}
        y={300}
        lines={[
          'The same problem solved differently in four',
          'or five places, not two',
          'Somebody can name what that costs, in',
          'onboarding, incidents or upgrades',
          'The pattern is settled enough to abstract',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.52}
      />

      {/* ---- what happens without one ---- */}
      <rect
        x={CONTENT.left}
        y={418}
        width={1152}
        height={88}
        rx={11}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.5}
      />
      <Label
        x={CONTENT.left + 22}
        y={450}
        size={20}
        weight={650}
        color={palette.danger}
        anchor="start"
      >
        {'Without a hatch'}
      </Label>
      <Label x={CONTENT.left + 22} y={480} size={16} color={palette.text} anchor="start">
        {
          'The first team with a real exception rebuilds the whole stack around their one difference \u2014 and now there is a second platform, unowned.'
        }
      </Label>

      <PlatformBand readout={band.readout} note={band.note} tone={palette.warn} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Before funding one, and every quarter after'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={282}
        lines={['If every team could walk away', 'tomorrow, how many would?']}
        size={38}
        color={palette.text}
        lineHeight={1.3}
      />
      <Caption
        x={CONTENT.centreX}
        y={394}
        lines={[
          'And do you know \u2014 or have you arranged things',
          'so that you cannot find out?',
        ]}
        size={23}
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={460}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function PlatformTeams() {
  return (
    <LessonVideo title={title} eyebrow="Organisational Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="the-bet">
        <BetScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="road">
        <RoadScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={18} name="metrics">
        <MetricScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="hatch">
        <HatchScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
