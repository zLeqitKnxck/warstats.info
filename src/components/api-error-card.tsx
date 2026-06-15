import { AlertTriangle, Activity, ShieldAlert } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { ClashApiError } from "@/lib/clash/client";

export function ApiErrorCard({ error, context }: { error: ClashApiError; context: "player" | "clan" | "rankings" }) {
  const isIpBlocked = error.code === "IP_NOT_ALLOWED";
  const title = isIpBlocked
    ? "API access blocked from this deployment"
    : error.code === "MISSING_TOKEN"
      ? "API token is not configured"
      : error.code === "RATE_LIMITED"
        ? "API rate limit reached"
        : "Stats are temporarily unavailable";

  const text = isIpBlocked
    ? "The Clash Royale API token is not allowed from this server IP. Configure a proxy or deploy on a server with a fixed outbound IP."
    : error.code === "MISSING_TOKEN"
      ? "WarStats needs a server-side Clash Royale API token before live stats can load in production."
      : error.message;

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-4xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <Panel className="w-full overflow-hidden p-0">
        <div className="relative p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/16 via-transparent to-neon-cyan/10" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-lg bg-neon-pink/15 text-neon-pink">
                {isIpBlocked ? <ShieldAlert className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">
                  {context} API status
                </p>
                <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">{title}</h1>
              </div>
            </div>
            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-300">{text}</p>
            <div className="mt-5 rounded-lg border border-white/10 bg-black/25 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Safe diagnostic</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Error code: <span className="font-black text-white">{error.code}</span>. {error.hint}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/api-health" variant="primary">
                <Activity className="h-4 w-4" />
                View API health check
              </ButtonLink>
              <ButtonLink href="/clan-war-stats" variant="secondary">
                Read data availability
              </ButtonLink>
            </div>
          </div>
        </div>
      </Panel>
    </section>
  );
}
