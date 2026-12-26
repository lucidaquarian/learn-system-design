import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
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

export const title = 'Design an LLM Gateway';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

function CriticalPathScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const GATEWAY = 6.1;
  const EXCLUDE = 12.6;

  const gateway = beat(frame, GATEWAY, 0.45, 18);
  const exclude = beat(frame, EXCLUDE, 0.35, 20);

  const TEAM_X = 150;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'In front of every feature in the company'}
      </Label>

      {Array.from({ length: 7 }, (_, i) => (
        <rect
          key={i}
          x={TEAM_X - 56}
          y={138 + i * 46}
          width={112}
          height={34}
          rx={6}
          fill={withAlpha(palette.client, 0.45)}
          stroke={palette.client}
          strokeWidth={1.2}
        />
      ))}
      <Label x={TEAM_X} y={120} size={16} color={palette.client}>
        {'fourteen teams'}
      </Label>
      {Array.from({ length: 7 }, (_, i) => (
        <Arrow
          key={i}
          from={{ x: TEAM_X + 56, y: 155 + i * 46 }}
          to={{ x: 352, y: 304 }}
          color={palette.border}
          width={1.1}
          opacity={0.6}
        />
      ))}

      <g opacity={0.55 + 0.45 * gateway}>
        <LoadBalancer x={440} y={304} width={176} height={116} label="the gateway" />
      </g>

      {['provider A', 'provider B', 'provider C'].map((p, i) => (
        <g key={p}>
          <Server x={790} y={210 + i * 96} width={168} height={68} label={p} />
          <Arrow from={{ x: 528, y: 304 }} to={{ x: 706, y: 210 + i * 96 }} color={palette.border} width={1.2} />
        </g>
      ))}

      {/* What it must never contain. */}
      <g opacity={0.4 + 0.6 * exclude}>
        <rect
          x={940}
          y={176}
          width={CONTENT.right - 940}
          height={248}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={940 + (CONTENT.right - 940) / 2} y={212} size={19} weight={650} color={palette.danger}>
          {'never inside it'}
        </Label>
        {['prompt templates', 'retrieval', 'business logic'].map((item, i) => (
          <Label
            key={item}
            x={940 + (CONTENT.right - 940) / 2}
            y={254 + i * 38}
            size={18}
            color={palette.text}
          >
            {item}
          </Label>
        ))}
        <Caption
          x={940 + (CONTENT.right - 940) / 2}
          y={372}
          lines={['A mistake there takes down', 'fourteen features, not one.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
      {/* the caption below sits at y=372, clear of the last item at y=330 */}

      <rect
        x={CONTENT.left}
        y={482}
        width={CONTENT.right - CONTENT.left}
        height={88}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {[
        { label: 'nine API keys', tone: palette.warn },
        { label: 'fourteen retry policies', tone: palette.warn },
        { label: 'one invoice, no attribution', tone: palette.danger },
      ].map((item, i) => (
        <Label key={item.label} x={CONTENT.left + 190 + i * 390} y={530} size={20} color={item.tone}>
          {item.label}
        </Label>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const ROUTES = [
  { logical: 'summarise-fast', target: 'provider B \u00b7 small', why: 'cheapest that passes the eval' },
  { logical: 'extract-structured', target: 'provider A \u00b7 large', why: 'the only one with reliable schemas' },
  { logical: 'draft-reply', target: 'provider C \u00b7 medium', why: 'fastest healthy, right now' },
];

function RoutingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const POLICIES = 6.5;
  const HEALTH = 13.0;
  const HONEST = 19.5;

  const policies = beat(frame, POLICIES, 0.45, 18);
  const health = beat(frame, HEALTH, 0.35, 18);
  const honest = beat(frame, HONEST, 0.3, 18);

  const degrade = interpolate(frame, [HEALTH * FPS, (HEALTH + 3) * FPS], [0, 1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Callers ask for a capability, not a vendor'}
      </Label>

      {ROUTES.map((route, i) => {
        const y = 132 + i * 72;
        return (
          <g key={route.logical}>
            <rect x={CONTENT.left} y={y} width={282} height={54} rx={8} fill={withAlpha(palette.client, 0.4)} stroke={palette.client} strokeWidth={1.3} />
            <Label x={CONTENT.left + 141} y={y + 27} size={17} color={palette.text} mono>
              {route.logical}
            </Label>
            <Arrow from={{ x: CONTENT.left + 282, y: y + 27 }} to={{ x: CONTENT.left + 338, y: y + 27 }} color={palette.textMuted} width={1.5} />
            <rect x={CONTENT.left + 346} y={y} width={266} height={54} rx={8} fill={withAlpha(palette.compute, 0.34)} stroke={palette.compute} strokeWidth={1.3} />
            <Label x={CONTENT.left + 479} y={y + 27} size={17} color={palette.text}>
              {route.target}
            </Label>
            <Label
              x={CONTENT.left + 636}
              y={y + 27}
              size={16}
              anchor="start"
              color={palette.textMuted}
              opacity={0.35 + 0.65 * policies}
            >
              {route.why}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={372} size={18} color={palette.textMuted} opacity={0.35 + 0.65 * policies}>
        {'Capability decides the shortlist. Cost picks from it. Latency breaks the tie.'}
      </Label>

      {/* Health, measured where the aggregate is visible. */}
      <g opacity={0.45 + 0.55 * health}>
        <Label x={CONTENT.left} y={418} size={19} anchor="start" weight={650} color={palette.text}>
          {'provider A, over the last ten minutes'}
        </Label>
        {[
          { label: 'latency to first token', from: 0.28, to: 0.86 },
          { label: 'error rate', from: 0.05, to: 0.42 },
        ].map((row, i) => {
          const value = row.from + (row.to - row.from) * degrade;
          return (
            <g key={row.label}>
              <Label x={CONTENT.left} y={458 + i * 46} size={17} anchor="start" color={palette.textMuted}>
                {row.label}
              </Label>
              <rect x={CONTENT.left + 260} y={446 + i * 46} width={420} height={24} rx={12} fill={palette.surfaceAlt} />
              <rect
                x={CONTENT.left + 260}
                y={446 + i * 46}
                width={420 * value}
                height={24}
                rx={12}
                fill={withAlpha(degrade > 0.5 ? palette.danger : palette.ok, 0.85)}
              />
            </g>
          );
        })}
        <Label x={CONTENT.left + 260} y={534} size={18} anchor="start" color={degrade > 0.6 ? palette.danger : palette.textMuted}>
          {degrade > 0.6 ? 'shed to provider C \u2014 the gateway saw it first' : 'healthy'}
        </Label>
      </g>

      <g opacity={0.4 + 0.6 * honest}>
        <rect
          x={744}
          y={404}
          width={CONTENT.right - 744}
          height={160}
          rx={12}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={744 + (CONTENT.right - 744) / 2} y={440} size={19} weight={650} color={palette.warn}>
          {'failover is not transparent'}
        </Label>
        <Caption
          x={744 + (CONTENT.right - 744) / 2}
          y={478}
          lines={[
            'Different tokenisation, different',
            'prompt sensitivity, different formats.',
            'A fallback nobody evaluated is an',
            'untested path that runs in incidents.',
          ]}
          size={16}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function AccountingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ONE_PLACE = 6.5;
  const TWO_TENANTS = 12.5;

  const onePlace = beat(frame, ONE_PLACE, 0.4, 18);
  const two = beat(frame, TWO_TENANTS, 0.35, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Routing is the advertisement. Accounting is the reason.'}
      </Label>

      {/* Fourteen places, or one. */}
      {[
        {
          heading: 'enforced in every service',
          tone: palette.danger,
          note: 'fourteen implementations, fourteen drifts, and no total',
        },
        {
          heading: 'enforced at the gateway',
          tone: palette.ok,
          note: 'one implementation, and the only component that sees the total',
        },
      ].map((col, i) => {
        const w = (CONTENT.right - CONTENT.left - 28) / 2;
        const x = CONTENT.left + i * (w + 28);
        return (
          <g key={col.heading} opacity={i === 0 ? 1 : 0.45 + 0.55 * onePlace}>
            <rect x={x} y={128} width={w} height={196} rx={12} fill={palette.surface} stroke={col.tone} strokeWidth={1.6} />
            <Label x={x + w / 2} y={164} size={20} weight={650} color={col.tone}>
              {col.heading}
            </Label>
            {i === 0
              ? Array.from({ length: 14 }, (_, k) => (
                  <rect
                    key={k}
                    x={x + 40 + (k % 7) * 68}
                    y={194 + Math.floor(k / 7) * 48}
                    width={56}
                    height={38}
                    rx={6}
                    fill={withAlpha(palette.danger, 0.22)}
                    stroke={palette.danger}
                    strokeWidth={1.1}
                  />
                ))
              : (
                  <g>
                    <rect
                      x={x + w / 2 - 110}
                      y={194}
                      width={220}
                      height={86}
                      rx={8}
                      fill={withAlpha(palette.ok, 0.26)}
                      stroke={palette.ok}
                      strokeWidth={1.5}
                    />
                    <Label x={x + w / 2} y={230} size={17} color={palette.text}>
                      {'one bucket'}
                    </Label>
                    <Label x={x + w / 2} y={256} size={17} color={palette.text}>
                      {'one ledger'}
                    </Label>
                  </g>
                )}
            <Label x={x + w / 2} y={302} size={16} color={palette.textMuted}>
              {col.note}
            </Label>
          </g>
        );
      })}

      {/* Two meanings of tenant. */}
      <g opacity={0.45 + 0.55 * two}>
        <Label x={CONTENT.centreX} y={368} size={19} color={palette.text}>
          {'and here "tenant" means two things at once \u2014 both need a budget'}
        </Label>
        {[
          { label: 'the calling team', note: 'cannot spend the company\u2019s quarter', fill: 0.62, tone: palette.route },
          { label: 'that team\u2019s own customer', note: 'cannot spend their team\u2019s month', fill: 0.38, tone: palette.edge },
        ].map((row, i) => {
          const y = 410 + i * 84;
          return (
            <g key={row.label}>
              <Label x={CONTENT.left + 20} y={y + 24} size={19} anchor="start" weight={650} color={row.tone}>
                {row.label}
              </Label>
              <rect x={CONTENT.left + 360} y={y + 8} width={440} height={30} rx={15} fill={palette.surfaceAlt} />
              <rect x={CONTENT.left + 360} y={y + 8} width={440 * row.fill} height={30} rx={15} fill={withAlpha(row.tone, 0.85)} />
              <Label x={CONTENT.left + 824} y={y + 24} size={17} anchor="start" color={palette.textMuted}>
                {row.note}
              </Label>
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function TenantKeyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const LEAK = 6.5;
  const leak = beat(frame, LEAK, 0.35, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The cache key has to carry the tenant'}
      </Label>

      {[0, 1].map((i) => (
        <g key={i}>
          <Client x={154} y={180 + i * 132} width={116} height={74} label={i === 0 ? 'tenant A' : 'tenant B'} />
          <rect
            x={300}
            y={150 + i * 132}
            width={360}
            height={60}
            rx={8}
            fill={withAlpha(palette.client, 0.34)}
            stroke={palette.client}
            strokeWidth={1.3}
          />
          <Label x={480} y={180 + i * 132} size={16} color={palette.text} mono>
            {'identical bytes on the wire'}
          </Label>
          <Arrow from={{ x: 660, y: 180 + i * 132 }} to={{ x: 724, y: 236 + i * 56 }} color={palette.textMuted} width={1.5} />
        </g>
      ))}

      <Cache x={822} y={262} width={166} height={100} label="response cache" />
      <Label x={1040} y={240} size={17} anchor="start" color={palette.textMuted}>
        {'the first call stores it'}
      </Label>
      <Label x={1040} y={268} size={17} anchor="start" color={palette.warn}>
        {'the second is a hit'}
      </Label>

      <g opacity={0.45 + 0.55 * leak}>
        <rect
          x={CONTENT.left}
          y={376}
          width={(CONTENT.right - CONTENT.left - 28) / 2}
          height={190}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + (CONTENT.right - CONTENT.left - 28) / 4} y={414} size={21} weight={650} color={palette.danger}>
          {'key without the tenant'}
        </Label>
        <Caption
          x={CONTENT.left + (CONTENT.right - CONTENT.left - 28) / 4}
          y={452}
          lines={[
            'B is served an answer produced',
            'from A\u2019s context. No error.',
            'No log line. No symptom.',
          ]}
          size={17}
          color={palette.text}
          lineHeight={1.6}
        />

        <rect
          x={CONTENT.centreX + 14}
          y={376}
          width={(CONTENT.right - CONTENT.left - 28) / 2}
          height={190}
          rx={12}
          fill={withAlpha(palette.ok, 0.1)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX + 14 + (CONTENT.right - CONTENT.left - 28) / 4} y={414} size={21} weight={650} color={palette.ok}>
          {'key with the tenant'}
        </Label>
        <text
          x={CONTENT.centreX + 14 + (CONTENT.right - CONTENT.left - 28) / 4}
          y={458}
          textAnchor="middle"
          fontSize={19}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'tenant : model : version : prompt'}
        </text>
        <Caption
          x={CONTENT.centreX + 14 + (CONTENT.right - CONTENT.left - 28) / 4}
          y={496}
          lines={['Two entries instead of one.', 'That is the whole mitigation.']}
          size={17}
          color={palette.text}
          lineHeight={1.6}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ObservabilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const KEEP = 6.5;
  const keep = beat(frame, KEEP, 0.4, 18);

  const METRICS = [
    'model and version',
    'tokens in and out',
    'time to first token',
    'total latency',
    'cost',
    'cache outcome',
    'truncation',
    'refusal rate',
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The best place to measure, and the worst place to keep'}
      </Label>

      <rect
        x={CONTENT.left}
        y={132}
        width={(CONTENT.right - CONTENT.left - 28) / 2}
        height={244}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + (CONTENT.right - CONTENT.left - 28) / 4} y={170} size={21} weight={650} color={palette.ok}>
        {'log without hesitation'}
      </Label>
      {METRICS.map((m, i) => (
        <g key={m}>
          <rect
            x={CONTENT.left + 32 + (i % 2) * 266}
            y={196 + Math.floor(i / 2) * 44}
            width={248}
            height={34}
            rx={6}
            fill={withAlpha(palette.ok, 0.18)}
            stroke={palette.ok}
            strokeWidth={1.1}
          />
          <Label x={CONTENT.left + 156 + (i % 2) * 266} y={213 + Math.floor(i / 2) * 44} size={16} color={palette.text}>
            {m}
          </Label>
        </g>
      ))}

      <rect
        x={CONTENT.centreX + 14}
        y={132}
        width={(CONTENT.right - CONTENT.left - 28) / 2}
        height={244}
        rx={12}
        fill={withAlpha(palette.danger, 0.1)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX + 14 + (CONTENT.right - CONTENT.left - 28) / 4} y={170} size={21} weight={650} color={palette.danger}>
        {'decide deliberately'}
      </Label>
      <Caption
        x={CONTENT.centreX + 14 + (CONTENT.right - CONTENT.left - 28) / 4}
        y={214}
        lines={[
          'Prompts and completions hold',
          'customer data by construction:',
          'the retrieved passage, the ticket,',
          'the note. "We log it for debugging"',
          'is a compliance decision with',
          'a named owner \u2014 or it is an accident.',
        ]}
        size={16}
        color={palette.text}
        lineHeight={1.55}
      />

      <g opacity={0.45 + 0.55 * keep}>
        {[
          { label: 'redact', lines: ['strip or hash', 'what you can detect'] },
          { label: 'sample', lines: ['one call in a thousand', 'debugs most problems'] },
          { label: 'expire', lines: ['days, not for ever, and', 'behind its own access control'] },
        ].map((item, i) => {
          const w = (CONTENT.right - CONTENT.left - 2 * 24) / 3;
          const x = CONTENT.left + i * (w + 24);
          return (
            <g key={item.label}>
              <rect x={x} y={410} width={w} height={150} rx={12} fill={palette.surface} stroke={palette.accent} strokeWidth={1.5} />
              <Label x={x + w / 2} y={450} size={22} weight={650} color={palette.accent}>
                {item.label}
              </Label>
              <Caption
                x={x + w / 2}
                y={486}
                lines={[...item.lines]}
                size={16}
                color={palette.text}
                lineHeight={1.5}
              />
            </g>
          );
        })}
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
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'Decide these three before the routing table'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={302}
        lines={[
          'What it must never contain,',
          'who owns a budget and at what granularity,',
          'and what happens to a prompt after the reply.',
        ]}
        size={28}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={458}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignLlmGateway() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="critical-path">
        <CriticalPathScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="routing">
        <RoutingScene />
      </Scene>

      <Scene from={48} durationInSeconds={19.5} name="accounting">
        <AccountingScene />
      </Scene>

      <Scene from={67.5} durationInSeconds={13} name="tenant-key">
        <TenantKeyScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={13} name="observability">
        <ObservabilityScene />
      </Scene>

      <Scene from={93.5} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
