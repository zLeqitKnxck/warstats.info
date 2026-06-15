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

export type MetaDeck = {
  name: string;
  archetype: string;
  cards: string[];
  source?: string;
  popularity?: number;
  winrate?: number;
};

export type AiDeckOptions = {
  adaptToCollection?: boolean;
  respectEvolutions?: boolean;
  includeHeroes?: boolean;
  preferCardLevels?: boolean;
  requiredCardNames?: string[];
  enemyCardNames?: string[];
  metaDecks?: MetaDeck[];
  metaSourceConfigured?: boolean;
};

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
const heroKeywords = ["monk", "little prince", "skeleton king", "archer queen", "golden knight", "mighty miner"];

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

function levelScore(card: ClashCard, respectEvolutions = false) {
  const base = card.level && card.maxLevel ? clamp((card.level / card.maxLevel) * 10, 1, 10) : 7;
  return respectEvolutions && card.iconUrls?.evolutionMedium ? clamp(base + 0.7, 1, 10) : base;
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

function pickBest(
  pool: ClashCard[],
  predicate: (card: ClashCard) => boolean,
  used: Set<string>,
  preferLevels = true,
  respectEvolutions = false
) {
  return pool
    .filter((card) => !used.has(String(card.id || card.name)) && predicate(card))
    .sort((a, b) =>
      preferLevels
        ? levelScore(b, respectEvolutions) - levelScore(a, respectEvolutions) || (a.elixirCost || 4) - (b.elixirCost || 4)
        : (a.elixirCost || 4) - (b.elixirCost || 4)
    )[0];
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

function findByName(pool: ClashCard[], name: string) {
  const normalized = name.trim().toLowerCase();
  return pool.find((card) => card.name.toLowerCase() === normalized || card.name.toLowerCase().includes(normalized));
}

function counterPreferences(enemyCardNames: string[]) {
  const enemy = enemyCardNames.join(" ").toLowerCase();
  const prefs = new Set<string>();
  if (enemy.includes("hog") || enemy.includes("ram") || enemy.includes("royal hogs")) {
    ["cannon", "tesla", "fisherman", "tornado", "building"].forEach((item) => prefs.add(item));
  }
  if (enemy.includes("balloon") || enemy.includes("lava") || enemy.includes("dragon")) {
    ["musketeer", "flying", "minion", "phoenix", "inferno"].forEach((item) => prefs.add(item));
  }
  if (enemy.includes("graveyard") || enemy.includes("skeleton")) {
    ["poison", "mother witch", "valkyrie", "delivery", "bowler"].forEach((item) => prefs.add(item));
  }
  if (enemy.includes("golem") || enemy.includes("giant")) {
    ["inferno", "mini p.e.k.k.a", "bowler", "cannon", "tesla"].forEach((item) => prefs.add(item));
  }
  if (enemy.includes("bait") || enemy.includes("barrel") || enemy.includes("princess")) {
    ["log", "arrows", "snowball", "delivery", "zap"].forEach((item) => prefs.add(item));
  }
  return Array.from(prefs);
}

function buildSuggestion(
  pool: ClashCard[],
  mode: AiDeckMode,
  archetype: string,
  preferred: string[],
  options: AiDeckOptions = {}
) {
  const deck: ClashCard[] = [];
  const used = new Set<string>();
  const targetCost = mode === "cycle" ? 3.0 : mode === "war" ? 3.6 : 3.4;
  const preferLevels = options.preferCardLevels !== false;
  const respectEvolutions = options.respectEvolutions !== false;
  const required = (options.requiredCardNames || []).map((name) => findByName(pool, name)).filter(Boolean) as ClashCard[];
  const counterPrefs = counterPreferences(options.enemyCardNames || []);
  const metaPrefs =
    options.metaDecks
      ?.flatMap((deck) => deck.cards)
      .filter((name) => preferred.some((keyword) => name.toLowerCase().includes(keyword))) || [];

  required.forEach((card) => addCard(deck, card, used));
  addCard(
    deck,
    pickBest(pool, (card) => includesAny(card, [...counterPrefs, ...metaPrefs, ...preferred]), used, preferLevels, respectEvolutions),
    used
  );
  addCard(deck, pickBest(pool, (card) => includesAny(card, winConditionKeywords), used, preferLevels, respectEvolutions), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, spellKeywords), used, preferLevels, respectEvolutions), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, spellKeywords), used, preferLevels, respectEvolutions), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, buildingKeywords), used, preferLevels, respectEvolutions), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, airKeywords), used, preferLevels, respectEvolutions), used);
  addCard(deck, pickBest(pool, (card) => includesAny(card, swarmKeywords), used, preferLevels, respectEvolutions), used);
  completeDeck(deck, pool, used, targetCost);

  const analysis = scoreDeck(deck, mode);
  const warnings = [];
  if (!analysis.roles.includes("Dual spell package")) warnings.push("Only one strong spell package detected.");
  if (!analysis.roles.includes("Air coverage")) warnings.push("Air coverage is light.");
  if (!analysis.roles.includes("Defensive building")) warnings.push("No reliable building detected.");
  if (!options.metaSourceConfigured) warnings.push("Current meta source is not configured; using collection and local battle data only.");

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
      options.enemyCardNames?.length
        ? `Counters target cards: ${options.enemyCardNames.slice(0, 4).join(", ")}.`
        : `Built around ${deck[0]?.name || "your highest-synergy card"}.`,
      `Targets a ${targetCost.toFixed(1)} elixir profile for ${mode} play.`,
      options.metaSourceConfigured
        ? "Weighted with configured live meta deck source."
        : "Balances win condition, spells, defense and support from available cards."
    ],
    warnings,
    copyLink: buildDeckCopyLink(deck)
  } satisfies AiDeckSuggestion;
}

export function buildAiDeckSuggestions(cards: ClashCard[], mode: AiDeckMode = "war", options: AiDeckOptions = {}) {
  const pool = uniqueCards(cards).filter(
    (card) => card.name && (options.includeHeroes !== false || !includesAny(card, heroKeywords))
  );
  if (pool.length < 8) return [];

  const liveMetaTemplates =
    options.metaDecks
      ?.filter((deck) => deck.cards?.length)
      .slice()
      .sort((a, b) => (b.winrate || 0) - (a.winrate || 0) || (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 3)
      .map((deck) => [deck.archetype || deck.name || "Meta", deck.cards] as [string, string[]]) || [];

  const fallbackTemplates =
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
  const templates = liveMetaTemplates.length ? liveMetaTemplates : fallbackTemplates;

  return templates
    .map(([archetype, preferred]) => buildSuggestion(pool, mode, archetype as string, preferred as string[], options))
    .filter((suggestion) => suggestion.cards.length === 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
