import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  MonolithVsServices,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Monolith, Modular Monolith, Microservices';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 24 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={24}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ----------------------------------------------------------------- scene 1 */

const TEAMS = ['Shipping', 'Recommendations', 'Payments', 'Catalogue', 'Accounts', 'Search'];
const teamY = (i: number) => 124 + i * 62;

/** Six teams, one release train, and a rollback that takes the week with it. */
function ReleaseTrainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SHIPS = 5.2;
  const ROLLBACK = 10.6;

  const phase: 'ready' | 'ships' | 'rollback' =
    seconds >= ROLLBACK ? 'rollback' : seconds >= SHIPS ? 'ships' : 'ready';

  const unitTone = phase === 'rollback' ? palette.danger : palette.compute;
  const shipsLit = beat(frame, SHIPS, 0.5, 16);

  const READOUT: Record<typeof phase, BandProps> = {
    ready: {
      cost: 'ready on Tuesday',
      note: [
        'One change, finished, reviewed and merged.',
        'It cannot go out on its own, because nothing here goes out on its own.',
      ],
      tone: palette.ok,
    },
    ships: {
      cost: 'six changes, one deploy',
      note: [
        'Thursday carries everything that merged this week.',
        'The unit of release is the repository, not the change.',
      ],
      tone: palette.warn,
    },
    rollback: {
      cost: 'six changes, one rollback',
      note: [
        'One ranking change nobody on the shipping team has read',
        'takes the other five back out with it.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Six teams, one release'}
      </Label>

      {TEAMS.map((team, i) => {
        const mine = i === 0;
        const tone = phase === 'rollback' ? palette.danger : mine ? palette.ok : palette.textMuted;
        return (
          <g key={team} opacity={mine || phase !== 'ready' ? 1 : 0.62}>
            <rect
              x={64}
              y={teamY(i) - 24}
              width={212}
              height={48}
              rx={8}
              fill={withAlpha(tone, 0.08)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <Label x={80} y={teamY(i)} size={17} weight={600} color={palette.text} anchor="start">
              {team}
            </Label>
            <Arrow
              from={{ x: 282, y: teamY(i) }}
              to={{ x: 416, y: 150 + i * 56 }}
              color={tone}
              width={1.5}
              opacity={0.8}
            />
          </g>
        );
      })}

      <rect
        x={430}
        y={112}
        width={382}
        height={360}
        rx={14}
        fill={withAlpha(unitTone, 0.07)}
        stroke={unitTone}
        strokeWidth={2}
      />
      <Label x={621} y={140} size={21} weight={650} color={unitTone}>
        {'one deploy unit'}
      </Label>
      {TEAMS.map((team, i) => (
        <g key={`change-${team}`}>
          <rect
            x={458}
            y={158 + i * 50}
            width={326}
            height={38}
            rx={7}
            fill={withAlpha(phase === 'rollback' ? palette.danger : palette.compute, 0.16)}
            stroke={phase === 'rollback' ? palette.danger : palette.compute}
            strokeWidth={1.4}
            opacity={i === 0 ? 1 : 0.4 + 0.6 * shipsLit}
          />
          <text
            x={474}
            y={183 + i * 50}
            fontSize={16}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${team.toLowerCase()}: merged`}
          </text>
        </g>
      ))}

      <rect
        x={852}
        y={112}
        width={364}
        height={360}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={1034} y={142} size={19} weight={650} color={palette.textMuted}>
        {'Thursday'}
      </Label>
      {(
        [
          ['17:10  released', 'ships'],
          ['17:46  error rate up', 'rollback'],
          ['17:52  rolled back', 'rollback'],
        ] as const
      ).map(([line, from], i) => {
        const shown = from === 'ships' ? phase !== 'ready' : phase === 'rollback';
        return (
          <g key={line} opacity={shown ? 1 : 0.22}>
            <rect
              x={876}
              y={176 + i * 72}
              width={316}
              height={54}
              rx={8}
              fill={withAlpha(from === 'ships' ? palette.warn : palette.danger, 0.1)}
              stroke={from === 'ships' ? palette.warn : palette.danger}
              strokeWidth={1.4}
            />
            <text
              x={894}
              y={209 + i * 72}
              fontSize={17}
              fontWeight={600}
              fill={from === 'ships' ? palette.warn : palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {line}
            </text>
          </g>
        );
      })}
      <Caption
        x={1034}
        y={424}
        lines={['Six changes out,', 'six changes back']}
        size={18}
        color={phase === 'rollback' ? palette.danger : palette.textMuted}
      />

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

const CARD_W = 360;
const CARD_GAP = 36;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

/** The three things a boundary buys, drawn as a complete set. */
function WhatItBuysScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SCALE = 6;
  const FAIL = 12;

  const focus = seconds >= FAIL ? 2 : seconds >= SCALE ? 1 : 0;

  const READOUT: BandProps[] = [
    {
      cost: 'ship on Tuesday',
      note: [
        'One capability releases without waiting for the other five,',
        'and a rollback costs one capability rather than the week.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'ten instances, not forty',
      note: [
        'The capability with the traffic gets the instances.',
        'The other three stay the size they need to be.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'a licence, not the thing',
      note: [
        'The others can keep answering while one is down —',
        'but only if the calling code was written to survive it.',
      ],
      tone: palette.warn,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What a service boundary buys'}
      </Label>

      {['Independent deploy', 'Independent scaling', 'Independent failure'].map((name, i) => {
        const tone = [palette.ok, palette.route, palette.warn][i] as string;
        return (
          <g key={name} opacity={focus === i ? 1 : 0.5}>
            <rect
              x={cardX(i)}
              y={118}
              width={CARD_W}
              height={322}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <rect
              x={cardX(i) - 7}
              y={111}
              width={CARD_W + 14}
              height={336}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={focus === i ? (i === 0 ? 1 : beat(frame, i === 1 ? SCALE : FAIL, 0, 14)) : 0}
            />
            <Label x={cardX(i) + CARD_W / 2} y={152} size={23} weight={650} color={tone}>
              {name}
            </Label>

            {/* Each card draws the same four capabilities, so the difference
                between them is the only thing that moves. */}
            {[0, 1, 2, 3].map((s) => {
              const cx = cardX(i) + 72 + (s % 2) * 212;
              const cy = 232 + Math.floor(s / 2) * 98;
              const hot = s === 1;
              const down = s === 3;
              const colour =
                i === 1 && hot ? palette.route : i === 2 && down ? palette.danger : palette.compute;
              const w = i === 1 && hot ? 148 : 120;
              return (
                <g key={s}>
                  <Server x={cx} y={cy} width={w} height={62} color={colour} />
                  {/* Markers sit above the box: Server draws vent lines
                      through its middle, so text there is unreadable. */}
                  {i === 1 && hot ? (
                    <g>
                      <rect
                        x={cx - 26}
                        y={cy - 55}
                        width={52}
                        height={24}
                        rx={6}
                        fill={withAlpha(palette.route, 0.18)}
                        stroke={palette.route}
                        strokeWidth={1.3}
                      />
                      <text
                        x={cx}
                        y={cy - 38}
                        textAnchor="middle"
                        fontSize={16}
                        fontWeight={700}
                        fill={palette.route}
                        style={{ fontFamily: MONO_STACK }}
                      >
                        {'x10'}
                      </text>
                    </g>
                  ) : null}
                  {i === 2 && down ? (
                    <path
                      d={`M ${cx - 20} ${cy - 16} l 40 32 M ${cx + 20} ${cy - 16} l -40 32`}
                      stroke={palette.danger}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  ) : null}
                  {i === 0 ? (
                    <g>
                      <rect
                        x={cx - 22}
                        y={cy - 55}
                        width={44}
                        height={24}
                        rx={6}
                        fill={withAlpha(s === 0 ? palette.ok : palette.textMuted, 0.16)}
                        stroke={s === 0 ? palette.ok : palette.textMuted}
                        strokeWidth={1.3}
                      />
                      <text
                        x={cx}
                        y={cy - 38}
                        textAnchor="middle"
                        fontSize={16}
                        fontWeight={s === 0 ? 700 : 500}
                        fill={s === 0 ? palette.ok : palette.textMuted}
                        style={{ fontFamily: MONO_STACK }}
                      >
                        {s === 0 ? 'v2' : 'v1'}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            <Caption
              x={cardX(i) + CARD_W / 2}
              y={396}
              lines={
                (
                  [
                    ['one capability moves,', 'the others stay where they are'],
                    ['one capability grows,', 'the others keep their size'],
                    ['one capability stops,', 'the others can keep answering'],
                  ] as const
                )[i] as unknown as string[]
              }
              size={16}
              color={palette.text}
            />
          </g>
        );
      })}

      <ReadoutBand {...(READOUT[focus] as BandProps)} top={462} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

interface ShapeBeat {
  at: number;
  architecture: 'monolith' | 'modular' | 'services';
  failed: boolean;
  headline: string;
  sub: string;
  tone: 'text' | 'ok' | 'danger';
}

const SHAPE_BEATS: readonly ShapeBeat[] = [
  {
    at: 0,
    architecture: 'monolith',
    failed: false,
    headline: 'One process, one store, no boundary a change cannot cross',
    sub: 'Fast calls and a single deploy — and any module may read any table',
    tone: 'text',
  },
  {
    at: 6,
    architecture: 'modular',
    failed: false,
    headline: 'A modular monolith keeps the deploy and enforces the boundaries',
    sub: 'One schema per module, reached only through its interface, checked by the build',
    tone: 'ok',
  },
  {
    at: 12,
    architecture: 'services',
    failed: false,
    headline: 'Splitting buys independence and charges a network',
    sub: 'Four deploy units, four stores, and three network calls on the request path',
    tone: 'text',
  },
  {
    at: 18,
    architecture: 'services',
    failed: true,
    headline: 'Partial failure becomes the normal case',
    sub: 'The others can still answer — which is work the calling code has to do',
    tone: 'danger',
  },
];

/** One diagram across four beats: the arrangement changes in place and the
 *  panel beside it reprices the same request. */
function ThreeShapesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  SHAPE_BEATS.forEach((b, i) => {
    if (seconds >= b.at) index = i;
  });
  const current = SHAPE_BEATS[index] as ShapeBeat;
  const tone =
    current.tone === 'ok' ? palette.ok : current.tone === 'danger' ? palette.danger : palette.text;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 14 }}>
        <div style={{ textAlign: 'center', maxWidth: 1140 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: tone }}>{current.headline}</div>
          <div style={{ marginTop: 6, fontSize: 17, color: palette.textMuted }}>{current.sub}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 64,
          paddingBottom: CAPTION_BAND_HEIGHT - 10,
        }}
      >
        <div style={{ width: 1046, height: 559 }}>
          {/* Offset past the widget's own reveal, so the scene is composed at
              its first frame rather than assembling across the cut. */}
          <MonolithVsServices
            presentation
            staticFrame={frame + 48}
            architecture={current.architecture}
            failed={current.failed}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const NOUNS = ['User', 'Order', 'Product', 'Invoice'];
const GROUPED = ['Ordering', 'Fulfilment'];

/** Boundaries by noun against boundaries by data and team. */
function BoundariesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const NOUN = 6;
  const DATA = 12;
  const TEAM = 18;

  const phase: 'question' | 'noun' | 'data' | 'team' =
    seconds >= TEAM ? 'team' : seconds >= DATA ? 'data' : seconds >= NOUN ? 'noun' : 'question';

  const leftLit = phase === 'noun' ? 1 : phase === 'question' ? 0.8 : 0.42;
  const rightLit = phase === 'data' || phase === 'team' ? 1 : phase === 'question' ? 0.8 : 0.5;

  const nounAt = (i: number) => ({ x: 182 + (i % 2) * 234, y: 206 + Math.floor(i / 2) * 118 });
  const groupX = (i: number) => 777 + i * 292;

  const READOUT: Record<typeof phase, BandProps> = {
    question: {
      cost: 'two ways to cut it',
      note: [
        'The same four capabilities, divided twice.',
        'One of these can answer a question without asking three others.',
      ],
      tone: palette.textMuted,
    },
    noun: {
      cost: 'a distributed monolith',
      note: [
        'One service per entity, so every request is a fan-out',
        'and nothing can be released without the others.',
      ],
      tone: palette.danger,
    },
    data: {
      cost: 'no shared transaction',
      note: [
        'A good boundary has data on one side the other side',
        'never needs to read inside a transaction.',
      ],
      tone: palette.ok,
    },
    team: {
      cost: 'both sides want it',
      note: [
        'A boundary between two teams is cheap to keep.',
        'One through the middle of a team ships as one thing anyway.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Where the boundary goes'}
      </Label>

      <g opacity={leftLit}>
        <Label x={299} y={126} size={22} weight={650} color={palette.danger}>
          {'By noun'}
        </Label>
        {NOUNS.map((noun, i) => {
          const at = nounAt(i);
          return <Server key={noun} x={at.x} y={at.y} width={168} height={64} label={noun} color={palette.danger} />;
        })}
        {/* The two vertical pairs are left out: a line between boxes in the
            same column runs straight through the label underneath. */}
        {([
          [0, 1],
          [0, 3],
          [1, 2],
          [2, 3],
        ] as const).map(([a, b]) => (
          <Arrow
            key={`${a}-${b}`}
            from={nounAt(a)}
            to={nounAt(b)}
            color={palette.danger}
            width={1.5}
            opacity={0.55}
            head={false}
          />
        ))}
        <Caption
          x={299}
          y={434}
          lines={['Every question needs three calls', 'and nothing releases alone']}
          size={17}
          color={palette.text}
        />
      </g>

      <line x1={610} y1={118} x2={610} y2={454} stroke={palette.border} strokeWidth={1.4} />

      <g opacity={rightLit}>
        <Label x={923} y={126} size={22} weight={650} color={palette.ok}>
          {'By data, then by team'}
        </Label>
        {GROUPED.map((group, i) => (
          <g key={group}>
            <rect
              x={groupX(i) - 118}
              y={160}
              width={236}
              height={232}
              rx={12}
              fill={withAlpha(palette.ok, 0.07)}
              stroke={palette.ok}
              strokeWidth={1.8}
            />
            <Label x={groupX(i)} y={186} size={19} weight={650} color={palette.ok}>
              {group}
            </Label>
            <Server
              x={groupX(i)}
              y={246}
              width={176}
              height={62}
              label={i === 0 ? 'Cart and checkout' : 'Picking and shipping'}
            />
            <Database x={groupX(i)} y={340} width={104} height={66} />
          </g>
        ))}
        <Arrow
          from={{ x: groupX(0) + 118, y: 246 }}
          to={{ x: groupX(1) - 118, y: 246 }}
          color={palette.route}
          width={2.2}
        />
        {/* Two lines: the gap between the groups is 56 wide, which 'one call'
            on one line overruns. */}
        <Caption x={923} y={200} lines={['one', 'call']} size={14} color={palette.route} />
        <g opacity={phase === 'data' ? beat(frame, DATA, 0, 14) : phase === 'team' ? 0.5 : 0}>
          <Label x={923} y={418} size={17} weight={650} color={palette.ok}>
            {'no transaction crosses this line'}
          </Label>
        </g>
        <g opacity={phase === 'team' ? beat(frame, TEAM, 0, 14) : 0}>
          <Label x={groupX(0)} y={440} size={17} color={palette.text}>
            {'owned by one team'}
          </Label>
          <Label x={groupX(1)} y={440} size={17} color={palette.text}>
            {'owned by another'}
          </Label>
        </g>
      </g>

      <ReadoutBand {...READOUT[phase]} top={470} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

const STEPS = [
  { name: 'One module', note: ['anything reads anything'], tone: 'danger' as const },
  { name: 'Enforced modules', note: ['one deploy, real boundaries'], tone: 'ok' as const },
  { name: 'Separate services', note: ['independence, and a network'], tone: 'route' as const },
];

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const stepsLit = seconds >= QUESTION ? 0.55 : 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Modularise first, split second'}
      </Label>

      <g opacity={stepsLit}>
        {STEPS.map((step, i) => {
          const tone = palette[step.tone];
          const x = CONTENT.left + i * 392;
          return (
            <g key={step.name}>
              <rect
                x={x}
                y={120}
                width={356}
                height={122}
                rx={12}
                fill={withAlpha(tone, 0.08)}
                stroke={tone}
                strokeWidth={1.8}
              />
              <Label x={x + 178} y={158} size={22} weight={650} color={tone}>
                {step.name}
              </Label>
              <Caption x={x + 178} y={192} lines={[...step.note]} size={17} color={palette.text} />
              {i < 2 ? (
                <Arrow
                  from={{ x: x + 358, y: 181 }}
                  to={{ x: x + 390, y: 181 }}
                  color={palette.textMuted}
                  width={2}
                />
              ) : null}
            </g>
          );
        })}
        <Label x={CONTENT.left + 570} y={272} size={18} weight={650} color={palette.ok}>
          {'most of the benefit is already here'}
        </Label>
        <Label x={CONTENT.left + 962} y={272} size={18} weight={650} color={palette.route}>
          {'pay for this when teams are blocked'}
        </Label>
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={376} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={438}
          lines={[
            'What is on each side that the other',
            'must never read inside a transaction?',
          ]}
          size={34}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect x={CONTENT.centreX - 38} y={548} width={76} height={3} rx={2} fill={palette.accent} />
      </g>
    </Stage>
  );
}

export default function MonolithVsMicroservices() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="release-train">
        <ReleaseTrainScene />
      </Scene>

      <Scene from={20} durationInSeconds={18} name="what-it-buys">
        <WhatItBuysScene />
      </Scene>

      <Scene from={38} durationInSeconds={24} name="three-shapes">
        <ThreeShapesScene />
      </Scene>

      <Scene from={62} durationInSeconds={24} name="boundaries">
        <BoundariesScene />
      </Scene>

      <Scene from={86} durationInSeconds={13} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
