import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Bloom Filters and Probabilistic Structures';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

function ReadoutBand({
  cost,
  note,
  tone,
  top = 462,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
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
      {/* 20 characters at this size before the note's column begins. */}
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={25}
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

/* ------------------------------------------------------------------ scene 1 */

function SevenFilesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SEARCH = 6.1;
  const searching = seconds >= SEARCH;

  const fileW = 130;
  const gap = 27;
  const fileX = (i: number) => CONTENT.left + 40 + i * (fileW + gap);
  const fileY = 236;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Seven places a key could be'}
      </Label>

      <rect
        x={CONTENT.centreX - 170}
        y={124}
        width={340}
        height={52}
        rx={9}
        fill={palette.surface}
        stroke={palette.client}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.centreX}
        y={157}
        textAnchor="middle"
        fontSize={20}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'get("session:9f2a")'}
      </text>

      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const lit = searching ? beat(frame, SEARCH + i * 0.55, 0.4, 10) : 0.55;
        return (
          <g key={i}>
            <Arrow
              from={{ x: CONTENT.centreX, y: 182 }}
              to={{ x: fileX(i) + fileW / 2, y: fileY - 10 }}
              color={palette.route}
              width={1.5}
              opacity={0.3 + 0.5 * lit}
            />
            <rect
              x={fileX(i)}
              y={fileY}
              width={fileW}
              height={116}
              rx={9}
              fill={palette.surface}
              stroke={palette.data}
              strokeWidth={1.6}
              opacity={0.45 + 0.55 * lit}
            />
            <text
              x={fileX(i) + fileW / 2}
              y={fileY + 44}
              textAnchor="middle"
              fontSize={16}
              fill={palette.textMuted}
            >
              {`level ${i + 1}`}
            </text>
            <text
              x={fileX(i) + fileW / 2}
              y={fileY + 82}
              textAnchor="middle"
              fontSize={16}
              fontWeight={650}
              fill={searching ? palette.danger : palette.textMuted}
              opacity={searching ? lit : 0.5}
            >
              {searching ? 'not here' : '?'}
            </text>
          </g>
        );
      })}

      <ReadoutBand
        cost={searching ? '7 lookups, no' : 'where is it?'}
        note={
          searching
            ? [
                'The most expensive possible way to learn nothing:',
                'every file checked, and the answer is not present.',
              ]
            : [
                'An LSM tree writes a new file and never edits it,',
                'so a key could be in any of the levels.',
              ]
        }
        tone={searching ? palette.danger : palette.route}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const BITS = 24;
const BASE_SET = [7, 14, 22];
const KEY_A = [3, 11, 19];
const PROBE_B = [5, 11, 22];
const PROBE_C = [7, 11, 19];

function ArrayScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ADD = 6.5;
  const CHECK = 13.0;
  const NO = 19.5;
  const MAYBE = 26.0;

  const phase: 'zeros' | 'add' | 'check' | 'no' | 'maybe' =
    seconds >= MAYBE
      ? 'maybe'
      : seconds >= NO
        ? 'no'
        : seconds >= CHECK
          ? 'check'
          : seconds >= ADD
            ? 'add'
            : 'zeros';

  const cellW = 40;
  const cellGap = 4;
  const arrayX = CONTENT.left + 26;
  const arrayY = 324;
  const cellX = (i: number) => arrayX + i * (cellW + cellGap);

  const setBits = phase === 'zeros' ? [] : phase === 'add' ? KEY_A : [...BASE_SET, ...KEY_A];
  const probes = phase === 'check' || phase === 'no' ? PROBE_B : phase === 'maybe' ? PROBE_C : [];

  const keyLabel =
    phase === 'zeros'
      ? 'empty filter'
      : phase === 'add'
        ? 'add "ada"'
        : phase === 'maybe'
          ? 'check "carol"'
          : 'check "bob"';

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    zeros: {
      cost: 'm bits, k hashes',
      note: [
        'No keys are stored anywhere in the structure,',
        'only the bits that hashing them happened to set.',
      ],
      tone: palette.route,
    },
    add: {
      cost: 'set k bits',
      note: [
        'Hash the key three ways, treat each result as a',
        'position, and set those three bits to one.',
      ],
      tone: palette.data,
    },
    check: {
      cost: 'read k bits',
      note: ['Hash the key the same three ways, and look at', 'exactly those three positions.'],
      tone: palette.accent,
    },
    no: {
      cost: 'definitely not',
      note: [
        'One of the three bits is zero, so this key was',
        'never added. No lookup needed at all.',
      ],
      tone: palette.ok,
    },
    maybe: {
      cost: 'maybe',
      note: [
        'All three set — but by other keys. Carol was never',
        'added, and the filter cannot tell. Go and look.',
      ],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'A bit array and three hash functions'}
      </Label>

      <rect
        x={CONTENT.centreX - 150}
        y={128}
        width={300}
        height={50}
        rx={9}
        fill={palette.surface}
        stroke={phase === 'add' ? palette.data : palette.client}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.centreX}
        y={160}
        textAnchor="middle"
        fontSize={20}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {keyLabel}
      </text>

      {/* the three hash functions, present from the first frame */}
      {[0, 1, 2].map((h) => {
        const target =
          phase === 'zeros'
            ? [4, 12, 20][h]
            : (phase === 'add' ? KEY_A : probes.length ? probes : KEY_A)[h];
        const colour =
          phase === 'add'
            ? palette.data
            : phase === 'no' && h === 0
              ? palette.ok
              : phase === 'maybe'
                ? palette.warn
                : palette.accent;
        return (
          <g key={h} opacity={phase === 'zeros' ? 0.35 : 1}>
            <text
              x={CONTENT.centreX - 110 + h * 110}
              y={216}
              textAnchor="middle"
              fontSize={19}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {`h${h + 1}`}
            </text>
            <Arrow
              from={{ x: CONTENT.centreX - 110 + h * 110, y: 228 }}
              to={{ x: cellX(target as number) + cellW / 2, y: arrayY - 10 }}
              color={colour}
              width={2}
              opacity={0.9}
            />
          </g>
        );
      })}

      {Array.from({ length: BITS }, (_, i) => {
        const on = setBits.includes(i);
        const probed = probes.includes(i);
        const zeroProbe = probed && !on;
        return (
          <g key={i}>
            <rect
              x={cellX(i)}
              y={arrayY}
              width={cellW}
              height={52}
              rx={6}
              fill={on ? withAlpha(palette.data, 0.75) : palette.surface}
              stroke={
                zeroProbe && phase !== 'check'
                  ? palette.ok
                  : probed
                    ? phase === 'maybe'
                      ? palette.warn
                      : palette.accent
                    : palette.border
              }
              strokeWidth={probed ? 3 : 1.4}
            />
            <text
              x={cellX(i) + cellW / 2}
              y={arrayY + 35}
              textAnchor="middle"
              fontSize={21}
              fontWeight={700}
              fill={on ? palette.text : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {on ? '1' : '0'}
            </text>
            <text
              x={cellX(i) + cellW / 2}
              y={arrayY + 74}
              textAnchor="middle"
              fontSize={12}
              fill={palette.textMuted}
            >
              {i}
            </text>
          </g>
        );
      })}

      {phase === 'no' ? (
        <text
          x={cellX(5) + cellW / 2}
          y={arrayY + 104}
          textAnchor="middle"
          fontSize={17}
          fontWeight={650}
          fill={palette.ok}
          opacity={beat(frame, NO, 0, 14)}
        >
          this one is zero
        </text>
      ) : null}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function AsymmetryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const VALUE = 6.5;
  const NEVER_WRONG = 13.0;

  const phase: 'two' | 'value' | 'never' =
    seconds >= NEVER_WRONG ? 'never' : seconds >= VALUE ? 'value' : 'two';

  const halfW = (CONTENT.right - CONTENT.left - 40) / 2;

  const card = (x: number, heading: string, body: string[], tone: string, lit: number) => (
    <g opacity={lit}>
      <rect
        x={x}
        y={136}
        width={halfW}
        height={210}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={2.2}
      />
      <Label x={x + halfW / 2} y={180} size={26} weight={700} color={tone}>
        {heading}
      </Label>
      <Caption
        x={x + halfW / 2}
        y={226}
        lines={body}
        size={18}
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Wrong in one direction only'}
      </Label>

      {card(
        CONTENT.left,
        'Definitely not',
        [
          'Always true. There are no false',
          'negatives, so the lookup is skipped',
          'with no risk at all.',
        ],
        palette.ok,
        phase === 'never' ? 0.5 : 1,
      )}
      {card(
        CONTENT.left + halfW + 40,
        'Maybe',
        [
          'Sometimes false. The cost of being',
          'wrong is exactly one unnecessary',
          'lookup, and nothing else.',
        ],
        palette.warn,
        phase === 'two' ? 0.75 : phase === 'value' ? 1 : 0.5,
      )}

      <g opacity={phase === 'never' ? beat(frame, NEVER_WRONG, 0, 16) : 0.3}>
        <rect
          x={CONTENT.left + 120}
          y={372}
          width={CONTENT.right - CONTENT.left - 240}
          height={62}
          rx={10}
          fill={withAlpha(palette.accent, 0.12)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={411} size={24} weight={650} color={palette.accent}>
          {'The result is never wrong — only sometimes more expensive'}
        </Label>
      </g>

      <ReadoutBand
        cost={
          phase === 'never'
            ? 'drop it in front'
            : phase === 'value'
              ? 'go and look'
              : 'one-sided error'
        }
        note={
          phase === 'never'
            ? [
                'Which is why a filter can go in front of almost any',
                'expensive lookup with no correctness argument.',
              ]
            : phase === 'value'
              ? [
                  '"Maybe" is an instruction, not an answer: do the real',
                  'lookup, and it settles the question.',
                ]
              : [
                  'A key that was added can never be missed, because',
                  'nothing in the structure ever clears a bit.',
                ]
        }
        tone={phase === 'never' ? palette.accent : phase === 'value' ? palette.warn : palette.ok}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const SIZES = [
  { bits: 5, rate: '9%' },
  { bits: 10, rate: '1%' },
  { bits: 15, rate: '0.1%' },
  { bits: 20, rate: '0.01%' },
];

function SizingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const KEY_SIZE = 6.5;
  const FULL = 13.0;
  const PER_FILE = 19.5;

  const phase: 'bits' | 'keysize' | 'full' | 'perfile' =
    seconds >= PER_FILE
      ? 'perfile'
      : seconds >= FULL
        ? 'full'
        : seconds >= KEY_SIZE
          ? 'keysize'
          : 'bits';

  const chartX = CONTENT.left + 40;
  const barW = 96;
  const barGap = 30;
  const baseline = 378;

  const panelX = CONTENT.left + 600;
  const panelW = CONTENT.right - panelX - 20;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    bits: {
      cost: '10 bits, 1%',
      note: [
        'Then every five more bits per key divides the',
        'false-positive rate by another ten.',
      ],
      tone: palette.ok,
    },
    keysize: {
      cost: 'the key is not kept',
      note: [
        'A 200-byte URL and a 4-byte integer cost the same,',
        'because only the hash positions are recorded.',
      ],
      tone: palette.accent,
    },
    full: {
      cost: 'every answer maybe',
      note: [
        'Past its planned size the array saturates. Still never',
        'wrong — it has simply stopped being worth its space.',
      ],
      tone: palette.danger,
    },
    perfile: {
      cost: 'one per file',
      note: [
        'Size it when the file is written and discard it with',
        'the file. No resizing, no deletion, no drift.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Sizing one, and filling one'}
      </Label>

      <g opacity={phase === 'bits' || phase === 'keysize' ? 1 : 0.4}>
        {SIZES.map((s, i) => (
          <g key={s.bits}>
            <rect
              x={chartX + i * (barW + barGap)}
              y={baseline - s.bits * 9}
              width={barW}
              height={s.bits * 9}
              rx={5}
              fill={withAlpha(i === 1 ? palette.ok : palette.data, 0.75)}
              stroke={i === 1 ? palette.ok : palette.data}
              strokeWidth={1.4}
            />
            <text
              x={chartX + i * (barW + barGap) + barW / 2}
              y={baseline - s.bits * 9 - 12}
              textAnchor="middle"
              fontSize={19}
              fontWeight={700}
              fill={i === 1 ? palette.ok : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {s.rate}
            </text>
            <text
              x={chartX + i * (barW + barGap) + barW / 2}
              y={baseline + 24}
              textAnchor="middle"
              fontSize={16}
              fill={palette.textMuted}
            >
              {`${s.bits} bits`}
            </text>
          </g>
        ))}
        <line
          x1={chartX - 14}
          y1={baseline}
          x2={chartX + 4 * (barW + barGap) - barGap + 14}
          y2={baseline}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        <Label
          x={chartX + (4 * (barW + barGap) - barGap) / 2}
          y={154}
          size={19}
          color={palette.text}
        >
          {'bits per key, and the rate it buys'}
        </Label>
      </g>

      <g opacity={phase === 'keysize' ? 1 : 0.35}>
        <rect
          x={panelX}
          y={176}
          width={panelW}
          height={92}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <text x={panelX + 20} y={210} fontSize={17} fill={palette.textMuted}>
          a 4-byte integer
        </text>
        <text x={panelX + 20} y={240} fontSize={17} fill={palette.textMuted}>
          a 200-byte URL
        </text>
        <text
          x={panelX + panelW - 20}
          y={226}
          textAnchor="end"
          fontSize={22}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          10 bits
        </text>
      </g>

      {/* the saturated array, outlined from the first frame */}
      <g opacity={phase === 'full' ? 1 : 0.25}>
        {Array.from({ length: 14 }, (_, i) => (
          <rect
            key={i}
            x={panelX + i * 32}
            y={296}
            width={26}
            height={34}
            rx={4}
            fill={phase === 'full' ? withAlpha(palette.danger, 0.8) : 'none'}
            stroke={phase === 'full' ? palette.danger : palette.border}
            strokeWidth={1.4}
          />
        ))}
        <text
          x={panelX}
          y={358}
          fontSize={17}
          fill={phase === 'full' ? palette.danger : palette.textMuted}
        >
          saturated: every bit is one
        </text>
      </g>

      <g opacity={phase === 'perfile' ? beat(frame, PER_FILE, 0, 16) : 0.25}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={panelX + i * 190}
              y={388}
              width={168}
              height={56}
              rx={8}
              fill={palette.surface}
              stroke={palette.ok}
              strokeWidth={1.6}
            />
            <text x={panelX + i * 190 + 14} y={410} fontSize={15} fill={palette.textMuted}>
              {`sstable ${i + 1}`}
            </text>
            <text
              x={panelX + i * 190 + 14}
              y={432}
              fontSize={15}
              fill={palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              + its own filter
            </text>
          </g>
        ))}
      </g>

      <ReadoutBand {...READOUT[phase]} top={466} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Before any of these'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={['What does being wrong cost,', 'and in which direction can it be wrong?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function BloomFilters() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.6} name="seven-files">
        <SevenFilesScene />
      </Scene>

      <Scene from={15} durationInSeconds={32.5} name="bit-array">
        <ArrayScene />
      </Scene>

      <Scene from={47.5} durationInSeconds={19.5} name="asymmetry">
        <AsymmetryScene />
      </Scene>

      <Scene from={67} durationInSeconds={26} name="sizing">
        <SizingScene />
      </Scene>

      <Scene from={93} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
