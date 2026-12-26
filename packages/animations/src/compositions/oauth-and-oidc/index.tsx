import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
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

export const title = 'OAuth 2 and OIDC Flows';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

function Chip({
  x,
  y,
  width,
  text,
  color,
  opacity = 1,
  height = 40,
  size = 17,
}: {
  x: number;
  y: number;
  width: number;
  text: string;
  color: string;
  opacity?: number;
  height?: number;
  size?: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y - height / 2}
        width={width}
        height={height}
        rx={7}
        fill={withAlpha(color, 0.18)}
        stroke={color}
        strokeWidth={1.5}
      />
      <text
        x={x + width / 2}
        y={y + size * 0.36}
        textAnchor="middle"
        fontSize={size}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {text}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/** The password, against the scoped grant. Both columns are drawn from the
 *  first frame; the cues move the emphasis across them. */
const REACHES: readonly [string, boolean][] = [
  ['Your calendar', true],
  ['Your mail', true],
  ['Your contacts', true],
  ['Your password', true],
];

const GRANTED: readonly [string, boolean][] = [
  ['Add calendar events', true],
  ['Your mail', false],
  ['Your contacts', false],
  ['Your password', false],
];

function PasswordScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const EVERYTHING = 6.1;
  const SCOPED = 12.6;

  const everything = beat(frame, EVERYTHING, 0.4, 16);
  const scoped = beat(frame, SCOPED, 0.4, 16);

  const W = 564;
  const LEFT = 64;
  const RIGHT = 652;

  const rows = (x: number, items: typeof REACHES, tone: string, opacity: number) => (
    <g opacity={opacity}>
      {items.map(([text, on], i) => (
        <g key={text}>
          <circle
            cx={x + 10}
            cy={350 + i * 42}
            r={7}
            fill={on ? tone : 'none'}
            stroke={on ? tone : palette.textMuted}
            strokeWidth={1.5}
            opacity={on ? 0.85 : 0.6}
          />
          <Label
            x={x + 32}
            y={350 + i * 42}
            size={19}
            anchor="start"
            color={on ? palette.text : palette.textMuted}
          >
            {text}
          </Label>
        </g>
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two ways to let an app into your calendar'}
      </Label>

      <rect
        x={LEFT}
        y={104}
        width={W}
        height={478}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.5}
        opacity={0.55 + 0.45 * everything}
      />
      <rect
        x={RIGHT}
        y={104}
        width={W}
        height={478}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.5}
        opacity={0.55 + 0.45 * scoped}
      />

      {/* Hand over the password. */}
      <Label x={LEFT + 36} y={148} size={25} weight={700} anchor="start" color={palette.danger}>
        {'Hand over the password'}
      </Label>
      <Client x={LEFT + 110} y={224} width={118} height={74} label="scheduling tool" />
      <Arrow
        from={{ x: LEFT + 180, y: 224 }}
        to={{ x: LEFT + 274, y: 224 }}
        color={palette.danger}
        width={2}
      />
      <Chip
        x={LEFT + 286}
        y={224}
        width={236}
        text="you + password"
        color={palette.danger}
        height={46}
        size={18}
      />
      <Label x={LEFT + 36} y={312} size={16} anchor="start" color={palette.textMuted}>
        {'What it can now reach'}
      </Label>
      {rows(LEFT + 36, REACHES, palette.danger, 0.55 + 0.45 * everything)}
      <Label x={LEFT + 36} y={540} size={17} anchor="start" color={palette.danger}>
        {'Revoked only by changing it everywhere'}
      </Label>

      {/* Hand over a scoped token. */}
      <Label x={RIGHT + 36} y={148} size={25} weight={700} anchor="start" color={palette.ok}>
        {'Hand over a scoped token'}
      </Label>
      <Client x={RIGHT + 110} y={224} width={118} height={74} label="scheduling tool" />
      <Arrow
        from={{ x: RIGHT + 180, y: 224 }}
        to={{ x: RIGHT + 274, y: 224 }}
        color={palette.ok}
        width={2}
      />
      <Chip
        x={RIGHT + 286}
        y={224}
        width={236}
        text="events.write 15m"
        color={palette.ok}
        height={46}
        size={18}
      />
      <Label x={RIGHT + 36} y={312} size={16} anchor="start" color={palette.textMuted}>
        {'What it can now reach'}
      </Label>
      {rows(RIGHT + 36, GRANTED, palette.ok, 0.55 + 0.45 * scoped)}
      <Label x={RIGHT + 36} y={540} size={17} anchor="start" color={palette.ok}>
        {'Revoked by withdrawing one grant'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Two layers, two questions. One server implements both. */
function LayersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const IDENTITY = 6.5;
  const EXAMPLES = 13.0;

  const identity = beat(frame, IDENTITY, 0.42, 16);
  const examples = beat(frame, EXAMPLES, 0.35, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'One server, two questions'}
      </Label>

      {/* OIDC sits on top of OAuth, which is the whole relationship. */}
      <g opacity={identity}>
        <rect
          x={100}
          y={122}
          width={700}
          height={136}
          rx={12}
          fill={withAlpha(palette.accent, 0.14)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={450} y={166} size={30} weight={700} color={palette.accent}>
          {'OpenID Connect'}
        </Label>
        <Caption
          x={450}
          y={204}
          lines={['Identity: who signed in, when, and how', 'One extra scope, one extra token']}
          size={19}
          color={palette.text}
          lineHeight={1.45}
        />
      </g>

      <rect
        x={100}
        y={278}
        width={700}
        height={152}
        rx={12}
        fill={withAlpha(palette.route, 0.14)}
        stroke={palette.route}
        strokeWidth={2}
      />
      <Label x={450} y={326} size={30} weight={700} color={palette.route}>
        {'OAuth 2'}
      </Label>
      <Caption
        x={450}
        y={366}
        lines={['Delegated authorization: what may be done,', 'by whom, and for how long']}
        size={19}
        color={palette.text}
        lineHeight={1.45}
      />

      {/* What each layer actually puts in the client's hands. */}
      <rect
        x={840}
        y={122}
        width={376}
        height={308}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={868} y={154} size={16} anchor="start" color={palette.textMuted}>
        {'What each layer hands over'}
      </Label>
      <Chip
        x={868}
        y={200}
        width={320}
        text="id_token"
        color={palette.accent}
        height={42}
        size={18}
        opacity={identity}
      />
      <Label x={868} y={236} size={16} anchor="start" color={palette.textMuted} opacity={identity}>
        {'Who signed in. Read by the app.'}
      </Label>
      <Chip
        x={868}
        y={290}
        width={320}
        text="access_token"
        color={palette.route}
        height={42}
        size={18}
      />
      <Chip
        x={868}
        y={344}
        width={320}
        text="refresh_token"
        color={palette.route}
        height={42}
        size={18}
      />
      <Label x={868} y={390} size={16} anchor="start" color={palette.textMuted}>
        {'What may be done, and for'}
      </Label>
      <Label x={868} y={412} size={16} anchor="start" color={palette.textMuted}>
        {'how long it stays true.'}
      </Label>

      {/* Which phrase means which. */}
      <g opacity={examples}>
        {[
          { quote: '"Sign in with Example"', verdict: 'OIDC', tone: palette.accent },
          { quote: '"Connect your calendar"', verdict: 'OAuth 2', tone: palette.route },
        ].map((item, i) => {
          const x = i === 0 ? 100 : 676;
          return (
            <g key={item.quote}>
              <rect
                x={x}
                y={462}
                width={540}
                height={70}
                rx={10}
                fill={palette.surface}
                stroke={item.tone}
                strokeWidth={1.5}
              />
              <Label x={x + 24} y={497} size={20} anchor="start" color={palette.text}>
                {item.quote}
              </Label>
              <Label x={x + 516} y={497} size={20} weight={700} anchor="end" color={item.tone}>
                {item.verdict}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={566} size={19} color={palette.textMuted}>
          {'The scope you ask for is what decides which of the two you get.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/**
 * The authorization code flow as one diagram across five beats.
 *
 * Every row is drawn from the scene's first frame at reduced emphasis and the
 * cue brings its pair to the front, so the sequence is never a lifeline chart
 * with two arrows on it waiting for the rest to arrive.
 */
interface FlowStep {
  from: number;
  to: number;
  y: number;
  text: string;
  /** Which beat brings this row forward. */
  beat: number;
}

const LANE_X = [220, 560, 900] as const;
const BROWSER = 0;
const APP = 1;
const AUTH = 2;

const FLOW: readonly FlowStep[] = [
  { from: APP, to: BROWSER, y: 196, text: 'redirect, carrying code_challenge', beat: 0 },
  { from: BROWSER, to: AUTH, y: 242, text: 'GET /authorize', beat: 0 },
  { from: AUTH, to: BROWSER, y: 288, text: 'sign in, then consent', beat: 1 },
  { from: AUTH, to: BROWSER, y: 334, text: '302 redirect_uri?code=...', beat: 1 },
  { from: BROWSER, to: APP, y: 380, text: 'code', beat: 1 },
  { from: APP, to: AUTH, y: 426, text: 'POST /token  code + verifier', beat: 2 },
  { from: AUTH, to: APP, y: 472, text: 'access + refresh + id token', beat: 3 },
];

const FLOW_BEATS = [0, 6.5, 13.0, 19.5, 26.0];

const FLOW_NOTES: readonly { note: string; tone: 'text' | 'ok' | 'danger' }[] = [
  { note: 'The challenge is a hash of a secret the app generated and kept.', tone: 'text' },
  { note: 'You authenticate at the authorization server, never at the app.', tone: 'text' },
  { note: 'A back-channel call: server to server, with the browser not in it.', tone: 'text' },
  { note: 'The server re-hashes the verifier and compares. Only then, tokens.', tone: 'ok' },
  { note: 'A stolen code without the secret: 400 invalid_grant.', tone: 'danger' },
];

function FlowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let active = 0;
  FLOW_BEATS.forEach((at, i) => {
    if (seconds >= at) active = i;
  });

  const thief = beat(frame, FLOW_BEATS[4] as number, 0, 16);
  const note = FLOW_NOTES[active] as (typeof FLOW_NOTES)[number];
  const noteColour =
    note.tone === 'ok' ? palette.ok : note.tone === 'danger' ? palette.danger : palette.text;

  const LANE_LABEL = ['browser', 'scheduling app', 'authorization server'];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The authorization code flow'}
      </Label>

      {/* The back channel, named where it happens. */}
      <rect
        x={LANE_X[APP] - 46}
        y={404}
        width={LANE_X[AUTH] - LANE_X[APP] + 92}
        height={92}
        rx={10}
        fill={withAlpha(palette.ok, 0.1)}
        stroke={palette.ok}
        strokeWidth={1.4}
        opacity={active >= 2 ? 1 : 0.3}
      />
      <Label
        x={LANE_X[APP] - 36}
        y={478}
        size={14}
        weight={600}
        anchor="start"
        color={palette.ok}
        opacity={active >= 2 ? 1 : 0.4}
      >
        {'Back channel'}
      </Label>

      {LANE_X.map((x, i) => (
        <g key={LANE_LABEL[i]}>
          <rect
            x={x - 118}
            y={108}
            width={236}
            height={44}
            rx={8}
            fill={withAlpha(palette.client, 0.16)}
            stroke={palette.client}
            strokeWidth={1.5}
          />
          <Label x={x} y={130} size={18} weight={600} color={palette.text}>
            {LANE_LABEL[i] as string}
          </Label>
          <line
            x1={x}
            y1={156}
            x2={x}
            y2={516}
            stroke={palette.textMuted}
            strokeWidth={1.2}
            opacity={0.4}
          />
        </g>
      ))}

      {FLOW.map((step) => {
        const lit = step.beat <= active ? 1 : 0.38;
        const from = LANE_X[step.from] as number;
        const to = LANE_X[step.to] as number;
        const dir = Math.sign(to - from);
        const mid = (from + to) / 2;
        const tokens = step.text.startsWith('access');
        const colour = tokens && active >= 3 ? palette.ok : palette.client;
        return (
          <g key={step.text} opacity={lit}>
            <Arrow
              from={{ x: from + dir * 8, y: step.y }}
              to={{ x: to - dir * 8, y: step.y }}
              color={colour}
              width={step.beat === active ? 2.4 : 1.7}
            />
            {/* 34 mono characters is the ceiling between two lanes here. */}
            <rect
              x={mid - step.text.length * 5.6}
              y={step.y - 30}
              width={step.text.length * 11.2}
              height={23}
              rx={4}
              fill={palette.bg}
              opacity={0.94}
            />
            <text
              x={mid}
              y={step.y - 13}
              textAnchor="middle"
              fontSize={17}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {step.text}
            </text>
          </g>
        );
      })}

      {/* The thief, who has the code and not the secret. */}
      <g opacity={thief}>
        <Chip
          x={1016}
          y={334}
          width={196}
          text="code, stolen"
          color={palette.danger}
          height={38}
          size={16}
        />
        <Arrow
          from={{ x: 1114, y: 354 }}
          via={[{ x: 1114, y: 508 }]}
          to={{ x: 912, y: 508 }}
          color={palette.danger}
          width={2.2}
        />
        {/* Sits in the clear band between the authorization-server lifeline
            (x=900) and the red drop line (x=1114), above the back-channel
            region (y=404). 17 mono characters at this size run ~176px, so
            anchoring the end at x=1100 is the ceiling here. */}
        <Label x={1100} y={386} size={17} weight={700} anchor="end" color={palette.danger} mono>
          {'400 invalid_grant'}
        </Label>
      </g>

      {/* The standing note, which always says something about the frame. */}
      <rect
        x={CONTENT.left}
        y={530}
        width={CONTENT.right - CONTENT.left}
        height={54}
        rx={10}
        fill={palette.surface}
        stroke={noteColour}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.centreX} y={557} size={20} weight={500} color={noteColour}>
        {note.note}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

interface TokenPanel {
  name: string;
  goesTo: string;
  lifetime: string;
  rule: readonly string[];
}

const TOKENS: readonly TokenPanel[] = [
  {
    name: 'access token',
    goesTo: 'To the API',
    lifetime: 'Minutes',
    rule: ['Says what may be done,', 'not who is doing it'],
  },
  {
    name: 'refresh token',
    goesTo: 'To the token endpoint',
    lifetime: 'Weeks',
    rule: ['Lives on a back end,', 'never in a browser'],
  },
  {
    name: 'id token',
    goesTo: 'To nobody',
    lifetime: 'One sign-in',
    rule: ['Read by the app itself.', 'Never sent to an API'],
  },
];

function TokensScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.5, 13.0];
  const active = seconds >= (AT[2] as number) ? 2 : seconds >= (AT[1] as number) ? 1 : 0;

  const PW = 360;
  const GAP = 26;
  const px = (i: number) => 74 + i * (PW + GAP);
  const TONES = [palette.ok, palette.cache, palette.accent];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Three tokens, three jobs'}
      </Label>

      {TOKENS.map((token, i) => {
        const tone = TONES[i] as string;
        const x = px(i);
        const lit = active === i ? 1 : 0.52;
        return (
          <g key={token.name} opacity={lit}>
            <rect
              x={x}
              y={110}
              width={PW}
              height={472}
              rx={12}
              fill={palette.surface}
              stroke={active === i ? tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.4}
            />
            <Chip
              x={x + 24}
              y={166}
              width={PW - 48}
              text={token.name}
              color={tone}
              height={46}
              size={19}
            />

            {/* Where it goes. */}
            <Server x={x + 84} y={268} width={104} height={62} label="app" />
            <Arrow
              from={{ x: x + 140, y: 268 }}
              to={{ x: x + 232, y: 268 }}
              color={i === 2 ? palette.textMuted : tone}
              width={1.8}
              dashed={i === 2}
            />
            {i === 2 ? (
              <>
                <line
                  x1={x + 252}
                  y1={248}
                  x2={x + 292}
                  y2={288}
                  stroke={palette.danger}
                  strokeWidth={2.4}
                />
                <line
                  x1={x + 292}
                  y1={248}
                  x2={x + 252}
                  y2={288}
                  stroke={palette.danger}
                  strokeWidth={2.4}
                />
              </>
            ) : (
              <Server
                x={x + 288}
                y={268}
                width={110}
                height={62}
                label={i === 0 ? 'API' : 'auth server'}
                color={tone}
              />
            )}

            <line
              x1={x + 24}
              y1={348}
              x2={x + PW - 24}
              y2={348}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <Label x={x + 24} y={382} size={16} anchor="start" color={palette.textMuted}>
              {'Goes to'}
            </Label>
            <Label x={x + PW - 24} y={382} size={18} weight={600} anchor="end" color={palette.text}>
              {token.goesTo}
            </Label>
            <Label x={x + 24} y={420} size={16} anchor="start" color={palette.textMuted}>
              {'Lives for'}
            </Label>
            <Label x={x + PW - 24} y={420} size={18} weight={600} anchor="end" color={tone}>
              {token.lifetime}
            </Label>
            <Caption
              x={x + 24}
              y={476}
              lines={[...token.rule]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const CLAIMS = [
  'iss: https://auth.example',
  'aud: https://api.example',
  'exp: 2026-04-02T10:15Z',
  'scope: calendar.events.write',
  'sub: user-4471',
] as const;

const VALIDATION = [
  'Signature, against the issuer keys',
  'Issuer is the one you expect',
  'Audience is you',
  'Not expired',
  'Scope covers this endpoint',
] as const;

function ValidationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const REPLAY = 6.5;
  const replay = beat(frame, REPLAY, 0, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Validating a token you did not issue'}
      </Label>

      {/* The token. */}
      <rect
        x={100}
        y={118}
        width={470}
        height={244}
        rx={12}
        fill={palette.surface}
        stroke={palette.cache}
        strokeWidth={1.6}
      />
      {CLAIMS.map((claim, i) => (
        <text
          key={claim}
          x={128}
          y={160 + i * 42}
          fontSize={19}
          fill={claim.startsWith('aud') ? palette.danger : palette.text}
          fontWeight={claim.startsWith('aud') ? 700 : 400}
          style={{ fontFamily: MONO_STACK }}
        >
          {claim}
        </text>
      ))}

      {/* What the receiving service must check. */}
      <rect
        x={636}
        y={118}
        width={544}
        height={244}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {VALIDATION.map((check, i) => {
        const audience = check.startsWith('Audience');
        return (
          <g key={check}>
            <circle
              cx={668}
              cy={154 + i * 42}
              r={7}
              fill={audience ? palette.danger : palette.ok}
              opacity={audience ? 0.6 + 0.4 * replay : 0.85}
            />
            <Label
              x={692}
              y={154 + i * 42}
              size={19}
              weight={audience ? 700 : 500}
              anchor="start"
              color={audience ? palette.danger : palette.text}
            >
              {check}
            </Label>
          </g>
        );
      })}

      {/* Skip the audience check and the token travels. */}
      <Caption
        x={96}
        y={412}
        lines={['Three services that', 'trust this issuer']}
        size={18}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.45}
      />
      {[0, 1, 2].map((i) => {
        const x = 320 + i * 320;
        const intended = i === 0;
        return (
          <g key={i}>
            <Server
              x={x}
              y={486}
              width={160}
              height={74}
              label={intended ? 'api.example' : i === 1 ? 'billing.example' : 'admin.example'}
              color={intended ? palette.ok : palette.compute}
              status={!intended && replay > 0.7 ? 'danger' : undefined}
            />
            <Arrow
              from={{ x: 335, y: 372 }}
              to={{ x, y: 442 }}
              color={intended ? palette.ok : palette.danger}
              width={intended ? 2 : 2.4}
              opacity={intended ? 1 : replay}
            />
          </g>
        );
      })}
      <Label
        x={CONTENT.centreX}
        y={574}
        size={19}
        weight={600}
        color={palette.danger}
        opacity={replay}
      >
        {'Audience unchecked: all three accept it'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

const CLOSING = [
  { question: 'What could they do?', answer: 'scope' },
  { question: 'Where?', answer: 'audience' },
  { question: 'For how long?', answer: 'expiry' },
] as const;

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const strip = beat(frame, 2.2, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={150} size={FONT.heading} color={palette.accent}>
        {'The question to ask of any token'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={222}
        lines={[
          'If this token leaked right now, what could',
          'the finder do, where, and for how long?',
        ]}
        size={37}
        color={palette.text}
        lineHeight={1.4}
      />

      <g opacity={strip}>
        {CLOSING.map((item, i) => {
          const w = 320;
          const x = CONTENT.centreX - (3 * w + 2 * 24) / 2 + i * (w + 24);
          return (
            <g key={item.answer}>
              <rect
                x={x}
                y={372}
                width={w}
                height={88}
                rx={10}
                fill={palette.surface}
                stroke={palette.accent}
                strokeWidth={1.5}
              />
              <Label x={x + w / 2} y={402} size={19} color={palette.textMuted}>
                {item.question}
              </Label>
              <Label x={x + w / 2} y={434} size={24} weight={700} color={palette.accent} mono>
                {item.answer}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={508} size={19} color={palette.textMuted}>
          {'A design that cannot answer all three is not finished.'}
        </Label>
      </g>
    </Stage>
  );
}

export default function OauthAndOidc() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.1} name="password-or-token">
        <PasswordScene />
      </Scene>

      <Scene from={21.5} durationInSeconds={19.5} name="two-layers">
        <LayersScene />
      </Scene>

      <Scene from={41} durationInSeconds={32.5} name="the-flow">
        <FlowScene />
      </Scene>

      <Scene from={73.5} durationInSeconds={19.5} name="three-tokens">
        <TokensScene />
      </Scene>

      <Scene from={93} durationInSeconds={13} name="validation">
        <ValidationScene />
      </Scene>

      <Scene from={106} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
