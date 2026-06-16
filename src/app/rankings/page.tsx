import { ArrowDown, ArrowUp, Crown, MapPin, Minus, Search, Shield, Trophy } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ApiErrorCard } from "@/components/api-error-card";
import { MetricCard } from "@/components/metric-card";
import { Panel, SectionHeader } from "@/components/ui/panel";
import { ClashApiError, getRankingBundle } from "@/lib/clash/client";
import { displayTag } from "@/lib/clash/tags";
import type { Clan, Player } from "@/lib/clash/types";
import { siteConfig } from "@/lib/site";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rankings and Discover",
  description:
    "Discover top players, top clans and location-based rankings where the official API exposes them.",
  alternates: { canonical: `${siteConfig.url}/rankings` }
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined, fallback = "") {
  return Array.isArray(value) ? value[0] || fallback : value || fallback;
}

export default async function RankingsPage({
  searchParams
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const location = firstParam(params.location, "global");
  const query = firstParam(params.q).trim().toLowerCase();

  let bundle;
  try {
    bundle = await getRankingBundle(location);
  } catch (error) {
    if (error instanceof ClashApiError) return <ApiErrorCard error={error} context="rankings" />;
    throw error;
  }

  const locationName =
    bundle.locationId === "global"
      ? "Global"
      : bundle.locations.find((item) => String(item.id) === bundle.locationId)?.name ||
        bundle.locationId;
  const players = filterPlayers(bundle.players, query);
  const clans = filterClans(bundle.clans, query);
  const countryLocations = bundle.locations
    .filter((item) => item.isCountry)
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 80);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader eyebrow="Rankings" title={`${locationName} leaderboard`}>
        <p>
          Player rankings use the official location endpoint, with an official global season
          fallback when the current global board returns no rows.
        </p>
      </SectionHeader>

      <form className="mt-6 grid gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 sm:grid-cols-[220px_1fr_auto]">
        <label className="sr-only" htmlFor="location">
          Location
        </label>
        <select
          id="location"
          name="location"
          defaultValue={bundle.locationId}
          className="focus-ring h-11 rounded-lg border border-white/10 bg-black/40 px-3 text-sm font-bold text-white"
        >
          <option value="global">Global</option>
          {countryLocations.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="q">
          Search rankings
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-zinc-500" />
          <input
            id="q"
            name="q"
            defaultValue={firstParam(params.q)}
            placeholder="Filter by player, clan or tag"
            className="focus-ring h-11 w-full rounded-lg border border-white/10 bg-black/40 pl-10 pr-3 text-sm font-semibold text-white placeholder:text-zinc-600"
          />
        </div>
        <button
          className="focus-ring h-11 rounded-lg bg-neon-pink px-5 text-sm font-black text-white"
          type="submit"
        >
          Apply
        </button>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Players" value={players.length} icon={<Trophy className="h-5 w-5" />} />
        <MetricCard
          label="Clans"
          value={clans.length}
          tone="cyan"
          icon={<Shield className="h-5 w-5" />}
        />
        <MetricCard
          label="Locations"
          value={bundle.locations.length}
          tone="lime"
          icon={<MapPin className="h-5 w-5" />}
        />
        <MetricCard
          label="Player source"
          value={bundle.playerRankingSource === "global-season" ? "Season" : bundle.meta.source}
          tone="amber"
          icon={<Crown className="h-5 w-5" />}
          helper={bundle.seasonId ? `Season ${bundle.seasonId}` : "Current location"}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <RankingPanel title="Top Players" empty="No player rows returned for this filter.">
          {players.slice(0, 50).map((player) => (
            <PlayerRow key={player.tag} player={player} />
          ))}
        </RankingPanel>
        <RankingPanel title="Top Clans" empty="No clan rows returned for this filter.">
          {clans.slice(0, 50).map((clan) => (
            <ClanRow key={clan.tag} clan={clan} />
          ))}
        </RankingPanel>
      </div>

      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Movement badges are labeled from official previous ranks when present, otherwise from the
        last stored runtime snapshot. They are not long-term historical data until persistent
        snapshots are connected.
      </p>
    </div>
  );
}

function filterPlayers(players: Player[], query: string) {
  if (!query) return players;
  return players.filter((player) =>
    [player.name, player.tag, player.clan?.name, player.arena?.name].some((value) =>
      value?.toLowerCase().includes(query)
    )
  );
}

function filterClans(clans: Clan[], query: string) {
  if (!query) return clans;
  return clans.filter((clan) =>
    [clan.name, clan.tag, clan.location?.name].some((value) => value?.toLowerCase().includes(query))
  );
}

function RankingPanel({
  title,
  empty,
  children
}: {
  title: string;
  empty: string;
  children: ReactNode;
}) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <Panel className="p-5">
      <h2 className="text-xl font-black text-white">{title}</h2>
      <div className="mt-4 grid gap-2">
        {hasRows ? (
          children
        ) : (
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5 text-sm text-zinc-400">
            {empty}
          </div>
        )}
      </div>
    </Panel>
  );
}

function PlayerRow({ player }: { player: Player }) {
  return (
    <a
      href={`/player/${player.tag.replace(/^#/, "")}`}
      className="focus-ring grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.07]"
    >
      <span className="text-sm font-black text-neon-pink">#{player.rank}</span>
      <span className="min-w-0">
        <span className="block truncate font-black text-white">{player.name}</span>
        <span className="block truncate text-xs text-zinc-500">
          {displayTag(player.tag)} - {player.clan?.name || "No clan"}
        </span>
      </span>
      <span className="flex items-center gap-3">
        <MovementBadge movement={player.rankingMovement} />
        <span className="font-black text-white">{formatNumber(player.trophies)}</span>
      </span>
    </a>
  );
}

function ClanRow({ clan }: { clan: Clan }) {
  return (
    <a
      href={`/clan/${clan.tag.replace(/^#/, "")}`}
      className="focus-ring grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.07]"
    >
      <span className="text-sm font-black text-neon-pink">#{clan.rank}</span>
      <span className="min-w-0">
        <span className="block truncate font-black text-white">{clan.name}</span>
        <span className="block truncate text-xs text-zinc-500">
          {displayTag(clan.tag)} - {clan.location?.name || "Unknown region"}
        </span>
      </span>
      <span className="flex items-center gap-3">
        <MovementBadge movement={clan.rankingMovement} />
        <span className="font-black text-white">{formatNumber(clan.clanScore)}</span>
      </span>
    </a>
  );
}

function MovementBadge({ movement }: { movement: Player["rankingMovement"] }) {
  if (!movement || movement.direction === "new") {
    return (
      <span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-black text-zinc-400">
        New
      </span>
    );
  }

  const Icon =
    movement.direction === "up" ? ArrowUp : movement.direction === "down" ? ArrowDown : Minus;
  const label = movement.delta ? Math.abs(movement.delta) : 0;
  const color =
    movement.direction === "up"
      ? "bg-neon-lime/10 text-neon-lime"
      : movement.direction === "down"
        ? "bg-red-500/10 text-red-300"
        : "bg-white/[0.06] text-zinc-400";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-black ${color}`}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
