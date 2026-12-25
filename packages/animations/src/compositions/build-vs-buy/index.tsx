import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
  Stage,
  easeOutCubic,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Build vs Buy';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element on screen from frame 0 that takes the foreground at
 *  `at` seconds into its own scene. Never an entrance fade (D-029). */
const bvbBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Three years of one bought-or-built capability, in engineer-months. The
 *  build is the first segment and the only one the proposal contained. */
const TCO_SEGMENTS: readonly { name: string; months: number }[] = [
  { name: 'build', months: 3 },
  { name: 'operate and deploy', months: 4 },
  { name: 'incidents and on call', months: 3.5 },
  { name: 'security work', months: 3 },
  { name: 'upgrades', months: 2.5 },
  { name: 'people leave', months: 2 },
];

const TCO_TOTAL = TCO_SEGMENTS.reduce((sum, s) => sum + s.months, 0);
const TCO_BAR_HEIGHT = 80;
const TCO_CAP_HEIGHT = 20;
const TCO_STRIP_HEIGHT = 88;

/**
 * Scene 1 — the estimate, then the same capability over three years.
 *
 * Both bars are drawn whole at frame 0, so the comparison the lesson is making
 * is on screen before the narration gets to it; the cues move the emphasis
 * from the short bar to the long one and then to the ratio between them.
 */
function TotalCostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const stack =
    CONTENT.centreY -
    (TCO_CAP_HEIGHT * 2 + TCO_BAR_HEIGHT * 2 + 8 * 2 + 34 + 30 + TCO_STRIP_HEIGHT) / 2;
  const capAY = stack + TCO_CAP_HEIGHT / 2;
  const barAY = stack + TCO_CAP_HEIGHT + 8;
  const capBY = barAY + TCO_BAR_HEIGHT + 34 + TCO_CAP_HEIGHT / 2;
  const barBY = barAY + TCO_BAR_HEIGHT + 34 + TCO_CAP_HEIGHT + 8;
  const stripY = barBY + TCO_BAR_HEIGHT + 30;

  const estimateEmphasis = bvbBeat(frame, 0.3, 0.6);
  const realEmphasis = bvbBeat(frame, 5.2, 0.5);
  const ratioEmphasis = bvbBeat(frame, 11.0, 0.4);

  const buildWidth = (TCO_SEGMENTS[0] as { months: number }).months * (width / TCO_TOTAL);

  let offset = 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One capability, two numbers'}
      </Label>

      <g opacity={estimateEmphasis}>
        <Label x={CONTENT.left} y={capAY} size={FONT.sublabel} color={palette.accent} anchor="start">
          {'what the estimate said'}
        </Label>
        {/* The empty remainder of the track is the point of this row, so it is
            outlined rather than left as bare background. */}
        <rect
          x={CONTENT.left}
          y={barAY}
          width={width}
          height={TCO_BAR_HEIGHT}
          rx={8}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect
          x={CONTENT.left}
          y={barAY}
          width={buildWidth}
          height={TCO_BAR_HEIGHT}
          rx={8}
          fill={withAlpha(palette.ok, 0.8)}
        />
        <Label x={CONTENT.left + buildWidth / 2} y={barAY + 32} size={16} color={palette.bg}>
          {'build'}
        </Label>
        <text
          x={CONTENT.left + buildWidth / 2}
          y={barAY + 62}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.bg}
          style={{ fontFamily: MONO_STACK }}
        >
          {'3 mo'}
        </text>
        <Label
          x={CONTENT.left + buildWidth + 28}
          y={barAY + TCO_BAR_HEIGHT / 2}
          size={22}
          color={palette.textMuted}
          anchor="start"
        >
          {'three engineer-months, and that is the figure in the proposal'}
        </Label>
      </g>

      <g opacity={realEmphasis}>
        <Label x={CONTENT.left} y={capBY} size={FONT.sublabel} color={palette.accent} anchor="start">
          {'what three years actually cost'}
        </Label>
        {TCO_SEGMENTS.map((segment, i) => {
          const segmentWidth = segment.months * (width / TCO_TOTAL);
          const x = CONTENT.left + offset;
          offset += segmentWidth;
          // One hue, stepped in alpha. These are phases of one cost, not seven
          // kinds of component, so the diagram vocabulary does not apply.
          const colour = i === 0 ? palette.ok : palette.accent;
          const alpha = i === 0 ? 0.8 : 0.72 - i * 0.09;
          return (
            <g key={segment.name}>
              <rect
                x={x + (i === 0 ? 0 : 2)}
                y={barBY}
                width={segmentWidth - (i === 0 ? 2 : 4)}
                height={TCO_BAR_HEIGHT}
                rx={6}
                fill={withAlpha(colour, alpha)}
              />
              {/* 23 characters at 15px is the ceiling for the narrowest segment. */}
              <Label x={x + segmentWidth / 2} y={barBY + 32} size={15} color={palette.bg}>
                {segment.name}
              </Label>
              <text
                x={x + segmentWidth / 2}
                y={barBY + 62}
                textAnchor="middle"
                fontSize={24}
                fontWeight={700}
                fill={palette.bg}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${segment.months} mo`}
              </text>
            </g>
          );
        })}
      </g>

      <g opacity={ratioEmphasis}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={TCO_STRIP_HEIGHT}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <text
          x={CONTENT.left + 26}
          y={stripY + 54}
          fontSize={34}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {`3 of ${TCO_TOTAL} months`}
        </text>
        <Caption
          x={CONTENT.right - 26}
          y={stripY + 32}
          lines={[
            'The vendor price covers all eighteen.',
            'Compare it against the total, not against the estimate.',
          ]}
          size={19}
          anchor="end"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const DIFFERENTIATING = ['Ranking and feed', 'Pricing engine', 'The editor', 'Fraud detection'];
const COMMODITY = [
  'Authentication',
  'Email and SMS delivery',
  'Payment processing',
  'Log aggregation',
  'Feature flags',
  'Status page',
];

const CHIP_HEIGHT = 44;
const CHIP_GAP = 11;

/**
 * Scene 2 — the sort that decides the question, with both columns complete
 * from the first frame.
 *
 * Gating each chip on its own cue would leave a heading over an empty half of
 * the frame for six seconds, which is the defect this course keeps finding.
 * Both columns are drawn at reduced emphasis and each takes the foreground on
 * its own cue.
 */
function SortScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const columnWidth = (CONTENT.right - CONTENT.left - 40) / 2;
  const rightX = CONTENT.left + columnWidth + 40;
  const tallest = Math.max(DIFFERENTIATING.length, COMMODITY.length);
  const bandTop = stackTop(tallest, CHIP_HEIGHT, CHIP_GAP) - 16;
  const bandHeight = tallest * CHIP_HEIGHT + (tallest - 1) * CHIP_GAP;

  const leftEmphasis = bvbBeat(frame, 6.2, 0.45);
  const rightEmphasis = bvbBeat(frame, 12.8, 0.45);
  const ruleEmphasis = bvbBeat(frame, 20.0, 0.4);

  const column = (
    items: readonly string[],
    x: number,
    tone: string,
    emphasis: number,
    header: string,
    sub: string,
  ) => {
    const height = items.length * CHIP_HEIGHT + (items.length - 1) * CHIP_GAP;
    const top = bandTop + (bandHeight - height) / 2;
    return (
      <g opacity={emphasis}>
        <Label x={x} y={bandTop - 42} size={21} color={tone} anchor="start">
          {header}
        </Label>
        <Label x={x} y={bandTop - 18} size={FONT.sublabel} color={palette.textMuted} anchor="start">
          {sub}
        </Label>
        {items.map((item, i) => {
          const y = top + i * (CHIP_HEIGHT + CHIP_GAP);
          return (
            <g key={item}>
              <rect
                x={x}
                y={y}
                width={columnWidth}
                height={CHIP_HEIGHT}
                rx={8}
                fill={withAlpha(tone, 0.1)}
                stroke={withAlpha(tone, 0.5)}
                strokeWidth={1.4}
              />
              {/* 24 characters at 21px is the ceiling for a chip. */}
              <Label
                x={x + 20}
                y={y + CHIP_HEIGHT / 2}
                size={21}
                color={palette.text}
                anchor="start"
              >
                {item}
              </Label>
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Does building this make a customer choose us?'}
      </Label>

      {column(
        DIFFERENTIATING,
        CONTENT.left,
        palette.ok,
        leftEmphasis,
        'Build',
        'what your product is for',
      )}
      {column(
        COMMODITY,
        rightX,
        palette.accent,
        rightEmphasis,
        'Buy',
        'hard, necessary, and identical at every company',
      )}

      <g opacity={ruleEmphasis}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 82}
          width={CONTENT.right - CONTENT.left}
          height={82}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.centreX} y={CONTENT.bottom - 54} size={23} color={palette.text}>
          {'No upside for doing the right-hand column well. Real damage for doing it badly.'}
        </Label>
        <Label x={CONTENT.centreX} y={CONTENT.bottom - 26} size={19} color={palette.textMuted}>
          {'The honest test: would a customer care that you built it?'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const CALLERS = ['Checkout', 'Sign-up', 'Admin tools', 'Billing job', 'Support console'];
const CALLER_HEIGHT = 62;
const CALLER_GAP = 16;

/**
 * Scene 3 — seventeen call sites becoming one, drawn rather than cut to.
 *
 * The callers, the adapter slot and the vendor are all on screen at frame 0;
 * what the beat changes is where the arrows land, which sweeps from the vendor
 * back to the adapter. The adapter is an outlined placeholder until then, so
 * the column it occupies is never an empty strip.
 */
function SeamScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  /* The diagram is centred in the space between the heading and the readout
     band rather than on the frame, so neither crowds it. */
  const bandCentre = CONTENT.centreY - 22;
  const bandHeight = CALLERS.length * CALLER_HEIGHT + (CALLERS.length - 1) * CALLER_GAP;
  const top = bandCentre - bandHeight / 2;
  const callerY = (i: number) => top + i * (CALLER_HEIGHT + CALLER_GAP) + CALLER_HEIGHT / 2;

  const callerWidth = 150;
  const callerX = CONTENT.left + 164 + callerWidth / 2;
  const adapterX = CONTENT.left + 530;
  const adapterWidth = 128;
  const vendorX = CONTENT.right - 190;
  const vendorLeft = vendorX - 95;

  const SEAM_AT = 6.4 * FPS;
  const sweep = progress(frame, SEAM_AT, 22, easeOutCubic);
  const adapterPresence = 0.35 + 0.65 * sweep;
  const costEmphasis = bvbBeat(frame, 13.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What it would take to leave'}
      </Label>

      {/* A solid Region: a boundary you did not draw and cannot redraw, which
          is the one thing line style does mean here (D-030). Its own label
          prop renders in capitals, so the caption is drawn separately. */}
      <Region
        x={vendorLeft - 36}
        y={top - 20}
        width={286}
        height={bandHeight + 40}
        color={palette.textMuted}
        solid
      />
      <Label
        x={vendorLeft - 20}
        y={top - 20 + 22}
        size={FONT.sublabel}
        color={palette.textMuted}
        anchor="start"
      >
        {'outside your system'}
      </Label>
      <Server
        x={vendorX}
        y={bandCentre}
        width={190}
        height={132}
        label="vendor API"
        sublabel="their model, their words"
        color={palette.route}
      />

      {/* An outlined placeholder that fills in: the column the seam will occupy
          is on screen from frame 0, so no region of the frame is ever blank. */}
      <rect
        x={adapterX}
        y={top}
        width={adapterWidth}
        height={bandHeight}
        rx={10}
        fill={withAlpha(palette.accent, 0.1 * adapterPresence)}
        stroke={palette.accent}
        strokeWidth={1.6}
        strokeOpacity={adapterPresence}
        strokeDasharray={sweep > 0.98 ? undefined : '7 6'}
      />
      <Label
        x={adapterX + adapterWidth / 2}
        y={bandCentre - 14}
        size={20}
        color={palette.accent}
        opacity={adapterPresence}
      >
        {'adapter'}
      </Label>
      <Label
        x={adapterX + adapterWidth / 2}
        y={bandCentre + 12}
        size={FONT.sublabel}
        color={palette.textMuted}
        opacity={adapterPresence}
      >
        {'your words'}
      </Label>

      {CALLERS.map((caller, i) => {
        const y = callerY(i);
        const from: Point = { x: callerX + callerWidth / 2 + 6, y };
        // Before the seam the arrows converge on the vendor; after it they run
        // straight into the adapter, so the beat is watched rather than found.
        const directY = Math.max(bandCentre - 44, Math.min(bandCentre + 44, y));
        const to: Point = {
          x: vendorLeft - 8 + (adapterX - 8 - (vendorLeft - 8)) * sweep,
          y: directY + (y - directY) * sweep,
        };
        return (
          <g key={caller}>
            <Label
              x={CONTENT.left + 150}
              y={y}
              size={19}
              color={palette.text}
              anchor="end"
            >
              {caller}
            </Label>
            <Server
              x={callerX}
              y={y}
              width={callerWidth}
              height={CALLER_HEIGHT}
              color={palette.compute}
            />
            <Arrow from={from} to={to} color={palette.client} width={2} opacity={0.85} />
          </g>
        );
      })}

      {/* One arrow from the seam to the vendor, which only exists once there is
          a seam to leave from. */}
      <Arrow
        from={{ x: adapterX + adapterWidth + 6, y: bandCentre }}
        to={{ x: vendorLeft - 8, y: bandCentre }}
        color={palette.client}
        width={2.4}
        progress={sweep}
        opacity={sweep}
      />

      <g opacity={costEmphasis}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 76}
          width={CONTENT.right - CONTENT.left}
          height={76}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text
          x={CONTENT.left + 24}
          y={CONTENT.bottom - 30}
          fontSize={30}
          fontWeight={700}
          fill={sweep > 0.5 ? palette.ok : palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {sweep > 0.5 ? '1 call site' : '17 call sites'}
        </text>
        <Caption
          x={CONTENT.right - 24}
          y={CONTENT.bottom - 48}
          lines={[
            'Not free: a migration is still a second implementation,',
            'run beside the first. Weeks, rather than quarters.',
          ]}
          size={19}
          anchor="end"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** 19 characters is the ceiling on `threshold` before the action column. */
const TRIPWIRES: readonly { when: string; threshold: string; then: string }[] = [
  {
    when: 'Spend passes',
    threshold: '$40k / month',
    then: 'Re-run the three-year comparison',
  },
  {
    when: 'Volume reaches',
    threshold: '50M events / day',
    then: 'Model the next pricing tier now',
  },
  {
    when: 'Integration points',
    threshold: 'more than 5',
    then: 'The seam is carrying real weight',
  },
  {
    when: 'The roadmap needs',
    threshold: 'a declined feature',
    then: 'This may now be differentiating',
  },
];

const TRIP_ROW_HEIGHT = 86;
const TRIP_ROW_GAP = 16;

/** Scene 4 — the tripwires, all four on screen from frame 0 with the cue
 *  moving from the idea to the thresholds. */
function TripwireScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const top = stackTop(TRIPWIRES.length, TRIP_ROW_HEIGHT, TRIP_ROW_GAP);
  const width = CONTENT.right - CONTENT.left;
  const thresholdX = CONTENT.left + 300;
  const thenX = CONTENT.left + 620;

  const numbersEmphasis = bvbBeat(frame, 6.4, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What would change the answer, written down before you need it'}
      </Label>

      {TRIPWIRES.map((row, i) => {
        const y = top + i * (TRIP_ROW_HEIGHT + TRIP_ROW_GAP);
        return (
          <g key={row.when}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={TRIP_ROW_HEIGHT}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label
              x={CONTENT.left + 24}
              y={y + TRIP_ROW_HEIGHT / 2}
              size={21}
              color={palette.textMuted}
              anchor="start"
            >
              {row.when}
            </Label>
            {/* 28 characters at 22px is the ceiling before the action column. */}
            <text
              x={thresholdX}
              y={y + TRIP_ROW_HEIGHT / 2 + 8}
              fontSize={22}
              fontWeight={700}
              fill={palette.accent}
              opacity={numbersEmphasis}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.threshold}
            </text>
            <Label
              x={thenX}
              y={y + TRIP_ROW_HEIGHT / 2}
              size={21}
              color={palette.text}
              anchor="start"
            >
              {row.then}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const underline = bvbBeat(frame, 1.4, 0.2, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'If nothing would change your mind'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['you did not make a decision.', 'You expressed a preference.']}
        size={40}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={underline}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- assembled */

export default function BuildVsBuy() {
  return (
    <LessonVideo title={title} eyebrow="Trade-off Reasoning" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.2} name="total-cost">
        <TotalCostScene />
      </Scene>

      <Scene from={19.6} durationInSeconds={26.4} name="build-or-buy">
        <SortScene />
      </Scene>

      <Scene from={46} durationInSeconds={19.6} name="the-seam">
        <SeamScene />
      </Scene>

      <Scene from={65.6} durationInSeconds={13.8} name="tripwires">
        <TripwireScene />
      </Scene>

      <Scene from={79.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
