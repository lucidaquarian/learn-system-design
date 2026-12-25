import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  Region,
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

export const title = 'Service Identity, mTLS, and Short-Lived Credentials';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const stepAt = (frame: number, at: readonly number[]) => {
  const seconds = frame / FPS;
  let step = 0;
  at.forEach((t, i) => {
    if (seconds >= t) step = i;
  });
  return step;
};

/** A readout that always says something, so no beat leaves the band empty. */
function ReadoutBand({ y, text, tone }: { y: number; text: string; tone?: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={90}
        y={y}
        width={1100}
        height={58}
        rx={9}
        fill={palette.surface}
        stroke={tone ?? palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={y + 29} size={20} color={tone ?? palette.text}>
        {text}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const SERVICES = ['checkout', 'payments', 'orders', 'search', 'email', 'reports'] as const;

const SHARED_NOTE = [
  'One shared token, held by every service that needs to call any other.',
  'Which means any of the six can present it as any of the others.',
  'And it never expires, so every copy ever made is still a working credential.',
] as const;

function SharedTokenScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.6, 13.1]);

  const cx = 400;
  const cy = 300;
  const r = 158;
  const at = (i: number) => {
    const angle = (i / SERVICES.length) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < SERVICES.length; i += 1) {
    for (let j = i + 1; j < SERVICES.length; j += 1) pairs.push([i, j]);
  }

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One token, six services'}
      </Label>

      {/* Every path the shared token opens, drawn from the first frame. */}
      {pairs.map(([i, j]) => {
        const a = at(i);
        const b = at(j);
        return (
          <line
            key={`${i}-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={step >= 1 ? palette.danger : palette.border}
            strokeWidth={step >= 1 ? 1.5 : 1.1}
            opacity={step >= 1 ? 0.55 : 0.3}
          />
        );
      })}
      {SERVICES.map((name, i) => {
        const p = at(i);
        return (
          <g key={name}>
            <rect
              x={p.x - 66}
              y={p.y - 24}
              width={132}
              height={48}
              rx={9}
              fill={withAlpha(palette.compute, 0.18)}
              stroke={palette.compute}
              strokeWidth={1.6}
            />
            <Label x={p.x} y={p.y - 4} size={17} weight={600} color={palette.text}>
              {name}
            </Label>
            <Label x={p.x} y={p.y + 14} size={12} color={palette.warn} mono>
              {'SVC_TOKEN'}
            </Label>
          </g>
        );
      })}

      {/* The credential itself. */}
      <rect
        x={700}
        y={132}
        width={490}
        height={298}
        rx={11}
        fill={palette.surface}
        stroke={step >= 2 ? palette.danger : palette.border}
        strokeWidth={step >= 2 ? 2 : 1.4}
      />
      <Label x={726} y={168} size={21} weight={700} anchor="start" color={palette.text}>
        {'The shared token'}
      </Label>
      <Label x={726} y={206} size={19} anchor="start" color={palette.warn} mono>
        {'SVC_TOKEN=7c1f...e92a'}
      </Label>
      {[
        ['Held by', '6 services, 41 containers'],
        ['Issued', '18 months ago'],
        ['Expires', 'never'],
        ['To revoke', 'restart everything at once'],
      ].map(([k, v], i) => (
        <g key={k as string} opacity={i >= 1 && step < 2 ? 0.45 : 1}>
          <Label x={726} y={250 + i * 42} size={16} anchor="start" color={palette.textMuted}>
            {k as string}
          </Label>
          <Label
            x={1164}
            y={250 + i * 42}
            size={18}
            weight={600}
            anchor="end"
            color={i >= 2 ? palette.danger : palette.text}
          >
            {v as string}
          </Label>
          <line
            x1={726}
            y1={268 + i * 42}
            x2={1164}
            y2={268 + i * 42}
            stroke={palette.border}
            strokeWidth={1}
            opacity={0.6}
          />
        </g>
      ))}

      <ReadoutBand
        y={492}
        text={SHARED_NOTE[step] as string}
        tone={step >= 1 ? palette.danger : undefined}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const LIFETIME_NOTE = [
  'A person needs an identity that outlives a laptop, a password reset and a holiday.',
  'A process starts, runs, and exits. It can ask at start-up, and ask again before expiry.',
  'No file, no environment variable, no entry in a secret store, for this credential.',
] as const;

function LifetimeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13]);

  const runs = [
    { x: 300, w: 230, label: 'run 1' },
    { x: 560, w: 180, label: 'run 2' },
    { x: 770, w: 270, label: 'run 3' },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two lifetimes, two designs'}
      </Label>

      {/* The human. */}
      <g opacity={step === 0 ? 1 : 0.5}>
        <Label x={110} y={176} size={21} weight={700} anchor="start" color={palette.text}>
          {'A person'}
        </Label>
        <Label x={110} y={202} size={15} anchor="start" color={palette.textMuted}>
          {'years'}
        </Label>
        <rect
          x={300}
          y={158}
          width={870}
          height={44}
          rx={7}
          fill={withAlpha(palette.client, 0.2)}
          stroke={palette.client}
          strokeWidth={1.6}
        />
        {[
          [430, 'new laptop'],
          [660, 'password reset'],
          [930, 'four weeks away'],
        ].map(([x, text]) => (
          <g key={text as string}>
            <line
              x1={x as number}
              y1={152}
              x2={x as number}
              y2={208}
              stroke={palette.client}
              strokeWidth={1.6}
            />
            <Label x={x as number} y={228} size={14} color={palette.textMuted}>
              {text as string}
            </Label>
          </g>
        ))}
        <Label x={1164} y={140} size={15} anchor="end" color={palette.textMuted}>
          {'the credential has to exist between uses, so it has to be stored'}
        </Label>
      </g>

      {/* The workload. */}
      <g opacity={step >= 1 ? 1 : 0.5}>
        <Label x={110} y={320} size={21} weight={700} anchor="start" color={palette.text}>
          {'A process'}
        </Label>
        <Label x={110} y={346} size={15} anchor="start" color={palette.textMuted}>
          {'hours'}
        </Label>
        {runs.map((run) => (
          <g key={run.label}>
            <rect
              x={run.x}
              y={300}
              width={run.w}
              height={44}
              rx={7}
              fill={withAlpha(palette.compute, 0.2)}
              stroke={palette.compute}
              strokeWidth={1.6}
            />
            <Label x={run.x + run.w / 2} y={322} size={16} color={palette.text}>
              {run.label}
            </Label>
            <Arrow
              from={{ x: run.x + 10, y: 274 }}
              to={{ x: run.x + 10, y: 296 }}
              color={palette.ok}
              width={1.6}
              opacity={step >= 1 ? 1 : 0.4}
            />
            <Label
              x={run.x + 20}
              y={266}
              size={13}
              anchor="start"
              color={palette.ok}
              opacity={step >= 1 ? 1 : 0.4}
            >
              {'ask for a credential'}
            </Label>
            <Label x={run.x + run.w / 2} y={366} size={13} color={palette.textMuted}>
              {'exit'}
            </Label>
          </g>
        ))}
      </g>

      {/* What survives a restart. */}
      <rect
        x={300}
        y={408}
        width={870}
        height={78}
        rx={10}
        fill={step === 2 ? withAlpha(palette.ok, 0.1) : 'none'}
        stroke={step === 2 ? palette.ok : palette.border}
        strokeWidth={step === 2 ? 2 : 1.4}
        strokeDasharray={step === 2 ? undefined : '8 7'}
      />
      <Label x={110} y={447} size={18} weight={600} anchor="start" color={palette.textMuted}>
        {'Stored between runs'}
      </Label>
      <Label
        x={735}
        y={447}
        size={26}
        weight={700}
        color={step === 2 ? palette.ok : palette.textMuted}
      >
        {step === 2 ? 'nothing' : '?'}
      </Label>

      <ReadoutBand y={506} text={LIFETIME_NOTE[step] as string} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const MTLS_NOTE = [
  'Ordinary TLS proves the server. Mutual TLS adds the other direction.',
  'An authority you trust was willing to assert this name for whoever holds the private key.',
  'Not that the holder behaves, and not that it is allowed to do what it is asking.',
  'So the name is an input to a policy decision, and the decision is still yours to make.',
] as const;

const POLICY = [
  { call: 'checkout -> payments.Charge', allow: true },
  { call: 'checkout -> payments.Refund', allow: false },
  { call: 'reports -> payments.Charge', allow: false },
] as const;

function MtlsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'What the certificate actually proves'}
      </Label>

      {/* The handshake. */}
      {[
        { x: 110, name: 'checkout' },
        { x: 910, name: 'payments' },
      ].map((node) => (
        <g key={node.name}>
          <rect
            x={node.x}
            y={118}
            width={260}
            height={76}
            rx={10}
            fill={withAlpha(palette.compute, 0.18)}
            stroke={palette.compute}
            strokeWidth={1.8}
          />
          <Label x={node.x + 130} y={156} size={22} weight={700} color={palette.text}>
            {node.name}
          </Label>
        </g>
      ))}
      <Arrow
        from={{ x: 376, y: 140 }}
        to={{ x: 904, y: 140 }}
        color={palette.accent}
        width={2}
        opacity={0.95}
      />
      <Label x={640} y={126} size={15} color={palette.accent}>
        {'certificate for checkout'}
      </Label>
      <Arrow
        from={{ x: 904, y: 176 }}
        to={{ x: 376, y: 176 }}
        color={palette.accent}
        width={2}
        opacity={0.95}
      />
      <Label x={640} y={192} size={15} color={palette.accent}>
        {'certificate for payments'}
      </Label>

      {/* Proves, and does not prove. */}
      <g opacity={step === 1 ? 1 : 0.55}>
        <rect
          x={110}
          y={228}
          width={520}
          height={172}
          rx={11}
          fill={step === 1 ? withAlpha(palette.ok, 0.1) : palette.surface}
          stroke={step === 1 ? palette.ok : palette.border}
          strokeWidth={step === 1 ? 2 : 1.4}
        />
        <Label x={136} y={262} size={20} weight={700} anchor="start" color={palette.ok}>
          {'What it proves'}
        </Label>
        <Caption
          x={136}
          y={298}
          lines={[
            'A certificate authority you trust was',
            'willing to assert this name for whoever',
            'holds the matching private key.',
          ]}
          size={17}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
      <g opacity={step === 2 ? 1 : 0.55}>
        <rect
          x={650}
          y={228}
          width={520}
          height={172}
          rx={11}
          fill={step === 2 ? withAlpha(palette.danger, 0.1) : palette.surface}
          stroke={step === 2 ? palette.danger : palette.border}
          strokeWidth={step === 2 ? 2 : 1.4}
        />
        <Label x={676} y={262} size={20} weight={700} anchor="start" color={palette.danger}>
          {'What it does not'}
        </Label>
        <Caption
          x={676}
          y={298}
          lines={[
            'That the holder is well behaved.',
            'That it has not been compromised.',
            'That it may do what it is asking to do.',
          ]}
          size={17}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      {/* The decision the name feeds. */}
      <Label
        x={110}
        y={434}
        size={17}
        weight={600}
        anchor="start"
        color={step === 3 ? palette.accent : palette.textMuted}
      >
        {'Authorization, decided from the name'}
      </Label>
      {POLICY.map((rule, i) => {
        const y = 452 + i * 38;
        const tone = rule.allow ? palette.ok : palette.danger;
        return (
          <g key={rule.call} opacity={step === 3 ? 1 : 0.4}>
            <rect
              x={110}
              y={y}
              width={1060}
              height={32}
              rx={6}
              fill={withAlpha(tone, 0.1)}
              stroke={tone}
              strokeWidth={1.3}
            />
            <Label x={130} y={y + 16} size={17} anchor="start" color={palette.text} mono>
              {rule.call}
            </Label>
            <Label x={1150} y={y + 16} size={16} weight={700} anchor="end" color={tone}>
              {rule.allow ? 'allow' : 'deny'}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={578} size={18} color={palette.textMuted}>
        {MTLS_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const FACTS = [
  'cloud instance i-0a39f',
  'service account prod/checkout',
  'image sha256:4e71...c0',
] as const;

function AttestationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);

  const NOTE = [
    'If the proof is a shared secret in the environment, the original design is back, one layer down.',
    'So invert it. The workload is asked for nothing it could forge or lose.',
    'An agent on the node reports facts about it, and they must match a registration entry.',
    'Then an identity is issued for one hour, and renewed in the background before it lapses.',
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Getting the first credential without a first credential'}
      </Label>

      {[
        { x: 110, w: 270, name: 'checkout pod', sub: 'presents nothing', colour: palette.compute },
        { x: 430, w: 270, name: 'node agent', sub: 'observes', colour: palette.route },
        { x: 760, w: 410, name: 'identity server', sub: 'decides', colour: palette.cache },
      ].map((node, i) => (
        <g key={node.name} opacity={step >= 1 || i === 0 ? 1 : 0.6}>
          <rect
            x={node.x}
            y={128}
            width={node.w}
            height={80}
            rx={10}
            fill={withAlpha(node.colour, 0.16)}
            stroke={node.colour}
            strokeWidth={1.8}
          />
          <Label x={node.x + node.w / 2} y={160} size={20} weight={700} color={palette.text}>
            {node.name}
          </Label>
          <Label x={node.x + node.w / 2} y={186} size={15} color={palette.textMuted}>
            {node.sub}
          </Label>
        </g>
      ))}
      <Arrow
        from={{ x: 386, y: 168 }}
        to={{ x: 424, y: 168 }}
        color={palette.route}
        width={1.8}
        opacity={step >= 1 ? 1 : 0.4}
      />
      <Arrow
        from={{ x: 706, y: 168 }}
        to={{ x: 754, y: 168 }}
        color={palette.route}
        width={1.8}
        opacity={step >= 2 ? 1 : 0.4}
      />

      {/* The circle the scheme has to break out of. */}
      <g opacity={step === 0 ? 1 : 0.45}>
        <rect
          x={110}
          y={244}
          width={290}
          height={156}
          rx={10}
          fill={step === 0 ? withAlpha(palette.danger, 0.1) : palette.surface}
          stroke={step === 0 ? palette.danger : palette.border}
          strokeWidth={step === 0 ? 2 : 1.4}
        />
        <Label x={132} y={274} size={17} weight={600} anchor="start" color={palette.danger}>
          {'The bootstrap problem'}
        </Label>
        <Caption
          x={132}
          y={306}
          lines={['to ask for a credential,', 'present a credential', 'that you already have']}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
        <path
          d="M 332 352 a 22 22 0 1 1 22 22"
          fill="none"
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <path d="M 348 374 l 8 -5 l 0 10 z" fill={palette.danger} />
      </g>

      {/* The facts the workload cannot choose for itself. */}
      <Label
        x={430}
        y={244}
        size={16}
        weight={600}
        anchor="start"
        color={step === 2 ? palette.accent : palette.textMuted}
      >
        {'Facts it cannot forge'}
      </Label>
      {FACTS.map((fact, i) => (
        <g key={fact} opacity={step >= 2 ? 1 : 0.4}>
          <rect
            x={430}
            y={262 + i * 46}
            width={270}
            height={38}
            rx={7}
            fill={withAlpha(palette.route, 0.12)}
            stroke={palette.route}
            strokeWidth={1.4}
          />
          <Label x={444} y={281 + i * 46} size={14} anchor="start" color={palette.text} mono>
            {fact}
          </Label>
          <Arrow
            from={{ x: 706, y: 281 + i * 46 }}
            to={{ x: 754, y: 281 + i * 46 }}
            color={palette.ok}
            width={1.4}
            opacity={step >= 2 ? 0.9 : 0.3}
          />
        </g>
      ))}

      {/* What it is matched against. */}
      <g opacity={step >= 2 ? 1 : 0.4}>
        <rect
          x={760}
          y={244}
          width={410}
          height={156}
          rx={10}
          fill={palette.surface}
          stroke={step === 2 ? palette.accent : palette.border}
          strokeWidth={step === 2 ? 2 : 1.4}
        />
        <Label x={782} y={274} size={17} weight={600} anchor="start" color={palette.textMuted}>
          {'Registration entry'}
        </Label>
        <Caption
          x={782}
          y={306}
          lines={['if the three facts match,', 'issue this identity:', 'ns/prod/sa/checkout']}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      {/* The identity, outlined until it is issued. */}
      <rect
        x={110}
        y={424}
        width={1060}
        height={86}
        rx={11}
        fill={step === 3 ? withAlpha(palette.ok, 0.1) : 'none'}
        stroke={step === 3 ? palette.ok : palette.border}
        strokeWidth={step === 3 ? 2 : 1.4}
        strokeDasharray={step === 3 ? undefined : '8 7'}
      />
      <Label
        x={134}
        y={452}
        size={15}
        anchor="start"
        color={step === 3 ? palette.ok : palette.textMuted}
      >
        {'Issued identity'}
      </Label>
      <Label
        x={134}
        y={484}
        size={20}
        anchor="start"
        color={step === 3 ? palette.text : palette.textMuted}
        mono
        opacity={step === 3 ? 1 : 0.45}
      >
        {'spiffe://acme.example/ns/prod/sa/checkout'}
      </Label>
      <Label
        x={1146}
        y={484}
        size={18}
        weight={600}
        anchor="end"
        color={step === 3 ? palette.ok : palette.textMuted}
        opacity={step === 3 ? 1 : 0.45}
      >
        {'valid 1 hour, renewed at 30 minutes'}
      </Label>

      <Label x={CONTENT.centreX} y={554} size={19} color={palette.text}>
        {NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const OUTSIDE = [
  'the database',
  'the message broker',
  'a third-party API',
  'a cron job on a VM',
] as const;

function MeshScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);
  const closing = beat(frame, 19.5, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'What a mesh does, and what it leaves you'}
      </Label>

      {/* A mesh is a grouping you chose, so the boundary is dashed (D-030). */}
      <Region x={90} y={116} width={610} height={214} color={palette.route} />
      <Label x={112} y={138} size={14} weight={600} anchor="start" color={palette.route}>
        {'Inside the mesh'}
      </Label>
      {[
        { x: 118, name: 'checkout' },
        { x: 410, name: 'orders' },
      ].map((pod) => (
        <g key={pod.name}>
          <rect
            x={pod.x}
            y={158}
            width={254}
            height={150}
            rx={10}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.3}
          />
          <rect
            x={pod.x + 16}
            y={178}
            width={222}
            height={48}
            rx={7}
            fill={withAlpha(palette.compute, 0.18)}
            stroke={palette.compute}
            strokeWidth={1.5}
          />
          <Label x={pod.x + 127} y={202} size={17} weight={600} color={palette.text}>
            {pod.name}
          </Label>
          <rect
            x={pod.x + 16}
            y={240}
            width={222}
            height={48}
            rx={7}
            fill={withAlpha(palette.route, 0.18)}
            stroke={palette.route}
            strokeWidth={1.5}
          />
          <Label x={pod.x + 127} y={264} size={16} color={palette.text}>
            {'proxy'}
          </Label>
        </g>
      ))}
      <Arrow from={{ x: 356, y: 264 }} to={{ x: 420, y: 264 }} color={palette.ok} width={1.8} />
      <Label x={388} y={300} size={13} color={palette.ok}>
        {'mTLS'}
      </Label>

      {/* And everything that is not in it. */}
      <Label
        x={740}
        y={138}
        size={16}
        weight={600}
        anchor="start"
        color={step >= 2 ? palette.danger : palette.textMuted}
      >
        {'Outside it, and outside all of it'}
      </Label>
      {OUTSIDE.map((name, i) => (
        <g key={name} opacity={step >= 2 ? 1 : 0.4}>
          <rect
            x={740}
            y={158 + i * 44}
            width={450}
            height={36}
            rx={7}
            fill={step >= 2 ? withAlpha(palette.danger, 0.1) : palette.surface}
            stroke={step >= 2 ? palette.danger : palette.border}
            strokeWidth={1.4}
          />
          <Label x={760} y={176 + i * 44} size={16} anchor="start" color={palette.text}>
            {name}
          </Label>
          <Label
            x={1170}
            y={176 + i * 44}
            size={14}
            anchor="end"
            color={step >= 2 ? palette.danger : palette.textMuted}
          >
            {'still a long-lived credential'}
          </Label>
        </g>
      ))}

      {/* The two it hands back to you. */}
      {[
        {
          head: 'It knows the service, not the customer',
          body: [
            'It can tell orders the call came from',
            'checkout. It cannot tell it whose order',
            'this is. That context still travels in',
            'the request, and you still decide.',
          ],
          at: 1,
        },
        {
          head: 'Policy is still yours to write',
          body: [
            'A mesh that authenticates everything',
            'and authorizes nothing has made a flat',
            'network out of a flat network, with',
            'better encryption.',
          ],
          at: 2,
        },
      ].map((card, i) => (
        <g key={card.head} opacity={step === card.at ? 1 : 0.5}>
          <rect
            x={90 + i * 560}
            y={352}
            width={540}
            height={158}
            rx={11}
            fill={step === card.at ? withAlpha(palette.accent, 0.1) : palette.surface}
            stroke={step === card.at ? palette.accent : palette.border}
            strokeWidth={step === card.at ? 2 : 1.4}
          />
          <Label
            x={114 + i * 560}
            y={384}
            size={19}
            weight={700}
            anchor="start"
            color={step === card.at ? palette.accent : palette.text}
          >
            {card.head}
          </Label>
          <Caption
            x={114 + i * 560}
            y={414}
            lines={[...card.body]}
            size={16}
            anchor="start"
            color={palette.text}
            lineHeight={1.5}
          />
        </g>
      ))}

      <Label
        x={CONTENT.centreX}
        y={550}
        size={24}
        weight={600}
        color={palette.accent}
        opacity={0.3 + 0.7 * closing}
      >
        {'A credential you must remember to replace will not be. One that expires replaces itself.'}
      </Label>
    </Stage>
  );
}

export default function WorkloadIdentity() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="shared-token">
        <SharedTokenScene />
      </Scene>

      <Scene from={22} durationInSeconds={19.5} name="lifetimes">
        <LifetimeScene />
      </Scene>

      <Scene from={41.5} durationInSeconds={26} name="mutual-tls">
        <MtlsScene />
      </Scene>

      <Scene from={67.5} durationInSeconds={26} name="attestation">
        <AttestationScene />
      </Scene>

      <Scene from={93.5} durationInSeconds={26.7} name="mesh">
        <MeshScene />
      </Scene>
    </LessonVideo>
  );
}
