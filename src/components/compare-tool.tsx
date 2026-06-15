"use client";

import { FormEvent, useEffect, useState } from "react";
import { GitCompare, Loader2, Search } from "lucide-react";

import { MetricCard } from "@/components/metric-card";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { buildPlayerAnalytics } from "@/lib/analytics/player";
import type { ClanBundle, PlayerBundle } from "@/lib/clash/types";
import { normalizeTag, validateTag } from "@/lib/clash/tags";
import { formatNumber, formatPercent } from "@/lib/utils";

type Mode = "player" | "clan";

export function CompareTool() {
  const [mode, setMode] = useState<Mode>("player");
  const [left, setLeft] = useState("2PP");
  const [right, setRight] = useState("9Q9Q");
  const [data, setData] = useState<Array<PlayerBundle | ClanBundle>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const tags = [normalizeTag(left), normalizeTag(right)];
    if (!tags.every(validateTag)) {
      setError("Both tags need to use valid Clash Royale tag characters.");
      return;
    }
    setLoading(true);
    try {
      const responses = await Promise.all(tags.map((tag) => fetch(`/api/${mode}/${tag}`)));
      const payloads = await Promise.all(
        responses.map(async (response) => {
          const payload = await response.json();
          if (!response.ok) throw new Error(payload.error || "Lookup failed");
          return payload;
        })
      );
      setData(payloads);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Compare failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setShareUrl(`/compare?mode=${mode}&a=${normalizeTag(left)}&b=${normalizeTag(right)}`);
  }, [left, mode, right]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">Compare</p>
        <h1 className="mt-3 text-4xl font-black text-white sm:text-6xl">Compare players or clans</h1>
        <p className="mt-4 text-lg leading-8 text-zinc-300">
          Compare two tags with API-backed overview metrics and transparent war stats. The URL structure is prepared
          for shareable comparisons.
        </p>
      </div>

      <Panel className="mt-8 p-4">
        <form onSubmit={submit} className="grid gap-3 lg:grid-cols-[180px_1fr_1fr_150px]">
          <div className="grid grid-cols-2 rounded-lg bg-white/[0.05] p-1">
            {(["player", "clan"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={
                  mode === item
                    ? "focus-ring rounded-md bg-neon-pink text-sm font-black text-white"
                    : "focus-ring rounded-md text-sm font-semibold text-zinc-400"
                }
              >
                {item}
              </button>
            ))}
          </div>
          <input
            value={left}
            onChange={(event) => setLeft(event.target.value)}
            className="focus-ring h-11 rounded-lg border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white"
            placeholder="First tag"
          />
          <input
            value={right}
            onChange={(event) => setRight(event.target.value)}
            className="focus-ring h-11 rounded-lg border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white"
            placeholder="Second tag"
          />
          <Button variant="primary" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Compare
          </Button>
        </form>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      </Panel>

      {data.length === 2 ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {mode === "player"
            ? (data as PlayerBundle[]).map((bundle) => <PlayerCompareCard key={bundle.player.tag} bundle={bundle} />)
            : (data as ClanBundle[]).map((bundle) => <ClanCompareCard key={bundle.clan.tag} bundle={bundle} />)}
        </div>
      ) : (
        <Panel className="mt-8 p-8 text-center">
          <GitCompare className="mx-auto h-10 w-10 text-neon-cyan" />
          <p className="mt-4 text-zinc-400">Run a comparison to populate this dashboard.</p>
        </Panel>
      )}

      <Panel className="mt-8 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Shareable URL</p>
        <p className="mt-2 break-all text-sm text-zinc-300">{shareUrl}</p>
      </Panel>
    </div>
  );
}

function PlayerCompareCard({ bundle }: { bundle: PlayerBundle }) {
  const analytics = buildPlayerAnalytics(bundle.player, bundle.battlelog);
  return (
    <Panel className="p-5">
      <h2 className="text-2xl font-black text-white">{bundle.player.name}</h2>
      <p className="mt-1 text-sm text-zinc-400">{bundle.player.tag}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <MetricCard label="Trophies" value={formatNumber(bundle.player.trophies)} />
        <MetricCard label="Winrate" value={formatPercent(analytics.globalWinrate, 1)} tone="lime" />
        <MetricCard label="War Impact" value={analytics.war.warImpactScore.toFixed(0)} tone="pink" />
        <MetricCard label="Decks Seen" value={analytics.decks.length} tone="cyan" />
      </div>
    </Panel>
  );
}

function ClanCompareCard({ bundle }: { bundle: ClanBundle }) {
  const participants = bundle.currentRiverRace?.clan?.participants || [];
  const fame = participants.reduce((sum, item) => sum + (item.fame || 0), 0);
  return (
    <Panel className="p-5">
      <h2 className="text-2xl font-black text-white">{bundle.clan.name}</h2>
      <p className="mt-1 text-sm text-zinc-400">{bundle.clan.tag}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <MetricCard label="Clan Score" value={formatNumber(bundle.clan.clanScore)} />
        <MetricCard label="War Trophies" value={formatNumber(bundle.clan.clanWarTrophies)} tone="cyan" />
        <MetricCard label="Current Fame" value={formatNumber(fame)} tone="pink" />
        <MetricCard label="Members" value={bundle.clan.members || 0} tone="lime" />
      </div>
    </Panel>
  );
}
