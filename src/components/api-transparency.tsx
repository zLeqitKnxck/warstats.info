import { CheckCircle2, Database, Info, ServerCrash } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import type { ApiMeta } from "@/lib/clash/types";

export function ApiTransparency({ meta, fields }: { meta: ApiMeta; fields: string[] }) {
  const Icon = meta.source === "official-api" ? CheckCircle2 : ServerCrash;
  return (
    <Panel className="p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Icon className={meta.source === "official-api" ? "h-5 w-5 text-neon-lime" : "h-5 w-5 text-neon-amber"} />
            <h3 className="text-xl font-black text-white">API Transparency</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Source: <span className="font-semibold text-white">{meta.source}</span>. Cache:{" "}
            <span className="font-semibold text-white">{meta.cache}</span>. Refreshed:{" "}
            <span className="font-semibold text-white">{new Date(meta.refreshedAt).toLocaleString()}</span>.
          </p>
        </div>
        <div className="flex rounded-lg border border-white/10 bg-white/[0.04] p-3 text-xs text-zinc-400">
          <Database className="mr-2 h-4 w-4 text-neon-cyan" />
          Server-side token, cached endpoint bundles, no client API key exposure.
        </div>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Returned fields</p>
          <div className="flex flex-wrap gap-2">
            {fields.map((field) => (
              <span key={field} className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-semibold text-zinc-300">
                {field}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            <Info className="h-4 w-4" />
            Limitations
          </p>
          <ul className="space-y-2 text-sm leading-6 text-zinc-400">
            {meta.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
