'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { easeOutCubic } from '../anim/easing';
import { progress } from '../anim/interpolate';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Region } from '../primitives/Region';
import { Server } from '../primitives/Server';
import { Database } from '../primitives/Database';
import { LoadBalancer } from '../primitives/LoadBalancer';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type FailoverTopology = 'cold' | 'warm' | 'active-active';

/** Names, so the drawing reads like a real deployment rather than 1..n. */
const SITE_NAMES = ['eu-west', 'us-east', 'ap-south', 'us-west', 'eu-north', 'sa-east'] as const;

export interface FailoverProfile {
  /** Share of users the failure reaches at the instant it happens, 0..1. */
  affectedShare: number;
  /** Seconds of writes that are not in the surviving copy. */
  rpoSeconds: number;
  /** Seconds between the failure and serving those users again. */
  rtoSeconds: number;
  /** Capacity paid for that serves nothing in steady state, as a share. */
  spareShare: number;
  /** Traffic share each site takes while everything is healthy. */
  shares: number[];
  summary: string;
}

/**
 * What each arrangement costs and what it saves, for a given number of sites.
 *
 * The figures are the ones a design review argues about, and each is the sum of
 * named parts rather than a single invented number: a recovery time is a health
 * check plus a DNS time-to-live plus a promotion plus a warm-up, and saying so
 * is what makes it arguable.
 */
export function failoverProfile(topology: FailoverTopology, sites: number): FailoverProfile {
  const count = topology === 'active-active' ? Math.max(2, sites) : 2;
  const shares =
    topology === 'active-active'
      ? Array.from({ length: count }, () => 1 / count)
      : [1, ...Array.from({ length: count - 1 }, () => 0)];

  if (topology === 'cold') {
    return {
      affectedShare: 1,
      // Snapshots every six hours, and nothing between them.
      rpoSeconds: 6 * 3_600,
      // Provision, restore, replay, repoint: hours, and only if it is rehearsed.
      rtoSeconds: 4 * 3_600,
      spareShare: 0.05,
      shares,
      summary: 'Backups in another region and nothing running. Cheapest, and the slowest by a wide margin.',
    };
  }
  if (topology === 'warm') {
    return {
      affectedShare: 1,
      // Asynchronous replication: the lag is the data you lose.
      rpoSeconds: 10,
      // 30 s to detect + 60 s of DNS time-to-live + 120 s promotion + 8 min scale-up.
      rtoSeconds: 30 + 60 + 120 + 480,
      spareShare: 0.35,
      shares,
      summary: 'A smaller copy of the stack, replicating continuously, serving nothing until it has to.',
    };
  }
  return {
    affectedShare: 1 / count,
    // Cross-region replication lag for writes the lost region had not shipped.
    rpoSeconds: 2,
    // 20 s to detect + 40 s for clients to stop using the address.
    rtoSeconds: 60,
    // Every surviving site must hold the failed one's share as headroom.
    spareShare: 1 / (count - 1),
    shares,
    summary: 'Every site serves. A failure costs one site\u2019s worth of users for as long as routing takes to notice.',
  };
}

/** Durations in the units someone would say out loud. */
export function formatSeconds(seconds: number): string {
  if (seconds < 1) return 'near zero';
  if (seconds < 90) return `${Math.round(seconds)} s`;
  if (seconds < 5_400) return `${(seconds / 60).toFixed(seconds < 600 ? 1 : 0)} min`;
  return `${(seconds / 3_600).toFixed(1)} h`;
}

const TOPOLOGIES: readonly { id: FailoverTopology; label: string }[] = [
  { id: 'cold', label: 'Cold standby' },
  { id: 'warm', label: 'Warm standby' },
  { id: 'active-active', label: 'Active-active' },
];

const SITE_CHOICES = [2, 3, 6] as const;

const WIDE = {
  width: 880,
  height: 470,
  routerY: 104,
  sitesTop: 150,
  sitesBottom: 348,
  readoutY: 364,
  readoutH: 86,
  pad: 24,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 900,
  routerY: 150,
  sitesTop: 210,
  sitesBottom: 520,
  readoutY: 556,
  readoutH: 320,
  pad: 24,
  scale: 1.45,
} as const;

export interface MultiRegionFailoverProps extends StaticFrameProps {
  topology?: FailoverTopology;
  /** How many sites to draw. Only active-active uses more than two. */
  sites?: number;
  /** Whether the first site has failed. */
  failed?: boolean;
}

/**
 * Sites behind one router, one of them gone, and the four numbers that decide
 * whether the arrangement was worth its bill.
 *
 * Deliberately says "site" rather than "region" in its own labels. The same
 * picture is the answer to three different questions — how many users one
 * failure reaches, what a region loss costs, and whether a standby is worth
 * paying for — and a cell is a region with a smaller blast radius.
 */
export function MultiRegionFailover({
  staticFrame,
  presentation = false,
  topology = 'active-active',
  sites = 3,
  failed = true,
}: MultiRegionFailoverProps) {
  const palette = usePalette();
  const [topologyState, setTopology] = useState(topology);
  const [sitesState, setSites] = useState(sites);
  const [failedState, setFailed] = useState(failed);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 40,
    loop: false,
    settledFrame: 40,
    restartKey: change,
  });

  const activeTopology = presentation ? topology : topologyState;
  const activeSites = presentation ? sites : sitesState;
  const isFailed = presentation ? failed : failedState;
  const profile = failoverProfile(activeTopology, activeSites);
  const count = profile.shares.length;

  // Traffic after the failure: the survivors take the lost site's share.
  const servingShares = profile.shares.map((share, i) => {
    if (!isFailed) return share;
    if (i === 0) return 0;
    const survivors = count - 1;
    return survivors === 0 ? 0 : share + (profile.shares[0] ?? 0) / survivors;
  });

  const settle = progress(frame, 0, 28, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;
    const gap = compact ? 10 : 14;
    const siteW = (inner - gap * (count - 1)) / count;
    const siteH = L.sitesBottom - L.sitesTop;
    const siteX = (i: number) => L.pad + i * (siteW + gap);
    const sideBySide = siteW >= 236;

    const site = (i: number) => {
      const name = SITE_NAMES[i] ?? `site-${i + 1}`;
      const down = isFailed && i === 0;
      const standby = profile.shares[i] === 0 && !down;
      const colour = down ? palette.danger : standby ? palette.textMuted : palette.route;
      const cx = siteX(i) + siteW / 2;
      const nodeW = sideBySide ? Math.min(118, siteW / 2 - 26) : Math.min(112, siteW - 24);
      const bodyY = L.sitesTop + (compact ? 76 : 70);

      return (
        <g key={name}>
          <Region
            x={siteX(i)}
            y={L.sitesTop}
            width={siteW}
            height={siteH}
            color={colour}
            solid
          />
          {/* Drawn here rather than as Region's own corner caption: a site id is
              the subject of this widget and wants the larger register. */}
          <Label
            x={siteX(i) + 14}
            y={L.sitesTop + fs(22)}
            size={fs(FONT.sublabel)}
            weight={700}
            color={colour}
            anchor="start"
          >
            {name}
          </Label>
          <Label
            x={siteX(i) + siteW - 14}
            y={L.sitesTop + fs(22)}
            size={fs(FONT.sublabel)}
            color={down ? palette.danger : palette.textMuted}
            anchor="end"
          >
            {down ? 'down' : standby ? 'standby' : 'serving'}
          </Label>

          {sideBySide ? (
            <>
              <Server
                x={cx - siteW / 4}
                y={bodyY + nodeW * 0.3}
                width={nodeW}
                height={nodeW * 0.6}
                label="compute"
                dimmed={down || (standby && activeTopology === 'cold')}
                status={down ? 'danger' : undefined}
              />
              <Database
                x={cx + siteW / 4}
                y={bodyY + nodeW * 0.3}
                width={nodeW * 0.88}
                height={nodeW * 0.72}
                label={activeTopology === 'cold' && standby ? 'backups' : 'data'}
                dimmed={down}
                status={down ? 'danger' : undefined}
              />
            </>
          ) : (
            <>
              <Server
                x={cx}
                y={bodyY}
                width={nodeW}
                height={nodeW * 0.52}
                dimmed={down || (standby && activeTopology === 'cold')}
                status={down ? 'danger' : undefined}
              />
              <Database
                x={cx}
                y={bodyY + nodeW * 0.78}
                width={nodeW * 0.82}
                height={nodeW * 0.62}
                dimmed={down}
                status={down ? 'danger' : undefined}
              />
            </>
          )}

          {/* The share bar is drawn full-width from the first frame and filled
              to the current share, so no site is ever an empty rectangle. */}
          <rect
            x={siteX(i) + 14}
            y={L.sitesBottom - fs(30)}
            width={siteW - 28}
            height={fs(16)}
            rx={3}
            fill={palette.surfaceAlt}
            stroke={palette.border}
            strokeWidth={1}
          />
          <rect
            x={siteX(i) + 14}
            y={L.sitesBottom - fs(30)}
            width={Math.max(0, (siteW - 28) * (servingShares[i] ?? 0) * settle)}
            height={fs(16)}
            rx={3}
            fill={withAlpha(down ? palette.danger : palette.route, 0.8)}
          />
          <text
            x={siteX(i) + siteW - 14}
            y={L.sitesBottom - fs(38)}
            textAnchor="end"
            fontSize={fs(FONT.small)}
            fontWeight={700}
            fill={down ? palette.danger : palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${Math.round((servingShares[i] ?? 0) * 100)}% of traffic`}
          </text>
        </g>
      );
    };

    const figure = (i: number, heading: string, value: string, note: string, colour: string) => {
      const w = compact ? inner : (inner - 3 * 14) / 4;
      const h = compact ? (L.readoutH - 36) / 4 : L.readoutH;
      const x = compact ? L.pad : L.pad + i * (w + 14);
      const y = compact ? L.readoutY + i * (h + 12) : L.readoutY;
      return (
        <g key={heading}>
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            rx={8}
            fill={withAlpha(colour, 0.08)}
            stroke={withAlpha(colour, 0.45)}
            strokeWidth={1.5}
          />
          <Label
            x={x + 12}
            y={y + fs(19)}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor="start"
          >
            {heading}
          </Label>
          <text
            x={x + 12}
            y={y + fs(47)}
            fontSize={fs(24)}
            fontWeight={700}
            fill={colour}
            style={{ fontFamily: MONO_STACK }}
          >
            {value}
          </text>
          <Label
            x={x + 12}
            y={y + h - fs(10)}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor="start"
          >
            {note}
          </Label>
        </g>
      );
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Sites behind one router, and what losing one of them costs"
      >
        <Label
          x={L.pad}
          y={compact ? 40 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {`${TOPOLOGIES.find((t) => t.id === activeTopology)?.label ?? ''} across ${count} sites`}
        </Label>
        <Label
          x={L.pad}
          y={compact ? 72 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {profile.summary}
        </Label>

        {/* The router, and one arrow per site. A cut path is said with colour,
            a shortened line and a mark beside it, never with a line style. */}
        <LoadBalancer
          x={L.pad + inner / 2}
          y={L.routerY}
          width={compact ? 150 : 132}
          height={compact ? 64 : 52}
          label="routing"
          color={palette.route}
        />
        {profile.shares.map((_, i) => {
          const down = isFailed && i === 0;
          const to = { x: siteX(i) + siteW / 2, y: L.sitesTop - 4 };
          const from = { x: L.pad + inner / 2, y: L.routerY + (compact ? 34 : 28) };
          const share = servingShares[i] ?? 0;
          return (
            <g key={i}>
              <Arrow
                from={from}
                to={to}
                progress={down ? 0.45 : 1}
                color={down ? palette.danger : share > 0 ? palette.route : palette.textMuted}
                width={share > 0 ? 1.6 + share * 3.4 : 1.4}
                opacity={share > 0 || down ? 0.95 : 0.4}
              />
              {down ? (
                <g>
                  <line
                    x1={(from.x + to.x) / 2 - 9}
                    y1={(from.y + to.y) / 2 - 9}
                    x2={(from.x + to.x) / 2 + 9}
                    y2={(from.y + to.y) / 2 + 9}
                    stroke={palette.danger}
                    strokeWidth={2.6}
                  />
                  <line
                    x1={(from.x + to.x) / 2 + 9}
                    y1={(from.y + to.y) / 2 - 9}
                    x2={(from.x + to.x) / 2 - 9}
                    y2={(from.y + to.y) / 2 + 9}
                    stroke={palette.danger}
                    strokeWidth={2.6}
                  />
                </g>
              ) : null}
            </g>
          );
        })}

        {profile.shares.map((_, i) => site(i))}

        {figure(
          0,
          'Users the failure reaches',
          `${Math.round(profile.affectedShare * 100)}%`,
          count > 2 ? `one site of ${count}` : 'everyone, until the standby takes over',
          profile.affectedShare > 0.5 ? palette.danger : palette.warn,
        )}
        {figure(
          1,
          'RPO \u2014 data not in the survivor',
          formatSeconds(profile.rpoSeconds),
          'of writes, lost with the site',
          profile.rpoSeconds > 60 ? palette.danger : palette.warn,
        )}
        {figure(
          2,
          'RTO \u2014 time to serve again',
          formatSeconds(profile.rtoSeconds),
          'detect, repoint, promote, warm up',
          profile.rtoSeconds > 600 ? palette.danger : palette.ok,
        )}
        {figure(
          3,
          'Capacity paid for, idle',
          `${Math.round(profile.spareShare * 100)}%`,
          activeTopology === 'active-active' ? 'headroom in every survivor' : 'the standby itself',
          profile.spareShare > 0.5 ? palette.danger : palette.textMuted,
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="MultiRegionFailover"
      title="Sites behind one router, and what losing one of them costs"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Recovery times are built from named parts \u2014 detection, the routing time-to-live, promotion, and warm-up \u2014 so they can be argued with rather than quoted. They assume the runbook has been rehearsed; an unrehearsed failover takes as long as reading it does. Cold and warm standby are drawn with two sites because a second standby does not change either number."
      controls={
        <>
          {TOPOLOGIES.map((t) => (
            <WidgetButton
              key={t.id}
              active={topologyState === t.id}
              onClick={() => {
                setTopology(t.id);
                setChange((n) => n + 1);
              }}
            >
              {t.label}
            </WidgetButton>
          ))}
          {SITE_CHOICES.map((n) => (
            <WidgetButton
              key={n}
              active={sitesState === n}
              onClick={() => {
                setSites(n);
                setTopology('active-active');
                setChange((c) => c + 1);
              }}
              title="How many sites share the traffic. Only active-active uses more than two."
            >
              {`${n} sites`}
            </WidgetButton>
          ))}
          <WidgetButton
            active={failedState}
            onClick={() => {
              setFailed((f) => !f);
              setChange((n) => n + 1);
            }}
          >
            {failedState ? 'Bring the site back' : 'Lose a site'}
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
