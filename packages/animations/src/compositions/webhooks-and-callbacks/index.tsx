import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  clamp01,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Webhooks and Outbound Integration';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* -------------------------------------------------------------------------
 * Scene 1 — the fleet you do not control.
 * ---------------------------------------------------------------------- */

interface Receiver {
  name: string;
  symptom: string;
  remedy: string;
  cue: number;
}

const RECEIVERS: readonly Receiver[] = [
  {
    name: 'a laptop behind a tunnel',
    symptom: 'reachable on weekdays only',
    remedy: 'give up after a day, then disable the endpoint',
    cue: 7.5,
  },
  {
    name: 'answers in 40 seconds',
    symptom: 'holds a delivery worker',
    remedy: 'time out at ten, and isolate per endpoint',
    cue: 7.5,
  },
  {
    name: 'returns 200, does nothing',
    symptom: 'indistinguishable from healthy',
    remedy: 'you cannot detect this; it is theirs',
    cue: 11.0,
  },
];

const CARD_W = 460;
const CARD_H = 120;
const CARD_GAP = 28;
const CARD_X = 720;

function FleetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const top = stackTop(RECEIVERS.length, CARD_H, CARD_GAP);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={74} size={FONT.heading} color={palette.textMuted}>
        Your service is now a client of 9,000 servers
      </Label>

      <Server x={180} y={CONTENT.centreY} width={150} height={92} label="your service" />
      <Caption
        x={180}
        y={CONTENT.centreY + 86}
        lines={['the event is written', 'in the same transaction', 'as the thing it describes']}
        size={14}
      />

      <Arrow
        from={{ x: 258, y: CONTENT.centreY }}
        to={{ x: 400, y: CONTENT.centreY }}
        color={palette.queue}
        width={2.2}
      />
      <Queue
        x={482}
        y={CONTENT.centreY}
        width={164}
        height={70}
        filled={3}
        slots={5}
        label="delivery queue"
        color={palette.queue}
      />
      <Caption
        x={482}
        y={CONTENT.centreY + 74}
        lines={['a background job,', 'never the caller’s request']}
        size={14}
      />

      {RECEIVERS.map((receiver, i) => {
        const y = top + i * (CARD_H + CARD_GAP);
        const emphasis = heldEmphasis(frame, receiver.cue * FPS);
        return (
          <g key={receiver.name} opacity={emphasis}>
            <Arrow
              from={{ x: 566, y: CONTENT.centreY }}
              to={{ x: CARD_X - 10, y: y + CARD_H / 2 }}
              color={palette.queue}
              width={1.8}
              opacity={0.8}
            />
            <rect
              x={CARD_X}
              y={y}
              width={CARD_W}
              height={CARD_H}
              rx={10}
              fill={palette.surface}
              stroke={emphasis > 0.9 ? palette.edge : palette.border}
              strokeWidth={2}
            />
            <Client
              x={CARD_X + 54}
              y={y + CARD_H / 2 - 6}
              width={64}
              height={40}
              color={palette.edge}
            />
            {/* 18px from x=712 inside a 460px card: 38 characters. */}
            <Label
              x={CARD_X + 110}
              y={y + 34}
              size={18}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {receiver.name}
            </Label>
            <Label x={CARD_X + 110} y={y + 62} size={15} color={palette.textMuted} anchor="start">
              {receiver.symptom}
            </Label>
            <Label x={CARD_X + 110} y={y + 94} size={15} color={palette.ok} anchor="start">
              {receiver.remedy}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 2 — the retry ladder, and the duplicate it produces.
 *
 * One `<Scene>`: the ladder is the same object at every beat, and the last
 * beat changes one row of it rather than replacing the picture. The vertical
 * gap between rows is the backoff.
 * ---------------------------------------------------------------------- */

interface Attempt {
  delay: string;
  y: number;
  /** How far the request got. */
  reach: number;
  verdict: string;
  tone: 'danger' | 'warn' | 'ok';
  /** Whether a response came back, and how far it got. */
  ackReach: number;
  cue: number;
}

const ATTEMPTS: readonly Attempt[] = [
  {
    delay: '+0 s',
    y: 168,
    reach: 0.55,
    verdict: 'connection refused',
    tone: 'danger',
    ackReach: 0,
    cue: 0,
  },
  {
    delay: '+5 s',
    y: 250,
    reach: 1,
    verdict: '500 from the receiver',
    tone: 'danger',
    ackReach: 1,
    cue: 0,
  },
  {
    delay: '+25 s',
    y: 350,
    reach: 1,
    verdict: 'applied, ack lost',
    tone: 'warn',
    ackReach: 0.5,
    cue: 6.5,
  },
  {
    delay: '+2 min',
    y: 486,
    reach: 1,
    verdict: 'applied twice',
    tone: 'danger',
    ackReach: 1,
    cue: 13.0,
  },
];

const SENDER_X = 330;
const RECEIVER_X = 940;
const EVENT_ID_AT = 20.5;

function RetryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const withId = seconds >= EVENT_ID_AT;
  const idRamp = progress(seconds, EVENT_ID_AT, 0.9, easeOutCubic);

  /* The readout says what is true at this beat. Before the fourth attempt the
     event has been applied once, and saying "twice" early gives away a beat
     the scene has not reached. */
  const duplicated = seconds >= 13 && !withId;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={70} size={FONT.heading} color={palette.textMuted}>
        {withId
          ? 'The same four attempts, carrying one event id'
          : 'Exponential backoff, with jitter'}
      </Label>

      <Server
        x={SENDER_X}
        y={104}
        width={150}
        height={46}
        label="your worker"
        color={palette.compute}
      />
      <Client
        x={RECEIVER_X}
        y={104}
        width={150}
        height={46}
        label="the receiver"
        color={palette.edge}
      />

      {[SENDER_X, RECEIVER_X].map((x) => (
        <line key={x} x1={x} y1={150} x2={x} y2={530} stroke={palette.border} strokeWidth={1.5} />
      ))}

      {ATTEMPTS.map((attempt, i) => {
        const emphasis = heldEmphasis(frame, attempt.cue * FPS);
        const suppressed = withId && i === ATTEMPTS.length - 1;
        const tone = suppressed
          ? palette.ok
          : attempt.tone === 'danger'
            ? palette.danger
            : attempt.tone === 'warn'
              ? palette.warn
              : palette.ok;
        const verdict = suppressed ? 'duplicate discarded' : attempt.verdict;

        return (
          <g key={attempt.delay} opacity={emphasis}>
            <Label x={238} y={attempt.y + 8} size={16} color={palette.textMuted} anchor="end" mono>
              {attempt.delay}
            </Label>
            <Arrow
              from={{ x: SENDER_X, y: attempt.y }}
              to={{ x: RECEIVER_X, y: attempt.y + 18 }}
              progress={attempt.reach}
              color={tone}
              width={2.2}
            />
            {attempt.ackReach > 0 ? (
              <Arrow
                from={{ x: RECEIVER_X, y: attempt.y + 18 }}
                to={{ x: SENDER_X, y: attempt.y + 38 }}
                progress={attempt.ackReach}
                color={attempt.ackReach < 1 ? palette.warn : palette.textMuted}
                width={1.8}
              />
            ) : null}
            {/* Mono 14px: the id tag rides the request line, 26 characters. */}
            <Label
              x={(SENDER_X + RECEIVER_X) / 2}
              y={attempt.y - 4}
              size={14}
              color={withId ? palette.accent : palette.textMuted}
              mono
              opacity={1}
            >
              {withId ? 'POST  id=evt_8831' : 'POST /hooks/orders'}
            </Label>
            <Label x={RECEIVER_X + 46} y={attempt.y + 18} size={15} color={tone} anchor="start">
              {verdict}
            </Label>
          </g>
        );
      })}

      {/* What the receiver ended up with. */}
      <g>
        <text
          x={CONTENT.centreX}
          y={CONTENT.bottom - 14}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill={duplicated ? palette.danger : palette.ok}
          style={{ fontFamily: MONO_STACK }}
          opacity={0.45 + 0.55 * (withId ? idRamp : 1)}
        >
          {duplicated ? 'applied twice' : 'applied once'}
        </text>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 3 — signing.
 * ---------------------------------------------------------------------- */

const REQUEST_LINES = [
  'POST /hooks/orders',
  'X-Signature: t=1740914652,v1=5d2e…c81f',
  'X-Event-Id:  evt_8831',
  '',
  '{"type":"order.paid","id":"evt_8831",',
  ' "version":3,"order":"ord_41"}',
];

const SIGNING_RULES: readonly { rule: string; why: string }[] = [
  { rule: 'Sign the raw bytes', why: 'a reparsed body fails on key order' },
  { rule: 'Sign the timestamp too', why: 'so a captured request cannot be replayed' },
  { rule: 'Compare in constant time', why: 'a naive compare leaks the prefix' },
  { rule: 'Allow two secrets at once', why: 'so rotation has no broken window' },
];

const RULE_H = 74;
const RULE_GAP = 14;

function SigningScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const rulesCue = 6.5 * FPS;
  const rulesEmphasis = heldEmphasis(frame, rulesCue);
  const top = stackTop(SIGNING_RULES.length, RULE_H, RULE_GAP) + 16;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={74} size={23} weight={700} color={palette.text}>
        A signature says it is you. It does not say they may have it.
      </Label>

      <rect
        x={100}
        y={top - 8}
        width={520}
        height={224}
        rx={10}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={2}
      />
      {/* Mono 15px from x=124 inside a 520px box: 54 characters. */}
      {REQUEST_LINES.map((line, i) => (
        <Label
          key={`${line}-${i}`}
          x={124}
          y={top + 26 + i * 28}
          size={15}
          color={i === 1 ? palette.accent : palette.text}
          anchor="start"
          mono
        >
          {line}
        </Label>
      ))}

      <rect
        x={100}
        y={top + 240}
        width={520}
        height={76}
        rx={10}
        fill={withAlpha(palette.ok, 0.12)}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={124} y={top + 272} size={15} color={palette.ok} anchor="start" mono>
        hmac(secret, t + raw_body)
      </Label>
      <Label x={124} y={top + 298} size={14} color={palette.textMuted} anchor="start">
        the receiver recomputes this and compares
      </Label>

      {SIGNING_RULES.map((item, i) => {
        const y = top + i * (RULE_H + RULE_GAP);
        return (
          <g key={item.rule} opacity={rulesEmphasis}>
            <rect
              x={680}
              y={y}
              width={496}
              height={RULE_H}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.6}
            />
            {/* 18px from x=706 inside a 496px box: 46 characters. */}
            <Label x={706} y={y + 28} size={18} weight={600} color={palette.text} anchor="start">
              {item.rule}
            </Label>
            <Label x={706} y={y + 54} size={14} color={palette.textMuted} anchor="start">
              {item.why}
            </Label>
          </g>
        );
      })}

      <rect
        x={100}
        y={CONTENT.bottom - 84}
        width={1076}
        height={68}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <Label
        x={CONTENT.centreX}
        y={CONTENT.bottom - 58}
        size={18}
        weight={600}
        color={palette.text}
      >
        A valid signature proves who sent it, and nothing else
      </Label>
      <Label x={CONTENT.centreX} y={CONTENT.bottom - 32} size={15} color={palette.textMuted}>
        the receiver still has to check the event is about an account they own
      </Label>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 4 — order is not something you can promise.
 * ---------------------------------------------------------------------- */

interface Arrival {
  event: string;
  version: number;
  verdict: string;
  applied: boolean;
}

const ARRIVALS: readonly Arrival[] = [
  { event: 'subscription.updated', version: 3, verdict: 'apply; 3 is newer than 0', applied: true },
  { event: 'subscription.created', version: 1, verdict: 'drop; 1 is older than 3', applied: false },
  { event: 'subscription.updated', version: 2, verdict: 'drop; 2 is older than 3', applied: false },
];

const ARRIVAL_W = 330;
const ARRIVAL_GAP = 40;

function OrderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const verdictCue = 6.5 * FPS;
  const verdictEmphasis = heldEmphasis(frame, verdictCue);
  const left = CONTENT.centreX - (3 * ARRIVAL_W + 2 * ARRIVAL_GAP) / 2;
  const top = CONTENT.centreY - 190;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={78} size={23} weight={700} color={palette.text}>
        They arrive in this order. Nothing is wrong.
      </Label>

      {ARRIVALS.map((arrival, i) => {
        const x = left + i * (ARRIVAL_W + ARRIVAL_GAP);
        const tone = arrival.applied ? palette.ok : palette.textMuted;
        return (
          <g key={`${arrival.event}-${arrival.version}`}>
            <rect
              x={x}
              y={top}
              width={ARRIVAL_W}
              height={240}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.8}
            />
            <Label x={x + ARRIVAL_W / 2} y={top + 34} size={13} color={palette.textMuted}>
              {`arrival ${i + 1}`}
            </Label>
            {/* Mono 16px inside a 330px card: 20 characters is the ceiling, and
                "subscription.updated" is exactly 20. */}
            <Label x={x + ARRIVAL_W / 2} y={top + 86} size={16} color={palette.text} mono>
              {arrival.event}
            </Label>
            <text
              x={x + ARRIVAL_W / 2}
              y={top + 168}
              textAnchor="middle"
              fontSize={38}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {`v${arrival.version}`}
            </text>
            <g opacity={verdictEmphasis}>
              <line
                x1={x + 30}
                y1={top + 194}
                x2={x + ARRIVAL_W - 30}
                y2={top + 194}
                stroke={palette.border}
                strokeWidth={1}
              />
              <Label x={x + ARRIVAL_W / 2} y={top + 218} size={15} color={tone}>
                {arrival.verdict}
              </Label>
            </g>
            {i < ARRIVALS.length - 1 ? (
              <Arrow
                from={{ x: x + ARRIVAL_W + 6, y: top + 120 }}
                to={{ x: x + ARRIVAL_W + ARRIVAL_GAP - 6, y: top + 120 }}
                color={palette.border}
                width={1.8}
              />
            ) : null}
          </g>
        );
      })}

      <g opacity={verdictEmphasis}>
        <rect
          x={CONTENT.centreX - 330}
          y={top + 292}
          width={660}
          height={100}
          rx={10}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.centreX} y={top + 324} size={18} weight={600} color={palette.ok}>
          The receiver holds a version per subject
        </Label>
        <Label x={CONTENT.centreX} y={top + 352} size={15} color={palette.textMuted} mono>
          sub_41 -&gt; v3
        </Label>
        <Label x={CONTENT.centreX} y={top + 376} size={15} color={palette.textMuted}>
          and ignores anything not newer than what it holds
        </Label>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 5 — push the hint, pull the record.
 * ---------------------------------------------------------------------- */

const CHANNELS: readonly {
  title: string;
  mode: string;
  fits: string[];
  /** Kept separate from `fits` so a cost is never read as a merit. */
  cost: string;
  kind: 'edge' | 'queue';
}[] = [
  {
    title: 'Webhook',
    mode: 'you push',
    fits: ['low latency', 'no polling traffic'],
    cost: 'you run a delivery fleet',
    kind: 'edge',
  },
  {
    title: 'Change feed',
    mode: 'they pull',
    fits: ['no inbound endpoint needed', 'they choose the rate, and replay'],
    cost: 'latency, and polling traffic',
    kind: 'queue',
  },
];

function ChannelScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const bothCue = 6.5 * FPS;
  const bothEmphasis = heldEmphasis(frame, bothCue);
  const top = CONTENT.centreY - 182;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={80} size={23} weight={700} color={palette.text}>
        Two ways to tell them something changed
      </Label>

      {CHANNELS.map((channel, i) => {
        const x = 110 + i * 560;
        const accent = palette[channel.kind];
        return (
          <g key={channel.title}>
            <rect
              x={x}
              y={top}
              width={500}
              height={272}
              rx={12}
              fill={palette.surface}
              stroke={accent}
              strokeWidth={2}
            />
            <Label x={x + 30} y={top + 44} size={26} weight={700} color={accent} anchor="start">
              {channel.title}
            </Label>
            <Label x={x + 470} y={top + 44} size={16} color={palette.textMuted} anchor="end">
              {channel.mode}
            </Label>
            {channel.fits.map((fit, j) => (
              <g key={fit}>
                <circle cx={x + 40} cy={top + 96 + j * 52} r={5} fill={accent} />
                {/* 17px from x=62 inside a 500px card: 48 characters. */}
                <Label
                  x={x + 62}
                  y={top + 96 + j * 52}
                  size={17}
                  color={palette.text}
                  anchor="start"
                >
                  {fit}
                </Label>
              </g>
            ))}
            <line
              x1={x + 30}
              y1={top + 192}
              x2={x + 470}
              y2={top + 192}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 30} y={top + 218} size={14} color={palette.textMuted} anchor="start">
              and it costs you
            </Label>
            {/* 17px from x+30 inside a 500px card: 48 characters. */}
            <Label x={x + 30} y={top + 246} size={17} color={palette.warn} anchor="start">
              {channel.cost}
            </Label>
          </g>
        );
      })}

      <g opacity={bothEmphasis}>
        <Arrow
          from={{ x: 616, y: top + 136 }}
          to={{ x: 664, y: top + 136 }}
          color={palette.textMuted}
          width={2}
          bidirectional
        />
        <rect
          x={CONTENT.centreX - 400}
          y={top + 310}
          width={800}
          height={90}
          rx={12}
          fill={withAlpha(palette.accent, 0.12)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={top + 346} size={22} weight={700} color={palette.accent}>
          Offer both, and say which is authoritative
        </Label>
        <Label x={CONTENT.centreX} y={top + 376} size={16} color={palette.textMuted}>
          the webhook is the hint; the feed is the record you reconcile against
        </Label>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 6 — the question to carry out.
 * ---------------------------------------------------------------------- */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={clamp01(opacity)} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          Ask of every event you send
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={310}
          lines={['What does a receiver do with this', 'twice, out of order, a day late?']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={412}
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

export default function WebhooksAndCallbacks() {
  return (
    <LessonVideo title={title} eyebrow="API Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-fleet">
        <FleetScene />
      </Scene>

      <Scene from={22} durationInSeconds={27} name="retries">
        <RetryScene />
      </Scene>

      <Scene from={49} durationInSeconds={13} name="signing">
        <SigningScene />
      </Scene>

      <Scene from={62} durationInSeconds={13.5} name="ordering">
        <OrderScene />
      </Scene>

      <Scene from={75.5} durationInSeconds={13} name="push-and-pull">
        <ChannelScene />
      </Scene>

      <Scene from={88.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
