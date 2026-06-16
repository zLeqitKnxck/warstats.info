"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  Crown,
  HeartPulse,
  Medal,
  Shield,
  Trophy
} from "lucide-react";

import { ApiTransparency } from "@/components/api-transparency";
import { WarHistoryChart } from "@/components/charts";
import { FavoriteButton } from "@/components/favorite-button";
import { MetricCard } from "@/components/metric-card";
import { Panel } from "@/components/ui/panel";
import type { buildClanAnalytics } from "@/lib/analytics/clan";
import { displayTag, normalizeTag } from "@/lib/clash/tags";
import type { ClanBundle } from "@/lib/clash/types";
import { formatNumber, formatPercent, scoreLabel } from "@/lib/utils";

type ClanAnalytics = ReturnType<typeof buildClanAnalytics>;
type Tab = "Overview" | "Clan War" | "Members" | "River Race" | "Raw Data";
type SortKey = "trophies" | "donations" | "rank" | "contribution";

const tabs: Tab[] = ["Overview", "Clan War", "Members", "River Race", "Raw Data"];

export function ClanDashboard({
  bundle,
  analytics
}: {
  bundle: ClanBundle;
  analytics: ClanAnalytics;
}) {
  const [active, setActive] = useState<Tab>("Overview");
  const { clan, meta } = bundle;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Panel className="overflow-hidden p-0">
        <div className="dashboard-grid bg-grid relative p-5 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/12 via-transparent to-neon-pink/10" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-cyan">
                {meta.source === "mock" ? "Demo clan dashboard" : "Live clan dashboard"}
              </p>
              <h1 className="mt-3 text-balance text-4xl font-black text-white sm:text-6xl">
                {clan.name}
              </h1>
              <p className="mt-3 text-lg font-semibold text-zinc-300">
                {displayTag(clan.tag)} - {clan.location?.name || "Global"} - {clan.members || 0}
                /50 members
              </p>
            </div>
            <FavoriteButton type="clan" tag={clan.tag} name={clan.name} />
          </div>
        </div>
      </Panel>

      <div className="mt-6 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.035] p-1">
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActive(tab)}
              className={
                active === tab
                  ? "focus-ring h-10 rounded-md bg-neon-pink px-3 text-sm font-black text-white"
                  : "focus-ring h-10 rounded-md px-3 text-sm font-semibold text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              }
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {active === "Overview" ? <Overview bundle={bundle} analytics={analytics} /> : null}
        {active === "Clan War" ? <ClanWar analytics={analytics} /> : null}
        {active === "Members" ? <MemberTable analytics={analytics} /> : null}
        {active === "River Race" ? <RiverRace analytics={analytics} /> : null}
        {active === "Raw Data" ? (
          <ApiTransparency
            meta={meta}
            fields={[
              "clan overview",
              "member list",
              "current river race",
              "river race log",
              "war log"
            ]}
          />
        ) : null}
      </div>

      {process.env.NODE_ENV !== "production" ? <DebugDiagnostics analytics={analytics} /> : null}
    </div>
  );
}

function Overview({ bundle, analytics }: { bundle: ClanBundle; analytics: ClanAnalytics }) {
  const { clan } = bundle;

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Clan Score"
          value={formatNumber(clan.clanScore)}
          icon={<Trophy className="h-5 w-5" />}
        />
        <MetricCard
          label="War Trophies"
          value={formatNumber(clan.clanWarTrophies)}
          tone="cyan"
          icon={<Shield className="h-5 w-5" />}
        />
        <MetricCard
          label="Participation"
          value={formatParticipation(analytics.participationRate)}
          tone="lime"
          icon={<Activity className="h-5 w-5" />}
          helper="Contributed current members / current clan members"
        />
        <MetricCard
          label="Clan Health"
          value={formatScore(analytics.clanHealthScore)}
          tone="amber"
          helper={
            analytics.clanHealthScore === null
              ? "Needs race data"
              : scoreLabel(analytics.clanHealthScore)
          }
          icon={<HeartPulse className="h-5 w-5" />}
        />
      </div>

      <Panel className="overflow-hidden p-0">
        <div className="relative p-5">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/10 via-transparent to-neon-cyan/10" />
          <div className="relative grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">
                Current Clan War
              </p>
              <h2 className="mt-2 text-2xl font-black text-white">{raceRankLabel(analytics)}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                River race participants are joined to the current clan member list by player tag.
                Former race participants are not counted as active members.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label="Current Fame"
                  value={formatNullable(analytics.totalFame)}
                  tone="pink"
                />
                <MetricCard
                  label="Repair Points"
                  value={formatNullable(analytics.totalRepair)}
                  tone="cyan"
                />
                <MetricCard
                  label="Contributed"
                  value={analytics.contributedMembers.length}
                  tone="lime"
                />
                <MetricCard
                  label="Avg Contribution"
                  value={formatNullable(
                    analytics.avgContribution === null
                      ? null
                      : Math.round(analytics.avgContribution)
                  )}
                  tone="amber"
                />
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-black text-white">Top war contributors</h3>
                <span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-black text-zinc-300">
                  {analytics.participants.length} current members visible
                </span>
              </div>
              <div className="mt-4 grid gap-2">
                {analytics.sortedParticipants.slice(0, 6).map((member, index) => (
                  <ContributionRow key={member.tag} member={member} rank={index + 1} />
                ))}
                {!analytics.sortedParticipants.length ? (
                  <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-400">
                    No current-member race contribution rows are exposed for this clan.
                  </p>
                ) : null}
              </div>
              {analytics.formerRaceParticipants.length ? (
                <FormerParticipantsNote analytics={analytics} />
              ) : null}
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">War Result Trend</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Recent river race log, where available from the API.
          </p>
          <WarHistoryChart data={analytics.warHistory} />
        </Panel>
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">What Went Well / Badly</h2>
          <div className="mt-4 grid gap-3">
            {analytics.insights.map((insight, index) => (
              <div key={insight} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  Insight {index + 1}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-300">{insight}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {analytics.topPerformers.map((member, index) => (
          <div key={member.tag} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-pink">
                MVP #{index + 1}
              </p>
              <Medal className="h-5 w-5 text-neon-amber" />
            </div>
            <p className="mt-3 text-xl font-black text-white">{member.name}</p>
            <p className="mt-1 text-sm text-zinc-400">
              {formatNullable(member.warContribution)} contribution - {member.decksUsed || 0} decks
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClanWar({ analytics }: { analytics: ClanAnalytics }) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Fame" value={formatNullable(analytics.totalFame)} tone="pink" />
        <MetricCard
          label="Repair Points"
          value={formatNullable(analytics.totalRepair)}
          tone="cyan"
        />
        <MetricCard
          label="Avg Contribution"
          value={formatNullable(
            analytics.avgContribution === null ? null : Math.round(analytics.avgContribution)
          )}
          tone="lime"
        />
        <MetricCard
          label="Contributed Members"
          value={analytics.contributedMembers.length}
          tone="amber"
        />
      </div>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Member Contribution</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Fame plus repair points for current clan members only. Missing race rows are not treated
          as zero.
        </p>
        <div className="mt-4 grid gap-2">
          {analytics.sortedParticipants.slice(0, 16).map((member) => {
            const value = member.warContribution || 0;
            const max = Math.max(
              ...analytics.sortedParticipants.map((item) => item.warContribution || 0),
              1
            );
            return (
              <div
                key={member.tag}
                className="grid gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 md:grid-cols-[180px_1fr_140px] md:items-center"
              >
                <div>
                  <p className="font-semibold text-white">{member.name}</p>
                  <p className="text-xs text-zinc-500">{member.raceStatus}</p>
                </div>
                <div className="h-2 rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-neon-pink"
                    style={{ width: `${(value / max) * 100}%` }}
                  />
                </div>
                <p className="text-sm font-black text-zinc-200">{formatNumber(value)}</p>
              </div>
            );
          })}
          {!analytics.sortedParticipants.length ? (
            <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-400">
              No current-member race contribution rows are visible.
            </p>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}

function MemberTable({ analytics }: { analytics: ClanAnalytics }) {
  const [sortKey, setSortKey] = useState<SortKey>("trophies");
  const members = useMemo(() => {
    return analytics.memberRaceRows.slice().sort((a, b) => {
      if (sortKey === "rank") return (a.clanRank || 999) - (b.clanRank || 999);
      if (sortKey === "contribution") return (b.warContribution || -1) - (a.warContribution || -1);
      return (b[sortKey] || 0) - (a[sortKey] || 0);
    });
  }, [analytics.memberRaceRows, sortKey]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="overflow-x-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[1080px] divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/[0.04] text-xs uppercase tracking-[0.14em] text-zinc-500">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">
                <SortButton label="Clan Rank" onClick={() => setSortKey("rank")} />
              </th>
              <th className="px-4 py-3">
                <SortButton label="Trophies" onClick={() => setSortKey("trophies")} />
              </th>
              <th className="px-4 py-3">
                <SortButton label="Donations" onClick={() => setSortKey("donations")} />
              </th>
              <th className="px-4 py-3">Race Fame</th>
              <th className="px-4 py-3">Repair Points</th>
              <th className="px-4 py-3">
                <SortButton label="War Contribution" onClick={() => setSortKey("contribution")} />
              </th>
              <th className="px-4 py-3">Race Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {members.map((member) => (
              <tr key={member.tag} className="bg-black/10 transition hover:bg-white/[0.035]">
                <td className="px-4 py-3">
                  <p className="font-black text-white">{member.name}</p>
                  <p className="text-xs text-zinc-500">{displayTag(member.tag)}</p>
                </td>
                <td className="px-4 py-3 text-zinc-300">{member.role || "member"}</td>
                <td className="px-4 py-3 text-zinc-300">{member.clanRank || "N/A"}</td>
                <td className="px-4 py-3 text-zinc-300">{formatNumber(member.trophies)}</td>
                <td className="px-4 py-3 text-zinc-300">{formatNumber(member.donations)}</td>
                <td className="px-4 py-3 text-zinc-300">{formatNullable(member.fame)}</td>
                <td className="px-4 py-3 text-zinc-300">{formatNullable(member.repairPoints)}</td>
                <td className="px-4 py-3 font-black text-white">
                  {formatNullable(member.warContribution)}
                </td>
                <td className="px-4 py-3">
                  <RaceStatusBadge status={member.raceStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Race data coverage</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Current members only. No race data is not the same as inactivity.
        </p>
        <div className="mt-4 grid gap-2">
          <CoverageRow
            label="Contributed"
            value={analytics.contributedMembers.length}
            tone="lime"
          />
          <CoverageRow
            label="No contribution yet"
            value={analytics.noContributionMembers.length}
            tone="amber"
          />
          <CoverageRow
            label="No race data"
            value={analytics.membersWithoutRaceData.length}
            tone="neutral"
          />
        </div>
        <div className="mt-5">
          <h3 className="text-sm font-black text-white">Members without current race data</h3>
          <div className="mt-3 grid gap-2">
            {analytics.membersWithoutRaceData.slice(0, 12).map((member) => (
              <div
                key={member.tag}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-3"
              >
                <p className="font-semibold text-white">{member.name}</p>
                <p className="text-xs text-zinc-500">{displayTag(member.tag)}</p>
              </div>
            ))}
            {!analytics.membersWithoutRaceData.length ? (
              <p className="text-sm text-zinc-400">Every current member has visible race data.</p>
            ) : null}
          </div>
        </div>
        {analytics.formerRaceParticipants.length ? (
          <FormerParticipantsNote analytics={analytics} />
        ) : null}
      </Panel>
    </div>
  );
}

function RiverRace({ analytics }: { analytics: ClanAnalytics }) {
  const currentTag = normalizeTag(analytics.diagnostics.clanTag);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-5">
        {analytics.raceCompetitors.map((raceClan) => {
          const isCurrent = normalizeTag(raceClan.tag || "") === currentTag;
          return (
            <div
              key={raceClan.tag || raceClan.name}
              className={
                isCurrent
                  ? "rounded-lg border border-neon-pink/45 bg-neon-pink/10 p-4"
                  : "rounded-lg border border-white/10 bg-white/[0.04] p-4"
              }
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {raceClan.rank
                    ? `Rank ${raceClan.rank}`
                    : isCurrent
                      ? raceRankLabel(analytics)
                      : "Rank unavailable"}
                </p>
                <Crown className="h-4 w-4 text-neon-amber" />
              </div>
              <p className="mt-3 font-black text-white">{raceClan.name}</p>
              <p className="mt-1 text-sm text-zinc-400">{formatNumber(raceClan.fame)} fame</p>
              <p className="text-sm text-zinc-500">{formatNumber(raceClan.repairPoints)} repair</p>
            </div>
          );
        })}
        {!analytics.raceCompetitors.length ? (
          <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-400">
            River race competitors are not available.
          </p>
        ) : null}
      </div>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Activity Heatmap</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Approximation from current-member contribution. Historical daily heatmaps need snapshot
          storage.
        </p>
        <div className="mt-4 grid grid-cols-8 gap-2 md:grid-cols-16">
          {analytics.sortedParticipants.slice(0, 32).map((member) => {
            const value = member.warContribution || 0;
            const opacity = Math.max(0.18, Math.min(1, value / 3500));
            return (
              <div
                key={member.tag}
                className="aspect-square rounded-md border border-white/10 bg-neon-pink"
                style={{ opacity }}
                title={`${member.name}: ${value}`}
              />
            );
          })}
        </div>
      </Panel>
      {analytics.formerRaceParticipants.length ? (
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Former race participants</h2>
          <p className="mt-1 text-sm text-zinc-400">
            These race rows belong to the selected clan race, but the player is not in the current
            member list.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.formerRaceParticipants.slice(0, 12).map((participant) => (
              <div
                key={participant.tag || participant.name}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-3"
              >
                <p className="font-semibold text-white">{participant.name || "Unknown player"}</p>
                <p className="text-xs text-zinc-500">
                  {participant.tag ? displayTag(participant.tag) : "No tag"}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
    </div>
  );
}

function ContributionRow({
  member,
  rank
}: {
  member: ClanAnalytics["sortedParticipants"][number];
  rank: number;
}) {
  return (
    <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg bg-white/[0.04] px-3 py-2">
      <span className="font-black text-neon-pink">#{rank}</span>
      <span className="min-w-0">
        <span className="block truncate font-bold text-white">{member.name}</span>
        <span className="text-xs text-zinc-500">
          {formatNullable(member.fame)} fame / {formatNullable(member.repairPoints)} repair
        </span>
      </span>
      <span className="font-black text-white">{formatNullable(member.warContribution)}</span>
    </div>
  );
}

function SortButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="inline-flex items-center gap-1" onClick={onClick}>
      {label} <ArrowUpDown className="h-3 w-3" />
    </button>
  );
}

function CoverageRow({
  label,
  value,
  tone
}: {
  label: string;
  value: number;
  tone: "lime" | "amber" | "neutral";
}) {
  const colors = {
    lime: "text-neon-lime bg-neon-lime/10",
    amber: "text-neon-amber bg-neon-amber/10",
    neutral: "text-zinc-300 bg-white/[0.06]"
  };
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
      <span className="text-sm font-semibold text-white">{label}</span>
      <span className={`rounded-md px-2 py-1 text-xs font-black ${colors[tone]}`}>{value}</span>
    </div>
  );
}

function RaceStatusBadge({ status }: { status: string }) {
  const colors =
    status === "Contributed"
      ? "bg-neon-lime/10 text-neon-lime"
      : status === "No contribution yet"
        ? "bg-neon-amber/10 text-neon-amber"
        : "bg-white/[0.06] text-zinc-300";
  return <span className={`rounded-md px-2 py-1 text-xs font-black ${colors}`}>{status}</span>;
}

function FormerParticipantsNote({ analytics }: { analytics: ClanAnalytics }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-lg border border-neon-amber/25 bg-neon-amber/10 p-3">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
      <p className="text-xs leading-5 text-zinc-300">
        {analytics.formerRaceParticipants.length} former race participants are excluded from active
        member counts.
      </p>
    </div>
  );
}

function DebugDiagnostics({ analytics }: { analytics: ClanAnalytics }) {
  const rows = analytics.diagnostics;
  return (
    <Panel className="mt-6 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-amber">
        Development diagnostics
      </p>
      <pre className="mt-3 overflow-auto rounded-lg bg-black/40 p-3 text-xs leading-5 text-zinc-300">
        {JSON.stringify(rows, null, 2)}
      </pre>
    </Panel>
  );
}

function raceRankLabel(analytics: ClanAnalytics) {
  return analytics.raceRank
    ? `Rank ${analytics.raceRank.rank}/${analytics.raceRank.total}`
    : "Rank unavailable";
}

function formatNullable(value: number | null | undefined) {
  return typeof value === "number" ? formatNumber(value) : "Not available";
}

function formatParticipation(value: number | null) {
  return value === null ? "Needs race data" : formatPercent(value, 0);
}

function formatScore(value: number | null) {
  return value === null ? "Needs data" : value.toFixed(0);
}
