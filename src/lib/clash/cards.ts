import type { BattleLogEntry, ClashCard, Player } from "@/lib/clash/types";

const apiDisplayLevelOffsetBase = 14;

function buildCatalog(cards: ClashCard[] = []) {
  const byId = new Map<number, ClashCard>();
  const byName = new Map<string, ClashCard>();

  for (const card of cards) {
    if (typeof card.id === "number") byId.set(card.id, card);
    if (card.name) byName.set(card.name.toLowerCase(), card);
  }

  return { byId, byName };
}

function lookupCatalogCard(card: ClashCard, catalog: ReturnType<typeof buildCatalog>) {
  return catalog.byId.get(card.id) || catalog.byName.get(card.name.toLowerCase());
}

export function getDisplayLevel(card: ClashCard) {
  if (typeof card.displayLevel === "number") return card.displayLevel;
  if (typeof card.level !== "number") return null;
  if (typeof card.maxLevel !== "number") return card.level;

  const offset = Math.max(0, apiDisplayLevelOffsetBase - card.maxLevel);
  return card.level + offset;
}

export function getCardLevelLabel(card: ClashCard) {
  const level = getDisplayLevel(card);
  return typeof level === "number" ? String(level) : "N/A";
}

export function hasCardEvolution(card: ClashCard) {
  return Boolean(card.evolutionLevel && card.evolutionLevel > 0);
}

export function canCardEvolve(card: ClashCard) {
  return Boolean(card.iconUrls?.evolutionMedium);
}

export function normalizeCard(card: ClashCard, catalogCards: ClashCard[] = []): ClashCard {
  const catalog = buildCatalog(catalogCards);
  const base = lookupCatalogCard(card, catalog);
  const merged: ClashCard = {
    ...base,
    ...card,
    iconUrls: {
      ...base?.iconUrls,
      ...card.iconUrls
    }
  };

  const displayLevel = getDisplayLevel(merged);
  return typeof displayLevel === "number" ? { ...merged, displayLevel } : merged;
}

export function normalizeCards(cards: ClashCard[] = [], catalogCards: ClashCard[] = []) {
  const catalog = buildCatalog(catalogCards);

  return cards.map((card) => {
    const base = lookupCatalogCard(card, catalog);
    const merged: ClashCard = {
      ...base,
      ...card,
      iconUrls: {
        ...base?.iconUrls,
        ...card.iconUrls
      }
    };
    const displayLevel = getDisplayLevel(merged);
    return typeof displayLevel === "number" ? { ...merged, displayLevel } : merged;
  });
}

export function normalizePlayerCardData(player: Player, catalogCards: ClashCard[]): Player {
  return {
    ...player,
    currentDeck: normalizeCards(player.currentDeck, catalogCards),
    currentDeckSupportCards: normalizeCards(player.currentDeckSupportCards, catalogCards),
    currentFavouriteCard: player.currentFavouriteCard
      ? normalizeCard(player.currentFavouriteCard, catalogCards)
      : undefined,
    cards: normalizeCards(player.cards, catalogCards)
  };
}

function normalizeParticipantCards(
  entry: BattleLogEntry,
  catalogCards: ClashCard[]
): BattleLogEntry {
  return {
    ...entry,
    team: entry.team?.map((participant) => ({
      ...participant,
      cards: normalizeCards(participant.cards, catalogCards)
    })),
    opponent: entry.opponent?.map((participant) => ({
      ...participant,
      cards: normalizeCards(participant.cards, catalogCards)
    }))
  };
}

export function normalizeBattlelogCardData(
  entries: BattleLogEntry[] = [],
  catalogCards: ClashCard[]
) {
  return entries.map((entry) => normalizeParticipantCards(entry, catalogCards));
}
