import { clamp } from "@/lib/utils";
import type { BattleLogEntry, ClashCard } from "@/lib/clash/types";

export type DeckInsight = {
  key: string;
  cards: ClashCard[];
  battles: number;
  wins: number;
  losses: number;
  winrate: number;
  avgElixir: number | null;
  fourCardCycle: number | null;
  archetype: string;
  roles: string[];
  qualityScore: number;
  copyLink: string;
};

const winConditions = [
  "hog",
  "giant",
  "golem",
  "balloon",
  "miner",
  "graveyard",
  "x-bow",
  "mortar",
  "royal",
  "ram",
  "drill",
  "barrel"
];

const spells = ["fireball", "zap", "log", "poison", "rocket", "lightning", "arrows", "freeze", "snowball"];
const swarms = ["skeleton", "bats", "goblin", "minion", "barbarian", "guards"];
const buildings = ["cannon", "tower", "tesla", "furnace", "hut", "collector", "mortar", "x-bow"];

function cardNames(cards: ClashCard[]) {
  return cards.map((card) => card.name.toLowerCase());
}

function getDeckKey(cards: ClashCard[]) {
  return cards
    .slice(0, 8)
    .map((card) => card.id || card.name)
    .sort()
    .join("-");
}

function avgElixir(cards: ClashCard[]) {
  const costs = cards.map((card) => card.elixirCost).filter((cost): cost is number => typeof cost === "number");
  if (!costs.length) return null;
  return costs.reduce((sum, cost) => sum + cost, 0) / costs.length;
}

function fourCardCycle(cards: ClashCard[]) {
  const costs = cards.map((card) => card.elixirCost).filter((cost): cost is number => typeof cost === "number");
  if (costs.length < 4) return null;
  return costs.sort((a, b) => a - b).slice(0, 4).reduce((sum, cost) => sum + cost, 0);
}

function inferRoles(cards: ClashCard[]) {
  const names = cardNames(cards);
  const roles = new Set<string>();
  if (names.some((name) => winConditions.some((needle) => name.includes(needle)))) roles.add("Win condition");
  if (names.some((name) => spells.some((needle) => name.includes(needle)))) roles.add("Spell control");
  if (names.some((name) => swarms.some((needle) => name.includes(needle)))) roles.add("Swarm pressure");
  if (names.some((name) => buildings.some((needle) => name.includes(needle)))) roles.add("Building defense");
  if (names.some((name) => name.includes("dragon") || name.includes("minion") || name.includes("phoenix"))) {
    roles.add("Air coverage");
  }
  return Array.from(roles).length ? Array.from(roles) : ["Generalist"];
}

function inferArchetype(cards: ClashCard[], cost: number | null) {
  const names = cardNames(cards).join(" ");
  if (names.includes("x-bow") || names.includes("mortar")) return "Siege";
  if (names.includes("golem") || names.includes("lava") || names.includes("giant")) return "Beatdown";
  if (names.includes("bait") || (names.includes("barrel") && names.includes("princess"))) return "Bait";
  if (names.includes("graveyard")) return "Graveyard Control";
  if (names.includes("battle ram") || names.includes("bandit") || names.includes("royal ghost")) return "Bridge Spam";
  if (cost !== null && cost <= 3.1) return "Cycle";
  if (cost !== null && cost >= 4.0) return "Heavy Control";
  return "Control";
}

function isWin(entry: BattleLogEntry) {
  const teamCrowns = entry.team?.[0]?.crowns || 0;
  const opponentCrowns = entry.opponent?.[0]?.crowns || 0;
  return teamCrowns > opponentCrowns;
}

export function getDeckInsights(battlelog: BattleLogEntry[], currentDeck: ClashCard[] = []) {
  const deckMap = new Map<string, DeckInsight>();

  for (const battle of battlelog) {
    const cards = battle.team?.[0]?.cards?.slice(0, 8) || [];
    if (cards.length < 8) continue;

    const key = getDeckKey(cards);
    const existing = deckMap.get(key);
    const won = isWin(battle);
    const cost = avgElixir(cards);
    const cycle = fourCardCycle(cards);
    const insight =
      existing ||
      ({
        key,
        cards,
        battles: 0,
        wins: 0,
        losses: 0,
        winrate: 0,
        avgElixir: cost,
        fourCardCycle: cycle,
        archetype: inferArchetype(cards, cost),
        roles: inferRoles(cards),
        qualityScore: 0,
        copyLink: buildDeckCopyLink(cards)
      } satisfies DeckInsight);

    insight.battles += 1;
    insight.wins += won ? 1 : 0;
    insight.losses += won ? 0 : 1;
    insight.winrate = (insight.wins / insight.battles) * 100;
    insight.qualityScore = clamp(
      insight.winrate * 0.65 +
        Math.min(insight.battles, 10) * 2.3 +
        insight.roles.length * 3 +
        (cycle && cycle <= 9 ? 5 : 0)
    );
    deckMap.set(key, insight);
  }

  const insights = Array.from(deckMap.values()).sort((a, b) => b.battles - a.battles);

  if (currentDeck.length >= 8 && !insights.some((deck) => deck.key === getDeckKey(currentDeck))) {
    const cost = avgElixir(currentDeck);
    insights.unshift({
      key: getDeckKey(currentDeck),
      cards: currentDeck,
      battles: 0,
      wins: 0,
      losses: 0,
      winrate: 0,
      avgElixir: cost,
      fourCardCycle: fourCardCycle(currentDeck),
      archetype: inferArchetype(currentDeck, cost),
      roles: inferRoles(currentDeck),
      qualityScore: clamp((cost && cost <= 3.5 ? 62 : 54) + inferRoles(currentDeck).length * 3),
      copyLink: buildDeckCopyLink(currentDeck)
    });
  }

  return insights;
}

export function buildDeckCopyLink(cards: ClashCard[]) {
  const ids = cards
    .slice(0, 8)
    .map((card) => card.id)
    .filter(Boolean)
    .join(";");
  return ids ? `https://link.clashroyale.com/deck/en?deck=${ids}` : "#";
}
