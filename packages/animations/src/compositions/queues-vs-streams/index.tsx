import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  QueueVsStream,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Message Queues vs Event Streams';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One payment and the four things that follow it. The complete set is drawn
 * from frame 0 — the heading says "four" and four is what the frame shows —
 * and the cue moves the emphasis onto the band that is not on the request
 * path. The broker between them is an outline the next scene fills in.
 */
const FOLLOW_UPS = [
  { title: 'Capture funds', sub: 'card network, 400 ms' },
  { title: 'Email receipt', sub: 'third-party, flaky' },
  { title: 'Merchant total', sub: 'daily rollup' },
  { title: 'Fraud model', sub: 'account activity' },
] as const;

const CARD_W = 246;
const CARD_GAP = 20;
const CARD_H = 96;
const CARDS_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (4 * CARD_W + 3 * CARD_GAP)) / 2;
const cardX = (i: number) => CARDS_LEFT + i * (CARD_W + CARD_GAP);
const PATH_Y = CONTENT.top + 128;
const CARD_Y = CONTENT.centreY + 86;
const BROKER_X = 892;

function FollowUpsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Cue 2 at 7.0s names the request path; cue 3 at 12.0s names the fork. Both
  // regions are on screen from the first frame at reduced emphasis.
  const offPath = heldEmphasis(frame, 4.6 * FPS);
  const forkEmphasis = heldEmphasis(frame, 9.6 * FPS, 0.5, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One payment, four things that follow'}
      </Label>

      {/* The request path: what the customer actually waits for. */}
      <Client x={330} y={PATH_Y} label="Customer" />
      <Server x={590} y={PATH_Y} label="Payments API" width={150} />
      <Arrow
        from={{ x: 330 + 60, y: PATH_Y }}
        to={{ x: 590 - 81, y: PATH_Y }}
        progress={1}
        color={palette.client}
        width={2.2}
      />
      <Arrow
        from={{ x: 590 - 81, y: PATH_Y + 26 }}
        to={{ x: 330 + 60, y: PATH_Y + 26 }}
        progress={1}
        color={palette.ok}
        width={2}
        label="200 OK in 180 ms"
        labelOffset={20}
      />

      {/* The broker: not chosen yet, so it is drawn as the slot it will fill. */}
      <g opacity={forkEmphasis}>
        <rect
          x={BROKER_X - 104}
          y={PATH_Y - 44}
          width={208}
          height={88}
          rx={10}
          fill={withAlpha(palette.queue, 0.08)}
          stroke={palette.queue}
          strokeWidth={2}
          strokeDasharray="9 8"
        />
        <Label x={BROKER_X} y={PATH_Y - 12} size={18} weight={700} color={palette.queue}>
          {'Queue or stream?'}
        </Label>
        <Label x={BROKER_X} y={PATH_Y + 14} size={13} color={palette.textMuted}>
          {'the choice this lesson makes'}
        </Label>
      </g>
      <Arrow
        from={{ x: 590 + 81, y: PATH_Y }}
        to={{ x: BROKER_X - 112, y: PATH_Y }}
        progress={1}
        color={palette.compute}
        width={2.2}
      />

      {/* The four follow-ups, complete from frame 0. */}
      {FOLLOW_UPS.map((job, i) => {
        const x = cardX(i);
        return (
          <g key={job.title} opacity={offPath}>
            <rect
              x={x}
              y={CARD_Y - CARD_H / 2}
              width={CARD_W}
              height={CARD_H}
              rx={10}
              fill={withAlpha(palette.compute, 0.12)}
              stroke={palette.compute}
              strokeWidth={1.8}
            />
            <Label
              x={x + 18}
              y={CARD_Y - 16}
              size={19}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {job.title}
            </Label>
            <Label x={x + 18} y={CARD_Y + 12} size={14} color={palette.textMuted} anchor="start">
              {job.sub}
            </Label>
            <Arrow
              from={{ x: BROKER_X, y: PATH_Y + 48 }}
              to={{ x: x + CARD_W / 2, y: CARD_Y - CARD_H / 2 - 8 }}
              via={[{ x: x + CARD_W / 2, y: CARD_Y - CARD_H / 2 - 56 }]}
              progress={fadeIn(frame, 10 + i * 4, 18)}
              color={palette.queue}
              width={1.6}
              opacity={0.8}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 16}
        lines={[
          'The customer waits for none of these — which is the only thing they have in common',
        ]}
        size={FONT.caption}
        opacity={offPath}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One widget, three beats. The eight records and both consumer rows are drawn
 * at every frame, so switching model changes marks on a picture the viewer is
 * already reading rather than building a new one. Splitting these into three
 * scenes would unmount and rebuild the log twice over, which is what D-028
 * is about.
 */
interface ModelBeat {
  /** Seconds from the start of this scene. */
  at: number;
  model: 'queue' | 'stream';
  rewound: boolean;
}

const MODEL_BEATS: readonly ModelBeat[] = [
  { at: 0, model: 'queue', rewound: false },
  { at: 17.6, model: 'stream', rewound: false },
  { at: 29.6, model: 'stream', rewound: true },
];

/** One pass of the widget's own run, in frames. */
const RUN_FRAMES = 156;

function ModelScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < MODEL_BEATS.length; i += 1) {
    if (seconds >= (MODEL_BEATS[i] as ModelBeat).at) index = i;
  }
  const beat = MODEL_BEATS[index] as ModelBeat;
  const since = frame - Math.round(beat.at * FPS);
  // The beat outlasts one pass, so the pass loops rather than freezing.
  const local = since % RUN_FRAMES;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1110, height: 543 }}>
        <QueueVsStream presentation staticFrame={local} model={beat.model} rewound={beat.rewound} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The question, as two panels. Both complete at frame 0; the cue moves a band
 * of emphasis from the left panel to the right and then to the line beneath.
 */
interface Side {
  question: string;
  verdict: string;
  colour: 'queue' | 'accent';
  examples: readonly string[];
  properties: readonly string[];
}

const SIDES: readonly [Side, Side] = [
  {
    question: 'Who does this job?',
    verdict: 'A queue',
    colour: 'queue',
    examples: ['Send this receipt', 'Resize this image', 'Charge this card'],
    properties: [
      'One consumer claims it',
      'Acknowledged, then deleted',
      'More workers, faster drain',
    ],
  },
  {
    question: 'Who wants to know?',
    verdict: 'A stream',
    colour: 'accent',
    examples: ['Payment settled', 'User signed up', 'Sensor read 41 degrees'],
    properties: [
      'Every reader sees it',
      'Offset advances, nothing goes',
      'More readers, more uses',
    ],
  },
];

const PANEL_W = 520;
const PANEL_GAP = 48;
const PANEL_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * PANEL_W + PANEL_GAP)) / 2;
const PANEL_TOP = CONTENT.top + 46;
const PANEL_H = 420;

function QuestionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Cue "work one worker must do" lands at 5.6s into the scene; "a fact
  // several teams want" at 11.6s; the fan-out line at 16.1s.
  const emphasis = [heldEmphasis(frame, 5.6 * FPS), heldEmphasis(frame, 11.6 * FPS)];
  const fanOut = heldEmphasis(frame, 16.1 * FPS, 0.5, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Ask what the message is'}
      </Label>

      {SIDES.map((side, i) => {
        const x = PANEL_LEFT + i * (PANEL_W + PANEL_GAP);
        const accent = side.colour === 'queue' ? palette.queue : palette.accent;
        const opacity = emphasis[i] as number;
        return (
          <g key={side.question} opacity={opacity}>
            <rect
              x={x}
              y={PANEL_TOP}
              width={PANEL_W}
              height={PANEL_H}
              rx={12}
              fill={withAlpha(accent, 0.07)}
              stroke={accent}
              strokeWidth={2}
            />
            <Label
              x={x + 26}
              y={PANEL_TOP + 40}
              size={26}
              weight={700}
              color={accent}
              anchor="start"
            >
              {side.question}
            </Label>
            <Label
              x={x + PANEL_W - 26}
              y={PANEL_TOP + 40}
              size={22}
              weight={700}
              color={palette.text}
              anchor="end"
            >
              {side.verdict}
            </Label>
            <line
              x1={x + 26}
              y1={PANEL_TOP + 64}
              x2={x + PANEL_W - 26}
              y2={PANEL_TOP + 64}
              stroke={accent}
              strokeWidth={1}
              opacity={0.5}
            />

            {side.examples.map((example, e) => (
              <Label
                key={example}
                x={x + 26}
                y={PANEL_TOP + 108 + e * 40}
                size={18}
                color={palette.text}
                anchor="start"
              >
                {`“${example}”`}
              </Label>
            ))}

            {side.properties.map((property, p) => (
              <g key={property}>
                <rect
                  x={x + 26}
                  y={PANEL_TOP + 256 + p * 56}
                  width={3}
                  height={30}
                  rx={2}
                  fill={accent}
                />
                <Label
                  x={x + 42}
                  y={PANEL_TOP + 271 + p * 56}
                  size={16}
                  color={palette.textMuted}
                  anchor="start"
                >
                  {property}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={fanOut}>
        <Caption
          x={CONTENT.centreX}
          y={PANEL_TOP + PANEL_H + 42}
          lines={[
            'Adding a consumer to a queue divides the work. Adding a reader to a stream adds a reader.',
          ]}
          size={20}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Ask of every topic you create'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['Is this work someone must do,', 'or a fact someone wants to know?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function QueuesVsStreams() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={14} name="four-follow-ups">
        <FollowUpsScene />
      </Scene>

      <Scene from={16.4} durationInSeconds={40} name="queue-and-stream">
        <ModelScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={20} name="the-question">
        <QuestionScene />
      </Scene>

      <Scene from={76.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
