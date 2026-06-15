"use client";

import { BrainCircuit, Copy, Sparkles, Wand2 } from "lucide-react";
import { useMemo, useState } from "react";

import { CardIcon } from "@/components/card-icon";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { buildAiDeckSuggestions, type AiDeckMode } from "@/lib/analytics/ai-deck-builder";
import type { ClashCard } from "@/lib/clash/types";
import { cn } from "@/lib/utils";

const modes: Array<{ id: AiDeckMode; label: string; hint: string }> = [
  { id: "war", label: "War", hint: "Safer 4-deck logic" },
  { id: "ladder", label: "Ladder", hint: "Balanced push deck" },
  { id: "cycle", label: "Cycle", hint: "Fast pressure" }
];

export function AiDeckBuilder({ cards }: { cards: ClashCard[] }) {
  const [mode, setMode] = useState<AiDeckMode>("war");
  const [copied, setCopied] = useState("");
  const suggestions = useMemo(() => buildAiDeckSuggestions(cards, mode), [cards, mode]);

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
              <h2 className="mt-2 text-2xl font-black text-white">Build a stronger deck from this collection</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
                Heuristic AI-style builder using available API card data. It does not invent meta data; it scores
                elixir curve, cycle, roles, coverage and card levels.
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

          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            {suggestions.map((suggestion) => (
              <article key={suggestion.id} className="rounded-lg border border-white/10 bg-black/25 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-cyan">
                      {suggestion.archetype}
                    </p>
                    <h3 className="mt-1 text-xl font-black text-white">{suggestion.name}</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      {suggestion.avgElixir?.toFixed(1) || "N/A"} elixir · {suggestion.fourCardCycle || "N/A"} cycle
                    </p>
                  </div>
                  <div className="rounded-lg bg-neon-pink/12 px-3 py-2 text-right">
                    <p className="text-xs text-zinc-400">Score</p>
                    <p className="text-2xl font-black text-white">{suggestion.score.toFixed(0)}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-[repeat(4,3.5rem)] justify-center gap-2">
                  {suggestion.cards.map((card) => (
                    <CardIcon key={`${suggestion.id}-${card.id}-${card.name}`} card={card} />
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {suggestion.roles.map((role) => (
                    <span key={role} className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-xs text-zinc-300">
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

                {suggestion.warnings.length ? (
                  <p className="mt-3 text-xs leading-5 text-neon-amber">{suggestion.warnings[0]}</p>
                ) : null}

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => copyDeck(suggestion.id, suggestion.copyLink)}
                  disabled={suggestion.copyLink === "#"}
                >
                  {copied === suggestion.id ? <Copy className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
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
