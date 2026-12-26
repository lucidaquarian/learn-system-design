import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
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

export const title = 'Authentication vs Authorization';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: on screen from frame 0, foreground on its cue. */
const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** A chip of mono text — a token, a principal, an action, a resource. */
function Chip({
  x,
  y,
  width,
  text,
  color,
  opacity = 1,
  height = 42,
  size = 18,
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

/**
 * One request that passes every check it is given, and the check it was never
 * given. The ledger is drawn complete from the first frame — four rows plus an
 * outlined fifth slot — so the frame is never a heading over an empty panel,
 * and the cues light the rows rather than deliver them.
 */
const CHECKS = [
  'signature verifies',
  'token not expired',
  'user 4471 exists',
  'invoice 8821 found',
] as const;

function RequestScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const RETURN = 5.6;
  const OWNER = 11.1;
  const VERDICT = 17.1;

  const returned = beat(frame, RETURN, 0.5, 16);
  const owner = beat(frame, OWNER, 0, 16);
  const verdict = beat(frame, VERDICT, 0, 14);

  const PATH_Y = 240;
  const LEDGER_TOP = 352;
  const rowY = (i: number) => 384 + i * 36;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Every check the handler ran'}
      </Label>

      {/* The request. 36 mono characters is the ceiling for line two here. */}
      <rect
        x={310}
        y={92}
        width={660}
        height={76}
        rx={10}
        fill={palette.surface}
        stroke={palette.client}
        strokeWidth={1.6}
      />
      <text
        x={640}
        y={126}
        textAnchor="middle"
        fontSize={24}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'GET /api/invoices/8821'}
      </text>
      <text
        x={640}
        y={154}
        textAnchor="middle"
        fontSize={17}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'Authorization: Bearer eyJhbGciOi...'}
      </text>

      {/* The path the request takes. */}
      <Client x={150} y={PATH_Y} width={100} height={74} label="client" />
      <Server
        x={420}
        y={PATH_Y}
        width={124}
        height={70}
        label="gateway"
        color={palette.route}
        highlight={0.4}
      />
      <Server x={700} y={PATH_Y} width={152} height={70} label="invoice service" />
      <Database x={980} y={PATH_Y} width={104} height={82} label="invoices" />

      <Arrow from={{ x: 204, y: PATH_Y }} to={{ x: 352, y: PATH_Y }} color={palette.client} />
      <Arrow from={{ x: 486, y: PATH_Y }} to={{ x: 618, y: PATH_Y }} color={palette.client} />
      <Arrow from={{ x: 780, y: PATH_Y }} to={{ x: 922, y: PATH_Y }} color={palette.client} />

      {/* The response. Present from the start, and it turns the colour of the
          verdict once the ownership row has landed. */}
      <g opacity={returned}>
        <Arrow
          from={{ x: 930, y: 324 }}
          to={{ x: 190, y: 324 }}
          color={verdict > 0.5 ? palette.danger : palette.ok}
          width={2.2}
        />
        {/* Under the return arrow, not over it: at y=306 this sat on top of the
            'gateway' and 'invoice service' labels, which hang at about 294. The
            gap between the arrow (324) and the ledger (352) is the only clear
            band on this row. */}
        <Label
          x={560}
          y={338}
          size={17}
          weight={600}
          color={verdict > 0.5 ? palette.danger : palette.ok}
          mono
        >
          {'200 OK  ·  invoice 8821'}
        </Label>
      </g>

      {/* The ledger. */}
      <rect
        x={180}
        y={LEDGER_TOP}
        width={920}
        height={230}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {CHECKS.map((check, i) => (
        <g key={check} opacity={0.55 + 0.45 * returned}>
          <text
            x={214}
            y={rowY(i) + 6}
            fontSize={19}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {check}
          </text>
          <text
            x={1066}
            y={rowY(i) + 6}
            textAnchor="end"
            fontSize={18}
            fontWeight={700}
            fill={palette.ok}
          >
            {'passed'}
          </text>
        </g>
      ))}

      <line
        x1={214}
        y1={518}
        x2={1066}
        y2={518}
        stroke={palette.border}
        strokeWidth={1.3}
        strokeDasharray="6 6"
      />

      {/* The row that was never on the list: an outlined slot from frame 0
          that fills in on its cue, so the reveal lands in a space the viewer
          is already looking at. */}
      <rect
        x={198}
        y={528}
        width={884}
        height={42}
        rx={8}
        fill={owner > 0.05 ? withAlpha(palette.danger, 0.14) : 'none'}
        stroke={palette.danger}
        strokeWidth={1.5}
        strokeDasharray={owner > 0.85 ? undefined : '8 7'}
        opacity={0.5 + 0.5 * owner}
      />
      <text
        x={214}
        y={555}
        fontSize={19}
        fill={palette.text}
        opacity={0.45 + 0.55 * owner}
        style={{ fontFamily: MONO_STACK }}
      >
        {'8821 belongs to user 4471'}
      </text>
      <text
        x={1066}
        y={555}
        textAnchor="end"
        fontSize={18}
        fontWeight={700}
        fill={palette.danger}
        opacity={owner}
      >
        {'never asked'}
      </text>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** The two questions side by side, and the asymmetry in how they fail. */
function TwoQuestionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BREAKS = 6.0;
  const SILENT = 12.5;

  const breaks = beat(frame, BREAKS, 0.4, 16);
  const silent = beat(frame, SILENT, 0.35, 16);

  const panel = (x: number, w: number, accent: string) => (
    <rect
      x={x}
      y={104}
      width={w}
      height={478}
      rx={12}
      fill={palette.surface}
      stroke={accent}
      strokeWidth={1.5}
      opacity={0.9}
    />
  );

  const W = 564;
  const LEFT = 64;
  const RIGHT = 652;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two questions, not one'}
      </Label>

      {panel(LEFT, W, palette.client)}
      {panel(RIGHT, W, palette.route)}

      {/* Authentication. */}
      <Label x={LEFT + 36} y={150} size={27} weight={700} anchor="start" color={palette.client}>
        {'Authentication'}
      </Label>
      <Label x={LEFT + 36} y={184} size={19} anchor="start" color={palette.textMuted}>
        {'Who is calling?'}
      </Label>
      <Chip x={LEFT + 36} y={240} width={200} text="Bearer eyJ..." color={palette.client} />
      <Arrow
        from={{ x: LEFT + 248, y: 240 }}
        to={{ x: LEFT + 304, y: 240 }}
        color={palette.client}
      />
      <Chip x={LEFT + 316} y={240} width={190} text="user 4471" color={palette.compute} />
      <Label x={LEFT + 36} y={300} size={17} anchor="start" color={palette.text}>
        {'The connection now has a name.'}
      </Label>

      {/* Authorization. */}
      <Label x={RIGHT + 36} y={150} size={27} weight={700} anchor="start" color={palette.route}>
        {'Authorization'}
      </Label>
      <Label x={RIGHT + 36} y={184} size={19} anchor="start" color={palette.textMuted}>
        {'What may that name touch?'}
      </Label>
      <Chip x={RIGHT + 36} y={240} width={150} text="user 4471" color={palette.compute} />
      <Chip x={RIGHT + 196} y={240} width={92} text="read" color={palette.route} />
      <Chip x={RIGHT + 298} y={240} width={196} text="invoice 8821" color={palette.data} />
      <Arrow
        from={{ x: RIGHT + 265, y: 266 }}
        to={{ x: RIGHT + 265, y: 292 }}
        color={palette.route}
      />
      <Chip
        x={RIGHT + 185}
        y={316}
        width={160}
        text="allow / deny"
        color={palette.route}
        size={17}
      />

      <line
        x1={LEFT + 36}
        y1={366}
        x2={LEFT + W - 36}
        y2={366}
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <line
        x1={RIGHT + 36}
        y1={366}
        x2={RIGHT + W - 36}
        y2={366}
        stroke={palette.border}
        strokeWidth={1.3}
      />

      {/* How each one fails. Both columns are present from frame 0 at reduced
          emphasis; the cue moves the eye rather than delivering the text. */}
      <g opacity={breaks}>
        <Label x={LEFT + 36} y={398} size={16} anchor="start" color={palette.textMuted}>
          {'When it breaks'}
        </Label>
        <Caption
          x={LEFT + 36}
          y={430}
          lines={['Strangers get in, and the logs', 'fill with accounts nobody', 'recognises.']}
          size={19}
          anchor="start"
          color={palette.text}
          lineHeight={1.4}
        />
        <Label x={RIGHT + 36} y={398} size={16} anchor="start" color={palette.textMuted}>
          {'When it breaks'}
        </Label>
        <Caption
          x={RIGHT + 36}
          y={430}
          lines={['Customers read each other, and', 'every single response is a', '200 OK.']}
          size={19}
          anchor="start"
          color={palette.text}
          lineHeight={1.4}
        />
      </g>

      <g opacity={silent}>
        <rect
          x={LEFT + 36}
          y={518}
          width={W - 72}
          height={44}
          rx={8}
          fill={withAlpha(palette.ok, 0.16)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label x={LEFT + W / 2} y={540} size={21} weight={700} color={palette.ok}>
          {'Loud'}
        </Label>
        <rect
          x={RIGHT + 36}
          y={518}
          width={W - 72}
          height={44}
          rx={8}
          fill={withAlpha(palette.danger, 0.16)}
          stroke={palette.danger}
          strokeWidth={1.5}
        />
        <Label x={RIGHT + W / 2} y={540} size={21} weight={700} color={palette.danger}>
          {'Silent'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Sessions and tokens: the same trust, moved by two different routes. */
const SESSION_NOTES: readonly [string, 'text' | 'ok' | 'warn'][] = [
  ['Checked by a lookup, every request', 'text'],
  ['Revoking is a delete', 'ok'],
  ['Effective on the very next request', 'ok'],
  ['Costs a round trip to the store', 'warn'],
];

const TOKEN_NOTES: readonly [string, 'text' | 'ok' | 'warn'][] = [
  ['Checked by signature, no lookup', 'text'],
  ['Works where issuer is not validator', 'ok'],
  ['Valid until it expires', 'warn'],
  ['Nothing to delete', 'warn'],
];

function SessionsAndTokensScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TOKEN = 6.5;
  const COMPROMISE = 13.0;

  const session = 1 - 0.3 * beat(frame, TOKEN, 0, 16);
  const token = beat(frame, TOKEN, 0.6, 16);
  const compromise = beat(frame, COMPROMISE, 0.35, 16);

  const W = 564;
  const LEFT = 64;
  const RIGHT = 652;

  const notes = (x: number, rows: typeof SESSION_NOTES, opacity: number) => (
    <g opacity={opacity}>
      {rows.map(([text, tone], i) => {
        const colour =
          tone === 'ok' ? palette.ok : tone === 'warn' ? palette.warn : palette.textMuted;
        return (
          <g key={text}>
            <circle cx={x + 8} cy={346 + i * 36} r={4.5} fill={colour} />
            <Label
              x={x + 26}
              y={346 + i * 36}
              size={18}
              anchor="start"
              color={tone === 'text' ? palette.text : colour}
            >
              {text}
            </Label>
          </g>
        );
      })}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Where the truth lives'}
      </Label>

      <rect
        x={LEFT}
        y={104}
        width={W}
        height={396}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
        opacity={session}
      />
      <rect
        x={RIGHT}
        y={104}
        width={W}
        height={396}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
        opacity={0.75 + 0.25 * token}
      />

      {/* Session. */}
      <g opacity={session}>
        <Label x={LEFT + 36} y={146} size={25} weight={700} anchor="start" color={palette.data}>
          {'Session'}
        </Label>
        <Label x={LEFT + 36} y={176} size={17} anchor="start" color={palette.textMuted}>
          {'An opaque id; the facts stay on the server'}
        </Label>
        <Client x={LEFT + 90} y={244} width={92} height={66} label="client" />
        <Arrow
          from={{ x: LEFT + 140, y: 244 }}
          to={{ x: LEFT + 326, y: 244 }}
          color={palette.data}
          label="sid=9f3c"
          labelOffset={-14}
        />
        <Database x={LEFT + 400} y={244} width={104} height={80} label="session store" />
        {notes(LEFT + 36, SESSION_NOTES, 1)}
      </g>

      {/* Signed token. */}
      <g opacity={0.6 + 0.4 * token}>
        <Label x={RIGHT + 36} y={146} size={25} weight={700} anchor="start" color={palette.cache}>
          {'Signed token'}
        </Label>
        <Label x={RIGHT + 36} y={176} size={17} anchor="start" color={palette.textMuted}>
          {'The facts travel with the request'}
        </Label>
        <Client x={RIGHT + 90} y={244} width={92} height={66} label="client" />
        <Arrow
          from={{ x: RIGHT + 140, y: 244 }}
          to={{ x: RIGHT + 326, y: 244 }}
          color={palette.cache}
          label="signed claims"
          labelOffset={-14}
        />
        <Server
          x={RIGHT + 400}
          y={244}
          width={120}
          height={66}
          label="any service"
          sublabel="holds the public key"
        />
        {notes(RIGHT + 36, TOKEN_NOTES, 1)}
      </g>

      {/* The compromise every real system lands on. */}
      <rect
        x={LEFT}
        y={520}
        width={CONTENT.right - CONTENT.left}
        height={62}
        rx={10}
        fill={withAlpha(palette.accent, 0.12)}
        stroke={palette.accent}
        strokeWidth={1.5}
        opacity={compromise}
      />
      <Label
        x={CONTENT.centreX}
        y={551}
        size={21}
        weight={600}
        color={palette.text}
        opacity={compromise}
      >
        {'Minutes-long access token, plus a refresh token kept out of the browser'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/**
 * Roles, attributes and relationships. All three panels are drawn from frame 0
 * and the cue moves a focus ring across them — the complete-set pattern, rather
 * than one panel arriving per cue.
 */
interface ModelPanel {
  heading: string;
  rule: readonly string[];
  fits: string;
  costs: readonly string[];
}

const MODELS: readonly ModelPanel[] = [
  {
    heading: 'Roles (RBAC)',
    rule: ['admin may delete', 'viewer may not'],
    fits: 'Coarse product tiers',
    costs: ['One role per exception,', 'until there are 400'],
  },
  {
    heading: 'Attributes (ABAC)',
    rule: ['EU staff, managed device,', 'records marked internal'],
    fits: 'Compliance constraints',
    costs: ['Several sources, each of', 'which can be stale'],
  },
  {
    heading: 'Relationships (ReBAC)',
    rule: ['member of a team that', 'owns the folder'],
    fits: 'Anything users can share',
    costs: ['A graph traversal, with', 'its own store and budget'],
  },
];

function ModelsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.5];
  const active = seconds >= (AT[2] as number) ? 2 : seconds >= (AT[1] as number) ? 1 : 0;

  const PW = 360;
  const GAP = 26;
  const px = (i: number) => 74 + i * (PW + GAP);
  const TONES = [palette.route, palette.cache, palette.edge];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to decide'}
      </Label>

      {MODELS.map((model, i) => {
        const lit = active === i ? 1 : 0.52;
        const tone = TONES[i] as string;
        const x = px(i);
        return (
          <g key={model.heading} opacity={lit}>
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
            <Label x={x + 24} y={152} size={23} weight={700} anchor="start" color={tone}>
              {model.heading}
            </Label>

            {/* The rule, in the shape the model actually writes it. */}
            <rect
              x={x + 24}
              y={176}
              width={PW - 48}
              height={66}
              rx={8}
              fill={palette.bg}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            {model.rule.map((line, j) => (
              <text
                key={line}
                x={x + 40}
                y={202 + j * 24}
                fontSize={16}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {line}
              </text>
            ))}

            {/* A small picture of the decision each model makes. */}
            {i === 0 ? (
              <g>
                {['admin', 'billing', 'viewer'].map((role, j) => (
                  <g key={role}>
                    <Chip
                      x={x + 24}
                      y={288 + j * 44}
                      width={136}
                      text={role}
                      color={tone}
                      height={34}
                      size={15}
                    />
                    {[0, 1, 2, 3].map((k) => (
                      <circle
                        key={k}
                        cx={x + 184 + k * 28}
                        cy={288 + j * 44}
                        r={7}
                        fill={k <= 2 - j ? tone : 'none'}
                        stroke={tone}
                        strokeWidth={1.4}
                        opacity={k <= 2 - j ? 0.8 : 0.4}
                      />
                    ))}
                  </g>
                ))}
                {/* The drift, drawn rather than described. */}
                <Chip
                  x={x + 24}
                  y={420}
                  width={288}
                  text="+ 61 one-off roles"
                  color={palette.warn}
                  height={34}
                  size={15}
                />
              </g>
            ) : null}

            {i === 1 ? (
              <g>
                {['region = EU', 'device = managed', 'class = internal'].map((attr, j) => (
                  <Chip
                    key={attr}
                    x={x + 24}
                    y={288 + j * 40}
                    width={188}
                    text={attr}
                    color={tone}
                    height={32}
                    size={14}
                  />
                ))}
                {[0, 1, 2].map((j) => (
                  <Arrow
                    key={j}
                    from={{ x: x + 216, y: 288 + j * 40 }}
                    to={{ x: x + 268, y: 328 }}
                    color={tone}
                    width={1.4}
                    opacity={0.8}
                  />
                ))}
                <Chip
                  x={x + 272}
                  y={328}
                  width={64}
                  text="rule"
                  color={tone}
                  height={44}
                  size={15}
                />
              </g>
            ) : null}

            {i === 2 ? (
              <g>
                {[
                  { label: 'user', cy: 290 },
                  { label: 'team', cy: 334 },
                  { label: 'folder', cy: 378 },
                ].map((node, j) => (
                  <g key={node.label}>
                    <Chip
                      x={x + 24 + j * 34}
                      y={node.cy}
                      width={130}
                      text={node.label}
                      color={tone}
                      height={32}
                      size={15}
                    />
                    <Arrow
                      from={{ x: x + 90 + j * 34, y: node.cy + 17 }}
                      to={{ x: x + 108 + j * 34, y: node.cy + 27 }}
                      color={tone}
                      width={1.4}
                      head={false}
                      opacity={0.8}
                    />
                  </g>
                ))}
                <Chip
                  x={x + 126}
                  y={422}
                  width={130}
                  text="document"
                  color={tone}
                  height={32}
                  size={15}
                />
              </g>
            ) : null}

            <line
              x1={x + 24}
              y1={i === 2 ? 456 : 460}
              x2={x + PW - 24}
              y2={i === 2 ? 456 : 460}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <Label x={x + 24} y={482} size={15} anchor="start" color={palette.ok}>
              {`Fits: ${model.fits}`}
            </Label>
            <Caption
              x={x + 24}
              y={512}
              lines={[...model.costs]}
              size={16}
              anchor="start"
              color={palette.warn}
              lineHeight={1.4}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** What the gateway can decide, what only the handler can, and the deputy. */
function EnforcementScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const HANDLER = 6.5;
  const DEPUTY = 13.0;

  const handler = beat(frame, HANDLER, 0.35, 16);
  const deputy = beat(frame, DEPUTY, 0.3, 16);

  const PATH_Y = 250;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Who can actually make the decision'}
      </Label>

      {/* A trust boundary is a hard edge you cannot redraw, so it is solid
          (D-030). The name is drawn below at 14px rather than as Region's 12px
          corner caption, to carry the weight the boundary has in this lesson. */}
      <Region x={322} y={186} width={756} height={344} color={palette.border} solid />
      <Label x={344} y={206} size={14} weight={600} anchor="start" color={palette.textMuted}>
        {'Trust boundary'}
      </Label>

      <Client x={154} y={PATH_Y} width={100} height={74} label="client" />
      <Server x={424} y={PATH_Y} width={128} height={70} label="gateway" color={palette.route} />
      <Server x={706} y={PATH_Y} width={152} height={70} label="invoice service" />
      <Database x={980} y={PATH_Y} width={104} height={82} label="invoices" />

      <Arrow from={{ x: 208, y: PATH_Y }} to={{ x: 354, y: PATH_Y }} color={palette.client} />
      <Arrow from={{ x: 492, y: PATH_Y }} to={{ x: 624, y: PATH_Y }} color={palette.client} />
      <Arrow from={{ x: 786, y: PATH_Y }} to={{ x: 922, y: PATH_Y }} color={palette.client} />

      {/* What each place knows. Both badges are on screen from frame 0. */}
      <g>
        <rect
          x={330}
          y={100}
          width={224}
          height={64}
          rx={9}
          fill={withAlpha(palette.ok, 0.14)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Caption
          x={442}
          y={126}
          lines={['Authenticates, and', 'can close whole routes']}
          size={16}
          color={palette.ok}
          lineHeight={1.4}
        />
        <g opacity={handler}>
          <rect
            x={592}
            y={100}
            width={254}
            height={64}
            rx={9}
            fill={withAlpha(palette.accent, 0.14)}
            stroke={palette.accent}
            strokeWidth={1.5}
          />
          <Caption
            x={719}
            y={126}
            lines={['Knows who owns 8821,', 'because it read the row']}
            size={16}
            color={palette.accent}
            lineHeight={1.4}
          />
        </g>
      </g>

      {/* The deputy: broad credentials, used on a user's behalf. */}
      <g opacity={deputy}>
        <Server
          x={560}
          y={430}
          width={168}
          height={70}
          label="reporting service"
          color={palette.compute}
          status={deputy > 0.8 ? 'danger' : undefined}
        />
        <Chip
          x={700}
          y={430}
          width={242}
          text="reads every account"
          color={palette.danger}
          height={38}
          size={16}
        />
        <Arrow
          from={{ x: 424, y: 288 }}
          via={[{ x: 424, y: 430 }]}
          to={{ x: 468, y: 430 }}
          color={palette.route}
          width={1.8}
        />
        <Arrow
          from={{ x: 648, y: 430 }}
          to={{ x: 694, y: 430 }}
          color={palette.danger}
          width={1.8}
        />
        <Arrow
          from={{ x: 950, y: 430 }}
          via={[{ x: 1020, y: 430 }]}
          to={{ x: 1020, y: 300 }}
          color={palette.danger}
          width={2.2}
        />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={556}
        lines={[
          "Fixes: pass the user's token inward, ask an authorization service, or split the service.",
        ]}
        size={18}
        color={palette.text}
        opacity={0.4 + 0.6 * deputy}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

/** The review question, with the three things it is asking about. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const strip = beat(frame, 2.4, 0.4, 18);

  const ITEMS = ['Who is asking', 'What is being touched', 'Who knows both'] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={150} size={FONT.heading} color={palette.accent}>
        {'The question to ask in review'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={222}
        lines={['Which component knows both who is asking', 'and what is being touched?']}
        size={38}
        color={palette.text}
        lineHeight={1.4}
      />

      <g opacity={strip}>
        {ITEMS.map((item, i) => {
          const w = 320;
          const x = CONTENT.centreX - (3 * w + 2 * 24) / 2 + i * (w + 24);
          const tone = i === 2 ? palette.accent : palette.textMuted;
          return (
            <g key={item}>
              <rect
                x={x}
                y={372}
                width={w}
                height={72}
                rx={10}
                fill={i === 2 ? withAlpha(palette.accent, 0.14) : palette.surface}
                stroke={tone}
                strokeWidth={i === 2 ? 2 : 1.4}
              />
              <Label x={x + w / 2} y={408} size={21} weight={600} color={palette.text}>
                {item}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={492} size={19} color={palette.textMuted}>
          {'If the answer is none of them, that is the bug.'}
        </Label>
      </g>
    </Stage>
  );
}

export default function AuthnVsAuthz() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.1} name="the-request">
        <RequestScene />
      </Scene>

      <Scene from={25.5} durationInSeconds={18.5} name="two-questions">
        <TwoQuestionsScene />
      </Scene>

      <Scene from={44} durationInSeconds={19} name="sessions-and-tokens">
        <SessionsAndTokensScene />
      </Scene>

      <Scene from={63} durationInSeconds={19} name="three-models">
        <ModelsScene />
      </Scene>

      <Scene from={82} durationInSeconds={19.5} name="enforcement">
        <EnforcementScene />
      </Scene>

      <Scene from={101.5} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
