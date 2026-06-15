import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  helper,
  icon,
  tone = "pink"
}: {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
  icon?: ReactNode;
  tone?: "pink" | "cyan" | "lime" | "amber" | "neutral";
}) {
  const tones = {
    pink: "from-neon-pink/25 to-transparent text-neon-pink",
    cyan: "from-neon-cyan/20 to-transparent text-neon-cyan",
    lime: "from-neon-lime/20 to-transparent text-neon-lime",
    amber: "from-neon-amber/20 to-transparent text-neon-amber",
    neutral: "from-white/10 to-transparent text-zinc-200"
  };

  return (
    <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-panel">
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", tones[tone])} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
          <div className="mt-2 text-2xl font-black text-white">{value}</div>
        </div>
        {icon ? <div className={cn("rounded-lg bg-white/[0.06] p-2", tones[tone])}>{icon}</div> : null}
      </div>
      {helper ? <div className="mt-3 text-xs leading-5 text-zinc-400">{helper}</div> : null}
    </div>
  );
}
