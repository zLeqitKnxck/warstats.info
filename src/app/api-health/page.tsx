import { Activity, CheckCircle2, ExternalLink, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Panel, SectionHeader } from "@/components/ui/panel";
import { checkClashApiHealth } from "@/lib/clash/client";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "API Health Check",
  description: "Production health status for the WarStats Clash Royale API integration.",
  alternates: { canonical: `${siteConfig.url}/api-health` }
};

export const dynamic = "force-dynamic";

export default async function ApiHealthPage() {
  const health = await checkClashApiHealth();

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader eyebrow="Production status" title="Clash Royale API health">
        <p>
          This page checks the configured server-side API base URL and token without exposing secrets. Use it after
          Vercel deploys, DNS changes or proxy configuration updates.
        </p>
      </SectionHeader>

      <Panel className="mt-8 overflow-hidden p-0">
        <div className="relative p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/14 via-transparent to-neon-cyan/10" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span
                className={
                  health.ok
                    ? "grid h-14 w-14 place-items-center rounded-lg bg-neon-lime/12 text-neon-lime"
                    : "grid h-14 w-14 place-items-center rounded-lg bg-neon-pink/12 text-neon-pink"
                }
              >
                {health.ok ? <CheckCircle2 className="h-7 w-7" /> : <ShieldAlert className="h-7 w-7" />}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Current status</p>
                <h1 className="mt-1 text-3xl font-black text-white">
                  {health.ok ? "API connection healthy" : "API connection needs attention"}
                </h1>
              </div>
            </div>
            <ButtonLink href="/api/health/clash" variant="secondary">
              <ExternalLink className="h-4 w-4" />
              JSON response
            </ButtonLink>
          </div>
        </div>
      </Panel>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <HealthRow label="Base URL" value={health.baseUrl} />
        <HealthRow label="Token configured" value={health.tokenConfigured ? "Yes" : "No"} />
        <HealthRow label="Checked at" value={health.checkedAt} />
        <HealthRow label="Result" value={health.ok ? "OK" : health.errorCode} />
      </div>

      {!health.ok ? (
        <Panel className="mt-6 p-5">
          <div className="flex items-start gap-3">
            <Activity className="mt-1 h-5 w-5 text-neon-pink" />
            <div>
              <h2 className="text-xl font-black text-white">{health.message}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{health.hint}</p>
            </div>
          </div>
        </Panel>
      ) : null}
    </section>
  );
}

function HealthRow({ label, value }: { label: string; value?: string | boolean | number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-2 break-all text-sm font-semibold text-white">{String(value ?? "N/A")}</p>
    </div>
  );
}
