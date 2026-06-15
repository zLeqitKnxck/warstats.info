import type { ClashCard } from "@/lib/clash/types";
import { clamp } from "@/lib/utils";
import { buildDeckCopyLink } from "./decks";

export type AiDeckSuggestion = {
  id: string;
  name: string;
  archetype: string;
  cards: ClashCard[];
  score: number;
  confidence: number;
  avgElixir: number | null;
  fourCardCycle: number | null;
  roles: string[];
  reasons: string[];
  warnings: string[];
  copyLink: string;
};

export type AiDeckMode = "war" | "ladder" | "cycle";

const winConditionKeywords = [
  "hog",
  "giant",
  "golem",
  "balloon",
  "miner",
  "graveyard",
  "royal hogs",
  "ram rider",
  "mortar",
  "x-bow"
];
const spellKeywords = ["fireball", "zap", "log", "poison", "arrows", "rocket", "lightning", "snowball", "tornado"];
const buildingKeywords = ["cannon", "tesla", "furnace", "hut", "mortar", "x-bow", "collector"];
const airKeywords = ["dragon", "minion", "bats", "phoenix", "flying", "musketeer", "archer", "wizard"];
const swarmKeywords = ["skeleton", "goblin", "bats", "minion", "barbarian", "guards"];
const controlKeywords = ["miner", "poison", "tornado", "bowler", "ghost", "delivery", "log"];

function includesAny(card: ClashCard, keywords: string[]) {
  const name = card.name.toLowerCase();
  return keywords.some((keyword) => name.includes(keyword));
}

function uniqueCards(cards: ClashCard[]) {
  const seen = new Set<string>();
  return cards.filter((card) => {
    const key = String(card.id || card.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function averageElixir(cards: ClashCard[]) {
  const costs = cards.map((card) => card.elixirCost).filter((cost): cost is number => typeof cost === "number");
  if (!costs.length) return null;
  return costs.reduce((sum, cost) => sum + cost, 0) / costs.length;
}

function fourCardCycle(cards: ClashCard[]) {
  const costs = cards.map((card) => card.elixirCost).filter((cost): cost is number => typeof cost === "number");
  if (costs.length < 4) return null;
  return costs.sort((a, b) => a - b).slice(0, 4).reduce((sum, cost) => sum + cost, 0);
}

function levelScore(card: ClashCard) {
  if (!card.level || !card.maxLevel) return 7;
  return clamp((card.level / card.maxLevel) * 10, 1, 10);
}

function rolesFor(cards: ClashCard[]) {
  const roles = new Set<string>();
  if (cards.some((card) => includesAny(card, winConditionKeywords))) roles.add("Win condition");
  if (cards.filter((card) => includesAny(card, spellKeywords)).length >= 2) roles.add("Dual spell package");
  if (cards.some((card) => includesAny(card, buildingKeywords))) roles.add("Defensive building");
  if (cards.some((card) => includesAny(card, airKeywords))) roles.add("Air coverage");
  if (cards.some((card) => includesAny(card, swarmKeywords))) roles.add("Cycle pressure");
  if (cards.some((card) => includesAny(card, controlKeywords))) roles.add("Control tools");
  return Array.from(roles);
}

function pickBest(pool: ClashCard[], predicate: (card: ClashCard) => boolean, used: Set<string>) {
  return pool
    .filter((card) => !used.has(String(card.id || card.name)) && predicate(card))
    .sort((a, b) => levelScore(b) - levelScore(a) || (a.elixirCost || 4) - (b.elixirCost || 4))[0];
}

function addCard(deck: ClashCard[], card: ClashCard | undefined, used: Set<string>) {
  if (!card || deck.length >= 8) return;
  const key = String(card.id || card.name);
  if (used.has(key)) return;
  deck.push(card);
  used.add(key);
}

function completeDeck(deck: ClashCard[], pool: ClashCard[], used: Set<string>, targetCost: number) {
  while (deck.length < 8) {
    const currentCost = averageElixir(deck) || targetCost;
    const next = pool
      .filter((card) => !used.has(String(card.id || card.name)))
      .sort((a, b) => {
        const aCost = a.elixirCost || targetCost;
        const bCost = b.elixirCost || targetCost;
        return Math.abs((currentCost + aCost) / 2 - targetCost) - Math.abs((currentCost + bCost) / 2 - targetCost);
      })[0];
    addCard(deck, next, used);
    if (!next) break;
  }
}

function scoreDeck(cards: ClashCard[], mode: AiDeckMode) {
  const cost = averageElixir(cards);
  const cycle = fourCardCycle(cards);
  const roles = rolesFor(cards);
  const spellCount = cards.filter((card) => includesAny(card, spellKeywords)).length;
  const levelAverage = cards.reduce((sum, card) => sum + levelScore(card), 0) / Math.max(cards.length, 1);
  const targetCost = mode === "cycle" ? 3.0 : mode === "war" ? 3.6 : 3.4;
  const costFit = cost === null ? 55 : clamp(100 - Math.abs(cost - targetCost) * 24);
  const cycleFit = cycle === null ? 55 : clamp(105 - Math.abs(cycle - (mode === "cycle" ? 7 : 9)) * 8);
  const roleFit = clamp(roles.length * 15 + (spellCount >= 2 ? 10 : 0));
  const score = clamp(costFit * 0.28 + cycleFit * 0.18 + roleFit * 0.32 + levelAverage * 5.2);
  return { score, confidence: clamp(55 + roles.length * 8 + (cards.length === 8 ? 12 : 0)), roles, cost, cycle };
}

function buildSuggestion(pool: ClashCard[], mode: AiDeckMode, archetype: string, preferred: string[]) {
  const deck: ClashCard[] = [];
  const used = new Set<string>();
  const targetCost = mode === "cycle" ? 3.0 : mode === "war" ? 3.6 : 3.4;

  addCard(deck, pickBest(pool, (card) => includesAny(card, preferred), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, winConditionKeywords), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, spellKeywords), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, spellKeywords), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, buildingKeywords), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, airKeywords), used), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, swarmKeywords), used), used);
  completeDeck(deck, pool, used, targetCost);

  const analysis = scoreDeck(deck, mode);
  const warnings = [];
  if (!analysis.roles.includes("Dual spell package")) warnings.push("Only one strong spell package detected.");
  if (!analysis.roles.includes("Air coverage")) warnings.push("Air coverage is light.");
  if (!analysis.roles.includes("Defensive building")) warnings.push("No reliable building detected.");

  return {
    id: `${mode}-${archetype.toLowerCase().replace(/\s+/g, "-")}`,
    name: `${archetype} ${mode === "war" ? "War Deck" : "Builder Pick"}`,
    archetype,
    cards: deck,
    score: analysis.score,
    confidence: analysis.confidence,
    avgElixir: analysis.cost,
    fourCardCycle: analysis.cycle,
    roles: analysis.roles,
    reasons: [
      `Built around ${deck[0]?.name || "your highest-synergy card"}.`,
      `Targets a ${targetCost.toFixed(1)} elixir profile for ${mode} play.`,
      "Balances win condition, spells, defense and support from available cards."
    ],
    warnings,
    copyLink: buildDeckCopyLink(deck)
  } satisfies AiDeckSuggestion;
}

export function buildAiDeckSuggestions(cards: ClashCard[], mode: AiDeckMode = "war") {
  const pool = uniqueCards(cards).filter((card) => card.name);
  if (pool.length < 8) return [];

  const templates =
    mode === "cycle"
      ? [
          ["Cycle", ["hog", "miner", "skeleton", "goblin"]],
          ["Control Cycle", ["miner", "poison", "log", "tornado"]],
          ["Fast Pressure", ["hog", "ram", "royal hogs", "zap"]]
        ]
      : mode === "ladder"
        ? [
            ["Balanced Control", ["miner", "poison", "bowler", "ghost"]],
            ["Pressure", ["hog", "ram rider", "royal hogs", "fireball"]],
            ["Defensive Control", ["mortar", "furnace", "cannon", "tornado"]]
          ]
        : [
            ["War Control", ["miner", "poison", "bowler", "delivery"]],
            ["War Pressure", ["hog", "ram rider", "royal hogs", "fireball"]],
            ["War Defense", ["mortar", "furnace", "cannon", "tornado"]]
          ];

  return templates
    .map(([archetype, preferred]) => buildSuggestion(pool, mode, archetype as string, preferred as string[]))
    .filter((suggestion) => suggestion.cards.length === 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
