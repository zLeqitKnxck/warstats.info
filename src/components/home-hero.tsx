"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BarChart3, BrainCircuit, ShieldCheck } from "lucide-react";

import { PlayerSearch } from "@/components/player-search";
import { ButtonLink } from "@/components/ui/button";

const signals = [
  ["Recruiting score", "0-100"],
  ["War form", "recent"],
  ["Deck fit", "profiled"]
];

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="absolute inset-0">
        <Image
          src="/assets/generated/analytics-hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.42]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#050507_0%,rgba(5,5,7,0.94)_38%,rgba(5,5,7,0.72)_72%,rgba(5,5,7,0.58)_100%)]" />
        <div className="matte-grid absolute inset-0 opacity-25" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface-ink to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[680px] max-w-7xl flex-col justify-center px-4 py-14 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl"
        >
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">
            <ShieldCheck className="h-4 w-4" />
            Clash Royale analytics for recruiters and clan war leads
          </p>
          <h1 className="mt-5 text-balance text-5xl font-black leading-none text-white sm:text-7xl lg:text-8xl">
            WarStats
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-300">
            Search a player or clan, judge war readiness, inspect decks and keep API-derived metrics
            clearly labeled.
          </p>

          <div className="mt-8">
            <PlayerSearch />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/rankings" variant="primary">
              <BarChart3 className="h-4 w-4" />
              Rankings
            </ButtonLink>
            <ButtonLink href="/deck-stats" variant="secondary">
              <BrainCircuit className="h-4 w-4" />
              Deck tools
            </ButtonLink>
          </div>

          <div className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            {signals.map(([label, value]) => (
              <div key={label} className="border-l border-neon-pink/50 pl-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  {label}
                </p>
                <p className="mt-2 text-2xl font-black text-white">{value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
