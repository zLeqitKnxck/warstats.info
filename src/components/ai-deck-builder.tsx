"use client";

import {
  BrainCircuit,
  CheckCircle2,
  Copy,
  Search,
  ShieldAlert,
  Sparkles,
  Wand2,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CardIcon } from "@/components/card-icon";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import {
  buildAiDeckSuggestions,
  buildWarDeckSet,
  type AiDeckMode,
  type MetaDeck
} from "@/lib/analytics/ai-deck-builder";
import { getCardLevelLabel } from "@/lib/clash/cards";
import type { ClashCard } from "@/lib/clash/types";
import { cn } from "@/lib/utils";

const modes: Array<{ id: AiDeckMode; label: string; hint: string }> = [
  { id: "war", label: "War", hint: "Safer 4-deck logic" },
  { id: "ladder", label: "Ladder", hint: "Balanced push deck" },
  { id: "cycle", label: "Cycle", hint: "Fast pressure" }
];

export function AiDeckBuilder({
  cards,
  catalogCards = cards
}: {
  cards: ClashCard[];
  catalogCards?: ClashCard[];
}) {
  const [mode, setMode] = useState<AiDeckMode>("war");
  const [copied, setCopied] = useState("");
  const [adaptToCollection, setAdaptToCollection] = useState(true);
  const [respectEvolutions, setRespectEvolutions] = useState(true);
  const [includeHeroes, setIncludeHeroes] = useState(true);
  const [preferCardLevels, setPreferCardLevels] = useState(true);
  const [requiredCards, setRequiredCards] = useState<string[]>([]);
  const [cardQuery, setCardQuery] = useState("");
  const [enemyDeck, setEnemyDeck] = useState("");
  const [metaDecks, setMetaDecks] = useState<MetaDeck[]>([]);
  const [metaConfigured, setMetaConfigured] = useState(false);
  const [metaMessage, setMetaMessage] = useState("Checking live meta source...");

  const builderPool = useMemo(
    () => (adaptToCollection ? cards : catalogCards),
    [adaptToCollection, cards, catalogCards]
  );
  const availableCards = useMemo(
    () =>
      builderPool
        .filter(
          (card, index, pool) =>
            card.name && pool.findIndex((item) => item.name === card.name) === index
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [builderPool]
  );
  const matches = useMemo(() => {
    const query = cardQuery.trim().toLowerCase();
    if (!query) return [];
    return availableCards.filter((card) => card.name.toLowerCase().includes(query)).slice(0, 8);
  }, [availableCards, cardQuery]);
  const enemyCardNames = useMemo(
    () =>
      enemyDeck
        .split(/[\n,;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 8),
    [enemyDeck]
  );
  const suggestions = useMemo(
    () =>
      buildAiDeckSuggestions(builderPool, mode, {
        adaptToCollection,
        respectEvolutions,
        includeHeroes,
        preferCardLevels,
        requiredCardNames: requiredCards,
        enemyCardNames,
        metaDecks,
        metaSourceConfigured: metaConfigured
      }),
    [
      adaptToCollection,
      builderPool,
      enemyCardNames,
      includeHeroes,
      metaConfigured,
      metaDecks,
      mode,
      preferCardLevels,
      requiredCards,
      respectEvolutions
    ]
  );
  const warDeckSet = useMemo(
    () =>
      mode === "war"
        ? buildWarDeckSet(builderPool, {
            adaptToCollection,
            respectEvolutions,
            includeHeroes,
            preferCardLevels,
            enemyCardNames,
            metaDecks,
            metaSourceConfigured: metaConfigured
          })
        : [],
    [
      adaptToCollection,
      builderPool,
      enemyCardNames,
      includeHeroes,
      metaConfigured,
      metaDecks,
      mode,
      preferCardLevels,
      respectEvolutions
    ]
  );

  useEffect(() => {
    let active = true;
    fetch("/api/meta/decks")
      .then((response) => response.json())
      .then((payload) => {
        if (!active) return;
        setMetaDecks(Array.isArray(payload.decks) ? payload.decks : []);
        setMetaConfigured(Boolean(payload.configured));
        setMetaMessage(
          payload.configured
            ? `Live meta source connected (${payload.decks?.length || 0} decks).`
            : payload.message || "No live meta source configured."
        );
      })
      .catch(() => {
        if (!active) return;
        setMetaConfigured(false);
        setMetaMessage("Live meta source is unavailable right now.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function copyDeck(id: string, link: string) {
    if (link === "#") return;
    await navigator.clipboard.writeText(link);
    setCopied(id);
    setTimeout(() => setCopied(""), 1400);
  }

  return (
    <Panel className="overflow-hidden p-0">
      <div className="relative p-5">
        <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/12 via-transparent to-neon-cyan/10" />
        <div className="relative">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">
                <BrainCircuit className="h-4 w-4" />
                AI Deck Builder
              </p>
              <h2 className="mt-2 text-2xl font-black text-white">
                Build a stronger deck from this collection
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
                Builds from your visible collection, optional live meta source and counter targets.
                If no legal meta feed is configured, WarStats says so instead of inventing deck
                statistics.
              </p>
            </div>
            <div className="grid grid-cols-3 rounded-lg bg-white/[0.05] p-1">
              {modes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={cn(
                    "focus-ring rounded-md px-3 py-2 text-sm font-black transition",
                    mode === item.id ? "bg-neon-pink text-white" : "text-zinc-400 hover:text-white"
                  )}
                  title={item.hint}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="flex items-start gap-3">
                {metaConfigured ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-neon-lime" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 text-neon-amber" />
                )}
                <div>
                  <p className="text-sm font-black text-white">Meta data status</p>
                  <p className="mt-1 text-sm leading-6 text-zinc-400">{metaMessage}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Toggle
                  label="Adapt to own cards"
                  checked={adaptToCollection}
                  onChange={setAdaptToCollection}
                />
                <Toggle
                  label="Respect evolutions"
                  checked={respectEvolutions}
                  onChange={setRespectEvolutions}
                />
                <Toggle label="Allow heroes" checked={includeHeroes} onChange={setIncludeHeroes} />
                <Toggle
                  label="Prefer card levels"
                  checked={preferCardLevels}
                  onChange={setPreferCardLevels}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-black/25 p-4">
                <p className="text-sm font-black text-white">Must-have cards</p>
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                  <input
                    value={cardQuery}
                    onChange={(event) => setCardQuery(event.target.value)}
                    placeholder="Search own cards"
                    className="focus-ring h-10 w-full rounded-lg border border-white/10 bg-black/30 pl-9 pr-3 text-sm font-semibold text-white placeholder:text-zinc-600"
                  />
                  {matches.length ? (
                    <div className="absolute z-20 mt-2 w-full rounded-lg border border-white/10 bg-zinc-950 p-1 shadow-panel">
                      {matches.map((card) => (
                        <button
                          key={card.name}
                          type="button"
                          onClick={() => {
                            setRequiredCards((items) =>
                              items.includes(card.name) || items.length >= 4
                                ? items
                                : [...items, card.name]
                            );
                            setCardQuery("");
                          }}
                          className="focus-ring flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                        >
                          <span>{card.name}</span>
                          <span className="text-xs text-zinc-500">
                            Lvl {getCardLevelLabel(card)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="mt-3 flex min-h-8 flex-wrap gap-2">
                  {requiredCards.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        setRequiredCards((items) => items.filter((item) => item !== name))
                      }
                      className="focus-ring inline-flex items-center gap-1 rounded-md border border-neon-pink/25 bg-neon-pink/10 px-2 py-1 text-xs font-bold text-white"
                    >
                      {name}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {!requiredCards.length ? (
                    <span className="text-xs text-zinc-500">Optional, max 4 cards.</span>
                  ) : null}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/25 p-4">
                <p className="text-sm font-black text-white">Counter deck input</p>
                <textarea
                  value={enemyDeck}
                  onChange={(event) => setEnemyDeck(event.target.value)}
                  placeholder="Paste enemy cards, one per line or comma-separated"
                  className="focus-ring mt-3 min-h-28 w-full resize-y rounded-lg border border-white/10 bg-black/30 p-3 text-sm font-semibold text-white placeholder:text-zinc-600"
                />
                <p className="mt-2 text-xs leading-5 text-zinc-500">
                  Counter picks use matchup rules plus your collection. Exact winrate counters need
                  a connected battle dataset.
                </p>
              </div>
            </div>
          </div>

          {mode === "war" ? (
            <div className="mt-5 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-pink">
                    War deck set
                  </p>
                  <h3 className="text-lg font-black text-white">4 decks without duplicate cards</h3>
                </div>
                <p className="text-xs text-zinc-500">
                  Pool: {availableCards.length}{" "}
                  {adaptToCollection ? "visible player cards" : "catalog cards"}
                </p>
              </div>
              {warDeckSet.length ? (
                <div className="mt-4 grid gap-3">
                  {warDeckSet.map((deck, index) => (
                    <div
                      key={deck.id}
                      className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-3 lg:grid-cols-[9rem_1fr_auto]"
                    >
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.14em] text-neon-cyan">
                          Deck {index + 1}
                        </p>
                        <p className="mt-1 font-black text-white">{deck.archetype}</p>
                        <p className="text-xs text-zinc-500">{deck.score.toFixed(0)} score</p>
                      </div>
                      <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
                        {deck.cards.map((card) => (
                          <CardIcon
                            key={`${deck.id}-${card.id}-${card.name}`}
                            card={card}
                            compact
                          />
                        ))}
                      </div>
                      <a
                        href={deck.copyLink}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring inline-flex h-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm font-bold text-zinc-300 transition hover:text-white"
                      >
                        Open
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-lg border border-neon-amber/25 bg-neon-amber/10 p-3 text-sm leading-6 text-zinc-300">
                  Need at least 32 unique cards in the selected pool to build four clean war decks
                  without overlap.
                </p>
              )}
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            {suggestions.map((suggestion) => (
              <article
                key={suggestion.id}
                className="rounded-lg border border-white/10 bg-black/25 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-cyan">
                      {suggestion.archetype}
                    </p>
                    <h3 className="mt-1 text-xl font-black text-white">{suggestion.name}</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      {suggestion.avgElixir?.toFixed(1) || "N/A"} elixir ·{" "}
                      {suggestion.fourCardCycle || "N/A"} cycle
                    </p>
                  </div>
                  <div className="rounded-lg bg-neon-pink/12 px-3 py-2 text-right">
                    <p className="text-xs text-zinc-400">Score</p>
                    <p className="text-2xl font-black text-white">{suggestion.score.toFixed(0)}</p>
                    <p className="text-xs text-zinc-500">
                      {suggestion.confidence.toFixed(0)}% confidence
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-[repeat(4,4rem)] justify-center gap-2">
                  {suggestion.cards.map((card) => (
                    <CardIcon key={`${suggestion.id}-${card.id}-${card.name}`} card={card} />
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {suggestion.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-xs text-zinc-300"
                    >
                      {role}
                    </span>
                  ))}
                </div>

                <div className="mt-4 rounded-lg bg-white/[0.04] p-3">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    <Sparkles className="h-4 w-4" />
                    Why this works
                  </p>
                  <ul className="space-y-1 text-sm leading-6 text-zinc-400">
                    {suggestion.reasons.slice(0, 2).map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>

                {suggestion.swaps.length ? (
                  <div className="mt-3 rounded-lg bg-white/[0.04] p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                      Suggested swaps
                    </p>
                    <div className="grid gap-2">
                      {suggestion.swaps.slice(0, 2).map((swap) => (
                        <p
                          key={`${swap.out}-${swap.in}`}
                          className="text-xs leading-5 text-zinc-300"
                        >
                          <span className="font-black text-white">{swap.out}</span> to{" "}
                          <span className="font-black text-neon-lime">{swap.in}</span>:{" "}
                          {swap.reason}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : null}

                {suggestion.warnings.length ? (
                  <div className="mt-3 grid gap-1">
                    {suggestion.warnings.slice(0, 2).map((warning) => (
                      <p key={warning} className="text-xs leading-5 text-neon-amber">
                        {warning}
                      </p>
                    ))}
                  </div>
                ) : null}

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => copyDeck(suggestion.id, suggestion.copyLink)}
                  disabled={suggestion.copyLink === "#"}
                >
                  {copied === suggestion.id ? (
                    <Copy className="h-4 w-4" />
                  ) : (
                    <Wand2 className="h-4 w-4" />
                  )}
                  {copied === suggestion.id ? "Copied deck link" : "Copy AI deck"}
                </Button>
              </article>
            ))}
          </div>

          {!suggestions.length ? (
            <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.04] p-6 text-center text-zinc-400">
              Not enough API-visible cards to build a full deck yet.
            </div>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

function Toggle({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="focus-ring flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-left transition hover:bg-white/[0.07]"
    >
      <span className="text-sm font-semibold text-zinc-300">{label}</span>
      <span
        className={cn(
          "grid h-5 w-9 place-items-center rounded-full border transition",
          checked ? "border-neon-pink bg-neon-pink/25" : "border-white/15 bg-black/40"
        )}
      >
        <span
          className={cn(
            "h-3 w-3 rounded-full bg-white transition",
            checked ? "translate-x-2.5" : "-translate-x-2.5 bg-zinc-500"
          )}
        />
      </span>
    </button>
  );
}
