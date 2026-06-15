"use client";

import Link from "next/link";
import { BarChart3, GitCompare, Home, Search, Trophy } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/player-stats", label: "Stats", icon: Search },
  { href: "/clan-war-stats", label: "Wars", icon: BarChart3 },
  { href: "/compare", label: "Compare", icon: GitCompare },
  { href: "/rankings", label: "Ranks", icon: Trophy }
];

export function MobileBottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-surface-ink/92 backdrop-blur lg:hidden">
      <div className="grid h-16 grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="focus-ring flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-zinc-400 transition hover:text-white"
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
