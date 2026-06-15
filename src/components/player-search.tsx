"use client";

import { FormEvent, useEffect, useState } from "react";
import { Crown, Search, Shield, Sparkles, Users } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { encodeTagForRoute, normalizeTag, validateTag } from "@/lib/clash/tags";
import { cn } from "@/lib/utils";

type Mode = "player" | "clan";
type PlayerSuggestion = {
  tag: string;
  name: string;
  expLevel?: number;
  trophies?: number;
  clan?: { tag: string; name: string };
  source: "local" | "configured-index" | "mock";
};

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
  const [suggestions, setSuggestions] = useState<PlayerSuggestion[]>([]);
  const [searchMessage, setSearchMessage] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("warstats-recent-tags");
    setRecent(stored ? JSON.parse(stored) : []);
  }, []);

  useEffect(() => {
    const query = tag.trim();
    if (mode !== "player" || query.length < 2 || validateTag(normalizeTag(query))) {
      setSuggestions([]);
      setSearchMessage("");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      fetch(`/api/search/players?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((payload) => {
          setSuggestions(Array.isArray(payload.suggestions) ? payload.suggestions : []);
          setSearchMessage(payload.message || "");
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setSuggestions([]);
            setSearchMessage("Player-name suggestions are unavailable right now.");
          }
        });
    }, 180);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [mode, tag]);

  function rememberAndOpen(nextTag: string, nextMode = mode) {
    const normalized = normalizeTag(nextTag);
    const nextRecent = [normalized, ...recent.filter((item) => item !== normalized)].slice(0, 5);
    localStorage.setItem("warstats-recent-tags", JSON.stringify(nextRecent));
    setRecent(nextRecent);
    router.push(`/${nextMode}/${encodeTagForRoute(normalized)}`);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTag(tag);
    if (!validateTag(normalized)) {
      setError(
        mode === "player"
          ? "Choose a suggested player or use a valid tag with characters 0289CGJLPQRUVY."
          : "Use a valid clan tag with characters 0289CGJLPQRUVY."
      );
      return;
    }
    rememberAndOpen(normalized);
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
          {suggestions.length || searchMessage ? (
            <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-panel">
              {suggestions.map((suggestion, index) => {
                const Icon = index % 3 === 0 ? Crown : index % 3 === 1 ? Shield : Sparkles;
                return (
                  <button
                    key={suggestion.tag}
                    type="button"
                    onClick={() => rememberAndOpen(suggestion.tag, "player")}
                    className="focus-ring grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 px-3 py-3 text-left transition hover:bg-white/[0.06]"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-neon-pink/20 bg-neon-pink/10 text-neon-pink">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-black text-white">{suggestion.name}</span>
                      <span className="block truncate text-xs text-zinc-500">
                        Lvl {suggestion.expLevel || "N/A"} - {suggestion.clan?.name || "No clan"}
                      </span>
                    </span>
                    <span className="text-xs font-black text-neon-cyan">{suggestion.tag}</span>
                  </button>
                );
              })}
              {searchMessage ? (
                <p className="border-t border-white/10 px-3 py-2 text-xs leading-5 text-zinc-500">{searchMessage}</p>
              ) : null}
            </div>
          ) : null}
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
