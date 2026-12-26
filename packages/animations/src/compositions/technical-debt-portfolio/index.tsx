import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Managing Technical Debt as a Portfolio';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element on screen from frame 0 that takes the foreground at
 *  `at` seconds into its own scene. Never an entrance fade (D-029). */
const tdpBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Three positions, with the point of the scene in the numbers: the largest
 *  principal charges almost nothing, and the smallest charges the most. */
const POSITIONS: readonly {
  area: string;
  note: string;
  weeks: number;
  weeksLabel: string;
  days: number;
  daysLabel: string;
}[] = [
  {
    area: 'Legacy billing adapter',
    note: 'Nobody has opened it in two years',
    weeks: 12,
    weeksLabel: '12 weeks',
    days: 0.5,
    daysLabel: 'half a day',
  },
  {
    area: 'The payments module',
    note: 'Every feature crosses it',
    weeks: 5,
    weeksLabel: '5 weeks',
    days: 9,
    daysLabel: '9 days',
  },
  {
    area: 'The deploy pipeline',
    note: 'Everyone, every day',
    weeks: 3,
    weeksLabel: '3 weeks',
    days: 14,
    daysLabel: '14 days',
  },
];

const POSITION_ROW = 104;
const POSITION_GAP = 14;
const PRINCIPAL_MAX_WEEKS = 14;
const INTEREST_MAX_DAYS = 16;
const TRACK_WIDTH = 250;

function PositionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const headerY = 109;
  const rowsTop = 127;
  const stripY = rowsTop + POSITIONS.length * POSITION_ROW + (POSITIONS.length - 1) * POSITION_GAP + 14;

  const principalX = CONTENT.left + 350;
  const interestX = CONTENT.left + 736;

  const rows = tdpBeat(frame, 6.2, 0.55);
  /* The ring hands over rather than accumulating: with both cues held, all
     three rows ended up emphasised and the ring stopped distinguishing. */
  const focusBusy = tdpBeat(frame, 18.2, 0, 14);
  const focusBilling = tdpBeat(frame, 12.6, 0, 18) * (1 - focusBusy);
  const strip = tdpBeat(frame, 18.2, 0.35);

  const interestTone = (days: number) =>
    days < 2 ? palette.ok : days < 10 ? palette.warn : palette.danger;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Three positions, with both of their numbers'}
      </Label>

      <Label x={principalX + TRACK_WIDTH / 2} y={headerY} size={FONT.sublabel} color={palette.textMuted}>
        {'principal, to fix it'}
      </Label>
      <Label x={interestX + TRACK_WIDTH / 2} y={headerY} size={FONT.sublabel} color={palette.textMuted}>
        {'interest, per quarter'}
      </Label>

      {POSITIONS.map((row, i) => {
        const y = rowsTop + i * (POSITION_ROW + POSITION_GAP);
        const focus = i === 0 ? focusBilling : focusBusy;
        const tone = interestTone(row.days);
        const barY = y + 34;
        const barCentre = barY + 12;
        return (
          <g key={row.area} opacity={rows}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={POSITION_ROW}
              rx={10}
              fill={palette.surface}
              stroke={focus > 0.1 ? palette.accent : palette.border}
              strokeWidth={1.4 + focus}
            />
            {/* 22 characters at 23px is the ceiling before the principal track. */}
            <Label x={CONTENT.left + 24} y={y + 40} size={23} color={palette.text} anchor="start">
              {row.area}
            </Label>
            {/* 33 characters at 17px is the ceiling before the principal track. */}
            <Label x={CONTENT.left + 24} y={y + 72} size={17} color={palette.textMuted} anchor="start">
              {row.note}
            </Label>

            {/* Both tracks are drawn whole, so a short bar reads as a small
                number rather than as a row that has not loaded. */}
            <rect
              x={principalX}
              y={barY}
              width={TRACK_WIDTH}
              height={24}
              rx={6}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <rect
              x={principalX}
              y={barY}
              width={Math.max(6, (row.weeks / PRINCIPAL_MAX_WEEKS) * TRACK_WIDTH)}
              height={24}
              rx={6}
              fill={withAlpha(palette.text, 0.34)}
            />
            <Label x={principalX + TRACK_WIDTH + 110} y={barCentre} size={20} color={palette.textMuted} anchor="end">
              {row.weeksLabel}
            </Label>

            <rect
              x={interestX}
              y={barY}
              width={TRACK_WIDTH}
              height={24}
              rx={6}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <rect
              x={interestX}
              y={barY}
              width={Math.max(6, (row.days / INTEREST_MAX_DAYS) * TRACK_WIDTH)}
              height={24}
              rx={6}
              fill={withAlpha(tone, 0.85)}
            />
            <Label x={CONTENT.right - 24} y={barCentre} size={20} color={tone} anchor="end">
              {row.daysLabel}
            </Label>
          </g>
        );
      })}

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={66}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 25} size={23} color={palette.text}>
          {'The largest principal is the one not to pay'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 48} size={18} color={palette.textMuted}>
          {'The rate is set by how often you go near it, not by how bad the code is'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const QUADRANT: readonly { quote: string; response: string[] }[] = [
  {
    quote: '"Ship now, deal with it later."',
    response: ['A real trade. Attach the repayment', 'plan at the moment you take it on.'],
  },
  {
    quote: '"Now we know how it should be done."',
    response: ['This is learning, not failure. Fold', 'the knowledge back into the code.'],
  },
  {
    quote: '"No time for design."',
    response: ['A process problem. Paying off the', 'principal changes nothing at all.'],
  },
  {
    quote: '"What is layering?"',
    response: ['Repayment is partly education, or', 'the pattern reappears elsewhere.'],
  },
];

function QuadrantScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const gridLeft = CONTENT.left + 150;
  const gridTop = 148;
  const gap = 20;
  const cellWidth = (CONTENT.right - gridLeft - gap) / 2;
  const cellHeight = 180;

  /* Focus ring over a complete grid: all four cells are drawn from frame 0 and
     the cue moves the emphasis, rather than adding a cell at a time. */
  const reckless = tdpBeat(frame, 18.0, 0, 14);
  const accidental = tdpBeat(frame, 12.4, 0, 16) * (1 - reckless);
  const deliberate = tdpBeat(frame, 6.2, 0, 18) * (1 - accidental) * (1 - reckless);
  const focus = [deliberate, accidental, reckless, reckless];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Where it came from tells you what to do about it'}
      </Label>

      <Label x={gridLeft + cellWidth / 2} y={126} size={20} color={palette.accent}>
        {'deliberate'}
      </Label>
      <Label x={gridLeft + cellWidth * 1.5 + gap} y={126} size={20} color={palette.accent}>
        {'accidental'}
      </Label>
      <Label x={gridLeft - 24} y={gridTop + cellHeight / 2} size={20} color={palette.accent} anchor="end">
        {'prudent'}
      </Label>
      <Label x={gridLeft - 24} y={gridTop + cellHeight * 1.5 + gap} size={20} color={palette.accent} anchor="end">
        {'reckless'}
      </Label>

      {QUADRANT.map((cell, i) => {
        const col = i % 2;
        const rowIndex = Math.floor(i / 2);
        const x = gridLeft + col * (cellWidth + gap);
        const y = gridTop + rowIndex * (cellHeight + gap);
        const ring = focus[i] ?? 0;
        const isReckless = rowIndex === 1;
        return (
          <g key={cell.quote} opacity={0.55 + 0.45 * ring}>
            <rect
              x={x}
              y={y}
              width={cellWidth}
              height={cellHeight}
              rx={12}
              fill={palette.surface}
              stroke={ring > 0.1 ? (isReckless ? palette.danger : palette.ok) : palette.border}
              strokeWidth={1.4 + ring * 1.2}
            />
            {/* 37 characters at 22px is the ceiling for a cell. */}
            <Label x={x + 24} y={y + 54} size={22} color={palette.text} anchor="start">
              {cell.quote}
            </Label>
            <Caption
              x={x + 24}
              y={y + 92}
              lines={[...cell.response]}
              size={19}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={gridTop + cellHeight * 2 + gap + 38}
        size={21}
        color={palette.textMuted}
      >
        {'Two of these cells are backlog items. The other two are not.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const PROXIES: readonly { name: string; value: string; against: string }[] = [
  { name: 'Incident share', value: '4 of the last 9', against: 'five of nine for everywhere else' },
  { name: 'Change failure rate', value: '22%', against: 'the rest of the system runs at 7%' },
  { name: 'Time to ship the same change', value: '3.1x', against: 'measured on four comparable features' },
  { name: 'Where the team pads estimates', value: 'always', against: 'padding is well-calibrated fear' },
];

const PROXY_ROW = 76;
const PROXY_GAP = 16;

function InterestScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const top = 102;
  const stripY = top + PROXIES.length * PROXY_ROW + (PROXIES.length - 1) * PROXY_GAP + 18;

  const rows = tdpBeat(frame, 6.2, 0.5);
  const strip = tdpBeat(frame, 12.4, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The payments module, priced with what you already have'}
      </Label>

      {PROXIES.map((row, i) => {
        const y = top + i * (PROXY_ROW + PROXY_GAP);
        const centre = y + PROXY_ROW / 2;
        return (
          <g key={row.name} opacity={rows}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={PROXY_ROW}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 29 characters at 21px is the ceiling before the value column. */}
            <Label x={CONTENT.left + 30} y={centre} size={21} color={palette.text} anchor="start">
              {row.name}
            </Label>
            {/* 15 characters at 26px mono is the ceiling before the comparison. */}
            <text
              x={CONTENT.left + 480}
              y={centre + 9}
              fontSize={26}
              fontWeight={700}
              fill={palette.warn}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
            <Label x={CONTENT.right - 24} y={centre} size={18} color={palette.textMuted} anchor="end">
              {row.against}
            </Label>
          </g>
        );
      })}

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={82}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 31} size={23} color={palette.text}>
          {'Nine days a quarter and four of the last nine incidents is an argument'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 58} size={18} color={palette.textMuted}>
          {'"The payments module is messy" is a complaint, and it loses to anything with a number'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const CYCLES = 8;

function FundingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const width = CONTENT.right - CONTENT.left;
  const quarterGap = 12;
  const quarterWidth = (width - quarterGap * 3) / 4;
  const cycleGap = 8;
  const cycleWidth = (width - cycleGap * (CYCLES - 1)) / CYCLES;

  const projectY = 178;
  const shareY = 334;
  const blockHeight = 70;
  const stripY = 452;

  const project = tdpBeat(frame, 6.2, 0.5);
  const share = tdpBeat(frame, 12.4, 0.5);
  const strip = tdpBeat(frame, 18.0, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Fund it where there is nothing to cut'}
      </Label>

      <g opacity={project}>
        <Label x={CONTENT.left} y={158} size={21} color={palette.text} anchor="start">
          {'A refactoring quarter'}
        </Label>
        {QUARTERS.map((quarter, i) => {
          const x = CONTENT.left + i * (quarterWidth + quarterGap);
          const isDebt = i === 2;
          return (
            <g key={quarter}>
              {/* The cut quarter is an outline because it was planned and never
                  happened; the label says so, since the line style does not. */}
              <rect
                x={x}
                y={projectY}
                width={quarterWidth}
                height={blockHeight}
                rx={8}
                fill={isDebt ? 'none' : withAlpha(palette.compute, 0.42)}
                stroke={isDebt ? palette.danger : palette.border}
                strokeWidth={1.4}
                strokeDasharray={isDebt ? '8 6' : undefined}
              />
              <Label
                x={x + quarterWidth / 2}
                y={projectY + blockHeight / 2 - 9}
                size={20}
                color={isDebt ? palette.danger : palette.text}
              >
                {isDebt ? 'Pay down the debt' : `${quarter}: features`}
              </Label>
              <Label
                x={x + quarterWidth / 2}
                y={projectY + blockHeight / 2 + 15}
                size={17}
                color={palette.textMuted}
              >
                {isDebt ? 'cut in planning, again' : 'shipped'}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.left} y={projectY + blockHeight + 24} size={19} color={palette.danger} anchor="start">
          {'Delivered over the year: none of it'}
        </Label>
      </g>

      <g opacity={share}>
        <Label x={CONTENT.left} y={314} size={21} color={palette.text} anchor="start">
          {'Twenty percent of every cycle'}
        </Label>
        <Label x={CONTENT.right} y={314} size={18} color={palette.accent} anchor="end">
          {'the narrow slice at the end of each cycle is the debt work'}
        </Label>
        {Array.from({ length: CYCLES }, (_, i) => {
          const x = CONTENT.left + i * (cycleWidth + cycleGap);
          const debtWidth = cycleWidth * 0.2;
          return (
            <g key={i}>
              <rect
                x={x}
                y={shareY}
                width={cycleWidth - debtWidth}
                height={blockHeight}
                rx={8}
                fill={withAlpha(palette.compute, 0.42)}
                stroke={palette.border}
                strokeWidth={1.2}
              />
              <rect
                x={x + cycleWidth - debtWidth}
                y={shareY}
                width={debtWidth}
                height={blockHeight}
                rx={6}
                fill={withAlpha(palette.accent, 0.9)}
              />
              <Label x={x + (cycleWidth - debtWidth) / 2} y={shareY + blockHeight / 2} size={17} color={palette.text}>
                {`Cycle ${i + 1}`}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.left} y={shareY + blockHeight + 24} size={19} color={palette.ok} anchor="start">
          {'Delivered over the year: eight slices, and the payments module is done'}
        </Label>
      </g>

      <g opacity={strip}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={82}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={stripY + 31} size={23} color={palette.text}>
          {'Better still: route the feature through the debt it would step around'}
        </Label>
        <Label x={CONTENT.centreX} y={stripY + 58} size={18} color={palette.textMuted}>
          {'The area a feature touches is, by definition, an area with traffic'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const underline = tdpBeat(frame, 1.4, 0.2, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Not whether the code is good enough'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Which positions are expensive,', 'and what they cost.']}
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

export default function TechnicalDebtPortfolio() {
  return (
    <LessonVideo title={title} eyebrow="Trade-off Reasoning" cues={cues}>
      <Scene from={2.4} durationInSeconds={22.6} name="two-numbers">
        <PositionsScene />
      </Scene>

      <Scene from={25} durationInSeconds={22} name="the-quadrant">
        <QuadrantScene />
      </Scene>

      <Scene from={47} durationInSeconds={18} name="measuring-interest">
        <InterestScene />
      </Scene>

      <Scene from={65} durationInSeconds={22.4} name="funding-it">
        <FundingScene />
      </Scene>

      <Scene from={87.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
