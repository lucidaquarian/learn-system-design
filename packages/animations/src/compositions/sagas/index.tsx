import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  Region,
  SagaOrchestrator,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Sagas and Distributed Transactions';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

function beatIndex(frame: number, starts: readonly number[]) {
  const seconds = frame / FPS;
  let index = 0;
  for (let i = 0; i < starts.length; i += 1) {
    if (seconds >= (starts[i] as number)) index = i;
  }
  return index;
}

const SERVICES: readonly string[] = ['seat', 'payment', 'hotel', 'ticket'];
const serviceX = (i: number) => 640 + (i - 1.5) * 300;

/* ------------------------------------------------------------------ scene 1 */

const SETUP_BEATS: readonly number[] = [0, 5.6, 11.6, 18.1];
const SETUP_COPY: readonly { band: string; lines: readonly [string, string]; tone: string }[] = [
  {
    band: 'four services, four databases',
    lines: [
      'Reserve the seat, charge the card, book the hotel, issue the ticket.',
      'Each service owns its own data and nobody else can write it.',
    ],
    tone: 'muted',
  },
  {
    band: 'all four, or none of them',
    lines: [
      'What you want is the guarantee one database would have given you',
      'for free: every step, or no step at all.',
    ],
    tone: 'accent',
  },
  {
    band: 'two-phase commit: locks held in all four',
    lines: [
      'A distributed transaction does deliver that, by holding locks in four',
      'systems until the slowest one answers - and forever if the coordinator dies.',
    ],
    tone: 'danger',
  },
  {
    band: 'a saga: each step commits on its own',
    lines: [
      'So give up atomicity and keep the outcome. Each step commits locally,',
      'and a failure later is undone by running more transactions.',
    ],
    tone: 'ok',
  },
];

function SetupScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, SETUP_BEATS);
  const copy = SETUP_COPY[index] as (typeof SETUP_COPY)[number];
  const twoPhase = beat(frame, 11.6, 0.25, 14);
  const saga = beat(frame, 18.1, 0.25, 14);

  const tone =
    copy.tone === 'danger'
      ? palette.danger
      : copy.tone === 'ok'
        ? palette.ok
        : copy.tone === 'accent'
          ? palette.accent
          : palette.textMuted;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 2} size={FONT.heading} color={palette.textMuted}>
        {'One booking, four services'}
      </Label>

      {/* Dashed because the boundary is a grouping chosen here, and what it
          groups is exactly what each beat is arguing about. */}
      <Region x={92} y={128} width={1096} height={266} color={tone} />
      <Label x={CONTENT.centreX} y={150} size={18} weight={650} color={tone}>
        {copy.band}
      </Label>

      {SERVICES.map((name, i) => (
        <g key={name}>
          <Server
            x={serviceX(i)}
            y={214}
            width={200}
            height={86}
            label={name}
            color={palette.compute}
          />
          <Database x={serviceX(i)} y={330} width={108} height={54} label="" />
          {/* Locks are only held by the two-phase-commit beat. Drawn under
              the database rather than across it: a pill on top of the cylinder
              reads as a different primitive. The outer columns sit 98px
              from the dashed border, so at 16px the label has room for
              about 23 characters before it crosses it. */}
          <g opacity={index === 2 ? twoPhase : 0}>
            <Label x={serviceX(i)} y={374} size={16} weight={700} color={palette.danger}>
              {'locked until all answer'}
            </Label>
          </g>
          <g opacity={index === 3 ? saga : 0}>
            <Label x={serviceX(i)} y={374} size={16} weight={650} color={palette.ok}>
              {'commits on its own'}
            </Label>
          </g>
        </g>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={452}
        lines={[...copy.lines]}
        size={23}
        color={palette.text}
        lineHeight={1.5}
      />
      <Label x={CONTENT.centreX} y={548} size={20} color={palette.textMuted}>
        {'Four local transactions either way. The question is what binds them'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface WidgetBeat {
  at: number;
  widgetFrame: number;
}

/**
 * The saga running and then unwinding, as one continuous object.
 *
 * The widget's own frame is interpolated between beats, so the steps light up
 * and the compensations run while the narration talks across them. Cutting
 * here would rebuild the four boxes five times.
 */
const SAGA_BEATS: readonly WidgetBeat[] = [
  // 26.0s: the steps start.
  { at: 0, widgetFrame: 0 },
  // 26.0-32.5s: each step commits locally and is visible.
  { at: 2, widgetFrame: 40 },
  // 32.5s: the hotel fails.
  { at: 6.5, widgetFrame: 102 },
  // 39.0s: compensations run backwards.
  { at: 13, widgetFrame: 134 },
  // 45.5s: the refund commits, and the statement shows both.
  { at: 19.5, widgetFrame: 168 },
  // 52.0s: back to a consistent state, four transactions later.
  { at: 26, widgetFrame: 200 },
];

function SagaScene({
  beats,
  scenario,
}: {
  beats: readonly WidgetBeat[];
  scenario: 'happy' | 'rollback' | 'stuck';
}) {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (seconds >= (beats[i] as WidgetBeat).at) index = i;
  }
  const current = beats[index] as WidgetBeat;
  const next = beats[index + 1];
  const start = current.at * FPS;
  const end = next ? (next.at as number) * FPS : start + 80;
  const target = next ? next.widgetFrame : current.widgetFrame + 40;
  const widgetFrame = Math.round(
    interpolate(frame, [start, end], [current.widgetFrame, target], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 6,
        paddingBottom: CAPTION_BAND_HEIGHT - 28,
      }}
    >
      <div style={{ width: 1180, height: 580 }}>
        <SagaOrchestrator presentation staticFrame={widgetFrame} scenario={scenario} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Choreography and orchestration, side by side. */
function StyleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 58s; orchestration lands at 64.5s.
  const orchestration = beat(frame, 6.5, 0.4, 16);

  const panelW = 536;
  const gap = 48;
  const x0 = (WIDTH - (2 * panelW + gap)) / 2;
  const rightX = x0 + panelW + gap;

  const smallBox = (x: number, y: number, label: string, tone: string) => (
    <g>
      <rect
        x={x - 62}
        y={y - 22}
        width={124}
        height={44}
        rx={8}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.5}
      />
      <Label x={x} y={y} size={16} weight={600} color={tone}>
        {label}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 2} size={FONT.heading} color={palette.textMuted}>
        {'Two ways to make the steps follow one another'}
      </Label>

      {[0, 1].map((side) => (
        <rect
          key={side}
          x={side === 0 ? x0 : rightX}
          y={118}
          width={panelW}
          height={398}
          rx={14}
          fill={palette.surface}
          stroke={side === 0 ? palette.queue : palette.compute}
          strokeWidth={1.7}
          opacity={side === 1 ? 0.45 + 0.55 * orchestration : 1}
        />
      ))}

      <Label x={x0 + panelW / 2} y={156} size={25} weight={700} color={palette.queue}>
        {'Choreography'}
      </Label>
      {smallBox(x0 + 150, 232, 'seat', palette.queue)}
      {smallBox(x0 + 386, 232, 'payment', palette.queue)}
      {smallBox(x0 + 150, 322, 'ticket', palette.queue)}
      {smallBox(x0 + 386, 322, 'hotel', palette.queue)}
      <Arrow
        from={{ x: x0 + 212, y: 232 }}
        to={{ x: x0 + 324, y: 232 }}
        color={palette.queue}
        width={1.8}
      />
      <Arrow
        from={{ x: x0 + 386, y: 254 }}
        to={{ x: x0 + 386, y: 300 }}
        color={palette.queue}
        width={1.8}
      />
      <Arrow
        from={{ x: x0 + 324, y: 322 }}
        to={{ x: x0 + 212, y: 322 }}
        color={palette.queue}
        width={1.8}
      />
      <Caption
        x={x0 + panelW / 2}
        y={398}
        lines={[
          'Each service listens for an event and emits',
          'its own. Nothing central to run or to fail -',
          'and the saga is written down nowhere.',
        ]}
        size={18}
        color={palette.text}
        lineHeight={1.55}
      />

      <g opacity={0.45 + 0.55 * orchestration}>
        <Label x={rightX + panelW / 2} y={156} size={25} weight={700} color={palette.compute}>
          {'Orchestration'}
        </Label>
        {smallBox(rightX + panelW / 2, 212, 'coordinator', palette.compute)}
        {['seat', 'payment', 'hotel', 'ticket'].map((name, i) => {
          const x = rightX + 92 + i * 118;
          return (
            <g key={name}>
              <Arrow
                from={{ x: rightX + panelW / 2, y: 234 }}
                to={{ x, y: 296 }}
                color={palette.compute}
                width={1.5}
              />
              <rect
                x={x - 52}
                y={298}
                width={104}
                height={38}
                rx={7}
                fill={palette.surface}
                stroke={palette.compute}
                strokeWidth={1.4}
              />
              <Label x={x} y={317} size={15} weight={600} color={palette.compute}>
                {name}
              </Label>
            </g>
          );
        })}
        <Caption
          x={rightX + panelW / 2}
          y={398}
          lines={[
            'One component holds the sequence as state,',
            'so you can ask which sagas are mid-flight -',
            'and it has to survive its own restart.',
          ]}
          size={18}
          color={palette.text}
          lineHeight={1.55}
        />
      </g>

      <Label x={CONTENT.centreX} y={556} size={20} color={palette.textMuted}>
        {
          'Choreography while it is short; orchestration once anyone has asked where a booking got to'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const STATE_BEATS: readonly number[] = [0, 6.5];

/** The state a customer sees while the saga is still running. */
function VisibleStateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, STATE_BEATS);
  const honest = index >= 1;
  const reveal = beat(frame, 6.5, 0.3, 16);

  const cardX = 380;
  const cardY = 160;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top} size={FONT.heading} color={palette.textMuted}>
        {'Mid-saga: seat held, card charged, no hotel'}
      </Label>

      <rect
        x={cardX - 258}
        y={cardY}
        width={516}
        height={222}
        rx={14}
        fill={palette.surface}
        stroke={honest ? palette.ok : palette.danger}
        strokeWidth={2}
      />
      <Label x={cardX} y={cardY + 42} size={17} color={palette.textMuted}>
        {'Your trip to Lisbon'}
      </Label>
      <Label
        x={cardX}
        y={cardY + 104}
        size={38}
        weight={700}
        color={honest ? palette.ok : palette.danger}
      >
        {honest ? 'Securing your booking' : 'Booking confirmed'}
      </Label>
      <Label x={cardX} y={cardY + 166} size={19} color={palette.textMuted}>
        {honest ? 'Two of four steps done. Nothing is promised yet.' : 'Nothing is booked yet.'}
      </Label>

      {['the customer', 'support', 'fraud scoring'].map((who, i) => {
        const y = 182 + i * 76;
        return (
          <g key={who}>
            <Arrow
              from={{ x: 652, y: cardY + 110 }}
              to={{ x: 902, y: y + 20 }}
              color={palette.border}
              width={1.5}
            />
            <rect
              x={910}
              y={y}
              width={236}
              height={44}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label x={1028} y={y + 22} size={17} weight={600} color={palette.text}>
              {who}
            </Label>
          </g>
        );
      })}
      <Label x={1028} y={418} size={17} color={palette.textMuted}>
        {'all see the same half-finished booking'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={450}
        lines={
          honest
            ? [
                'The state is real and lasts as long as the slowest step,',
                'so the only decision left is what to call it.',
              ]
            : [
                'No single transaction would ever have exposed this state.',
                'A saga exposes it by construction, every time it runs.',
              ]
        }
        size={23}
        color={palette.text}
        lineHeight={1.5}
      />
      <Label
        x={CONTENT.centreX}
        y={556}
        size={19}
        color={palette.textMuted}
        opacity={0.3 + 0.7 * reveal}
      >
        {
          'A semantic lock marks the record pending so other operations refuse it - and needs a timeout'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={254} size={FONT.heading} color={palette.accent}>
        {'The question to carry out'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={318}
        lines={['Where does a saga that cannot finish go,', 'and who looks at it?']}
        size={36}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={430}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

const STUCK_BEATS: readonly WidgetBeat[] = [
  // 84.0s: the refund is rejected and there is nothing further to run.
  { at: 0, widgetFrame: 168 },
  { at: 3, widgetFrame: 205 },
];

export default function Sagas() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="setup">
        <SetupScene />
      </Scene>

      <Scene from={26} durationInSeconds={32} name="saga">
        <SagaScene beats={SAGA_BEATS} scenario="rollback" />
      </Scene>

      <Scene from={58} durationInSeconds={13} name="styles">
        <StyleScene />
      </Scene>

      <Scene from={71} durationInSeconds={13} name="visible-state">
        <VisibleStateScene />
      </Scene>

      <Scene from={84} durationInSeconds={6.5} name="stuck">
        <SagaScene beats={STUCK_BEATS} scenario="stuck" />
      </Scene>

      <Scene from={90.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
