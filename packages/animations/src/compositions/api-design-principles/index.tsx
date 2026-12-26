import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Designing an API That Survives Its Callers';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* -------------------------------------------------------------------------
 * Scene 1 — one diagram, six beats: a charge, a lost response, a retry that
 * duplicates it, and then the same sequence with an idempotency key.
 *
 * This is deliberately one `<Scene>`. The client, the API and the ledger are
 * the same three objects throughout, and the lesson is about what changes
 * between the first telling and the second — split across two scenes the
 * viewer would watch the picture be rebuilt instead of watching it change.
 * ---------------------------------------------------------------------- */

const ROW_Y = CONTENT.top + 100;
const CLIENT_X = 200;
const API_X = 630;
const LEDGER_X = 1060;
const RESPONSE_Y = ROW_Y + 52;

/** Scene-local seconds at which each beat starts. */
const BEATS = {
  firstCharge: 0,
  timeout: 5.6,
  retry: 11.6,
  keySent: 17.6,
  keyStored: 24.1,
  replay: 31.1,
} as const;

interface PanelProps {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  accent: string;
  /** 0..1; below 1 the panel is an outline waiting to be filled. */
  filled?: number;
  children?: React.ReactNode;
}

/** A titled box. Drawn as a dashed outline before its contents arrive, so the
 *  reveal fills a slot the viewer is already looking at. */
function Panel({ x, y, width, height, title, accent, filled = 1, children }: PanelProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={10}
        fill={withAlpha(palette.surface, 0.3 + 0.7 * filled)}
        stroke={filled > 0.5 ? accent : palette.border}
        strokeWidth={2}
        strokeDasharray={filled > 0.5 ? undefined : '7 7'}
        opacity={0.5 + 0.5 * filled}
      />
      <Label x={x + 14} y={y + 20} size={14} color={palette.textMuted} anchor="start">
        {title}
      </Label>
      {children}
    </g>
  );
}

function RetryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const after = (beat: number) => seconds >= beat;
  const ramp = (beat: number, over = 0.8) => progress(seconds, beat, over, easeOutCubic) as number;

  const charges = after(BEATS.retry) && !after(BEATS.keySent) ? 2 : 1;
  const keysKnown = after(BEATS.keyStored);
  const replaying = after(BEATS.replay);
  const withKey = after(BEATS.keySent);

  /** The response that never came. Capped, so the line visibly stops short. */
  const lostResponse = withKey ? 0 : 0.52;

  /* The panels and the readout say what is true at this beat, not what will be
     true at the end of the scene. */
  const clientNotes = replaying
    ? ['attempt 1  timed out', 'attempt 2  same key', 'charged once']
    : withKey
      ? ['attempt 1  timed out', 'key 8f2c9d1a sent', 'waiting']
      : after(BEATS.retry)
        ? ['attempt 1  timed out', 'attempt 2  retried', 'charged ???']
        : after(BEATS.timeout)
          ? ['attempt 1  timed out', 'did it happen?', '']
          : ['attempt 1  sent', '', ''];

  const readout: { text: string; colour: string } = replaying
    ? { text: '1 charge for 1 intent', colour: palette.ok }
    : after(BEATS.retry) && !withKey
      ? { text: '2 charges for 1 intent', colour: palette.danger }
      : after(BEATS.timeout)
        ? { text: 'did the charge happen?', colour: palette.warn }
        : { text: '1 charge written', colour: palette.textMuted };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={70} size={FONT.heading} color={palette.textMuted}>
        {withKey ? 'The same two requests, with a key' : 'One intent, two attempts'}
      </Label>

      <Client x={CLIENT_X} y={ROW_Y} width={120} height={78} label="client" />
      <Server x={API_X} y={ROW_Y} width={148} height={78} label="payments API" />
      <Database x={LEDGER_X} y={ROW_Y} label="ledger" />

      {/* Request, write, response. All three are on screen from frame 0. */}
      <Arrow
        from={{ x: CLIENT_X + 62, y: ROW_Y - 8 }}
        to={{ x: API_X - 78, y: ROW_Y - 8 }}
        color={palette.client}
        width={2.4}
        label="POST /payments"
        labelOffset={-14}
      />
      <Arrow
        from={{ x: API_X + 78, y: ROW_Y }}
        to={{ x: LEDGER_X - 58, y: ROW_Y }}
        color={palette.data}
        width={2.4}
        label="charge"
        labelOffset={-14}
      />
      <Arrow
        from={{ x: API_X - 78, y: RESPONSE_Y }}
        to={{ x: CLIENT_X + 62, y: RESPONSE_Y }}
        progress={replaying ? 1 : lostResponse}
        color={replaying ? palette.ok : palette.danger}
        width={2.4}
        opacity={replaying || !withKey ? 1 : 0.18}
      />
      {!withKey ? (
        <Label x={CLIENT_X + 232} y={RESPONSE_Y + 24} size={15} color={palette.danger}>
          response lost
        </Label>
      ) : null}
      {replaying ? (
        <Label x={CLIENT_X + 232} y={RESPONSE_Y + 24} size={15} color={palette.ok}>
          replayed, not re-executed
        </Label>
      ) : null}

      {/* The key the client generates, tagged onto the request. Kept left of
          the centred heading, which it otherwise sits across. */}
      <g opacity={withKey ? ramp(BEATS.keySent) : 0}>
        <rect
          x={CLIENT_X - 50}
          y={ROW_Y - 84}
          width={272}
          height={42}
          rx={8}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={2}
        />
        {/* Mono 13px in a 272px box with 16px padding: 28 characters. */}
        <Label
          x={CLIENT_X - 34}
          y={ROW_Y - 63}
          size={13}
          color={palette.accent}
          anchor="start"
          mono
        >
          Idempotency-Key: 8f2c9d1a
        </Label>
        <Arrow
          from={{ x: CLIENT_X + 112, y: ROW_Y - 42 }}
          to={{ x: CLIENT_X + 146, y: ROW_Y - 18 }}
          color={palette.accent}
          width={1.6}
          opacity={0.8}
        />
      </g>

      {/* What the client knows it did. */}
      <Panel
        x={110}
        y={CONTENT.centreY + 10}
        width={290}
        height={128}
        title="what the client knows"
        accent={palette.border}
      >
        <Caption
          x={126}
          y={CONTENT.centreY + 54}
          anchor="start"
          size={15}
          lineHeight={1.6}
          color={palette.text}
          lines={clientNotes}
        />
      </Panel>

      {/* The key store: outlined from the first frame, filled on its beat. */}
      <Panel
        x={480}
        y={CONTENT.centreY + 10}
        width={320}
        height={128}
        title="idempotency keys"
        accent={palette.accent}
        filled={keysKnown ? ramp(BEATS.keyStored) : 0}
      >
        {keysKnown ? (
          <g opacity={ramp(BEATS.keyStored)}>
            <Label
              x={496}
              y={CONTENT.centreY + 56}
              size={14}
              color={palette.text}
              anchor="start"
              mono
            >
              8f2c9d1a
            </Label>
            <Label
              x={496}
              y={CONTENT.centreY + 82}
              size={14}
              color={palette.textMuted}
              anchor="start"
              mono
            >
              201 pay_41 created
            </Label>
            <Label x={496} y={CONTENT.centreY + 108} size={13} color={palette.ok} anchor="start">
              written in the charge transaction
            </Label>
          </g>
        ) : (
          <Label x={640} y={CONTENT.centreY + 76} size={15} color={palette.textMuted}>
            nothing remembers the attempt
          </Label>
        )}
      </Panel>

      {/* The ledger, which is the thing that must not be written twice. */}
      <Panel
        x={880}
        y={CONTENT.centreY + 10}
        width={300}
        height={128}
        title="ledger"
        accent={palette.data}
      >
        {Array.from({ length: charges }, (_, i) => (
          <g key={i} opacity={i === 0 ? 1 : ramp(BEATS.retry)}>
            <rect
              x={896}
              y={CONTENT.centreY + 38 + i * 40}
              width={268}
              height={32}
              rx={6}
              fill={withAlpha(i === 0 ? palette.data : palette.danger, 0.2)}
              stroke={i === 0 ? palette.data : palette.danger}
              strokeWidth={1.5}
            />
            <Label
              x={910}
              y={CONTENT.centreY + 54 + i * 40}
              size={14}
              color={palette.text}
              anchor="start"
              mono
            >
              {i === 0 ? 'charge  49.00  pay_41' : 'charge  49.00  pay_42'}
            </Label>
          </g>
        ))}
      </Panel>

      <g>
        <text
          x={CONTENT.centreX}
          y={CONTENT.bottom - 22}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={readout.colour}
          style={{ fontFamily: MONO_STACK }}
        >
          {readout.text}
        </text>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 2 — status codes on the left, the error envelope on the right. Both
 * complete from the first frame; the cue moves the emphasis across them.
 * ---------------------------------------------------------------------- */

interface CodeRow {
  code: string;
  meaning: string;
  tone: 'client' | 'server';
}

const CODE_ROWS: readonly CodeRow[] = [
  { code: '400', meaning: 'malformed; retrying cannot help', tone: 'client' },
  { code: '401 403', meaning: 'not signed in, versus not allowed', tone: 'client' },
  { code: '404', meaning: 'no such resource, or none you may see', tone: 'client' },
  { code: '409', meaning: 'conflicts with the current state', tone: 'client' },
  { code: '429', meaning: 'slow down; Retry-After says how much', tone: 'client' },
  { code: '5xx', meaning: 'mine, not yours; a retry is reasonable', tone: 'server' },
];

const FIELD_ROWS: readonly { name: string; purpose: string }[] = [
  { name: 'code', purpose: 'stable; client code branches on this' },
  { name: 'message', purpose: 'for a human, and says what to do' },
  { name: 'request_id', purpose: 'turns "it failed once" into a log line' },
  { name: 'details', purpose: 'structured, so a form can point at a field' },
];

const CODE_ROW_H = 50;
const CODE_GAP = 10;

function ErrorsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const codesCue = 5.5 * FPS;
  const envelopeCue = 12.5 * FPS;
  const branchCue = 19 * FPS;
  const codesEmphasis = heldEmphasis(frame, codesCue);
  const envelopeEmphasis = heldEmphasis(frame, envelopeCue);

  const top = stackTop(CODE_ROWS.length, CODE_ROW_H, CODE_GAP) + 26;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <line
        x1={CONTENT.centreX + 8}
        y1={118}
        x2={CONTENT.centreX + 8}
        y2={CONTENT.bottom - 16}
        stroke={palette.border}
        strokeWidth={1}
        opacity={0.6}
      />

      <g opacity={codesEmphasis}>
        <Label x={104} y={110} size={21} weight={700} color={palette.text} anchor="start">
          Whose problem is it?
        </Label>
        {CODE_ROWS.map((row, i) => {
          const y = top + i * (CODE_ROW_H + CODE_GAP);
          const accent = row.tone === 'server' ? palette.warn : palette.client;
          return (
            <g key={row.code}>
              <rect
                x={104}
                y={y}
                width={106}
                height={CODE_ROW_H}
                rx={8}
                fill={withAlpha(accent, 0.18)}
                stroke={accent}
                strokeWidth={1.8}
              />
              <Label x={157} y={y + CODE_ROW_H / 2} size={20} weight={700} color={accent} mono>
                {row.code}
              </Label>
              {/* 15px, left edge 226, panel ends at 600: 44 characters. */}
              <Label x={226} y={y + CODE_ROW_H / 2} size={15} color={palette.text} anchor="start">
                {row.meaning}
              </Label>
            </g>
          );
        })}
        <Caption
          x={104}
          y={top + CODE_ROWS.length * (CODE_ROW_H + CODE_GAP) + 26}
          anchor="start"
          size={16}
          color={palette.textMuted}
          lines={['4xx: change something.   5xx: this may work later.']}
        />
      </g>

      <g opacity={envelopeEmphasis}>
        <Label x={700} y={110} size={21} weight={700} color={palette.text} anchor="start">
          One error shape, forever
        </Label>
        {FIELD_ROWS.map((row, i) => {
          const y = top + i * 76;
          const isCode = row.name === 'code';
          const lit = isCode ? heldEmphasis(frame, branchCue, 0.75) : 1;
          return (
            <g key={row.name} opacity={lit}>
              <rect
                x={700}
                y={y}
                width={476}
                height={62}
                rx={8}
                fill={palette.surface}
                stroke={isCode ? palette.accent : palette.border}
                strokeWidth={isCode ? 2 : 1.5}
              />
              <Label
                x={718}
                y={y + 24}
                size={16}
                color={isCode ? palette.accent : palette.text}
                anchor="start"
                mono
              >
                {row.name}
              </Label>
              {/* 14px from x=718 inside a 476px box: 54 characters. */}
              <Label x={718} y={y + 46} size={14} color={palette.textMuted} anchor="start">
                {row.purpose}
              </Label>
            </g>
          );
        })}
        <Caption
          x={700}
          y={top + FIELD_ROWS.length * 76 + 18}
          anchor="start"
          size={16}
          color={palette.textMuted}
          lines={['Never branch on the message. You will reword it.']}
        />
        <rect
          x={700}
          y={top + FIELD_ROWS.length * 76 + 44}
          width={476}
          height={76}
          rx={8}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        {/* Mono 16px from x=718 inside a 476px box: 47 characters. */}
        <Label
          x={718}
          y={top + FIELD_ROWS.length * 76 + 74}
          size={16}
          color={palette.accent}
          anchor="start"
          mono
        >
          {'"shipment_already_delivered"'}
        </Label>
        <Label
          x={718}
          y={top + FIELD_ROWS.length * 76 + 100}
          size={14}
          color={palette.textMuted}
          anchor="start"
        >
          the same string next year, whatever the wording says
        </Label>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 3 — what you can change, and what you cannot.
 * ---------------------------------------------------------------------- */

const ADDITIVE = [
  'a new optional request field',
  'a new field in a response',
  'a new endpoint',
  'a value in an open enum',
];

const BREAKING = [
  'removing or renaming a field',
  'tightening validation that passed',
  'changing a default',
  'making a parameter required',
  'narrowing what a value means',
];

const CHANGE_ROW_H = 46;
const CHANGE_GAP = 12;

const DEPRECATION = [
  'ship it beside the old',
  'measure who still calls',
  'announce a date',
  'then remove',
];
const CHIP_W = 230;
const CHIP_GAP = 44;

function ChangeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const breakingCue = 6 * FPS;
  const addEmphasis = heldEmphasis(frame, 0, 0.75);
  const breakEmphasis = heldEmphasis(frame, breakingCue);
  // Lifted clear of the deprecation strip along the bottom of the frame.
  const top = stackTop(BREAKING.length, CHANGE_ROW_H, CHANGE_GAP) - 8;

  const column = (
    items: readonly string[],
    x: number,
    accent: string,
    mark: string,
    heading: string,
    emphasis: number,
  ) => (
    <g opacity={emphasis}>
      <Label x={x} y={top - 52} size={21} weight={700} color={accent} anchor="start">
        {heading}
      </Label>
      {items.map((item, i) => {
        const y = top + i * (CHANGE_ROW_H + CHANGE_GAP);
        return (
          <g key={item}>
            <rect
              x={x}
              y={y}
              width={476}
              height={CHANGE_ROW_H}
              rx={8}
              fill={withAlpha(accent, 0.12)}
              stroke={accent}
              strokeWidth={1.6}
            />
            <Label x={x + 24} y={y + CHANGE_ROW_H / 2} size={20} weight={700} color={accent}>
              {mark}
            </Label>
            {/* 16px from x+48 inside a 476px box: 44 characters. */}
            <Label
              x={x + 48}
              y={y + CHANGE_ROW_H / 2}
              size={16}
              color={palette.text}
              anchor="start"
            >
              {item}
            </Label>
          </g>
        );
      })}
    </g>
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={76} size={24} weight={700} color={palette.text}>
        You can add. You cannot remove or re-mean.
      </Label>
      {column(ADDITIVE, 104, palette.ok, '+', 'Safe', addEmphasis)}
      {column(BREAKING, 700, palette.danger, '-', 'Breaking', breakEmphasis)}

      {/* The way out when a change cannot be additive. Present from frame 0 so
          the lower third of the frame is never empty. */}
      <g opacity={breakEmphasis}>
        {DEPRECATION.map((step, i) => {
          const x = 114 + i * (CHIP_W + CHIP_GAP);
          return (
            <g key={step}>
              <rect
                x={x}
                y={CONTENT.bottom - 78}
                width={CHIP_W}
                height={48}
                rx={24}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.5}
              />
              {/* 14px inside a 230px chip: 27 characters. */}
              <Label x={x + CHIP_W / 2} y={CONTENT.bottom - 54} size={14} color={palette.text}>
                {step}
              </Label>
              {i < DEPRECATION.length - 1 ? (
                <Arrow
                  from={{ x: x + CHIP_W + 6, y: CONTENT.bottom - 54 }}
                  to={{ x: x + CHIP_W + CHIP_GAP - 6, y: CONTENT.bottom - 54 }}
                  color={palette.border}
                  width={1.6}
                />
              ) : null}
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={CONTENT.bottom - 104} size={15} color={palette.textMuted}>
          when it cannot be additive
        </Label>
      </g>
    </Stage>
  );
}

/* -------------------------------------------------------------------------
 * Scene 4 — the questions to ask of any endpoint.
 * ---------------------------------------------------------------------- */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={clamp01(opacity)} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={238} size={FONT.heading} color={palette.accent}>
          Ask of every endpoint
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={304}
          lines={['What does a caller do with this error?', 'What happens if they send it twice?']}
          size={36}
          color={palette.text}
          lineHeight={1.45}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={414}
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

export default function ApiDesignPrinciples() {
  return (
    <LessonVideo title={title} eyebrow="API Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={37.6} name="retry-and-key">
        <RetryScene />
      </Scene>

      <Scene from={40} durationInSeconds={25.5} name="errors">
        <ErrorsScene />
      </Scene>

      <Scene from={65.5} durationInSeconds={13} name="change">
        <ChangeScene />
      </Scene>

      <Scene from={78.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
