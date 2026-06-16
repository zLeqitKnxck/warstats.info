import type { Clan, Player, RankingMovement } from "@/lib/clash/types";

type RankingItem = Player | Clan;
type Snapshot = Map<string, number>;

const snapshots = new Map<string, Snapshot>();

function itemTag(item: RankingItem) {
  return item.tag;
}

function movementFor(rank: number, previousRank?: number | null): RankingMovement {
  if (!previousRank) {
    return { rank, previousRank: null, delta: null, direction: "new", source: "none" };
  }

  const delta = previousRank - rank;
  return {
    rank,
    previousRank,
    delta,
    direction: delta > 0 ? "up" : delta < 0 ? "down" : "same",
    source: "snapshot"
  };
}

export function attachRankingMovement<T extends RankingItem>(snapshotKey: string, items: T[]) {
  const previous = snapshots.get(snapshotKey) || new Map<string, number>();
  const next = new Map<string, number>();

  const enriched = items.map((item, index) => {
    const rank = item.rank || index + 1;
    const apiPreviousRank = item.previousRank || null;
    const snapshotPreviousRank = previous.get(itemTag(item)) || null;
    const movement = movementFor(rank, apiPreviousRank || snapshotPreviousRank);

    next.set(itemTag(item), rank);
    return {
      ...item,
      rank,
      rankingMovement: {
        ...movement,
        source: apiPreviousRank ? "api" : movement.source
      }
    };
  });

  if (items.length) snapshots.set(snapshotKey, next);
  return enriched;
}
