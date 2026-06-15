"use client";

import Link from "next/link";
import { BarChart3, Command, Menu, X } from "lucide-react";
import { useState } from "react";

import { PlayerSearch } from "@/components/player-search";
import { Button } from "@/components/ui/button";
import { navItems, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-surface-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded-lg">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-neon-pink text-white shadow-glow">
            <BarChart3 className="h-5 w-5" />
          </span>
          <span className="text-lg font-black text-white">{siteConfig.name}</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="focus-ring rounded-lg px-3 py-2 text-sm font-semibold text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden min-w-[360px] max-w-xl flex-1 xl:block">
          <PlayerSearch sticky={false} compact />
        </div>
        <Button variant="secondary" size="sm" className="ml-auto hidden lg:inline-flex xl:ml-0">
          <Command className="h-4 w-4" />
          Search
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto lg:hidden"
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
      <div
        className={cn(
          "overflow-hidden border-t border-white/10 transition-all lg:hidden",
          open ? "max-h-[520px]" : "max-h-0 border-transparent"
        )}
      >
        <div className="space-y-3 px-4 py-4">
          <PlayerSearch compact />
          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="focus-ring rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-zinc-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
