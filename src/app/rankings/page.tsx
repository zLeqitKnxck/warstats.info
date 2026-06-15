import { Crown, MapPin, Shield, Trophy } from "lucide-react";
import type { Metadata } from "next";

import { MetricCard } from "@/components/metric-card";
import { Panel, SectionHeader } from "@/components/ui/panel";
import { ApiErrorCard } from "@/components/api-error-card";
import { ClashApiError, getRankingBundle } from "@/lib/clash/client";
import { displayTag } from "@/lib/clash/tags";
import { siteConfig } from "@/lib/site";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rankings and Discover",
  description: "Discover top players, top clans and location-based rankings where the official API exposes them.",
  alternates: { canonical: `${siteConfig.url}/rankings` }
};

export const dynamic = "force-dynamic";

export default async function RankingsPage() {
  let bundle;
  try {
    bundle = await getRankingBundle();
  } catch (error) {
    if (error instanceof ClashApiError) return <ApiErrorCard error={error} context="rankings" />;
    throw error;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader eyebrow="Discover" title="Rankings from official API locations">
        <p>
          Global and regional leaderboards can be expanded with location-specific pages. Local mock mode is only for
          development; production uses the server-side API configuration.
        </p>
      </SectionHeader>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Players Loaded" value={bundle.players.length} icon={<Trophy className="h-5 w-5" />} />
        <MetricCard label="Clans Loaded" value={bundle.clans.length} tone="cyan" icon={<Shield className="h-5 w-5" />} />
        <MetricCard label="Locations" value={bundle.locations.length} tone="lime" icon={<MapPin className="h-5 w-5" />} />
        <MetricCard label="Source" value={bundle.meta.source} tone="amber" icon={<Crown className="h-5 w-5" />} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Top Players</h2>
          <div className="mt-4 grid gap-2">
            {bundle.players.slice(0, 25).map((player, index) => (
              <a
                href={`/player/${player.tag.replace(/^#/, "")}`}
                key={player.tag}
                className="focus-ring grid grid-cols-[40px_1fr_auto] items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.07]"
              >
                <span className="text-sm font-black text-neon-pink">#{index + 1}</span>
                <span>
                  <span className="block font-black text-white">{player.name}</span>
                  <span className="text-xs text-zinc-500">{displayTag(player.tag)}</span>
                </span>
                <span className="font-black text-white">{formatNumber(player.trophies)}</span>
              </a>
            ))}
          </div>
        </Panel>
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Top Clans</h2>
          <div className="mt-4 grid gap-2">
            {bundle.clans.slice(0, 25).map((clan, index) => (
              <a
                href={`/clan/${clan.tag.replace(/^#/, "")}`}
                key={clan.tag}
                className="focus-ring grid grid-cols-[40px_1fr_auto] items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.07]"
              >
                <span className="text-sm font-black text-neon-pink">#{index + 1}</span>
                <span>
                  <span className="block font-black text-white">{clan.name}</span>
                  <span className="text-xs text-zinc-500">{displayTag(clan.tag)}</span>
                </span>
                <span className="font-black text-white">{formatNumber(clan.clanScore)}</span>
              </a>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
