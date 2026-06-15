"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowUpDown, Crown, HeartPulse, Medal, Shield, Trophy } from "lucide-react";

import { ApiTransparency } from "@/components/api-transparency";
import { WarHistoryChart } from "@/components/charts";
import { FavoriteButton } from "@/components/favorite-button";
import { MetricCard } from "@/components/metric-card";
import { Panel } from "@/components/ui/panel";
import type { ClanBundle } from "@/lib/clash/types";
import { displayTag } from "@/lib/clash/tags";
import type { buildClanAnalytics } from "@/lib/analytics/clan";
import { formatNumber, formatPercent, scoreLabel } from "@/lib/utils";

type ClanAnalytics = ReturnType<typeof buildClanAnalytics>;

const tabs = ["Overview", "Clan War", "Members", "River Race", "Raw Data"] as const;
type Tab = (typeof tabs)[number];

export function ClanDashboard({ bundle, analytics }: { bundle: ClanBundle; analytics: ClanAnalytics }) {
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
              <h1 className="mt-3 text-balance text-4xl font-black text-white sm:text-6xl">{clan.name}</h1>
              <p className="mt-3 text-lg font-semibold text-zinc-300">
                {displayTag(clan.tag)} · {clan.location?.name || "Global"} · {clan.members || 0}/50 members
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
        {active === "Members" ? <MemberTable bundle={bundle} analytics={analytics} /> : null}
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
    </div>
  );
}

function Overview({ bundle, analytics }: { bundle: ClanBundle; analytics: ClanAnalytics }) {
  const { clan } = bundle;
  const current = analytics.current;
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Clan Score" value={formatNumber(clan.clanScore)} icon={<Trophy className="h-5 w-5" />} />
        <MetricCard
          label="War Trophies"
          value={formatNumber(clan.clanWarTrophies)}
          tone="cyan"
          icon={<Shield className="h-5 w-5" />}
        />
        <MetricCard
          label="Participation"
          value={formatPercent(analytics.participationRate, 0)}
          tone="lime"
          icon={<Activity className="h-5 w-5" />}
        />
        <MetricCard
          label="Clan Health"
          value={analytics.clanHealthScore.toFixed(0)}
          tone="amber"
          helper={scoreLabel(analytics.clanHealthScore)}
          icon={<HeartPulse className="h-5 w-5" />}
        />
      </div>
      <Panel className="overflow-hidden p-0">
        <div className="relative p-5">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/10 via-transparent to-neon-cyan/10" />
          <div className="relative grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">Current Clan War</p>
              <h2 className="mt-2 text-2xl font-black text-white">
                {current ? `Rank ${current.rank || "?"} in river race` : "River race data not exposed"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Fame, repair points and member contribution come from the official clan river-race responses when
                available.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MetricCard label="Current Fame" value={formatNumber(analytics.totalFame)} tone="pink" />
                <MetricCard label="Repair Points" value={formatNumber(analytics.totalRepair)} tone="cyan" />
                <MetricCard label="Active Members" value={analytics.sortedParticipants.length} tone="lime" />
                <MetricCard label="Avg Contribution" value={formatNumber(Math.round(analytics.avgContribution))} tone="amber" />
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-black text-white">Top war contributors</h3>
                <span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-black text-zinc-300">
                  {analytics.participants.length} visible
                </span>
              </div>
              <div className="mt-4 grid gap-2">
                {analytics.sortedParticipants.slice(0, 6).map((participant, index) => (
                  <div
                    key={participant.tag || participant.name || index}
                    className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg bg-white/[0.04] px-3 py-2"
                  >
                    <span className="font-black text-neon-pink">#{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-white">{participant.name || participant.tag || "Unknown"}</span>
                      <span className="text-xs text-zinc-500">
                        {participant.fame || 0} fame / {participant.repairPoints || 0} repair
                      </span>
                    </span>
                    <span className="font-black text-white">
                      {formatNumber((participant.fame || 0) + (participant.repairPoints || 0))}
                    </span>
                  </div>
                ))}
                {!analytics.sortedParticipants.length ? (
                  <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-400">
                    No member contribution rows are currently exposed for this clan. War trophies and clan profile data
                    are still live API data.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </Panel>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">War Result Trend</h2>
          <p className="mt-1 text-sm text-zinc-400">Recent river race log, where available from the API.</p>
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
        {analytics.topPerformers.map((participant, index) => (
          <div key={participant.tag || participant.name} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-pink">MVP #{index + 1}</p>
              <Medal className="h-5 w-5 text-neon-amber" />
            </div>
            <p className="mt-3 text-xl font-black text-white">{participant.name}</p>
            <p className="mt-1 text-sm text-zinc-400">
              {formatNumber((participant.fame || 0) + (participant.repairPoints || 0))} contribution ·{" "}
              {participant.decksUsed || 0} decks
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
        <MetricCard label="Fame" value={formatNumber(analytics.totalFame)} tone="pink" />
        <MetricCard label="Repair Points" value={formatNumber(analytics.totalRepair)} tone="cyan" />
        <MetricCard label="Avg Contribution" value={formatNumber(Math.round(analytics.avgContribution))} tone="lime" />
        <MetricCard label="Active Members" value={analytics.sortedParticipants.length} tone="amber" />
      </div>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Member Contribution</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Fame plus repair points where the official river race response exposes participants.
        </p>
        <div className="mt-4 grid gap-2">
          {analytics.sortedParticipants.slice(0, 16).map((participant) => {
            const value = (participant.fame || 0) + (participant.repairPoints || 0);
            const max = Math.max(...analytics.sortedParticipants.map((item) => (item.fame || 0) + (item.repairPoints || 0)), 1);
            return (
              <div key={participant.tag || participant.name} className="grid gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 md:grid-cols-[180px_1fr_120px] md:items-center">
                <p className="font-semibold text-white">{participant.name}</p>
                <div className="h-2 rounded-full bg-white/[0.08]">
                  <div className="h-full rounded-full bg-neon-pink" style={{ width: `${(value / max) * 100}%` }} />
                </div>
                <p className="text-sm font-black text-zinc-200">{formatNumber(value)}</p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function MemberTable({ bundle, analytics }: { bundle: ClanBundle; analytics: ClanAnalytics }) {
  const [sortKey, setSortKey] = useState<"trophies" | "donations" | "rank">("trophies");
  const members = useMemo(() => {
    return (bundle.clan.memberList || []).slice().sort((a, b) => {
      if (sortKey === "rank") return (a.clanRank || 999) - (b.clanRank || 999);
      return (b[sortKey] || 0) - (a[sortKey] || 0);
    });
  }, [bundle.clan.memberList, sortKey]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="overflow-x-auto rounded-lg border border-white/10">
        <table className="min-w-[760px] w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/[0.04] text-xs uppercase tracking-[0.14em] text-zinc-500">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">
                <button className="inline-flex items-center gap-1" onClick={() => setSortKey("rank")}>
                  Rank <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button className="inline-flex items-center gap-1" onClick={() => setSortKey("trophies")}>
                  Trophies <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button className="inline-flex items-center gap-1" onClick={() => setSortKey("donations")}>
                  Donations <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">War Contribution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {members.map((member) => {
              const participant = analytics.participants.find((item) => item.tag === member.tag);
              const contribution = (participant?.fame || 0) + (participant?.repairPoints || 0);
              return (
                <tr key={member.tag} className="bg-black/10 transition hover:bg-white/[0.035]">
                  <td className="px-4 py-3">
                    <p className="font-black text-white">{member.name}</p>
                    <p className="text-xs text-zinc-500">{displayTag(member.tag)}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{member.role || "member"}</td>
                  <td className="px-4 py-3 text-zinc-300">{member.clanRank || "N/A"}</td>
                  <td className="px-4 py-3 text-zinc-300">{formatNumber(member.trophies)}</td>
                  <td className="px-4 py-3 text-zinc-300">{formatNumber(member.donations)}</td>
                  <td className="px-4 py-3 font-black text-white">{formatNumber(contribution)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Inactive Members</h2>
        <p className="mt-1 text-sm text-zinc-400">No visible current-race contribution in the available API data.</p>
        <div className="mt-4 grid gap-2">
          {analytics.inactiveMembers.map((member) => (
            <div key={member.tag} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <p className="font-semibold text-white">{member.name}</p>
              <p className="text-xs text-zinc-500">{displayTag(member.tag)}</p>
            </div>
          ))}
          {!analytics.inactiveMembers.length ? <p className="text-sm text-zinc-400">No inactive members detected.</p> : null}
        </div>
      </Panel>
    </div>
  );
}

function RiverRace({ analytics }: { analytics: ClanAnalytics }) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-5">
        {analytics.raceCompetitors.map((clan) => (
          <div key={clan.tag || clan.name} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Rank {clan.rank || "?"}</p>
              <Crown className="h-4 w-4 text-neon-amber" />
            </div>
            <p className="mt-3 font-black text-white">{clan.name}</p>
            <p className="mt-1 text-sm text-zinc-400">{formatNumber(clan.fame)} fame</p>
            <p className="text-sm text-zinc-500">{formatNumber(clan.repairPoints)} repair</p>
          </div>
        ))}
      </div>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Activity Heatmap</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Approximation from current participant contribution. Historical daily heatmaps need snapshot storage.
        </p>
        <div className="mt-4 grid grid-cols-8 gap-2 md:grid-cols-16">
          {analytics.sortedParticipants.slice(0, 32).map((participant) => {
            const value = (participant.fame || 0) + (participant.repairPoints || 0);
            const opacity = Math.max(0.18, Math.min(1, value / 3500));
            return (
              <div
                key={participant.tag || participant.name}
                className="aspect-square rounded-md border border-white/10 bg-neon-pink"
                style={{ opacity }}
                title={`${participant.name}: ${value}`}
              />
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
