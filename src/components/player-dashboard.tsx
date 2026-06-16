"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Award,
  BadgeCheck,
  BarChart3,
  BrainCircuit,
  Crown,
  Database,
  History,
  Layers3,
  Shield,
  Star,
  Swords,
  Target,
  Trophy,
  Users
} from "lucide-react";

import { AiDeckBuilder } from "@/components/ai-deck-builder";
import { ApiTransparency } from "@/components/api-transparency";
import { BattleHistory } from "@/components/battle-history";
import { CardIcon } from "@/components/card-icon";
import { BattleTrendChart, ScoreBarChart } from "@/components/charts";
import { DeckCard } from "@/components/deck-card";
import { FavoriteButton } from "@/components/favorite-button";
import { MetricCard } from "@/components/metric-card";
import { Panel } from "@/components/ui/panel";
import { buildClanAnalytics } from "@/lib/analytics/clan";
import type { PlayerAnalytics } from "@/lib/analytics/player";
import { getCardLevelLabel } from "@/lib/clash/cards";
import type { BattleLogEntry, ClanBundle, Player, PlayerBundle } from "@/lib/clash/types";
import { displayTag } from "@/lib/clash/tags";
import { formatNumber, formatPercent, scoreLabel } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview", icon: Trophy },
  { id: "war", label: "CW Stats", icon: Shield },
  { id: "history", label: "Battle History", icon: History },
  { id: "decks", label: "Decks", icon: Layers3 },
  { id: "builder", label: "AI Builder", icon: BrainCircuit },
  { id: "cards", label: "Cards", icon: Swords },
  { id: "badges", label: "Badges", icon: BadgeCheck },
  { id: "clan", label: "Clan", icon: Users },
  { id: "raw", label: "Raw Data", icon: Database }
] as const;

type TabId = (typeof tabs)[number]["id"];

export function PlayerDashboard({
  bundle,
  analytics
}: {
  bundle: PlayerBundle;
  analytics: PlayerAnalytics;
}) {
  const [active, setActive] = useState<TabId>("overview");
  const { player, battlelog, meta } = bundle;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PlayerHero player={player} metaSource={meta.source} />
      <div className="mt-6 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.035] p-1">
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={
                  selected
                    ? "focus-ring flex h-10 items-center gap-2 rounded-md bg-neon-pink px-3 text-sm font-black text-white"
                    : "focus-ring flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                }
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        {active === "overview" ? (
          <OverviewTab player={player} analytics={analytics} battlelog={battlelog} />
        ) : null}
        {active === "war" ? <WarTab analytics={analytics} /> : null}
        {active === "history" ? <BattleHistory battles={battlelog} /> : null}
        {active === "decks" ? <DecksTab analytics={analytics} /> : null}
        {active === "builder" ? (
          <BuilderTab analytics={analytics} player={player} catalogCards={bundle.cards} />
        ) : null}
        {active === "cards" ? <CardsTab player={player} /> : null}
        {active === "badges" ? <EnhancedBadgesTab player={player} /> : null}
        {active === "clan" ? <ClanTab player={player} /> : null}
        {active === "raw" ? (
          <ApiTransparency
            meta={meta}
            fields={[
              "player profile",
              "battlelog",
              "current deck",
              "card collection",
              "badges",
              "achievements"
            ]}
          />
        ) : null}
      </div>
    </div>
  );
}

function PlayerHero({ player, metaSource }: { player: Player; metaSource: string }) {
  return (
    <Panel className="overflow-hidden p-0">
      <div className="dashboard-grid bg-grid relative p-5 sm:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/12 via-transparent to-neon-cyan/10" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">
              {metaSource === "mock" ? "Demo dashboard" : "Live player dashboard"}
            </p>
            <h1 className="mt-3 text-balance text-4xl font-black text-white sm:text-6xl">
              {player.name}
            </h1>
            <p className="mt-3 text-lg font-semibold text-zinc-300">
              {displayTag(player.tag)} · {player.arena?.name || "Arena not available"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <FavoriteButton type="player" tag={player.tag} name={player.name} />
            {player.clan ? (
              <a
                href={`/clan/${player.clan.tag.replace(/^#/, "")}`}
                className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm font-semibold text-zinc-300 transition hover:text-white"
              >
                <Users className="h-4 w-4" />
                {player.clan.name}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function OverviewTab({
  player,
  analytics,
  battlelog
}: {
  player: Player;
  analytics: PlayerAnalytics;
  battlelog: BattleLogEntry[];
}) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Trophies"
          value={formatNumber(player.trophies)}
          icon={<Trophy className="h-5 w-5" />}
        />
        <MetricCard
          label="Best Trophies"
          value={formatNumber(player.bestTrophies)}
          tone="cyan"
          icon={<Crown className="h-5 w-5" />}
        />
        <MetricCard
          label="Winrate"
          value={formatPercent(analytics.globalWinrate, 1)}
          tone="lime"
          icon={<Activity className="h-5 w-5" />}
          helper={`${formatNumber(player.wins)} wins / ${formatNumber(player.losses)} losses`}
        />
        <MetricCard
          label="Battles"
          value={formatNumber(analytics.battleCount)}
          tone="amber"
          icon={<Swords className="h-5 w-5" />}
          helper={`${formatNumber(player.threeCrownWins)} three-crown wins`}
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white">Recent Battle Trend</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Last API battlelog entries, crowns vs opponent crowns.
              </p>
            </div>
            <BarChart3 className="h-5 w-5 text-neon-pink" />
          </div>
          <BattleTrendChart data={analytics.recentTrend} />
        </Panel>
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Current Deck</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Favourite card: {player.currentFavouriteCard?.name || "Not exposed by API"}
          </p>
          <div className="mt-4 grid grid-cols-[repeat(4,4rem)] justify-center gap-2">
            {(player.currentDeck || []).slice(0, 8).map((card) => (
              <CardIcon key={`${card.id}-${card.name}`} card={card} />
            ))}
          </div>
        </Panel>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Challenge Cards"
          value={formatNumber(player.challengeCardsWon)}
          tone="neutral"
        />
        <MetricCard
          label="Tournament Cards"
          value={formatNumber(player.tournamentCardsWon)}
          tone="neutral"
        />
        <MetricCard label="Donations" value={formatNumber(player.donations)} tone="neutral" />
        <MetricCard label="Battlelog Rows" value={battlelog.length} tone="neutral" />
      </div>
    </div>
  );
}

function WarTab({ analytics }: { analytics: PlayerAnalytics }) {
  const data = [
    { name: "Impact", value: analytics.war.warImpactScore },
    { name: "Reliability", value: analytics.war.reliabilityScore },
    { name: "Consistency", value: analytics.war.consistencyScore },
    { name: "Deck Mix", value: analytics.war.deckDiversity }
  ];

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="War Winrate"
          value={formatPercent(analytics.war.winrate, 1)}
          tone="pink"
          helper={`${analytics.war.wins}W / ${analytics.war.losses}L from recent battlelog`}
        />
        <MetricCard
          label="Avg Crowns"
          value={analytics.war.avgCrowns.toFixed(2)}
          tone="cyan"
          helper="Derived from recent war battles only"
        />
        <MetricCard
          label="CW Reliability"
          value={analytics.war.reliabilityScore.toFixed(0)}
          tone="lime"
          helper={scoreLabel(analytics.war.reliabilityScore)}
        />
        <MetricCard
          label="Participation"
          value={formatPercent(analytics.war.participationIndex, 0)}
          tone="amber"
          helper="Share of recent battles that look like war battles"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Derived CW Scores</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Transparent, non-official calculations from public API fields.
          </p>
          <ScoreBarChart data={data} />
        </Panel>
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">War Data Availability</h2>
          <div className="mt-4 grid gap-3">
            <Availability
              label="War battles"
              value={`${analytics.war.battles} detected`}
              status="available"
            />
            <Availability
              label="Duel winrate"
              value={
                analytics.war.duelWinrate === null
                  ? "Not enough API-visible duel rows"
                  : formatPercent(analytics.war.duelWinrate, 1)
              }
              status={analytics.war.duelWinrate === null ? "limited" : "available"}
            />
            <Availability
              label="Boat battle stats"
              value={
                analytics.war.boatWinrate === null
                  ? "Not enough API-visible boat rows"
                  : formatPercent(analytics.war.boatWinrate, 1)
              }
              status={analytics.war.boatWinrate === null ? "limited" : "available"}
            />
            <Availability
              label="Fame / repair points"
              value="Use clan river race endpoints"
              status="limited"
            />
            <Availability
              label="Opponent level quality"
              value="Not fully exposed by official API"
              status="missing"
            />
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Recent War Form
            </p>
            <p className="mt-2 text-2xl font-black text-white">{analytics.war.recentWarForm}</p>
          </div>
        </Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-xl font-black text-white">Best War Decks</h2>
          <div className="grid gap-4">
            {analytics.war.bestDecks.length ? (
              analytics.war.bestDecks.map((deck) => <DeckCard key={deck.key} deck={deck} />)
            ) : (
              <EmptyState text="No API-visible war decks yet." />
            )}
          </div>
        </div>
        <div>
          <h2 className="mb-3 text-xl font-black text-white">Weakest War Decks</h2>
          <div className="grid gap-4">
            {analytics.war.weakestDecks.length ? (
              analytics.war.weakestDecks.map((deck) => <DeckCard key={deck.key} deck={deck} />)
            ) : (
              <EmptyState text="No weak deck signal available." />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DecksTab({ analytics }: { analytics: PlayerAnalytics }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {analytics.decks.map((deck, index) => (
        <DeckCard
          key={deck.key}
          deck={deck}
          title={index === 0 ? "Current / recent deck" : undefined}
        />
      ))}
      {!analytics.decks.length ? (
        <EmptyState text="No deck data is available from the battlelog." />
      ) : null}
    </div>
  );
}

function BuilderTab({
  analytics,
  player,
  catalogCards
}: {
  analytics: PlayerAnalytics;
  player: Player;
  catalogCards: PlayerBundle["cards"];
}) {
  const builderCards = [
    ...(player.cards || []),
    ...(player.currentDeck || []),
    ...analytics.decks.flatMap((deck) => deck.cards)
  ];
  return <AiDeckBuilder cards={builderCards} catalogCards={catalogCards} />;
}

function CardsTab({ player }: { player: Player }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {(player.cards || []).map((card) => (
        <div
          key={`${card.id}-${card.name}`}
          className="grid min-h-36 justify-items-center rounded-lg border border-white/10 bg-white/[0.04] p-4 text-center transition hover:border-neon-pink/40 hover:bg-white/[0.065]"
        >
          <CardIcon card={card} />
          <div>
            <p className="mt-3 text-base font-black text-white">{card.name}</p>
            <p className="text-sm text-zinc-400">
              Level {getCardLevelLabel(card)} - {card.rarity || "unknown"}
            </p>
          </div>
        </div>
      ))}
      {!(player.cards || []).length ? (
        <EmptyState text="Card collection is not available." />
      ) : null}
    </div>
  );
}

function EnhancedBadgesTab({ player }: { player: Player }) {
  const badges = player.badges || [];
  const achievements = player.achievements || [];
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Badges"
          value={badges.length}
          tone="pink"
          icon={<BadgeCheck className="h-5 w-5" />}
        />
        <MetricCard
          label="Badge Levels"
          value={badges.reduce((sum, badge) => sum + (badge.level || 0), 0)}
          tone="cyan"
          icon={<Award className="h-5 w-5" />}
        />
        <MetricCard
          label="Achievement Stars"
          value={achievements.reduce((sum, achievement) => sum + (achievement.stars || 0), 0)}
          tone="amber"
          icon={<Star className="h-5 w-5" />}
        />
        <MetricCard
          label="Completed"
          value={
            achievements.filter(
              (achievement) => achievement.target && achievement.value === achievement.target
            ).length
          }
          tone="lime"
          icon={<Target className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Badge Progress</h2>
          <div className="mt-4 grid gap-3">
            {badges.map((badge, index) => {
              const progress = badge.target
                ? Math.min(((badge.progress || 0) / badge.target) * 100, 100)
                : 0;
              return (
                <div
                  key={badge.name}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-lg border border-neon-pink/25 bg-neon-pink/10 text-neon-pink">
                        {index % 2 === 0 ? (
                          <BadgeCheck className="h-5 w-5" />
                        ) : (
                          <Award className="h-5 w-5" />
                        )}
                      </span>
                      <div>
                        <p className="font-black text-white">{badge.name}</p>
                        <p className="text-sm text-zinc-400">Level {badge.level || "N/A"}</p>
                      </div>
                    </div>
                    <span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-black text-zinc-300">
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-neon-pink"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    {formatNumber(badge.progress || 0)} /{" "}
                    {badge.target ? formatNumber(badge.target) : "unknown"}
                  </p>
                </div>
              );
            })}
            {!badges.length ? (
              <EmptyState text="Badge data is not available from the API." />
            ) : null}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="text-xl font-black text-white">Achievements</h2>
          <div className="mt-4 grid gap-3">
            {achievements.map((achievement) => {
              const progress = achievement.target
                ? Math.min(((achievement.value || 0) / achievement.target) * 100, 100)
                : 0;
              return (
                <div
                  key={achievement.name}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-white">{achievement.name}</p>
                      <p className="mt-1 text-sm text-zinc-400">
                        {achievement.info || "Official achievement progress"}
                      </p>
                    </div>
                    <div className="flex gap-1 text-neon-amber">
                      {Array.from({ length: Math.max(achievement.stars || 0, 1) }).map(
                        (_, index) => (
                          <Star key={index} className="h-4 w-4 fill-current" />
                        )
                      )}
                    </div>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-neon-cyan"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    {formatNumber(achievement.value || 0)} / {formatNumber(achievement.target || 0)}
                  </p>
                </div>
              );
            })}
            {!achievements.length ? (
              <EmptyState text="Achievement data is not available from the API." />
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}

/*
function BadgesTab({ player }: { player: Player }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Badges</h2>
        <div className="mt-4 grid gap-3">
          {(player.badges || []).map((badge) => (
            <div key={badge.name} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <p className="font-black text-white">{badge.name}</p>
              <p className="text-sm text-zinc-400">
                Level {badge.level || "N/A"} · {badge.progress || 0}/{badge.target || "?"}
              </p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="p-5">
        <h2 className="text-xl font-black text-white">Achievements</h2>
        <div className="mt-4 grid gap-3">
          {(player.achievements || []).map((achievement) => (
            <div key={achievement.name} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <p className="font-black text-white">{achievement.name}</p>
              <p className="text-sm text-zinc-400">
                {formatNumber(achievement.value)} / {formatNumber(achievement.target)} · {achievement.stars || 0} stars
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
*/

function ClanTab({ player }: { player: Player }) {
  const [bundle, setBundle] = useState<ClanBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const clanTag = player.clan?.tag;

  useEffect(() => {
    if (!clanTag) return;
    let active = true;
    setLoading(true);
    setError("");
    fetch(`/api/clan/${clanTag.replace(/^#/, "")}`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Clan war data is unavailable.");
        return payload as ClanBundle;
      })
      .then((payload) => {
        if (active) setBundle(payload);
      })
      .catch((caught) => {
        if (active)
          setError(caught instanceof Error ? caught.message : "Clan war data is unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clanTag]);

  if (!player.clan)
    return <EmptyState text="The player is not in a clan, or clan data is not exposed." />;

  const analytics = bundle
    ? buildClanAnalytics(bundle.clan, bundle.currentRiverRace, bundle.riverRaceLog)
    : null;
  const current = analytics?.current;

  return (
    <div className="grid gap-6">
      <Panel className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-cyan">
              Clan War data
            </p>
            <h2 className="mt-2 text-2xl font-black text-white">{player.clan.name}</h2>
            <p className="mt-1 text-sm text-zinc-400">
              {player.name} is currently listed in this clan. War data below comes from the clan
              river-race endpoints.
            </p>
          </div>
          <a
            href={`/clan/${player.clan.tag.replace(/^#/, "")}`}
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-neon-pink px-4 text-sm font-black text-white"
          >
            Open full clan dashboard
          </a>
        </div>
        {loading ? <p className="mt-4 text-sm text-zinc-400">Loading clan war data...</p> : null}
        {error ? (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-neon-amber/25 bg-neon-amber/10 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-neon-amber" />
            <p className="text-sm leading-6 text-zinc-300">{error}</p>
          </div>
        ) : null}
      </Panel>

      {analytics ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Current Fame"
              value={formatNumber(analytics.totalFame)}
              tone="pink"
            />
            <MetricCard
              label="Repair Points"
              value={formatNumber(analytics.totalRepair)}
              tone="cyan"
            />
            <MetricCard
              label="Participation"
              value={
                analytics.participationRate === null
                  ? "Needs race data"
                  : formatPercent(analytics.participationRate, 0)
              }
              tone="lime"
            />
            <MetricCard
              label="Race Rank"
              value={
                analytics.raceRank
                  ? `Rank ${analytics.raceRank.rank}/${analytics.raceRank.total}`
                  : "Unavailable"
              }
              tone="amber"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Panel className="p-5">
              <h3 className="text-xl font-black text-white">Current Clan War</h3>
              <div className="mt-4 grid gap-3">
                <Availability
                  label="Current-member race rows"
                  value={`${analytics.participants.length} visible`}
                  status={analytics.participants.length ? "available" : "limited"}
                />
                <Availability
                  label="War trophies"
                  value={formatNumber(bundle?.clan.clanWarTrophies)}
                  status="available"
                />
                <Availability
                  label="Current river race"
                  value={current ? "Available" : "Not exposed"}
                  status={current ? "available" : "limited"}
                />
              </div>
            </Panel>

            <Panel className="p-5">
              <h3 className="text-xl font-black text-white">Member Contributions</h3>
              <div className="mt-4 grid gap-2">
                {analytics.sortedParticipants.slice(0, 8).map((participant, index) => (
                  <div
                    key={participant.tag || participant.name || index}
                    className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3"
                  >
                    <span className="font-black text-neon-pink">#{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-black text-white">
                        {participant.name || participant.tag || "Unknown"}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {participant.decksUsed || 0} decks - {participant.decksUsedToday || 0} today
                      </span>
                    </span>
                    <span className="font-black text-white">
                      {formatNumber(participant.warContribution)}
                    </span>
                  </div>
                ))}
                {!analytics.sortedParticipants.length ? (
                  <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-400">
                    No current member contribution rows are exposed by the API for this clan.
                  </p>
                ) : null}
              </div>
            </Panel>
          </div>
        </>
      ) : null}
    </div>
  );
}

function Availability({
  label,
  value,
  status
}: {
  label: string;
  value: string;
  status: "available" | "limited" | "missing";
}) {
  const colors = {
    available: "bg-neon-lime/10 text-neon-lime",
    limited: "bg-neon-amber/10 text-neon-amber",
    missing: "bg-red-500/10 text-red-300"
  };
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-3">
      <p className="font-semibold text-white">{label}</p>
      <span className={`rounded-md px-2 py-1 text-right text-xs font-black ${colors[status]}`}>
        {value}
      </span>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-6 text-center text-zinc-400">
      {text}
    </div>
  );
}
