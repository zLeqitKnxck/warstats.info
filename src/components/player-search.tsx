"use client";

import { FormEvent, useEffect, useState } from "react";
import { Crown, Search, Shield, Sparkles, Users, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { encodeTagForRoute, normalizeTag, validateTag } from "@/lib/clash/tags";
import { cn } from "@/lib/utils";

type Mode = "player" | "clan";
type SearchSuggestion = {
  type: Mode;
  tag: string;
  name: string;
  expLevel?: number;
  trophies?: number;
  members?: number;
  location?: string;
  clan?: { tag: string; name: string };
  source: string;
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
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("warstats-recent-tags");
    setRecent(stored ? JSON.parse(stored) : []);
  }, []);

  useEffect(() => {
    const query = tag.trim();
    const isTag = validateTag(normalizeTag(query));
    const minLength = mode === "player" ? 2 : 3;

    if (query.length < minLength || isTag) {
      setSuggestions([]);
      setSearchMessage("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setLoading(true);
      fetch(
        `/api/search/${mode === "player" ? "players" : "clans"}?q=${encodeURIComponent(query)}`,
        {
          signal: controller.signal
        }
      )
        .then((response) => response.json())
        .then((payload) => {
          const rows = Array.isArray(payload.suggestions) ? payload.suggestions : [];
          setSuggestions(
            rows.map((item: SearchSuggestion) => ({ ...item, type: item.type || mode }))
          );
          setSearchMessage(payload.message || "");
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setSuggestions([]);
            setSearchMessage(
              `${mode === "player" ? "Player" : "Clan"} search is unavailable right now.`
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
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
      if (suggestions.length === 1) {
        rememberAndOpen(suggestions[0].tag, suggestions[0].type);
        return;
      }
      setError(
        mode === "player"
          ? "Choose a suggested player or use a valid tag with characters 0289CGJLPQRUVY."
          : "Choose a suggested clan or use a valid clan tag with characters 0289CGJLPQRUVY."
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
          {(["player", "clan"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={cn(
                "focus-ring rounded-md text-sm font-bold capitalize transition",
                mode === item ? "bg-neon-pink text-white" : "text-zinc-400 hover:text-white"
              )}
              onClick={() => {
                setMode(item);
                setError("");
                setSuggestions([]);
                setSearchMessage("");
              }}
            >
              {item}
            </button>
          ))}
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
            placeholder={
              mode === "player" ? "Paste tag or type player name" : "Paste tag or type clan name"
            }
            className="focus-ring h-11 w-full rounded-lg border border-white/10 bg-black/30 pl-10 pr-10 text-sm font-semibold text-white placeholder:text-zinc-600"
          />
          {tag ? (
            <button
              type="button"
              onClick={() => {
                setTag("");
                setSuggestions([]);
                setSearchMessage("");
                setError("");
              }}
              className="focus-ring absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
          {loading || suggestions.length || searchMessage ? (
            <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-panel">
              {loading ? (
                <p className="px-3 py-3 text-sm font-semibold text-zinc-400">Searching...</p>
              ) : null}
              {suggestions.map((suggestion, index) => {
                const Icon =
                  suggestion.type === "clan" ? Shield : index % 2 === 0 ? Crown : Sparkles;
                return (
                  <button
                    key={`${suggestion.type}-${suggestion.tag}`}
                    type="button"
                    onClick={() => rememberAndOpen(suggestion.tag, suggestion.type)}
                    className="focus-ring grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 px-3 py-3 text-left transition hover:bg-white/[0.06]"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-neon-pink/20 bg-neon-pink/10 text-neon-pink">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-black text-white">
                        {suggestion.name}
                      </span>
                      <span className="block truncate text-xs text-zinc-500">
                        {suggestionSubtitle(suggestion)}
                      </span>
                    </span>
                    <span className="text-xs font-black text-neon-cyan">{suggestion.tag}</span>
                  </button>
                );
              })}
              {searchMessage ? (
                <p className="border-t border-white/10 px-3 py-2 text-xs leading-5 text-zinc-500">
                  {searchMessage}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        <Button variant="primary" className="h-11 sm:w-36">
          <Users className="h-4 w-4" />
          Search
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

function suggestionSubtitle(suggestion: SearchSuggestion) {
  if (suggestion.type === "clan") {
    return `${suggestion.members ?? "N/A"} members - ${suggestion.location || "Unknown region"}`;
  }
  return `Lvl ${suggestion.expLevel || "N/A"} - ${suggestion.clan?.name || "No clan"}`;
}
