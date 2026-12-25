'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type LaneId = 'browser' | 'attacker' | 'app' | 'auth' | 'api';

interface Step {
  from: LaneId;
  to: LaneId;
  /** Drawn above the arrow. Kept short: SVG does not wrap. */
  text: string;
  tone: 'normal' | 'good' | 'bad';
  /** A note drawn under the arrow, where the step needs one. */
  note?: string;
}

interface Options {
  pkce: boolean;
  intercept: boolean;
  openid: boolean;
}

/**
 * The authorization code flow, step by step, with three switches that each
 * change the outcome rather than the decoration.
 *
 * The argument the widget is making: the code is not the credential. It is a
 * one-time voucher redeemed over a channel the browser never touches, and
 * PKCE is what binds that redemption to the client that started the flow.
 */
function stepsFor({ pkce, intercept, openid }: Options): Step[] {
  const steps: Step[] = [
    {
      from: 'app',
      to: 'browser',
      text: pkce ? 'redirect, with code_challenge' : 'redirect to /authorize',
      tone: 'normal',
      ...(pkce ? { note: 'challenge = S256(verifier)' } : {}),
    },
    {
      from: 'browser',
      to: 'auth',
      text: `GET /authorize  scope=${openid ? 'openid ' : ''}read`,
      tone: 'normal',
    },
    { from: 'auth', to: 'browser', text: 'sign in, then consent', tone: 'normal' },
    { from: 'auth', to: 'browser', text: '302 redirect_uri?code=\u2026', tone: 'normal' },
    { from: 'browser', to: 'app', text: 'code', tone: 'normal' },
  ];

  if (intercept) {
    steps.push({
      from: 'browser',
      to: 'attacker',
      text: 'code, copied in transit',
      tone: 'bad',
    });
  }

  const appExchange: Step = {
    from: 'app',
    to: 'auth',
    text: pkce ? 'POST /token  code + verifier' : 'POST /token  code',
    tone: 'normal',
    note: 'no browser in this call',
  };
  const appTokens: Step = {
    from: 'auth',
    to: 'app',
    text: openid ? 'access + refresh + id token' : 'access + refresh token',
    tone: 'good',
  };
  const attackerExchange: Step = {
    from: 'attacker',
    to: 'auth',
    text: 'POST /token  code',
    tone: 'bad',
  };

  if (intercept && !pkce) {
    /*
     * An authorization code is single use, so the race has a loser. Without
     * PKCE the attacker wins it: they redeem first, and the application that
     * started the flow is the one that gets invalid_grant.
     */
    steps.push(attackerExchange, {
      from: 'auth',
      to: 'attacker',
      text: 'access + refresh token',
      tone: 'bad',
      note: 'the code was everything',
    });
    steps.push(appExchange, {
      from: 'auth',
      to: 'app',
      text: '400 invalid_grant',
      tone: 'bad',
      note: 'already redeemed',
    });
    steps.push(
      { from: 'attacker', to: 'api', text: 'Authorization: Bearer \u2026', tone: 'bad' },
      { from: 'api', to: 'attacker', text: '200, to the wrong caller', tone: 'bad' },
    );
    return steps;
  }

  steps.push(appExchange, appTokens);

  if (intercept) {
    steps.push(attackerExchange, {
      from: 'auth',
      to: 'attacker',
      text: '400 invalid_grant',
      tone: 'good',
      note: 'no verifier to present',
    });
  }

  steps.push({ from: 'app', to: 'api', text: 'Authorization: Bearer \u2026', tone: 'normal' });
  steps.push({
    from: 'api',
    to: 'app',
    text: '200, after checking iss, aud, exp',
    tone: 'good',
  });

  return steps;
}

const LANE_NAME: Record<LaneId, string> = {
  browser: 'browser',
  attacker: 'attacker',
  app: 'app',
  auth: 'auth server',
  api: 'API',
};

interface TokenCard {
  name: string;
  lines: readonly string[];
  held: boolean;
}

function tokensFor({ openid, pkce, intercept }: Options): TokenCard[] {
  // When the attacker redeems first, the client that started the flow holds
  // nothing at all — which is the point the panel has to make honestly.
  const lost = intercept && !pkce;
  return [
    {
      name: 'access token',
      lines: lost
        ? ['The attacker has it.', 'Your app has nothing.']
        : ['Sent to the API.', 'Minutes, not weeks.'],
      held: !lost,
    },
    {
      name: 'refresh token',
      lines: lost
        ? ['The attacker has this too.', 'It lasts for weeks.']
        : ['Buys a new access token.', 'Never leaves the back end.'],
      held: !lost,
    },
    {
      name: 'id token',
      lines: !openid
        ? ['Only with the openid scope.', 'This is the OIDC half.']
        : lost
          ? ['Never issued to your app.', 'The exchange failed.']
          : ['Says who the user is.', 'Never sent to an API.'],
      held: openid && !lost,
    },
  ];
}

function verdictFor({ pkce, intercept }: Options): { lines: string[]; tone: 'good' | 'bad' } {
  if (intercept && pkce)
    return {
      lines: [
        "The attacker's exchange fails:",
        'the code is bound to a verifier',
        'it does not have.',
      ],
      tone: 'good',
    };
  if (intercept)
    return {
      lines: [
        'A code is single use, so the',
        'attacker redeems first and',
        'your exchange fails with 400.',
      ],
      tone: 'bad',
    };
  if (!pkce)
    return {
      lines: [
        'It works — and anyone who sees',
        'the code can redeem it first.',
        'Try intercepting it.',
      ],
      tone: 'bad',
    };
  return {
    lines: [
      'The code is a one-time voucher,',
      'useless without the verifier',
      'that never left the client.',
    ],
    tone: 'good',
  };
}

const WIDE = {
  width: 980,
  height: 560,
  seqLeft: 100,
  seqSpan: 528,
  headerY: 54,
  seqTop: 112,
  /** The sequence grows by three rows when the code is intercepted, so the
   *  row pitch is computed from the step count rather than fixed. */
  seqBottomLimit: 500,
  rowMax: 44,
  panelX: 692,
  panelW: 268,
  scale: 1,
} as const;

/* A lesson column is around 520px, so the stacked layout is the one most
   readers see: the sequence keeps the full width and the panel drops below. */
const COMPACT = {
  width: 560,
  height: 1000,
  seqLeft: 72,
  seqSpan: 416,
  headerY: 42,
  seqTop: 94,
  seqBottomLimit: 520,
  rowMax: 46,
  panelX: 24,
  panelW: 512,
  scale: 1.1,
} as const;

const DURATION = 170;

/** Rough advance width, used only to size a label's backing plate. */
const textWidth = (text: string, size: number, mono: boolean) =>
  text.length * size * (mono ? 0.6 : 0.52);

export type OAuthFlowProps = StaticFrameProps;

/**
 * The OAuth 2 authorization code flow, with PKCE, interception and the OIDC
 * identity token as three independent switches.
 */
export function OAuthFlow({ staticFrame, presentation = false }: OAuthFlowProps) {
  const palette = usePalette();
  const [pkce, setPkce] = useState(true);
  const [intercept, setIntercept] = useState(false);
  const [openid, setOpenid] = useState(true);
  // Painted finished on arrival; it replays only when the reader asks.
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const options: Options = { pkce, intercept, openid };
  const steps = stepsFor(options);
  const tokens = tokensFor(options);
  const verdict = verdictFor(options);

  const lanes: LaneId[] = intercept
    ? ['browser', 'attacker', 'app', 'auth', 'api']
    : ['browser', 'app', 'auth', 'api'];

  const toneColour = (tone: Step['tone']) =>
    tone === 'bad' ? palette.danger : tone === 'good' ? palette.ok : palette.client;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const laneX = (id: LaneId) => {
      const i = lanes.indexOf(id);
      return L.seqLeft + (i / (lanes.length - 1)) * L.seqSpan;
    };
    const row = Math.max(26, Math.min(L.rowMax, (L.seqBottomLimit - L.seqTop) / steps.length));
    const seqBottom = L.seqTop + steps.length * row + 14;
    const panelY = compact ? seqBottom + 26 : L.headerY - 14;
    // The panel's height follows its contents, so the stacked layout cannot
    // push the verdict box through the bottom of its own plate.
    const cardPitch = fs(compact ? 74 : 96);
    const cardTop = panelY + fs(38);
    const cardH = fs(compact ? 66 : 84);
    const verdictTop = cardTop + 3 * cardPitch + fs(12);
    const verdictH = fs(86);
    const panelH = compact ? verdictTop + verdictH + fs(16) - panelY : seqBottom - panelY;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="The OAuth 2 authorization code flow, with PKCE"
      >
        {/* Lifelines and their headers. */}
        {lanes.map((id) => {
          const x = laneX(id);
          const attacker = id === 'attacker';
          const colour = attacker ? palette.danger : palette.textMuted;
          const w = Math.max(96, textWidth(LANE_NAME[id], fs(14), false) + 28);
          return (
            <g key={id}>
              <rect
                x={x - w / 2}
                y={L.headerY - fs(16)}
                width={w}
                height={fs(32)}
                rx={6}
                fill={withAlpha(attacker ? palette.danger : palette.client, 0.16)}
                stroke={attacker ? palette.danger : palette.client}
                strokeWidth={1.4}
              />
              <Label x={x} y={L.headerY} size={fs(14)} weight={600} color={palette.text}>
                {LANE_NAME[id]}
              </Label>
              <line
                x1={x}
                y1={L.headerY + fs(18)}
                x2={x}
                y2={seqBottom}
                stroke={colour}
                strokeWidth={1.2}
                opacity={0.42}
              />
            </g>
          );
        })}

        {/* The exchange. Rows arrive over the first two thirds of the run and
            the whole sequence is on screen by the settled frame. */}
        {steps.map((step, i) => {
          const y = L.seqTop + i * row;
          const from = laneX(step.from);
          const to = laneX(step.to);
          const colour = toneColour(step.tone);
          const t = progress(frame, 4 + i * 11, 18, easeOutCubic);
          const mid = (from + to) / 2;
          const labelW = textWidth(step.text, fs(13), true) + 14;

          return (
            <g key={`${step.text}-${i}`}>
              <Arrow
                from={{ x: from + Math.sign(to - from) * 6, y }}
                to={{ x: to - Math.sign(to - from) * 6, y }}
                progress={t}
                color={colour}
                width={step.tone === 'bad' ? 2.2 : 1.7}
              />
              {/* A backing plate, so a label that reaches past its two lanes
                  does not read as crossing a lifeline. */}
              <rect
                x={mid - labelW / 2}
                y={y - fs(24)}
                width={labelW}
                height={fs(19)}
                rx={4}
                fill={palette.bg}
                opacity={t > 0.2 ? 0.92 : 0}
              />
              <text
                x={mid}
                y={y - fs(10)}
                textAnchor="middle"
                fontSize={fs(13)}
                fill={step.tone === 'normal' ? palette.text : colour}
                opacity={t}
                style={{ fontFamily: MONO_STACK }}
              >
                {step.text}
              </text>
              {/* Beside the arrow, not under it: a row is only `row` pixels
                  tall and a note below one lands on the next label's plate. */}
              {step.note ? (
                <text
                  x={Math.max(from, to) + 16}
                  y={y + fs(4)}
                  fontSize={fs(11)}
                  fill={palette.textMuted}
                  opacity={t}
                >
                  {step.note}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* What the client ends up holding, and what it was worth. */}
        <rect
          x={L.panelX}
          y={panelY}
          width={L.panelW}
          height={panelH}
          rx={10}
          fill={withAlpha(palette.border, 0.18)}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        <Label
          x={L.panelX + 18}
          y={panelY + fs(24)}
          size={fs(13)}
          anchor="start"
          color={palette.textMuted}
        >
          {'What the client now holds'}
        </Label>

        {tokens.map((token, i) => {
          const cardW = L.panelW - 36;
          const cx = L.panelX + 18;
          const cy = cardTop + i * cardPitch;
          const colour = token.held ? palette.ok : palette.textMuted;
          return (
            <g key={token.name} opacity={token.held ? 1 : 0.5}>
              <rect
                x={cx}
                y={cy}
                width={cardW}
                height={cardH}
                rx={8}
                fill={token.held ? withAlpha(colour, 0.12) : 'none'}
                stroke={colour}
                strokeWidth={1.3}
                strokeDasharray={token.held ? undefined : '6 5'}
              />
              <text
                x={cx + 12}
                y={cy + fs(22)}
                fontSize={fs(13)}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {token.name}
              </text>
              {token.lines.map((line, j) => (
                <text
                  key={line}
                  x={cx + 12}
                  y={cy + fs(42) + j * fs(17)}
                  fontSize={fs(12)}
                  fill={palette.textMuted}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        <g>
          <rect
            x={L.panelX + 18}
            y={verdictTop}
            width={L.panelW - 36}
            height={verdictH}
            rx={8}
            fill={withAlpha(verdict.tone === 'good' ? palette.ok : palette.danger, 0.14)}
            stroke={verdict.tone === 'good' ? palette.ok : palette.danger}
            strokeWidth={1.4}
          />
          {verdict.lines.map((line, i) => (
            <text
              key={line}
              x={L.panelX + 32}
              y={verdictTop + fs(24) + i * fs(20)}
              fontSize={fs(13)}
              fill={verdict.tone === 'good' ? palette.ok : palette.danger}
            >
              {line}
            </text>
          ))}
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="OAuthFlow"
      title="Authorization code flow: what PKCE is actually for"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Turn PKCE off and intercept the code to see why the code alone must not be a credential. The openid scope is the only difference between OAuth and OIDC here: it adds a token about the user, which is never sent to an API."
      controls={
        <>
          <WidgetButton
            active={pkce}
            onClick={() => {
              setPkce((v) => !v);
              setRun((n) => n + 1);
            }}
          >
            PKCE
          </WidgetButton>
          <WidgetButton
            active={intercept}
            onClick={() => {
              setIntercept((v) => !v);
              setRun((n) => n + 1);
            }}
          >
            Intercept the code
          </WidgetButton>
          <WidgetButton
            active={openid}
            onClick={() => {
              setOpenid((v) => !v);
              setRun((n) => n + 1);
            }}
          >
            openid scope
          </WidgetButton>
          <WidgetButton onClick={() => setRun((n) => n + 1)} title="Replay the exchange">
            Replay
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
