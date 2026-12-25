import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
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
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Leases, Fencing Tokens, and Split-Brain';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** The lock that is never released, and the expiry that fixes it. */
function DeadHolderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s; the lease lands at 8s.
  const LEASE = 5.6;
  const lease = beat(frame, LEASE, 0.4, 16);

  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const panel = (
    i: number,
    heading: string,
    tone: string,
    held: string,
    lines: readonly string[],
    opacity: number,
  ) => {
    const x = x0 + i * (colW + gap);
    return (
      <g opacity={opacity}>
        <rect
          x={x}
          y={132}
          width={colW}
          height={382}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.7}
        />
        <Label x={x + colW / 2} y={172} size={24} weight={700} color={tone}>
          {heading}
        </Label>
        <Server
          x={x + colW / 2}
          y={252}
          width={150}
          height={84}
          label="holder"
          status="danger"
          dimmed
        />
        <rect
          x={x + colW / 2 - 130}
          y={322}
          width={260}
          height={48}
          rx={9}
          fill={withAlpha(tone, 0.14)}
          stroke={tone}
          strokeWidth={1.5}
        />
        <text
          x={x + colW / 2}
          y={353}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {held}
        </text>
        <Caption
          x={x + colW / 2}
          y={410}
          lines={[...lines]}
          size={19}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The holder has died. Now what?'}
      </Label>

      {panel(
        0,
        'A plain lock',
        palette.danger,
        'held forever',
        ['Nothing releases it, because the thing', 'that would have is gone.'],
        1,
      )}
      {panel(
        1,
        'A lease',
        palette.ok,
        'held for 10 s',
        ['Stop renewing and it frees itself.', 'Everyone waits ten seconds, not all night.'],
        0.42 + 0.58 * lease,
      )}

      <Label x={CONTENT.centreX} y={556} size={21} weight={650} color={palette.accent}>
        {'A real improvement, and a much harder bug'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/**
 * The pause, the handover, the late write, and the token that rejects it.
 *
 * All of it is one `<Scene>`: the time axis, both rows and the resource are
 * drawn at frame 0 and never move, and each beat lights another part of the
 * same picture. Split into scenes, the viewer would be handed a freshly built
 * timeline every six seconds while the narration walks along one story.
 */
const T0 = 232;
const T1 = 1188;
const tx = (t: number) => T0 + (t / 20) * (T1 - T0);

const ROW_A = 190;
const ROW_B = 272;
const AXIS_Y = 340;
/** Top edge of the resource panel; the write chips sit inside it. */
const RESOURCE_Y = 382;
const WRITE_B = 11;
const WRITE_A = 17;

interface PauseBeat {
  at: number;
  caption: readonly [string, string];
  tone: 'muted' | 'warn' | 'danger' | 'ok';
}

const PAUSE_BEATS: readonly PauseBeat[] = [
  {
    at: 0,
    caption: ['Node A holds a ten-second lease and starts its critical section.', ''],
    tone: 'muted',
  },
  {
    at: 6,
    caption: ['At second seven the process stops dead.', 'From inside it, nothing has happened.'],
    tone: 'warn',
  },
  {
    at: 12,
    caption: [
      'At ten the lease expires and B takes it.',
      'The lock service is behaving perfectly.',
    ],
    tone: 'warn',
  },
  {
    at: 18,
    caption: ['At thirteen A resumes.', 'It has no way to know six seconds passed.'],
    tone: 'danger',
  },
  {
    at: 24,
    caption: ['Both writes land. The second one overwrote', 'work it never read.'],
    tone: 'danger',
  },
  {
    at: 30,
    caption: ['A longer lease makes the window rarer', 'and every real crash slower. Wrong lever.'],
    tone: 'danger',
  },
  {
    at: 36,
    caption: ['So stop preventing the late write.', 'Give each lease a number that only goes up.'],
    tone: 'ok',
  },
  {
    at: 43,
    caption: ['The resource remembers the highest token', 'it has accepted. B wrote with 34.'],
    tone: 'ok',
  },
  {
    at: 49.5,
    caption: [
      'A\u2019s write arrives carrying 33, and is refused.',
      'A finds out it lost the lease.',
    ],
    tone: 'ok',
  },
  {
    at: 56,
    caption: [
      'The check is at the resource. By now the lock',
      'service is not in the conversation.',
    ],
    tone: 'ok',
  },
];

function PauseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < PAUSE_BEATS.length; i += 1) {
    if (seconds >= (PAUSE_BEATS[i] as PauseBeat).at) index = i;
  }
  const current = PAUSE_BEATS[index] as PauseBeat;

  const pauseOn = seconds >= 6;
  const bHolds = seconds >= 12;
  const aWakes = seconds >= 18;
  const writesIn = seconds >= 24;
  const fencing = seconds >= 36;
  const rejected = seconds >= 49.5;

  const toneColour =
    current.tone === 'ok'
      ? palette.ok
      : current.tone === 'danger'
        ? palette.danger
        : current.tone === 'warn'
          ? palette.warn
          : palette.text;

  const leaseBar = (
    from: number,
    to: number,
    y: number,
    tone: string,
    text: string,
    on: number,
    /** Where the label sits, in seconds. Defaults to the middle of the bar;
        B's label is pushed left so A's late write does not cross it. */
    labelAt = (from + to) / 2,
  ) => (
    <g opacity={on}>
      <rect
        x={tx(from)}
        y={y - 17}
        width={tx(to) - tx(from)}
        height={34}
        rx={8}
        fill={withAlpha(tone, 0.2)}
        stroke={tone}
        strokeWidth={1.7}
      />
      <Label x={tx(labelAt)} y={y} size={17} weight={650} color={tone}>
        {text}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 2} size={FONT.heading} color={palette.textMuted}>
        {'One lease, one pause, two writers'}
      </Label>

      {/* The axis and both rows exist from the first frame. */}
      <line x1={T0} y1={AXIS_Y} x2={T1} y2={AXIS_Y} stroke={palette.border} strokeWidth={1.6} />
      {[0, 5, 10, 15, 20].map((t) => (
        <g key={t}>
          <line
            x1={tx(t)}
            y1={AXIS_Y - 6}
            x2={tx(t)}
            y2={AXIS_Y + 6}
            stroke={palette.border}
            strokeWidth={1.6}
          />
          <Label x={tx(t)} y={AXIS_Y + 22} size={15} color={palette.textMuted} mono>
            {`${t}s`}
          </Label>
        </g>
      ))}

      <Label x={T0 - 20} y={ROW_A} size={19} weight={650} anchor="end" color={palette.route}>
        {'Node A'}
      </Label>
      <Label x={T0 - 20} y={ROW_B} size={19} weight={650} anchor="end" color={palette.edge}>
        {'Node B'}
      </Label>

      {leaseBar(
        0,
        10,
        ROW_A,
        palette.route,
        fencing ? 'lease held by A, token 33' : 'lease held by A',
        1,
      )}
      {leaseBar(
        10,
        20,
        ROW_B,
        palette.edge,
        fencing ? 'lease held by B, token 34' : 'lease held by B',
        bHolds ? 1 : 0.22,
        13.2,
      )}

      {/* The pause gets its own strip above the rows, with guides down through
          them: drawn over A's lease bar it reads as a hole in the lease. */}
      <g opacity={pauseOn ? 1 : 0.2}>
        <rect
          x={tx(7)}
          y={104}
          width={tx(13) - tx(7)}
          height={34}
          rx={8}
          fill={withAlpha(palette.warn, 0.16)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={(tx(7) + tx(13)) / 2} y={121} size={17} weight={650} color={palette.warn}>
          {'stop-the-world pause'}
        </Label>
        {[7, 13].map((t) => (
          <line
            key={t}
            x1={tx(t)}
            y1={138}
            x2={tx(t)}
            y2={AXIS_Y}
            stroke={palette.warn}
            strokeWidth={1.4}
            opacity={0.55}
          />
        ))}
      </g>

      {aWakes ? (
        <Label
          x={tx(13) + 12}
          y={ROW_A + 44}
          size={16}
          weight={600}
          anchor="start"
          color={palette.danger}
        >
          {'A resumes'}
        </Label>
      ) : null}

      {/* The resource, and the two writes that reach it. */}
      <rect
        x={T0}
        y={RESOURCE_Y}
        width={T1 - T0}
        height={110}
        rx={10}
        fill={palette.surface}
        stroke={palette.data}
        strokeWidth={1.6}
      />
      <Database x={T0 + 68} y={RESOURCE_Y + 44} width={88} height={62} label="object store" />
      <Label
        x={T0 + 132}
        y={RESOURCE_Y + 30}
        size={17}
        weight={650}
        anchor="start"
        color={palette.data}
      >
        {fencing ? 'highest token accepted: 34' : 'accepts whatever arrives'}
      </Label>

      {[
        { t: WRITE_B, who: 'B', token: 34, tone: palette.edge, row: ROW_B, ok: true },
        { t: WRITE_A, who: 'A', token: 33, tone: palette.danger, row: ROW_A, ok: !rejected },
      ].map((write) => (
        <g key={write.who} opacity={writesIn ? 1 : 0.16}>
          {/* A backing stroke in the page colour, so A's arrow reads as
              passing in front of B's lease bar rather than tangling with it. */}
          <line
            x1={tx(write.t)}
            y1={write.row + 22}
            x2={tx(write.t)}
            y2={RESOURCE_Y - 4}
            stroke={palette.bg}
            strokeWidth={8}
          />
          <Arrow
            from={{ x: tx(write.t), y: write.row + 22 }}
            to={{ x: tx(write.t), y: RESOURCE_Y - 4 }}
            color={write.ok ? write.tone : palette.danger}
            width={2.2}
          />
          <rect
            x={tx(write.t) - 95}
            y={RESOURCE_Y + 58}
            width={190}
            height={40}
            rx={8}
            fill={withAlpha(write.ok ? palette.ok : palette.danger, 0.16)}
            stroke={write.ok ? palette.ok : palette.danger}
            strokeWidth={1.5}
          />
          <text
            x={tx(write.t)}
            y={RESOURCE_Y + 85}
            textAnchor="middle"
            fontSize={16}
            fontWeight={700}
            fill={write.ok ? palette.ok : palette.danger}
            style={{ fontFamily: MONO_STACK }}
          >
            {fencing
              ? `${write.who} token ${write.token}${write.ok ? '' : ' refused'}`
              : `write from ${write.who}`}
          </text>
        </g>
      ))}

      <Caption
        x={CONTENT.centreX}
        y={534}
        lines={current.caption.filter((line) => line.length > 0)}
        size={23}
        color={toneColour}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Split-brain, and the two families of answer to it. */
function SplitBrainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 76s; the two answers land at 83s.
  const ANSWERS = 7;
  const answers = beat(frame, ANSWERS, 0.4, 16);

  const nodeY = 180;
  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top} size={FONT.heading} color={palette.textMuted}>
        {'Two nodes, each certain it is the leader'}
      </Label>

      {[
        { x: 360, label: 'node A', note: 'I am the leader' },
        { x: 920, label: 'node B', note: 'I am the leader' },
      ].map((node) => (
        <g key={node.label}>
          <Server
            x={node.x}
            y={nodeY}
            width={150}
            height={88}
            label={node.label}
            color={palette.compute}
            highlight={1}
          />
          {/* The Server primitive writes its own label at height/2 + 18, so
              this sits clear of it rather than on top. */}
          <Label x={node.x} y={nodeY + 92} size={18} weight={650} color={palette.compute}>
            {node.note}
          </Label>
        </g>
      ))}

      {/* The break between them, drawn as a gap with a cross: a dashed line
          would carry no meaning of its own. */}
      <line x1={450} y1={nodeY} x2={606} y2={nodeY} stroke={palette.danger} strokeWidth={2.2} />
      <line x1={674} y1={nodeY} x2={830} y2={nodeY} stroke={palette.danger} strokeWidth={2.2} />
      <line
        x1={626}
        y1={nodeY - 18}
        x2={654}
        y2={nodeY + 18}
        stroke={palette.danger}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <line
        x1={654}
        y1={nodeY - 18}
        x2={626}
        y2={nodeY + 18}
        stroke={palette.danger}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <Label x={640} y={nodeY - 44} size={17} weight={650} color={palette.danger}>
        {'partition'}
      </Label>

      {[
        {
          i: 0,
          heading: 'Quorum',
          lines: [
            'Act only while you can confirm',
            'a majority. The minority refuses,',
            'so there is one leader with authority.',
          ],
          tone: palette.ok,
        },
        {
          i: 1,
          heading: 'Fencing',
          lines: [
            'Let both believe it. The resources',
            'reject anything out of date,',
            'so only one of them can write.',
          ],
          tone: palette.accent,
        },
      ].map((family) => {
        const x = x0 + family.i * (colW + gap);
        return (
          <g key={family.heading} opacity={0.42 + 0.58 * answers}>
            <rect
              x={x}
              y={322}
              width={colW}
              height={212}
              rx={12}
              fill={palette.surface}
              stroke={family.tone}
              strokeWidth={1.7}
            />
            <Label x={x + colW / 2} y={360} size={24} weight={700} color={family.tone}>
              {family.heading}
            </Label>
            <Caption
              x={x + colW / 2}
              y={404}
              lines={family.lines}
              size={19}
              color={palette.text}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={566}
        size={19}
        color={palette.textMuted}
        opacity={0.4 + 0.6 * answers}
      >
        {
          'STONITH is fencing for resources that cannot check anything: isolate the old node instead'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={[
          'When a stale holder\u2019s write arrives anyway,',
          'which component rejects it — and what',
          'happens if the answer is that nothing does?',
        ]}
        size={32}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={456}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function LeasesAndSplitBrain() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={11.6} name="dead-holder">
        <DeadHolderScene />
      </Scene>

      <Scene from={14} durationInSeconds={62} name="the-pause">
        <PauseScene />
      </Scene>

      <Scene from={76} durationInSeconds={13.5} name="split-brain">
        <SplitBrainScene />
      </Scene>

      <Scene from={89.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
