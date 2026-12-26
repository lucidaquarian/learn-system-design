import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Server,
  Stage,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Tool Use, Long-Running State, and Human in the Loop';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const RING = [
  { label: 'plan', tone: 'route' as const },
  { label: 'call a tool', tone: 'compute' as const },
  { label: 'observe', tone: 'data' as const },
  { label: 'decide again', tone: 'accent' as const },
];

function LoopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const LOOP = 6.1;
  const SPREAD = 12.6;

  const loop = beat(frame, LOOP, 0.45, 18);
  const spread = beat(frame, SPREAD, 0.4, 18);

  const CENTRE = { x: 760, y: 252 };
  const R = 124;
  const angleOf = (i: number) => (-Math.PI / 2) + (i * Math.PI) / 2;
  const t = ((frame % 90) / 90) * Math.PI * 2 - Math.PI / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Not an exchange. A loop.'}
      </Label>

      {/* What every other lesson assumed, held at low emphasis. */}
      <g opacity={0.5}>
        <Label x={266} y={150} size={18} color={palette.textMuted}>
          {'what every other lesson assumed'}
        </Label>
        <Client x={150} y={238} width={104} height={70} label="caller" />
        <Server x={386} y={238} width={128} height={70} label="service" />
        <Arrow from={{ x: 202, y: 222 }} to={{ x: 322, y: 222 }} color={palette.textMuted} width={1.6} />
        <Arrow from={{ x: 322, y: 254 }} to={{ x: 202, y: 254 }} color={palette.textMuted} width={1.6} />
        <Label x={266} y={332} size={16} color={palette.textMuted}>
          {'one out, one back, done'}
        </Label>
      </g>

      {/* The loop. */}
      <circle
        cx={CENTRE.x}
        cy={CENTRE.y}
        r={R}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.6}
      />
      {/* The marker rides the ring behind the nodes: drawn before them, and each
          pill has an opaque backing, so it passes behind a label instead of parking
          on it — at the top of the ring it sat on the final letter of "plan". */}
      <Packet at={{ x: CENTRE.x + Math.cos(t) * R, y: CENTRE.y + Math.sin(t) * R }} size={13} color={palette.accent} />
      {RING.map((node, i) => {
        const a = angleOf(i);
        const x = CENTRE.x + Math.cos(a) * R;
        const y = CENTRE.y + Math.sin(a) * R;
        return (
          <g key={node.label}>
            <rect x={x - 68} y={y - 21} width={136} height={42} rx={9} fill={palette.bg} />
            <rect
              x={x - 68}
              y={y - 21}
              width={136}
              height={42}
              rx={9}
              fill={withAlpha(palette[node.tone], 0.3 + 0.3 * loop)}
              stroke={palette[node.tone]}
              strokeWidth={1.5}
            />
            <Label x={x} y={y} size={17} color={palette.text}>
              {node.label}
            </Label>
          </g>
        );
      })}
      <Label x={CENTRE.x} y={CENTRE.y + R + 56} size={17} color={palette.textMuted}>
        {'until the model says it is done \u2014 or until you stop it'}
      </Label>

      {/* Why the duration cannot be assumed. */}
      <g opacity={0.45 + 0.55 * spread}>
        <Label x={CONTENT.left} y={458} size={18} anchor="start" color={palette.textMuted}>
          {'the same endpoint, two runs'}
        </Label>
        {[
          { label: 'look up one policy', w: 58, detail: '4 seconds \u00b7 1 tool call', tone: palette.ok },
          { label: 'reconcile an account', w: 700, detail: '6 minutes \u00b7 9 tool calls', tone: palette.warn },
        ].map((run, i) => (
          <g key={run.label}>
            <Label x={CONTENT.left} y={500 + i * 54} size={17} anchor="start" color={palette.text}>
              {run.label}
            </Label>
            <rect x={CONTENT.left + 230} y={488 + i * 54} width={run.w} height={24} rx={6} fill={withAlpha(run.tone, 0.8)} />
            <Label x={CONTENT.left + 242 + run.w} y={500 + i * 54} size={16} anchor="start" color={run.tone}>
              {run.detail}
            </Label>
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const BOUNDS = [
  { label: 'step budget', value: '7 / 12', fill: 7 / 12, catches: 'the agent ping-ponging between two tools', tone: 'route' as const },
  { label: 'token budget', value: '48k / 80k', fill: 0.6, catches: 'a transcript that grows with every step', tone: 'data' as const },
  { label: 'wall clock', value: '2:40 / 5:00', fill: 160 / 300, catches: 'the tool that is slow rather than wrong', tone: 'warn' as const },
];

function BoundsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BOUND = 6.5;
  const SPLIT = 13.0;
  const DEADLINE = 19.5;

  const bound = beat(frame, BOUND, 0.4, 18);
  const split = beat(frame, SPLIT, 0.3, 18);
  const deadline = beat(frame, DEADLINE, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The run is the unit of work, and it needs three bounds'}
      </Label>

      {/* The job path, present from the first frame. */}
      <Client x={128} y={176} width={104} height={66} label="caller" />
      <Arrow from={{ x: 180, y: 160 }} to={{ x: 318, y: 160 }} color={palette.textMuted} width={1.6} label="start a run" />
      <Arrow from={{ x: 318, y: 196 }} to={{ x: 180, y: 196 }} color={palette.accent} width={1.6} label="run id, at once" />
      <Server x={436} y={176} width={156} height={66} label="run service" />
      <Database x={700} y={176} width={120} height={70} label="run state" />
      <Arrow from={{ x: 514, y: 176 }} to={{ x: 640, y: 176 }} color={palette.textMuted} width={1.6} />
      <Label x={980} y={168} size={17} color={palette.textMuted}>
        {'the caller polls or subscribes'}
      </Label>
      <Label x={980} y={194} size={17} color={palette.textMuted}>
        {'\u2014 it does not hold a connection'}
      </Label>

      {/* The three bounds over one run. */}
      {BOUNDS.map((b, i) => {
        const y = 288 + i * 96;
        const lit = i === 0 ? 0.5 + 0.5 * bound : i === 1 ? 0.45 + 0.55 * split : 0.45 + 0.55 * deadline;
        return (
          <g key={b.label} opacity={lit}>
            <Label x={CONTENT.left} y={y + 16} size={20} anchor="start" weight={650} color={palette[b.tone]}>
              {b.label}
            </Label>
            <rect x={CONTENT.left + 240} y={y} width={420} height={32} rx={8} fill={palette.surfaceAlt} />
            <rect
              x={CONTENT.left + 240}
              y={y}
              width={420 * b.fill}
              height={32}
              rx={8}
              fill={withAlpha(palette[b.tone], 0.8)}
            />
            <text
              x={CONTENT.left + 450}
              y={y + 22}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {b.value}
            </text>
            <Label x={CONTENT.left + 688} y={y + 16} size={17} anchor="start" color={palette.textMuted}>
              {`catches ${b.catches}`}
            </Label>
          </g>
        );
      })}

      <rect
        x={CONTENT.left}
        y={530}
        width={CONTENT.right - CONTENT.left}
        height={52}
        rx={10}
        fill={withAlpha(palette.accent, 0.1)}
        stroke={palette.accent}
        strokeWidth={1.4}
        opacity={0.4 + 0.6 * deadline}
      />
      <Label x={CONTENT.centreX} y={560} size={19} color={palette.text} opacity={0.4 + 0.6 * deadline}>
        {'At every bound, return what was done and what was not \u2014 never a bare error.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const STEPS = ['read the ticket', 'look up the account', 'check the policy', 'draft the reply', 'send it'];

function ResumeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const RESUME = 6.5;
  const resume = beat(frame, RESUME, 0.4, 18);
  const saved = interpolate(frame, [16, 90], [0, 3]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The transcript is the state, saved after every step'}
      </Label>

      {STEPS.map((step, i) => {
        const done = i < 3;
        const isSaved = saved > i;
        return (
          <g key={step}>
            <rect
              x={CONTENT.left}
              y={130 + i * 56 + (i >= 3 ? 28 : 0)}
              width={520}
              height={44}
              rx={8}
              fill={done ? withAlpha(palette.compute, 0.28) : 'none'}
              stroke={done ? palette.compute : palette.border}
              strokeWidth={1.3}
              strokeDasharray={done ? undefined : '6 6'}
            />
            <Label x={CONTENT.left + 20} y={152 + i * 56 + (i >= 3 ? 28 : 0)} size={17} anchor="start" color={palette.text}>
              {`step ${i + 1} \u00b7 ${step}`}
            </Label>
            <Label
              x={CONTENT.left + 500}
              y={152 + i * 56 + (i >= 3 ? 28 : 0)}
              size={15}
              anchor="end"
              color={palette.ok}
              opacity={done && isSaved ? 1 : 0}
            >
              {'saved'}
            </Label>
          </g>
        );
      })}
      <Database x={672} y={214} width={126} height={74} label="run state" />
      {[0, 1, 2].map((i) => (
        <Arrow
          key={i}
          from={{ x: 588, y: 152 + i * 56 }}
          to={{ x: 616, y: 200 }}
          color={palette.ok}
          width={1.3}
          opacity={saved > i ? 0.7 : 0.15}
        />
      ))}

      <g opacity={0.45 + 0.55 * resume}>
        <rect
          x={852}
          y={130}
          width={CONTENT.right - 852}
          height={176}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={852 + (CONTENT.right - 852) / 2} y={168} size={21} weight={650} color={palette.ok}>
          {'resume'}
        </Label>
        <Caption
          x={852 + (CONTENT.right - 852) / 2}
          y={204}
          lines={['Continue at step 4,', 'with the three results', 'it already has.']}
          size={17}
          color={palette.text}
          lineHeight={1.6}
        />

        <rect
          x={852}
          y={330}
          width={CONTENT.right - 852}
          height={176}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={852 + (CONTENT.right - 852) / 2} y={368} size={21} weight={650} color={palette.danger}>
          {'retry'}
        </Label>
        <Caption
          x={852 + (CONTENT.right - 852) / 2}
          y={404}
          lines={['Start at step 1 again,', 'and do every side effect', 'a second time.']}
          size={17}
          color={palette.text}
          lineHeight={1.6}
        />
      </g>

      <line
        x1={CONTENT.left + 332}
        y1={306}
        x2={CONTENT.left + 520}
        y2={306}
        stroke={palette.warn}
        strokeWidth={1.8}
        strokeDasharray="7 6"
      />
      <Label x={CONTENT.left + 150} y={306} size={17} color={palette.warn}>
        {'a rolling deploy lands here'}
      </Label>
      <Label x={CONTENT.centreX} y={548} size={19} color={palette.textMuted}>
        {'If the state is not durable enough to resume from, the only recovery you have duplicates side effects.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function SideEffectsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const KEY = 6.5;
  const SAGA = 13.0;

  const key = beat(frame, KEY, 0.4, 18);
  const saga = beat(frame, SAGA, 0.35, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'A generated paragraph twice is noise. A tool call twice is two refunds.'}
      </Label>

      {/* Without a key. */}
      <rect
        x={CONTENT.left}
        y={134}
        width={540}
        height={188}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + 270} y={170} size={20} weight={650} color={palette.danger}>
        {'the step is retried'}
      </Label>
      {[0, 1].map((i) => (
        <g key={i}>
          <rect
            x={CONTENT.left + 40 + i * 260}
            y={196}
            width={220}
            height={92}
            rx={9}
            fill={withAlpha(palette.danger, 0.22)}
            stroke={palette.danger}
            strokeWidth={1.4}
          />
          <Label x={CONTENT.left + 150 + i * 260} y={232} size={18} color={palette.text}>
            {'refund issued'}
          </Label>
          <Label x={CONTENT.left + 150 + i * 260} y={260} size={15} color={palette.textMuted} mono>
            {i === 0 ? 'attempt 1' : 'attempt 2'}
          </Label>
        </g>
      ))}

      {/* With one. */}
      <g opacity={0.45 + 0.55 * key}>
        <rect
          x={660}
          y={134}
          width={CONTENT.right - 660}
          height={188}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={660 + (CONTENT.right - 660) / 2} y={170} size={20} weight={650} color={palette.ok}>
          {'the same step, with a key'}
        </Label>
        <text
          x={660 + (CONTENT.right - 660) / 2}
          y={212}
          textAnchor="middle"
          fontSize={20}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'run-7f31 : step-4'}
        </text>
        <rect
          x={700}
          y={234}
          width={CONTENT.right - 740}
          height={62}
          rx={9}
          fill={withAlpha(palette.ok, 0.2)}
          stroke={palette.ok}
          strokeWidth={1.4}
        />
        <Label x={660 + (CONTENT.right - 660) / 2} y={258} size={17} color={palette.text}>
          {'already seen \u2014 the stored result comes back'}
        </Label>
        <Label x={660 + (CONTENT.right - 660) / 2} y={282} size={16} color={palette.textMuted}>
          {'one refund, however many attempts'}
        </Label>
      </g>

      {/* Unwinding. */}
      <g opacity={0.45 + 0.55 * saga}>
        <Label x={CONTENT.left} y={366} size={20} anchor="start" weight={650} color={palette.warn}>
          {'and when the deadline hits mid-run, it has to be undone backwards'}
        </Label>
        {['message sent', 'room booked', 'invoice raised'].map((step, i) => (
          <g key={step}>
            <rect
              x={CONTENT.left + i * 268}
              y={398}
              width={244}
              height={62}
              rx={9}
              fill={withAlpha(palette.compute, 0.24)}
              stroke={palette.compute}
              strokeWidth={1.3}
            />
            <Label x={CONTENT.left + 122 + i * 268} y={429} size={17} color={palette.text}>
              {step}
            </Label>
            <rect
              x={CONTENT.left + i * 268}
              y={474}
              width={244}
              height={54}
              rx={9}
              fill={withAlpha(palette.warn, 0.2)}
              stroke={palette.warn}
              strokeWidth={1.3}
              strokeDasharray="6 6"
            />
            <Label x={CONTENT.left + 122 + i * 268} y={501} size={16} color={palette.warn}>
              {['send a correction', 'cancel the booking', 'void the invoice'][i] as string}
            </Label>
            <Arrow
              from={{ x: CONTENT.left + 122 + i * 268, y: 460 }}
              to={{ x: CONTENT.left + 122 + i * 268, y: 474 }}
              color={palette.warn}
              width={1.2}
            />
          </g>
        ))}
        <Label x={CONTENT.left + 824} y={440} size={17} anchor="start" color={palette.textMuted}>
          {'the model chose'}
        </Label>
        <Label x={CONTENT.left + 824} y={464} size={17} anchor="start" color={palette.textMuted}>
          {'this order, so each'}
        </Label>
        <Label x={CONTENT.left + 824} y={488} size={17} anchor="start" color={palette.textMuted}>
          {'tool declares its own'}
        </Label>
        <Label x={CONTENT.left + 824} y={512} size={17} anchor="start" color={palette.textMuted}>
          {'compensating action'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ApprovalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WRONG = 6.0;
  const wrong = beat(frame, WRONG, 0.4, 18);

  const STATES = [
    { label: 'running', tone: palette.compute },
    { label: 'awaiting approval', tone: palette.accent },
    { label: 'running', tone: palette.compute },
    { label: 'done', tone: palette.ok },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Waiting for a person is a state the run holds'}
      </Label>

      {STATES.map((state, i) => {
        const x = CONTENT.left + i * 290;
        const wide = i === 1;
        return (
          <g key={`${state.label}-${i}`}>
            <rect
              x={x}
              y={150}
              width={248}
              height={76}
              rx={wide ? 12 : 9}
              fill={withAlpha(state.tone, wide ? 0.3 : 0.22)}
              stroke={state.tone}
              strokeWidth={wide ? 2.2 : 1.4}
            />
            <Label x={x + 124} y={188} size={wide ? 20 : 18} weight={wide ? 650 : 500} color={palette.text}>
              {state.label}
            </Label>
            {i < 3 ? (
              <Arrow from={{ x: x + 248, y: 188 }} to={{ x: x + 286, y: 188 }} color={palette.textMuted} width={1.6} />
            ) : null}
          </g>
        );
      })}

      <line
        x1={CONTENT.left + 414}
        y1={226}
        x2={CONTENT.left + 414}
        y2={254}
        stroke={palette.accent}
        strokeWidth={1.4}
      />
      {[
        { label: 'persisted', note: 'it survives a restart' },
        { label: 'owned', note: 'a named person is asked' },
        { label: 'timed', note: 'and a defined default if nobody answers' },
      ].map((prop, i) => (
        <g key={prop.label}>
          <rect
            x={CONTENT.left + 290}
            y={254 + i * 62}
            width={248}
            height={52}
            rx={8}
            fill={palette.surface}
            stroke={palette.accent}
            strokeWidth={1.3}
          />
          <Label x={CONTENT.left + 414} y={280 + i * 62} size={18} color={palette.accent}>
            {prop.label}
          </Label>
          <Label x={CONTENT.left + 556} y={280 + i * 62} size={17} anchor="start" color={palette.textMuted}>
            {prop.note}
          </Label>
        </g>
      ))}

      <g opacity={0.45 + 0.55 * wrong}>
        <rect
          x={CONTENT.left}
          y={458}
          width={CONTENT.right - CONTENT.left}
          height={104}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={494} size={20} weight={650} color={palette.danger}>
          {'Build it as an exception instead, and the run dies waiting'
          }
        </Label>
        <Label x={CONTENT.centreX} y={528} size={18} color={palette.text}>
          {'Built as a state, approval costs almost nothing and hands you the audit trail.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Three questions for any agent'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={['What bounds the loop, what survives a restart,', 'and which calls can safely happen twice.']}
        size={31}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function AgenticSystems() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="loop">
        <LoopScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="bounds">
        <BoundsScene />
      </Scene>

      <Scene from={48} durationInSeconds={13} name="resume">
        <ResumeScene />
      </Scene>

      <Scene from={61} durationInSeconds={19} name="side-effects">
        <SideEffectsScene />
      </Scene>

      <Scene from={80} durationInSeconds={12} name="approval">
        <ApprovalScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
