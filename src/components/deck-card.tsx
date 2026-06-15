"use client";

import { Copy, ExternalLink } from "lucide-react";
import { useState } from "react";

import { CardIcon } from "@/components/card-icon";
import { Button } from "@/components/ui/button";
import type { DeckInsight } from "@/lib/analytics/decks";
import { formatPercent, scoreLabel } from "@/lib/utils";

export function DeckCard({ deck, title }: { deck: DeckInsight; title?: string }) {
  const [copied, setCopied] = useState(false);

  async function copyDeck() {
    if (deck.copyLink === "#") return;
    await navigator.clipboard.writeText(deck.copyLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neon-pink">
            {title || deck.archetype}
          </p>
          <h3 className="mt-1 text-xl font-black text-white">{deck.archetype}</h3>
          <p className="mt-1 text-sm text-zinc-400">
            {deck.battles} battles · {formatPercent(deck.winrate)} winrate · {scoreLabel(deck.qualityScore)}
          </p>
        </div>
        <div className="rounded-lg bg-white/[0.06] px-3 py-2 text-right">
          <p className="text-xs text-zinc-500">Score</p>
          <p className="text-xl font-black text-white">{deck.qualityScore.toFixed(0)}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[repeat(4,3.5rem)] justify-center gap-2">
        {deck.cards.slice(0, 8).map((card) => (
          <CardIcon key={`${deck.key}-${card.id}-${card.name}`} card={card} />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-md bg-white/[0.05] p-2">
          <p className="text-zinc-500">Elixir</p>
          <p className="font-black text-white">{deck.avgElixir?.toFixed(1) || "N/A"}</p>
        </div>
        <div className="rounded-md bg-white/[0.05] p-2">
          <p className="text-zinc-500">4-card</p>
          <p className="font-black text-white">{deck.fourCardCycle || "N/A"}</p>
        </div>
        <div className="rounded-md bg-white/[0.05] p-2">
          <p className="text-zinc-500">Use</p>
          <p className="font-black text-white">{deck.battles}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {deck.roles.map((role) => (
          <span key={role} className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-zinc-300">
            {role}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <Button type="button" size="sm" variant="primary" onClick={copyDeck} disabled={deck.copyLink === "#"}>
          <Copy className="h-4 w-4" />
          {copied ? "Copied" : "Copy"}
        </Button>
        {deck.copyLink !== "#" ? (
          <a
            href={deck.copyLink}
            target="_blank"
            rel="noreferrer"
            className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm font-semibold text-zinc-300 transition hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            Open
          </a>
        ) : null}
      </div>
    </article>
  );
}
