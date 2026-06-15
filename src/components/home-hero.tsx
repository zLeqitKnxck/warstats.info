"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BarChart3, ShieldCheck, Sparkles } from "lucide-react";

import { PlayerSearch } from "@/components/player-search";
import { ButtonLink } from "@/components/ui/button";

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
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-ink via-surface-ink/88 to-surface-ink/38" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-surface-ink to-transparent" />
      </div>
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_480px] lg:px-8">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-semibold text-zinc-200">
            <Sparkles className="h-4 w-4 text-neon-pink" />
            Premium clan war analytics from legal API data
          </div>
          <h1 className="mt-6 max-w-4xl text-balance text-5xl font-black leading-[0.95] text-white sm:text-7xl">
            Player stats, war form and deck decisions in one clean dashboard.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
            Look up a player or clan tag, inspect recent battles, derive transparent CW metrics, compare decks
            and understand what the official API can and cannot reveal.
          </p>
          <div className="mt-8">
            <PlayerSearch />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/clan-war-stats" variant="secondary">
              <ShieldCheck className="h-4 w-4" />
              Explore CW stats
            </ButtonLink>
            <ButtonLink href="/rankings" variant="ghost">
              <BarChart3 className="h-4 w-4" />
              Rankings
            </ButtonLink>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="hidden lg:block"
        >
          <div className="rounded-lg border border-white/10 bg-black/40 p-4 shadow-glow backdrop-blur">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["War Impact", "86", "Derived"],
                ["CW Reliability", "91", "Recent"],
                ["Deck Diversity", "72", "Healthy"]
              ].map((item) => (
                <div key={item[0]} className="rounded-lg bg-white/[0.06] p-3">
                  <p className="text-xs text-zinc-500">{item[0]}</p>
                  <p className="mt-2 text-3xl font-black text-white">{item[1]}</p>
                  <p className="text-xs text-neon-pink">{item[2]}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-white/[0.05] p-4">
              <div className="flex items-end gap-2">
                {[64, 82, 48, 91, 73, 88, 56, 94, 79, 86].map((height, index) => (
                  <div
                    key={index}
                    className="w-full rounded-t bg-neon-pink"
                    style={{ height: `${height}px`, opacity: 0.45 + index * 0.04 }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-2">
              {["River race contribution table", "War deck performance", "API transparency notes"].map((item) => (
                <div key={item} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2">
                  <span className="text-sm font-semibold text-zinc-300">{item}</span>
                  <span className="h-2 w-2 rounded-full bg-neon-lime" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
