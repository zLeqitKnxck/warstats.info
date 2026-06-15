"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Filter } from "lucide-react";

import { CardIcon } from "@/components/card-icon";
import type { BattleLogEntry } from "@/lib/clash/types";
import { formatPercent, timeAgo } from "@/lib/utils";

function isWin(entry: BattleLogEntry) {
  return (entry.team?.[0]?.crowns || 0) > (entry.opponent?.[0]?.crowns || 0);
}

function isWar(entry: BattleLogEntry) {
  const value = `${entry.type || ""} ${entry.gameMode?.name || ""}`.toLowerCase();
  return ["war", "river", "boat", "duel"].some((needle) => value.includes(needle));
}

export function BattleHistory({ battles }: { battles: BattleLogEntry[] }) {
  const [type, setType] = useState("all");
  const [result, setResult] = useState("all");
  const [warOnly, setWarOnly] = useState(false);

  const types = useMemo(() => Array.from(new Set(battles.map((battle) => battle.type || "unknown"))), [battles]);
  const filtered = battles.filter((battle) => {
    if (type !== "all" && (battle.type || "unknown") !== type) return false;
    if (result === "wins" && !isWin(battle)) return false;
    if (result === "losses" && isWin(battle)) return false;
    if (warOnly && !isWar(battle)) return false;
    return true;
  });

  const wins = filtered.filter(isWin).length;
  const winrate = filtered.length ? (wins / filtered.length) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <Filter className="h-4 w-4 text-neon-pink" />
          {filtered.length} battles · {formatPercent(winrate)} winrate
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="focus-ring h-9 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white"
          >
            <option value="all">All types</option>
            {types.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={result}
            onChange={(event) => setResult(event.target.value)}
            className="focus-ring h-9 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white"
          >
            <option value="all">All results</option>
            <option value="wins">Wins</option>
            <option value="losses">Losses</option>
          </select>
          <label className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 text-sm font-semibold text-zinc-300">
            <input type="checkbox" checked={warOnly} onChange={(event) => setWarOnly(event.target.checked)} />
            War only
          </label>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-white/10">
        <table className="min-w-[900px] w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/[0.04] text-xs uppercase tracking-[0.14em] text-zinc-500">
            <tr>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Opponent</th>
              <th className="px-4 py-3">Crowns</th>
              <th className="px-4 py-3">Deck</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.map((battle, index) => (
              <tr key={`${battle.battleTime}-${index}`} className="bg-black/10 transition hover:bg-white/[0.035]">
                <td className="px-4 py-3">
                  <span
                    className={
                      isWin(battle)
                        ? "rounded-md bg-neon-lime/10 px-2 py-1 text-xs font-black text-neon-lime"
                        : "rounded-md bg-red-500/10 px-2 py-1 text-xs font-black text-red-300"
                    }
                  >
                    {isWin(battle) ? "Win" : "Loss"}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-zinc-300">{battle.type || "unknown"}</td>
                <td className="px-4 py-3 text-zinc-300">{battle.opponent?.[0]?.name || "Unknown"}</td>
                <td className="px-4 py-3 text-white">
                  {battle.team?.[0]?.crowns || 0} - {battle.opponent?.[0]?.crowns || 0}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {(battle.team?.[0]?.cards || []).slice(0, 8).map((card) => (
                      <CardIcon key={`${index}-${card.id}-${card.name}`} card={card} compact />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-400">{timeAgo(battle.battleTime)}</td>
                <td className="px-4 py-3 text-zinc-500">
                  <ExternalLink className="h-4 w-4" aria-label="Replay links are not exposed by the API" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length ? (
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-8 text-center text-zinc-400">
          No battles match these filters.
        </div>
      ) : null}
    </div>
  );
}
