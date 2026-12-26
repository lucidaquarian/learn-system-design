import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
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

export const title = 'Take Payments Multi-Region';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const payBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const payActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

function PayBand({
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
      {/* 24 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 26}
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
 * Three buckets. The markets strip and all three columns are complete at
 * frame 0; the beats move a focus ring across the columns.
 */
const MARKETS = [
  { key: 'eu', name: 'Frankfurt', rule: 'instrument data stays in-country' },
  { key: 'us', name: 'Virginia', rule: 'no residency rule' },
  { key: 'sg', name: 'Singapore', rule: 'instrument data stays in-country' },
] as const;

const BUCKETS = [
  {
    key: 'regional',
    title: 'Stays in one country',
    items: ['Card numbers', 'Bank account details', 'Covered personal data', 'The vault itself'],
    foot: 'Referred to elsewhere by a token',
    tone: 'edge' as const,
    at: 11.6,
  },
  {
    key: 'single',
    title: 'Exactly one writer',
    items: ['Balances', 'Holds and reservations', 'Idempotency keys', 'In-flight saga state'],
    foot: 'Disagree for 30s and money is wrong',
    tone: 'danger' as const,
    at: 17.6,
  },
  {
    key: 'lag',
    title: 'May disagree for a while',
    items: ['Merchant configuration', 'Fee schedules', 'Fraud model artefacts', 'Reporting'],
    foot: 'Replicate everywhere, tolerate the lag',
    tone: 'ok' as const,
    at: 17.6,
  },
] as const;

const BUCKET_BEATS = [0, 5.6, 11.6, 17.6] as const;

const BUCKET_BAND = [
  {
    readout: 'one region to three',
    note: ['Two of the three markets require payment', 'instrument data to be held in-country.'],
  },
  {
    readout: 'the sorting question',
    note: ['What breaks if two regions disagree about', 'this field for thirty seconds?'],
  },
  {
    readout: 'the vault is regional',
    note: ['The ledger records a token and an amount.', 'The real value never leaves its country.'],
  },
  {
    readout: 'most of it can lag',
    note: ['Most of the system is in the third column,', 'and most of the engineering is in the second.'],
  },
] as const;

/** Baseline for the market strip's labels. */
const marketLabelY = 146;

function BucketScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = payActive(seconds, BUCKET_BEATS);
  const band = BUCKET_BAND[index] as (typeof BUCKET_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Sort every field before choosing a topology'}
      </Label>

      {/* ---- the three markets, present from frame 0 ---- */}
      <rect
        x={CONTENT.left}
        y={100}
        width={CONTENT.right - CONTENT.left}
        height={80}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {MARKETS.map((market, i) => {
        const x = CONTENT.left + 16 + i * 376;
        const regional = market.rule.startsWith('instrument');
        return (
          <g key={market.key}>
            <rect
              x={x}
              y={112}
              width={360}
              height={56}
              rx={8}
              fill={palette.surface}
              stroke={regional ? palette.edge : palette.border}
              strokeWidth={regional ? 1.8 : 1.4}
            />
            {/* 11 characters at 19px, then the rule at 14px beside it. */}
            <Label x={x + 18} y={marketLabelY} size={19} weight={650} color={palette.text} anchor="start">
              {market.name}
            </Label>
            <Label
              x={x + 342}
              y={marketLabelY}
              size={14}
              color={regional ? palette.edge : palette.textMuted}
              anchor="end"
            >
              {regional ? 'in-country' : 'no residency rule'}
            </Label>
          </g>
        );
      })}

      {BUCKETS.map((bucket, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          bucket.tone === 'edge'
            ? palette.edge
            : bucket.tone === 'danger'
              ? palette.danger
              : palette.ok;
        const ringed =
          (index === 2 && i === 0) || (index === 3 && i > 0)
            ? progress(frame, bucket.at * FPS, 14, easeInOut)
            : 0;
        return (
          <g key={bucket.key}>
            <rect
              x={x}
              y={204}
              width={w}
              height={302}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={199}
              width={w + 10}
              height={312}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ringed * 0.9}
            />
            <rect x={x} y={204} width={w} height={4} rx={2} fill={tone} />
            {/* 26 characters at 21px is the ceiling across this column. */}
            <Label x={x + 22} y={246} size={21} weight={700} color={tone} anchor="start">
              {bucket.title}
            </Label>
            {bucket.items.map((item, r) => (
              <g key={item}>
                <rect x={x + 22} y={268 + r * 42} width={6} height={6} rx={3} fill={tone} />
                <Label x={x + 40} y={274 + r * 42} size={17} color={palette.text} anchor="start">
                  {item}
                </Label>
              </g>
            ))}
            <line
              x1={x + 22}
              y1={448}
              x2={x + w - 22}
              y2={448}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 22} y={480} size={15} color={palette.textMuted} anchor="start">
              {bucket.foot}
            </Label>
          </g>
        );
      })}

      <PayBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}


/* ------------------------------------------------------------------ scene 2
 * One picture across four beats: two regions, one account, and the check each
 * of them passes alone. Both regions, the account and all four answer cards
 * exist at frame 0; the beats change the balance and move the emphasis. One
 * <Scene>, because splitting it would rebuild the arithmetic under the viewer.
 */
const ANSWERS = [
  {
    key: 'lww',
    name: 'Last write wins',
    note: ['Picks a winner and throws away', 'a payment that really happened.'],
    verdict: 'Loses money',
    at: 11.6,
    tone: 'danger' as const,
  },
  {
    key: 'crdt',
    name: 'Merge counter',
    note: ['Merges concurrent additions safely.', 'Cannot check "if the balance allows".'],
    verdict: 'Wrong operation',
    at: 11.6,
    tone: 'danger' as const,
  },
  {
    key: 'xa',
    name: 'Cross-region transaction',
    note: ['Correct, and puts a coordinator', 'on the path of every payment.'],
    verdict: 'Correct, unaffordable',
    at: 11.6,
    tone: 'warn' as const,
  },
  {
    key: 'home',
    name: 'One home per account',
    note: ['Writes run where the account lives.', 'Presented elsewhere, it is forwarded.'],
    verdict: 'The answer',
    at: 17.6,
    tone: 'ok' as const,
  },
] as const;

const SPLIT_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SPLIT_BAND = [
  {
    readout: 'balance 100',
    note: ['Two withdrawals of eighty, in the same second,', 'arriving on two different continents.'],
    tone: 'accent' as const,
  },
  {
    readout: 'balance \u221260',
    note: ['Both checks were correct against what each', 'region could see. No node saw this state.'],
    tone: 'danger' as const,
  },
  {
    readout: 'the usual rescues',
    note: ['The operation is not "add". It is "add if the', 'balance would stay above zero".'],
    tone: 'warn' as const,
  },
  {
    readout: 'one writer, forwarded',
    note: ['A cross-region round trip on some payments', 'is the price of the guarantee.'],
    tone: 'ok' as const,
  },
] as const;

function SplitBrainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = payActive(seconds, SPLIT_BEATS);
  const band = SPLIT_BAND[index] as (typeof SPLIT_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const committed = seconds >= 5.6;
  const balance = committed ? '\u221260' : '100';

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Both regions pass a check neither could pass alone'}
      </Label>

      {/* ---- the two regions and the one account ---- */}
      {[
        { key: 'fra', x: 64, name: 'Frankfurt', reads: 'reads 100', check: 'checks 80 \u2264 100' },
        { key: 'iad', x: 836, name: 'Virginia', reads: 'reads 100', check: 'checks 80 \u2264 100' },
      ].map((region) => (
        <g key={region.key}>
          <rect
            x={region.x}
            y={108}
            width={380}
            height={176}
            rx={12}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.4}
          />
          <Label x={region.x + 22} y={146} size={20} weight={700} color={palette.text} anchor="start">
            {region.name}
          </Label>
          <Server
            x={region.x + 300}
            y={150}
            width={132}
            height={54}
            label="Ledger write"
            color={palette.compute}
          />
          <text
            x={region.x + 22}
            y={186}
            fontSize={16}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {region.reads}
          </text>
          <text
            x={region.x + 22}
            y={212}
            fontSize={16}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {region.check}
          </text>
          <text
            x={region.x + 22}
            y={244}
            fontSize={17}
            fontWeight={700}
            fill={committed ? palette.danger : palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {committed ? 'committed \u221280' : 'about to commit'}
          </text>
        </g>
      ))}

      <rect
        x={476}
        y={108}
        width={328}
        height={176}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={committed ? palette.danger : palette.border}
        strokeWidth={committed ? 2.2 : 1.4}
      />
      <Label x={640} y={142} size={17} color={palette.textMuted}>
        {'Account 8812, balance'}
      </Label>
      <text
        x={640}
        y={214}
        fontSize={56}
        fontWeight={700}
        textAnchor="middle"
        fill={committed ? palette.danger : palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {balance}
      </text>
      <Label x={640} y={252} size={15} color={committed ? palette.danger : palette.textMuted}>
        {committed ? 'a state no single node allowed' : 'one account, two writers'}
      </Label>
      <Arrow
        from={{ x: 444, y: 196 }}
        to={{ x: 468, y: 196 }}
        progress={1}
        color={palette.client}
        width={2.2}
      />
      <Arrow
        from={{ x: 836, y: 196 }}
        to={{ x: 812, y: 196 }}
        progress={1}
        color={palette.client}
        width={2.2}
      />

      {ANSWERS.map((answer, i) => {
        const w = 276;
        const x = CONTENT.left + i * (w + 16);
        const tone =
          answer.tone === 'danger'
            ? palette.danger
            : answer.tone === 'warn'
              ? palette.warn
              : palette.ok;
        return (
          <g key={answer.key} opacity={payBeat(frame, answer.at)}>
            <rect
              x={x}
              y={312}
              width={w}
              height={182}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={312} width={w} height={4} rx={2} fill={tone} />
            {/* 24 characters at 18px is the ceiling inside a 276px card. */}
            <Label x={x + 18} y={348} size={18} weight={700} color={palette.text} anchor="start">
              {answer.name}
            </Label>
            <Caption
              x={x + 18}
              y={378}
              lines={[...answer.note]}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
            <rect
              x={x + 18}
              y={440}
              width={w - 36}
              height={38}
              rx={8}
              fill={withAlpha(tone, 0.16)}
              stroke={tone}
              strokeWidth={1.3}
            />
            <Label x={x + w / 2} y={464} size={16} weight={650} color={tone}>
              {answer.verdict}
            </Label>
          </g>
        );
      })}

      <PayBand readout={band.readout} note={band.note} tone={bandTone} top={516} height={76} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The failover unit on the left, the lease on the right, both complete at
 * frame 0. The beats raise one and then the other.
 */
const UNIT_PARTS = [
  { key: 'ledger', label: 'Ledger entries', note: 'the balances themselves' },
  { key: 'keys', label: 'Idempotency keys', note: 'has this request been seen' },
  { key: 'outbox', label: 'Outbox', note: 'events not yet published' },
  { key: 'saga', label: 'Saga state', note: 'payments half-finished' },
] as const;

const FENCE_BEATS = [0, 5.6, 11.6, 17.6] as const;

const FENCE_BAND = [
  {
    readout: 'failover moves home',
    note: ['Two things decide whether that is safe:', 'what moves with it, and who says so.'],
    tone: 'accent' as const,
  },
  {
    readout: 'one unit, or none',
    note: ['Ledger fails over, key store does not, the client', 'retries, and the payment is made twice.'],
    tone: 'danger' as const,
  },
  {
    readout: 'lease, not a timeout',
    note: ['A timeout elects two winners. A consensus group', 'hands the lease to exactly one.'],
    tone: 'ok' as const,
  },
  {
    readout: 'token 41 refused',
    note: ['The old home can be unreachable, convinced,', 'and completely harmless.'],
    tone: 'ok' as const,
  },
] as const;

function FailoverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = payActive(seconds, FENCE_BEATS);
  const band = FENCE_BAND[index] as (typeof FENCE_BAND)[number];
  const bandTone =
    band.tone === 'danger' ? palette.danger : band.tone === 'ok' ? palette.ok : palette.accent;
  const unit = payBeat(frame, 5.6);
  const lease = payBeat(frame, 11.6);
  const refused = payBeat(frame, 17.6, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What moves together, and who says it moved'}
      </Label>

      {/* ---- the failover unit ---- */}
      <g opacity={unit}>
        {/* Dashed, per D-030: which state moves together is a grouping this
            design chose, not an edge it cannot redraw — the same reading
            `boxes-and-arrows` teaches for a failure domain. */}
        <Region
          x={CONTENT.left}
          y={110}
          width={496}
          height={330}
          label="One failover unit"
          color={palette.data}
        />
        {UNIT_PARTS.map((part, i) => (
          <g key={part.key}>
            <rect
              x={92}
              y={166 + i * 66}
              width={440}
              height={54}
              rx={8}
              fill={palette.surface}
              stroke={palette.data}
              strokeWidth={1.5}
            />
            {/* 18 characters at 18px, then the note in the right column. */}
            <Label x={112} y={199 + i * 66} size={18} weight={650} color={palette.text} anchor="start">
              {part.label}
            </Label>
            <Label x={512} y={199 + i * 66} size={15} color={palette.textMuted} anchor="end">
              {part.note}
            </Label>
          </g>
        ))}
        <Label x={312} y={468} size={16} color={palette.data}>
          {'These fail over together, or the retry path is unsafe'}
        </Label>
      </g>

      {/* ---- the lease and the fencing token ---- */}
      <g opacity={lease}>
        <Label x={896} y={138} size={19} weight={650} color={palette.text}>
          {'Who is home for account 8812'}
        </Label>
        <Server
          x={896}
          y={204}
          width={240}
          height={70}
          label="Consensus group"
          sublabel="hands out one lease"
          color={palette.route}
        />
        <Database x={740} y={352} width={126} height={86} label="Frankfurt" />
        <Database x={1052} y={352} width={126} height={86} label="Virginia" />
        <Arrow
          from={{ x: 836, y: 240 }}
          to={{ x: 760, y: 308 }}
          progress={1}
          color={palette.textMuted}
          width={2}
        />
        <Arrow
          from={{ x: 956, y: 240 }}
          to={{ x: 1032, y: 308 }}
          progress={1}
          color={palette.ok}
          width={2.4}
        />
        <text
          x={716}
          y={282}
          fontSize={15}
          textAnchor="end"
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'token 41'}
        </text>
        <text
          x={1076}
          y={282}
          fontSize={15}
          textAnchor="start"
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'token 42'}
        </text>
        <g opacity={refused}>
          <rect
            x={624}
            y={424}
            width={248}
            height={44}
            rx={8}
            fill={withAlpha(palette.danger, 0.16)}
            stroke={palette.danger}
            strokeWidth={1.4}
          />
          <text
            x={748}
            y={452}
            fontSize={15}
            textAnchor="middle"
            fill={palette.danger}
            style={{ fontFamily: MONO_STACK }}
          >
            {'write refused: stale token'}
          </text>
          <rect
            x={928}
            y={424}
            width={248}
            height={44}
            rx={8}
            fill={withAlpha(palette.ok, 0.16)}
            stroke={palette.ok}
            strokeWidth={1.4}
          />
          <text
            x={1052}
            y={452}
            fontSize={15}
            textAnchor="middle"
            fill={palette.ok}
            style={{ fontFamily: MONO_STACK }}
          >
            {'write accepted'}
          </text>
        </g>
      </g>

      <PayBand readout={band.readout} note={band.note} tone={bandTone} top={496} height={88} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Who is paged for what. Both rows exist at frame 0; the ledger row takes the
 * foreground on the second beat.
 */
const REGIONAL_SURFACES = [
  { key: 'fra', region: 'Frankfurt', owner: 'EU payments', items: 'API, vault, local processors' },
  { key: 'iad', region: 'Virginia', owner: 'US payments', items: 'API, fraud, local processors' },
  { key: 'sin', region: 'Singapore', owner: 'APAC payments', items: 'API, vault, local processors' },
] as const;

const LEDGER_RULES = [
  {
    key: 'authority',
    title: 'Only the ledger team may fail over',
    note: 'A failover is a decision about correctness, taken by whoever knows what is in flight.',
  },
  {
    key: 'escalation',
    title: 'A written path to reach them at 03:00',
    note: 'With a target response time, or the regional teams will improvise one.',
  },
  {
    key: 'size',
    title: 'The smallest rota that can hold it',
    note: 'Fifteen people across three continents sounds resilient and means nobody has done this twice.',
  },
] as const;

function OnCallScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ledger = payBeat(frame, 5.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Who is paged, and who may decide'}
      </Label>

      {REGIONAL_SURFACES.map((surface, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={surface.key}>
            <rect
              x={x}
              y={104}
              width={w}
              height={128}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={104} width={w} height={4} rx={2} fill={palette.client} />
            <Label x={x + 22} y={142} size={20} weight={700} color={palette.text} anchor="start">
              {surface.region}
            </Label>
            <Label x={x + w - 22} y={142} size={15} color={palette.client} anchor="end">
              {'local hours'}
            </Label>
            <Label x={x + 22} y={174} size={16} color={palette.textMuted} anchor="start">
              {surface.items}
            </Label>
            <Label x={x + 22} y={206} size={16} weight={650} color={palette.compute} anchor="start">
              {surface.owner}
            </Label>
          </g>
        );
      })}

      <g opacity={ledger}>
        <rect
          x={CONTENT.left}
          y={254}
          width={CONTENT.right - CONTENT.left}
          height={104}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.left + 24} y={292} size={22} weight={700} color={palette.text} anchor="start">
          {'The ledger: one system, one design, one owning team'}
        </Label>
        <Label x={CONTENT.left + 24} y={328} size={17} color={palette.textMuted} anchor="start">
          {'Follows the sun or carries nights \u2014 but it is never split by region.'}
        </Label>
        <Label x={CONTENT.right - 24} y={310} size={18} weight={650} color={palette.danger} anchor="end">
          {'Ledger team'}
        </Label>

        {LEDGER_RULES.map((rule, i) => {
          const w = 374;
          const x = CONTENT.left + i * (w + 15);
          return (
            <g key={rule.key}>
              <rect
                x={x}
                y={382}
                width={w}
                height={132}
                rx={12}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              {/* 34 characters at 18px is the ceiling across this card. */}
              <Label x={x + 20} y={416} size={18} weight={650} color={palette.text} anchor="start">
                {rule.title}
              </Label>
              <Caption
                x={x + 20}
                y={444}
                lines={splitRule(rule.note)}
                size={15}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>

      <PayBand
        readout={seconds < 5.6 ? 'regional, containable' : 'global, not splittable'}
        note={
          seconds < 5.6
            ? ['These failures stay inside one region,', 'so they can be owned inside one region.']
            : ['One invariant set cannot have three owners,', 'and a failover is a correctness decision.']
        }
        tone={seconds < 5.6 ? palette.client : palette.danger}
        top={534}
        height={62}
      />
    </Stage>
  );
}

/** SVG does not wrap, so a note is split on word boundaries near 44 characters. */
function splitRule(note: string): string[] {
  const words = note.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 44) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={232} size={FONT.heading} color={palette.textMuted}>
        {'Before the second region is provisioned'}
      </Label>
      <Label x={CONTENT.centreX} y={300} size={38} weight={650} color={palette.text}>
        {'What has exactly one writer?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={[
          'Then: what proves two regions can never both think they own it,',
          'and who is allowed to say that it has moved?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={432}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function MultiRegionPayments() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="buckets">
        <BucketScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="split-brain">
        <SplitBrainScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={22} name="failover">
        <FailoverScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="on-call">
        <OnCallScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={8.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
