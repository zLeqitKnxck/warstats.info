"use client";

import { FormEvent, useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { encodeTagForRoute, normalizeTag, validateTag } from "@/lib/clash/tags";
import { cn } from "@/lib/utils";

type Mode = "player" | "clan";

export function PlayerSearch({
  sticky = false,
  defaultMode = "player",
  compact = false
}: {
  sticky?: boolean;
  defaultMode?: Mode;
  compact?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [tag, setTag] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("warpulse-recent-tags");
    setRecent(stored ? JSON.parse(stored) : []);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTag(tag);
    if (!validateTag(normalized)) {
      setError("Use a valid tag with characters 0289CGJLPQRUVY.");
      return;
    }
    const nextRecent = [normalized, ...recent.filter((item) => item !== normalized)].slice(0, 5);
    localStorage.setItem("warpulse-recent-tags", JSON.stringify(nextRecent));
    router.push(`/${mode}/${encodeTagForRoute(normalized)}`);
  }

  return (
    <div
      className={cn(
        "rounded-lg border border-white/10 bg-surface-panel/85 p-2 shadow-panel backdrop-blur",
        sticky && "sticky top-3 z-30",
        compact ? "w-full" : "w-full max-w-3xl"
      )}
    >
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <div className="grid h-11 grid-cols-2 rounded-lg bg-white/[0.05] p-1 sm:w-52">
          <button
            type="button"
            className={cn(
              "focus-ring rounded-md text-sm font-bold transition",
              mode === "player" ? "bg-neon-pink text-white" : "text-zinc-400 hover:text-white"
            )}
            onClick={() => setMode("player")}
          >
            Player
          </button>
          <button
            type="button"
            className={cn(
              "focus-ring rounded-md text-sm font-bold transition",
              mode === "clan" ? "bg-neon-pink text-white" : "text-zinc-400 hover:text-white"
            )}
            onClick={() => setMode("clan")}
          >
            Clan
          </button>
        </div>
        <label className="sr-only" htmlFor="tag-search">
          Player or clan tag
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-zinc-500" />
          <input
            id="tag-search"
            value={tag}
            onChange={(event) => {
              setTag(event.target.value);
              setError("");
            }}
            placeholder="Paste tag, e.g. #2PP"
            className="focus-ring h-11 w-full rounded-lg border border-white/10 bg-black/30 pl-10 pr-3 text-sm font-semibold text-white placeholder:text-zinc-600"
          />
        </div>
        <Button variant="primary" className="h-11 sm:w-36">
          <Users className="h-4 w-4" />
          Analyze
        </Button>
      </form>
      {error ? <p className="px-2 pt-2 text-xs text-red-300">{error}</p> : null}
      {!compact && recent.length ? (
        <div className="flex flex-wrap gap-2 px-1 pt-2">
          {recent.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTag(item)}
              className="focus-ring rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-xs font-semibold text-zinc-400 transition hover:text-white"
            >
              #{item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
