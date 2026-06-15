import { clamp } from "@/lib/utils";
import type { BattleLogEntry, Player } from "@/lib/clash/types";
import { getDeckInsights } from "./decks";

export type PlayerAnalytics = ReturnType<typeof buildPlayerAnalytics>;

function teamCrowns(entry: BattleLogEntry) {
  return entry.team?.[0]?.crowns || 0;
}

function opponentCrowns(entry: BattleLogEntry) {
  return entry.opponent?.[0]?.crowns || 0;
}

function isWin(entry: BattleLogEntry) {
  return teamCrowns(entry) > opponentCrowns(entry);
}

function isWarBattle(entry: BattleLogEntry) {
  const type = `${entry.type || ""} ${entry.gameMode?.name || ""}`.toLowerCase();
  return ["river", "war", "boat", "duel"].some((needle) => type.includes(needle));
}

function isDuel(entry: BattleLogEntry) {
  const type = `${entry.type || ""} ${entry.gameMode?.name || ""}`.toLowerCase();
  return type.includes("duel");
}

function isBoatBattle(entry: BattleLogEntry) {
  const type = `${entry.type || ""} ${entry.gameMode?.name || ""}`.toLowerCase();
  return type.includes("boat");
}

function trend(entries: BattleLogEntry[]) {
  return entries.slice(0, 10).map((entry, index) => ({
    name: `B${entries.length - index}`,
    crowns: teamCrowns(entry),
    opponentCrowns: opponentCrowns(entry),
    result: isWin(entry) ? 1 : 0,
    type: entry.type || "unknown"
  }));
}

export function buildPlayerAnalytics(player: Player, battlelog: BattleLogEntry[]) {
  const wins = player.wins || 0;
  const losses = player.losses || 0;
  const battleCount = player.battleCount || wins + losses;
  const globalWinrate = battleCount ? (wins / battleCount) * 100 : 0;

  const warBattles = battlelog.filter(isWarBattle);
  const warWins = warBattles.filter(isWin).length;
  const duelBattles = warBattles.filter(isDuel);
  const boatBattles = warBattles.filter(isBoatBattle);
  const avgCrowns = warBattles.length
    ? warBattles.reduce((sum, entry) => sum + teamCrowns(entry), 0) / warBattles.length
    : 0;
  const warWinrate = warBattles.length ? (warWins / warBattles.length) * 100 : 0;
  const duelWinrate = duelBattles.length
    ? (duelBattles.filter(isWin).length / duelBattles.length) * 100
    : null;
  const boatWinrate = boatBattles.length
    ? (boatBattles.filter(isWin).length / boatBattles.length) * 100
    : null;
  const participationIndex = clamp((warBattles.length / Math.max(1, battlelog.length)) * 100);
  const recentWarForm =
    warBattles
      .slice(0, 8)
      .map((entry) => (isWin(entry) ? "W" : "L"))
      .join("") || "No recent war battles";

  const deckInsights = getDeckInsights(battlelog, player.currentDeck);
  const warDeckInsights = getDeckInsights(warBattles, player.currentDeck);
  const deckDiversity = clamp(Math.min(deckInsights.length, 8) * 12.5);
  const consistencyScore = clamp(warWinrate * 0.55 + participationIndex * 0.25 + avgCrowns * 8);
  const reliabilityScore = clamp(participationIndex * 0.5 + Math.min(warBattles.length, 12) * 3 + warWinrate * 0.2);
  const warImpactScore = clamp(warWinrate * 0.45 + avgCrowns * 12 + Math.min(warBattles.length, 12) * 2.2);
  const clanContributionScore = clamp(reliabilityScore * 0.45 + warImpactScore * 0.45 + deckDiversity * 0.1);

  return {
    battleCount,
    globalWinrate,
    recentTrend: trend(battlelog),
    battleSummary: {
      total: battlelog.length,
      wins: battlelog.filter(isWin).length,
      losses: battlelog.filter((entry) => !isWin(entry)).length
    },
    war: {
      battles: warBattles.length,
      wins: warWins,
      losses: warBattles.length - warWins,
      winrate: warWinrate,
      duelBattles: duelBattles.length,
      duelWinrate,
      boatBattles: boatBattles.length,
      boatWinrate,
      avgCrowns,
      participationIndex,
      consistencyScore,
      reliabilityScore,
      warImpactScore,
      clanContributionScore,
      deckDiversity,
      recentWarForm,
      bestDecks: warDeckInsights.slice().sort((a, b) => b.qualityScore - a.qualityScore).slice(0, 3),
      weakestDecks: warDeckInsights.slice().sort((a, b) => a.qualityScore - b.qualityScore).slice(0, 3),
      entries: warBattles,
      notes: [
        "War battles are inferred from battle type and game mode names returned by the official API.",
        "Fame and repair points are not available on player battlelog entries; clan endpoints can expose participant contribution.",
        "Reliability and impact scores are derived metrics, not official Supercell values."
      ]
    },
    decks: deckInsights
  };
}
