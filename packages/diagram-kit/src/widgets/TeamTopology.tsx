'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label, Caption } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** A team that can own services. `kind` is the Team Topologies category and
 *  drives only the chip's shape, never its colour: the seven course colours
 *  mean component types and a team is not a component. */
export interface TeamTopologyTeam {
  id: string;
  /** Shown as a column heading. About 16 characters at the default size. */
  name: string;
  kind?: 'stream-aligned' | 'platform' | 'enabling' | 'complicated-subsystem';
}

/** One deployable service, and who answers for it. */
export interface TeamTopologyService {
  id: string;
  /** Shown on the card. About 20 characters at the default size. */
  name: string;
  /** Team ids that own it. Empty means nobody does; more than one means the
   *  change is a negotiation. Both are defects the readout counts. */
  owners: readonly string[];
  /** Service ids this one calls synchronously, on a request path. */
  calls?: readonly string[];
}

export type TeamTopologyArrangement = 'as-built' | 'aligned';

/**
 * A synchronous call whose caller and callee share no owning team. It is a
 * published interface whether or not anyone wrote it down: two deploy
 * schedules, two rotations, and a conversation on every change.
 */
export const teamTopologyCrossTeamCalls = (
  services: readonly TeamTopologyService[],
): { from: string; to: string }[] => {
  const owners = new Map(services.map((s) => [s.id, s.owners]));
  const crossing: { from: string; to: string }[] = [];
  for (const service of services) {
    for (const target of service.calls ?? []) {
      const theirs = owners.get(target);
      if (!theirs) continue;
      const shares = service.owners.some((team) => theirs.includes(team));
      if (!shares) crossing.push({ from: service.id, to: target });
    }
  }
  return crossing;
};

/** Services no team owns: an alert that pages nobody. */
export const teamTopologyOwnerless = (
  services: readonly TeamTopologyService[],
): TeamTopologyService[] => services.filter((s) => s.owners.length === 0);

/** Services more than one team owns, which in practice means none of them does. */
export const teamTopologyShared = (
  services: readonly TeamTopologyService[],
): TeamTopologyService[] => services.filter((s) => s.owners.length > 1);

/** The most services any one team carries, as a crude cognitive-load reading. */
export const teamTopologyPeakLoad = (
  teams: readonly TeamTopologyTeam[],
  services: readonly TeamTopologyService[],
): number =>
  teams.reduce(
    (most, team) => Math.max(most, services.filter((s) => s.owners.includes(team.id)).length),
    0,
  );

const DEFAULT_TEAMS: readonly TeamTopologyTeam[] = [
  { id: 'storefront', name: 'Storefront', kind: 'stream-aligned' },
  { id: 'fulfilment', name: 'Fulfilment', kind: 'stream-aligned' },
  { id: 'payments', name: 'Payments', kind: 'stream-aligned' },
];

/** The org chart laid over a system that was drawn before it: one service with
 *  no owner, one claimed by two teams, and four calls across a boundary. */
const DEFAULT_AS_BUILT: readonly TeamTopologyService[] = [
  { id: 'web', name: 'Web storefront', owners: ['storefront'], calls: ['search', 'cart'] },
  { id: 'search', name: 'Search', owners: ['storefront'] },
  { id: 'cart', name: 'Cart', owners: [], calls: ['pricing', 'orders'] },
  { id: 'pricing', name: 'Pricing', owners: ['storefront', 'payments'] },
  { id: 'orders', name: 'Orders', owners: ['fulfilment'], calls: ['billing', 'shipping'] },
  { id: 'shipping', name: 'Shipping label', owners: ['fulfilment'] },
  { id: 'billing', name: 'Billing', owners: ['payments'], calls: ['pricing'] },
];

/** The same seven services, same call graph, boundary moved instead of code. */
const DEFAULT_ALIGNED: readonly TeamTopologyService[] = [
  { id: 'web', name: 'Web storefront', owners: ['storefront'], calls: ['search', 'cart'] },
  { id: 'search', name: 'Search', owners: ['storefront'] },
  { id: 'cart', name: 'Cart', owners: ['storefront'], calls: ['pricing', 'orders'] },
  { id: 'pricing', name: 'Pricing', owners: ['payments'] },
  { id: 'orders', name: 'Orders', owners: ['fulfilment'], calls: ['billing', 'shipping'] },
  { id: 'shipping', name: 'Shipping label', owners: ['fulfilment'] },
  { id: 'billing', name: 'Billing', owners: ['payments'], calls: ['pricing'] },
];

const TEAM_TOPOLOGY_WIDE = {
  width: 880,
  height: 470,
  columnTop: 92,
  cardWidth: 176,
  cardHeight: 58,
  cardGap: 16,
  panelTop: 352,
  scale: 1,
} as const;

const TEAM_TOPOLOGY_COMPACT = {
  width: 560,
  height: 880,
  columnTop: 92,
  cardWidth: 118,
  cardHeight: 58,
  cardGap: 14,
  panelTop: 470,
  scale: 1.3,
} as const;

type TeamTopologyGeometry = typeof TEAM_TOPOLOGY_WIDE | typeof TEAM_TOPOLOGY_COMPACT;

/** Where a service sits: one column per team, plus a column for the unowned. */
interface TeamTopologyPlacement {
  service: TeamTopologyService;
  column: number;
  row: number;
}

const placeServices = (
  teams: readonly TeamTopologyTeam[],
  services: readonly TeamTopologyService[],
): TeamTopologyPlacement[] => {
  const nextRow = new Map<number, number>();
  return services.map((service) => {
    const first = service.owners[0];
    const owned = first === undefined ? -1 : teams.findIndex((t) => t.id === first);
    const column = owned === -1 ? teams.length : owned;
    const row = nextRow.get(column) ?? 0;
    nextRow.set(column, row + 1);
    return { service, column, row };
  });
};

/** The team chip: a letter, not a swatch, so it cannot collide with the seven
 *  component colours. `kind` changes the outline, which is the second channel. */
function TeamTopologyChip({
  x,
  y,
  letter,
  tone,
  rounded,
  size,
}: {
  x: number;
  y: number;
  letter: string;
  tone: string;
  rounded: boolean;
  size: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y - size / 2}
        width={size}
        height={size}
        rx={rounded ? size / 2 : 3}
        fill={withAlpha(tone, 0.18)}
        stroke={tone}
        strokeWidth={1.4}
      />
      <text
        x={x + size / 2}
        y={y + size / 2 - 4}
        textAnchor="middle"
        fontSize={size - 6}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {letter}
      </text>
    </g>
  );
}

interface TeamTopologyRow {
  label: string;
  value: (services: readonly TeamTopologyService[], teams: readonly TeamTopologyTeam[]) => string;
  tone: (
    services: readonly TeamTopologyService[],
    teams: readonly TeamTopologyTeam[],
  ) => 'good' | 'bad' | 'plain';
}

const TEAM_TOPOLOGY_ROWS: readonly TeamTopologyRow[] = [
  {
    label: 'Alerts with no owner',
    value: (s) => {
      const none = teamTopologyOwnerless(s);
      return none.length === 0 ? 'none' : none.map((x) => x.name.toLowerCase()).join(', ');
    },
    tone: (s) => (teamTopologyOwnerless(s).length === 0 ? 'good' : 'bad'),
  },
  {
    label: 'Owned by more than one team',
    value: (s) => {
      const many = teamTopologyShared(s);
      return many.length === 0 ? 'none' : many.map((x) => x.name.toLowerCase()).join(', ');
    },
    tone: (s) => (teamTopologyShared(s).length === 0 ? 'good' : 'bad'),
  },
  {
    label: 'Calls across a team boundary',
    value: (s) =>
      `${teamTopologyCrossTeamCalls(s).length} of ${s.flatMap((x) => x.calls ?? []).length}`,
    tone: () => 'plain',
  },
  {
    label: 'Interfaces needing a contract',
    value: (s) => `${teamTopologyCrossTeamCalls(s).length}`,
    tone: () => 'plain',
  },
  {
    label: 'Most services on one team',
    value: (s, t) => `${teamTopologyPeakLoad(t, s)}`,
    tone: (s, t) => (teamTopologyPeakLoad(t, s) > 4 ? 'bad' : 'good'),
  },
];

export interface TeamTopologyProps extends StaticFrameProps {
  /** The teams that can own something. Up to four read comfortably. */
  teams?: readonly TeamTopologyTeam[];
  /** Ownership as it stands. Up to seven services read comfortably. */
  services?: readonly TeamTopologyService[];
  /** The same services with the boundary moved. Omit to hide the control and
   *  draw one arrangement only. */
  aligned?: readonly TeamTopologyService[];
  /** Which arrangement to draw. Read directly in presentation. */
  arrangement?: TeamTopologyArrangement;
}

/**
 * Teams as columns, the services they own as cards, and every synchronous call
 * drawn between them. A call that leaves its column is a call that leaves its
 * team: a published interface, two deploy schedules and two rotations, whether
 * or not anybody wrote a contract for it.
 *
 * The readout counts the four consequences that are not visible in an org
 * chart — services nobody owns, services several teams own, calls that cross a
 * boundary, and the load on the heaviest team. Moving the boundary does not
 * take the crossings to zero and is not meant to: the three that remain in the
 * aligned arrangement are the interfaces worth designing.
 */
export function TeamTopology({
  staticFrame,
  presentation = false,
  teams = DEFAULT_TEAMS,
  services = DEFAULT_AS_BUILT,
  aligned = DEFAULT_ALIGNED,
  arrangement = 'as-built',
}: TeamTopologyProps) {
  const palette = usePalette();
  const [arrangementState, setArrangement] = useState<TeamTopologyArrangement>(arrangement);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 40,
    loop: false,
    settledFrame: 40,
    restartKey: change,
  });

  const active = presentation ? arrangement : arrangementState;
  const shown = active === 'aligned' && aligned ? aligned : services;
  const drawn = progress(frame, 0, 26, easeOutCubic);

  const crossing = teamTopologyCrossTeamCalls(shown);
  const isCrossing = (from: string, to: string) =>
    crossing.some((c) => c.from === from && c.to === to);

  const letterFor = (teamId: string): string => {
    const index = teams.findIndex((t) => t.id === teamId);
    return index === -1 ? '?' : String.fromCharCode(65 + index);
  };

  const drawing = ({ compact }: WidgetLayout) => {
    const L: TeamTopologyGeometry = compact ? TEAM_TOPOLOGY_COMPACT : TEAM_TOPOLOGY_WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const placements = placeServices(teams, shown);
    const anyUnowned = placements.some((p) => p.column === teams.length);
    const columns = teams.length + (anyUnowned ? 1 : 0);
    const gutter = (L.width - columns * L.cardWidth) / (columns + 1);
    const columnX = (column: number) => gutter + column * (L.cardWidth + gutter);
    const rowY = (row: number) => L.columnTop + row * (L.cardHeight + L.cardGap);

    const centreOf = (serviceId: string) => {
      const placement = placements.find((p) => p.service.id === serviceId);
      if (!placement) return null;
      return {
        x: columnX(placement.column) + L.cardWidth / 2,
        y: rowY(placement.row) + L.cardHeight / 2,
        column: placement.column,
      };
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Teams as columns, and every call that leaves one"
      >
        {/* ---- the columns, drawn before the cards so nothing is masked ---- */}
        {Array.from({ length: columns }, (_, column) => {
          const team = teams[column];
          const unownedColumn = column === teams.length;
          const tone = unownedColumn ? palette.danger : palette.textMuted;
          const rows = placements.filter((p) => p.column === column).length;
          return (
            <g key={unownedColumn ? 'unowned' : (team?.id ?? column)}>
              <rect
                x={columnX(column) - 12}
                y={L.columnTop - 44}
                width={L.cardWidth + 24}
                height={Math.max(rows, 1) * (L.cardHeight + L.cardGap) + 44}
                rx={12}
                fill={unownedColumn ? withAlpha(palette.danger, 0.06) : palette.surfaceAlt}
                stroke={unownedColumn ? palette.danger : palette.border}
                strokeWidth={1.4}
                strokeDasharray={unownedColumn ? '8 7' : undefined}
              />
              {/* 16 characters at this size is the ceiling for a heading. */}
              <Label
                x={columnX(column) + L.cardWidth / 2}
                y={L.columnTop - 24}
                size={fs(FONT.sublabel) + 4}
                weight={700}
                color={tone}
              >
                {unownedColumn ? 'No owner' : (team?.name ?? '')}
              </Label>
              {!unownedColumn && team ? (
                <TeamTopologyChip
                  x={columnX(column) + 2}
                  y={L.columnTop - 24}
                  letter={letterFor(team.id)}
                  tone={palette.text}
                  rounded={team.kind === 'platform'}
                  size={fs(16)}
                />
              ) : null}
            </g>
          );
        })}

        {/* ---- the calls ---- */}
        {shown.flatMap((service) =>
          (service.calls ?? []).map((target) => {
            const a = centreOf(service.id);
            const b = centreOf(target);
            if (!a || !b) return null;
            const cross = isCrossing(service.id, target);
            const sameColumn = a.column === b.column;
            const forward = b.x >= a.x;
            const half = L.cardWidth / 2;
            const from = sameColumn
              ? { x: a.x, y: a.y + (b.y > a.y ? L.cardHeight / 2 : -L.cardHeight / 2) }
              : { x: a.x + (forward ? half + 4 : -half - 4), y: a.y };
            const to = sameColumn
              ? { x: b.x, y: b.y + (b.y > a.y ? -L.cardHeight / 2 : L.cardHeight / 2) }
              : { x: b.x + (forward ? -half - 4 : half + 4), y: b.y };
            return (
              <Arrow
                key={`${service.id}-${target}`}
                from={from}
                to={to}
                curve={sameColumn ? 0 : forward ? 22 : -34}
                progress={drawn}
                color={cross ? palette.route : palette.textMuted}
                width={cross ? 2.2 : 1.4}
                opacity={cross ? 1 : 0.55}
              />
            );
          }),
        )}

        {/* ---- the service cards ---- */}
        {placements.map(({ service, column, row }) => {
          const x = columnX(column);
          const y = rowY(row);
          const unowned = service.owners.length === 0;
          const shared = service.owners.length > 1;
          const tone = unowned || shared ? palette.danger : palette.compute;
          return (
            <g key={service.id}>
              <rect
                x={x}
                y={y}
                width={L.cardWidth}
                height={L.cardHeight}
                rx={9}
                fill={withAlpha(tone, 0.12)}
                stroke={tone}
                strokeWidth={unowned || shared ? 2 : 1.6}
              />
              <rect x={x} y={y} width={L.cardWidth} height={5} rx={2.5} fill={tone} />
              {/* 20 characters at this size is the ceiling inside the card. */}
              <Label
                x={x + 12}
                y={y + 26}
                size={fs(FONT.sublabel) + 3}
                weight={600}
                color={palette.text}
                anchor="start"
              >
                {service.name}
              </Label>
              {unowned ? (
                <Label
                  x={x + 12}
                  y={y + 45}
                  size={fs(FONT.small)}
                  color={palette.danger}
                  anchor="start"
                >
                  {'pages nobody'}
                </Label>
              ) : (
                <g>
                  {service.owners.map((teamId, i) => (
                    <TeamTopologyChip
                      key={teamId}
                      x={x + 12 + i * (fs(14) + 5)}
                      y={y + 44}
                      letter={letterFor(teamId)}
                      tone={shared ? palette.danger : palette.textMuted}
                      rounded={teams.find((t) => t.id === teamId)?.kind === 'platform'}
                      size={fs(14)}
                    />
                  ))}
                  {shared ? (
                    <Label
                      x={x + 12 + service.owners.length * (fs(14) + 5) + 4}
                      y={y + 45}
                      size={fs(FONT.small)}
                      color={palette.danger}
                      anchor="start"
                    >
                      {'two claims'}
                    </Label>
                  ) : null}
                </g>
              )}
            </g>
          );
        })}

        {/* ---- the readout: what the org chart does not show ---- */}
        <line
          x1={24}
          y1={L.panelTop - 26}
          x2={L.width - 24}
          y2={L.panelTop - 26}
          stroke={palette.grid}
          strokeWidth={1}
        />
        <Label
          x={24}
          y={L.panelTop - 6}
          size={fs(FONT.sublabel) + 3}
          color={palette.textMuted}
          anchor="start"
        >
          {'What the org chart does not show'}
        </Label>
        {TEAM_TOPOLOGY_ROWS.map((row, i) => {
          const y = L.panelTop + 22 + i * (compact ? 34 : 22);
          const tone = row.tone(shown, teams);
          const colour =
            tone === 'good' ? palette.ok : tone === 'bad' ? palette.danger : palette.text;
          const reveal = progress(frame, i * 3, 16, easeOutCubic);
          return (
            <g key={row.label} opacity={0.4 + 0.6 * reveal}>
              <Label
                x={24}
                y={y + 10}
                size={fs(FONT.sublabel)}
                color={palette.textMuted}
                anchor="start"
              >
                {row.label}
              </Label>
              {/* 34 characters is the ceiling for a value at this size. */}
              <text
                x={L.width - 24}
                y={y + 14}
                textAnchor="end"
                fontSize={fs(FONT.sublabel) + 2}
                fontWeight={700}
                fill={colour}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.value(shown, teams)}
              </text>
            </g>
          );
        })}

        <Caption
          x={24}
          y={L.panelTop + 22 + TEAM_TOPOLOGY_ROWS.length * (compact ? 34 : 22) + 14}
          lines={[
            active === 'aligned'
              ? 'Three crossings remain, and they are the interfaces worth designing.'
              : 'Indigo calls leave their column, so they leave their team.',
          ]}
          size={fs(FONT.sublabel)}
          anchor="start"
          color={palette.text}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="TeamTopology"
      title="Teams as columns, and every call that leaves one"
      presentation={presentation}
      ratio={TEAM_TOPOLOGY_WIDE.width / TEAM_TOPOLOGY_WIDE.height}
      compactRatio={TEAM_TOPOLOGY_COMPACT.width / TEAM_TOPOLOGY_COMPACT.height}
      caption="A crossing is counted when the caller and the callee share no owning team, which is a property of the ownership table rather than of the code. Moving the boundary removes the accidental crossings and leaves the deliberate ones; it cannot remove the interface between payments and anything else."
      controls={
        aligned ? (
          <>
            <WidgetButton
              active={arrangementState === 'as-built'}
              onClick={() => {
                setArrangement('as-built');
                setChange((n) => n + 1);
              }}
            >
              As built
            </WidgetButton>
            <WidgetButton
              active={arrangementState === 'aligned'}
              onClick={() => {
                setArrangement('aligned');
                setChange((n) => n + 1);
              }}
            >
              Boundary moved
            </WidgetButton>
          </>
        ) : undefined
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
