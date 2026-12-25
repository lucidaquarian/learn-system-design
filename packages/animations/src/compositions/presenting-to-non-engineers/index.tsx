import { useCurrentFrame } from 'remotion';
import {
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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Presenting Designs to Non-Engineers';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const presentBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const presentActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running band along the bottom of every scene. */
function PresentBand({
  readout,
  note,
  tone,
  top = 540,
  height = 58,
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
      {/* 26 characters at this size before the note's column starts. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={21}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 22}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * One finding, two orderings, both complete at frame 0. The beats move the
 * emphasis between the columns rather than revealing the second one late.
 */
const ENGINEER_ORDER = [
  { label: 'Cause', text: 'Checkout calls pricing synchronously' },
  { label: 'Mechanism', text: 'Currency API has a 2s timeout; the pool saturates' },
  { label: 'Consequence', text: 'Some checkouts time out at peak' },
] as const;

const DECIDING_ORDER = [
  { label: 'Consequence', text: '1,400 carts a week abandoned at payment' },
  { label: 'Whose fault', text: 'Ours, not the payment processor' },
  { label: 'What it costs', text: 'Six weeks of two engineers' },
  { label: 'How risky', text: 'Low. It is behind a flag, and reversible' },
] as const;

const ORDER_BEATS = [0, 6.0, 12.0] as const;

const ORDER_BAND = [
  {
    readout: 'both are true',
    note: ['One of them can be acted on by someone', 'who does not own the service.'],
  },
  {
    readout: 'investigation order',
    note: ['This is the order the work happened in,', 'which is why it is the order we tell it in.'],
  },
  {
    readout: 'decision order',
    note: ['The mechanism is still true, and still available', 'in the next sentence, if they ask.'],
  },
] as const;

function TwoOrderingsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = presentActive(seconds, ORDER_BEATS);
  const band = ORDER_BAND[active] as (typeof ORDER_BAND)[number];

  const leftOpacity = active >= 2 ? presentBeat(frame, 0, 1) * 0.55 : presentBeat(frame, 0, 1);
  const rightOpacity = presentBeat(frame, 12.0, 0.5);

  const column = (
    x: number,
    heading: string,
    sub: string,
    rows: readonly { label: string; text: string }[],
    tone: string,
    opacity: number,
    footer?: readonly string[],
  ) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={118}
        width={548}
        height={390}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + 26} y={160} size={24} weight={700} color={tone} anchor="start">
        {heading}
      </Label>
      <Label x={x + 26} y={190} size={16} color={palette.textMuted} anchor="start">
        {sub}
      </Label>
      {rows.map((row, i) => {
        const y = 222 + i * 68;
        return (
          <g key={row.label}>
            <rect
              x={x + 26}
              y={y}
              width={496}
              height={56}
              rx={9}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <text
              x={x + 42}
              y={y + 24}
              fontSize={13}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.label}
            </text>
            {/* 50 characters at 17px is the ceiling inside this card. */}
            <Label x={x + 42} y={y + 42} size={17} color={palette.text} anchor="start">
              {row.text}
            </Label>
          </g>
        );
      })}
      {footer ? (
        <g>
          <line
            x1={x + 26}
            y1={434}
            x2={x + 522}
            y2={434}
            stroke={palette.border}
            strokeWidth={1}
          />
          <Caption
            x={x + 26}
            y={462}
            lines={[...footer]}
            size={17}
            anchor="start"
            color={palette.textMuted}
            lineHeight={1.5}
          />
        </g>
      ) : null}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One finding, two orderings'}
      </Label>

      {column(
        CONTENT.left,
        'As an engineer tells it',
        'cause, mechanism, consequence',
        ENGINEER_ORDER,
        palette.textMuted,
        leftOpacity,
        [
          'It stops where the investigation stopped,',
          'leaving the listener to work out what it means.',
        ],
      )}
      {column(
        664,
        'In the order that decides',
        'consequence first, mechanism on request',
        DECIDING_ORDER,
        palette.accent,
        rightOpacity,
      )}

      <PresentBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The translation table. Every row and every destination slot is on screen at
 * frame 0; the beats fill the right-hand column in.
 */
const TRANSLATIONS = [
  {
    key: 'latency',
    from: 'p99 checkout latency is 2.4s',
    to: 'One in forty checkouts gives up',
    at: 6.0,
  },
  {
    key: 'nines',
    from: 'We are at three nines',
    to: 'About 8 hours a year, and we do not choose when',
    at: 6.0,
  },
  {
    key: 'consistency',
    from: 'Order totals are eventually consistent',
    to: 'For 10 seconds, two people can see different totals',
    at: 12.0,
  },
  {
    key: 'debt',
    from: 'The pricing code has a lot of debt',
    to: 'A pricing change takes 3 weeks; in 2023 it took 3 days',
    at: 12.0,
  },
] as const;

const TELLS = ['Analogies about their house', 'The word "basically"', 'Taking the numbers out'] as const;

const TRANSLATION_BEATS = [0, 6.0, 12.0, 18.0] as const;

const TRANSLATION_BAND = [
  {
    readout: 'same fact, new units',
    note: ['They are not less able. They are accountable', 'for different things, and hold other facts.'],
  },
  {
    readout: 'attach the behaviour',
    note: ['Nobody outside engineering has a view on 400ms.', 'Everyone has one on giving up at payment.'],
  },
  {
    readout: 'name the observer',
    note: ['State the window and who could see it,', 'and the decision becomes theirs to make.'],
  },
  {
    readout: 'three tells',
    note: ['Each one takes something away from the listener', 'and leaves them only your confidence.'],
  },
] as const;

function TranslationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = presentActive(seconds, TRANSLATION_BEATS);
  const band = TRANSLATION_BAND[active] as (typeof TRANSLATION_BAND)[number];
  const tells = presentBeat(frame, 18.0, 0.35);

  // Five slots: four translation rows and the strip of tells beneath them.
  const top = stackTop(5, 72, 14);
  const rowY = (i: number) => top + i * 86 - 10;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Keep every number. Change the units.'}
      </Label>

      {TRANSLATIONS.map((row, i) => {
        const y = rowY(i);
        const filled = progress(frame, row.at * FPS, 18, easeInOut);
        return (
          <g key={row.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={520}
              height={72}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 42 characters at 19px is the ceiling inside this column. */}
            <Label x={CONTENT.left + 24} y={y + 42} size={19} color={palette.textMuted} anchor="start">
              {row.from}
            </Label>
            <text
              x={608}
              y={y + 48}
              fontSize={26}
              fill={palette.accent}
              textAnchor="middle"
              opacity={0.3 + 0.7 * filled}
            >
              {'\u2192'}
            </text>
            <rect
              x={656}
              y={y}
              width={CONTENT.right - 656}
              height={72}
              rx={11}
              fill={withAlpha(palette.accent, 0.1 * filled)}
              stroke={palette.accent}
              strokeWidth={1.5}
              strokeDasharray={filled > 0.5 ? undefined : '8 7'}
              opacity={0.45 + 0.55 * filled}
            />
            {/* 52 characters at 19px is the ceiling inside this column. */}
            <Label x={656 + 24} y={y + 42} size={19} color={palette.text} anchor="start" opacity={filled}>
              {row.to}
            </Label>
          </g>
        );
      })}

      <rect
        x={CONTENT.left}
        y={rowY(4)}
        width={CONTENT.right - CONTENT.left}
        height={72}
        rx={11}
        fill={withAlpha(palette.danger, 0.08 * tells)}
        stroke={palette.danger}
        strokeWidth={1.5}
        strokeDasharray={tells > 0.8 ? undefined : '8 7'}
        opacity={0.45 + 0.55 * tells}
      />
      <Label
        x={CONTENT.left + 24}
        y={rowY(4) + 26}
        size={16}
        color={palette.textMuted}
        anchor="start"
        opacity={0.45 + 0.55 * tells}
      >
        {'Three tells that a translation has turned into talking down'}
      </Label>
      {TELLS.map((tell, i) => (
        <Label
          key={tell}
          x={CONTENT.left + 24 + i * 390}
          y={rowY(4) + 56}
          size={19}
          weight={650}
          color={palette.danger}
          anchor="start"
          opacity={tells}
        >
          {tell}
        </Label>
      ))}

      <PresentBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The diagram not to show, beside the three that work. Both halves are drawn
 * at frame 0; the beat moves the emphasis to the right.
 */
const WORKING_DIAGRAMS = [
  {
    key: 'boundary',
    title: 'Before and after',
    note: 'Four boxes, and only the ones the decision moves',
  },
  {
    key: 'money',
    title: 'The comparison with money in it',
    note: 'Two options, three rows, the number that differs',
  },
  {
    key: 'line',
    title: 'One number over time',
    note: 'With the threshold marked. The shape is the argument',
  },
] as const;

function DiagramScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const working = presentBeat(frame, 6.0, 0.5);
  const dimmed = seconds >= 6.0 ? 1 - 0.45 * progress(frame, 6.0 * FPS, 16, easeInOut) : 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One picture, one claim, and the claim is the title'}
      </Label>

      <g opacity={dimmed}>
        <rect
          x={CONTENT.left}
          y={118}
          width={440}
          height={300}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 220} y={152} size={21} weight={700} color={palette.danger}>
          {'The architecture diagram'}
        </Label>
        {Array.from({ length: 30 }, (_, i) => (
          <rect
            key={i}
            x={CONTENT.left + 34 + (i % 6) * 62}
            y={178 + Math.floor(i / 6) * 40}
            width={48}
            height={26}
            rx={5}
            fill={palette.surfaceAlt}
            stroke={palette.border}
            strokeWidth={1.1}
          />
        ))}
        <Label x={CONTENT.left + 220} y={398} size={17} color={palette.textMuted}>
          {'Says only that the system is complicated'}
        </Label>
      </g>

      <g opacity={working}>
        {WORKING_DIAGRAMS.map((item, i) => {
          const y = 118 + i * 102;
          return (
            <g key={item.key}>
              <rect
                x={560}
                y={y}
                width={CONTENT.right - 560}
                height={88}
                rx={11}
                fill={palette.surface}
                stroke={palette.accent}
                strokeWidth={1.6}
              />
              {/* 46 characters at 21px is the ceiling inside this card. */}
              <Label x={586} y={y + 36} size={21} weight={700} color={palette.text} anchor="start">
                {item.title}
              </Label>
              <Label x={586} y={y + 66} size={17} color={palette.textMuted} anchor="start">
                {item.note}
              </Label>
            </g>
          );
        })}
      </g>

      <rect
        x={CONTENT.left}
        y={442}
        width={CONTENT.right - CONTENT.left}
        height={76}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 26} y={472} size={20} weight={650} color={palette.text} anchor="start">
        {'And often the right answer is no diagram at all'}
      </Label>
      <Label x={CONTENT.left + 26} y={500} size={17} color={palette.textMuted} anchor="start">
        {'If the claim fits in a sentence, a picture of it is decoration.'}
      </Label>

      <PresentBand
        readout="thirty boxes"
        note={['It is the picture engineers use to orient themselves,', 'which is exactly why it does not travel.']}
        tone={palette.accent}
        top={536}
        height={60}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * One estimate, twice: a number, then its parts. Both bars are drawn at frame
 * 0 so the comparison is the picture rather than the build.
 */
const ESTIMATE_PARTS = [
  { key: 'build', label: 'Build', weeks: 2, tone: 'ok' as const, note: 'ours' },
  { key: 'migrate', label: 'Migrate', weeks: 1, tone: 'ok' as const, note: 'ours' },
  {
    key: 'vendor',
    label: 'Vendor lead time',
    weeks: 6,
    tone: 'warn' as const,
    note: '2 to 6 weeks, not ours',
  },
] as const;

function EstimateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const parts = presentBeat(frame, 6.0, 0.45);

  const barX = CONTENT.left;
  const barW = CONTENT.right - CONTENT.left;
  const totalWeeks = ESTIMATE_PARTS.reduce((n, p) => n + p.weeks, 0);

  let cursor = 0;
  const placed = ESTIMATE_PARTS.map((part) => {
    const x = barX + (cursor / totalWeeks) * barW;
    const w = (part.weeks / totalWeeks) * barW - 6;
    cursor += part.weeks;
    return { part, x, w };
  });

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'"Why does it take that long?"'}
      </Label>

      <Label x={CONTENT.left} y={128} size={19} weight={650} color={palette.textMuted} anchor="start">
        {'The answer that invites haggling'}
      </Label>
      <rect
        x={barX}
        y={146}
        width={barW}
        height={74}
        rx={11}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.centreX}
        y={194}
        fontSize={34}
        fontWeight={700}
        textAnchor="middle"
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'about nine weeks'}
      </text>

      <g opacity={parts}>
        <Label x={CONTENT.left} y={270} size={19} weight={650} color={palette.accent} anchor="start">
          {'The answer that moves the conversation'}
        </Label>
        {placed.map(({ part, x, w }) => {
          const tone = part.tone === 'ok' ? palette.ok : palette.warn;
          return (
            <g key={part.key}>
              <rect
                x={x}
                y={288}
                width={w}
                height={128}
                rx={11}
                fill={withAlpha(tone, 0.14)}
                stroke={tone}
                strokeWidth={1.8}
              />
              <text
                x={x + 18}
                y={324}
                fontSize={24}
                fontWeight={700}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${part.weeks}w`}
              </text>
              {/* 26 characters at 19px is the ceiling inside the narrowest part. */}
              <Label x={x + 18} y={358} size={19} weight={650} color={palette.text} anchor="start">
                {part.label}
              </Label>
              <Label x={x + 18} y={390} size={16} color={palette.textMuted} anchor="start">
                {part.note}
              </Label>
            </g>
          );
        })}
      </g>

      <PresentBand
        readout="the uncertain part"
        note={[
          'A single number is argued about as a number.',
          'The parts move it to the one that is actually in doubt.',
        ]}
        tone={palette.accent}
        top={452}
        height={62}
      />
      <Label x={CONTENT.centreX} y={552} size={20} color={palette.textMuted}>
        {'"It\u2019s complicated" is never an answer. "I cannot decompose it yet" is.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Four honest levers and one dishonest one, all five on screen at frame 0,
 * then the test under them.
 */
const LEVERS = [
  {
    key: 'scope',
    title: 'Scope',
    note: ['Ask what the date is for.', 'There is often a smaller thing', 'that meets the real need.'],
  },
  {
    key: 'quality',
    title: 'The quality bar',
    note: ['With its consequence named.', 'Skip the backfill, and old', 'reports stay wrong until then.'],
  },
  {
    key: 'people',
    title: 'People',
    note: ['With the coordination tax', 'stated in advance rather than', 'explained afterwards.'],
  },
  {
    key: 'fixed',
    title: 'What cannot move',
    note: ['A vendor lead time, a', 'compliance review. Facts about', 'the world, not a defence.'],
  },
] as const;

function LeversScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const dishonest = presentBeat(frame, 6.0, 0.4);
  const test = presentBeat(frame, 12.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'"Can you do it faster?" \u2014 nearly always, and here is the price'}
      </Label>

      {LEVERS.map((lever, i) => {
        const w = 276;
        const x = CONTENT.left + i * (w + 16);
        return (
          <g key={lever.key}>
            <rect
              x={x}
              y={112}
              width={w}
              height={178}
              rx={11}
              fill={palette.surface}
              stroke={palette.ok}
              strokeWidth={1.6}
            />
            <rect x={x} y={112} width={w} height={4} rx={2} fill={palette.ok} />
            {/* 24 characters at 21px is the ceiling inside this card. */}
            <Label x={x + 20} y={152} size={21} weight={700} color={palette.text} anchor="start">
              {lever.title}
            </Label>
            <Caption
              x={x + 20}
              y={186}
              lines={[...lever.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={dishonest}>
        <rect
          x={CONTENT.left}
          y={308}
          width={CONTENT.right - CONTENT.left}
          height={82}
          rx={11}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={340} size={21} weight={700} color={palette.danger} anchor="start">
          {'The fifth lever, which is the dishonest one'}
        </Label>
        <Label x={CONTENT.left + 24} y={370} size={18} color={palette.text} anchor="start">
          {'Agree to the date and plan to be late. It buys a comfortable meeting and spends your credit.'}
        </Label>
      </g>

      <g opacity={test}>
        <Label x={CONTENT.centreX} y={440} size={FONT.heading} color={palette.textMuted}>
          {'The test'}
        </Label>
        <Label x={CONTENT.centreX} y={492} size={32} weight={650} color={palette.text}>
          {'Can they repeat your constraint, and get it right?'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={534}
          lines={[
            'If they come back with "the engineers say it is hard", you simplified,',
            'and the decision is now being made without the thing you knew.',
          ]}
          size={20}
          color={palette.textMuted}
          lineHeight={1.45}
        />
      </g>
    </Stage>
  );
}

export default function PresentingToNonEngineers() {
  return (
    <LessonVideo title={title} eyebrow="Strategy and Communication" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="two-orderings">
        <TwoOrderingsScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={24} name="translations">
        <TranslationScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={12} name="which-diagram">
        <DiagramScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={12} name="estimate">
        <EstimateScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="levers">
        <LeversScene />
      </Scene>
    </LessonVideo>
  );
}
