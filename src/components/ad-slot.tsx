import { cn } from "@/lib/utils";

export function AdSlot({
  id,
  label = "Ad slot",
  className,
  variant = "display"
}: {
  id: string;
  label?: string;
  className?: string;
  variant?: "display" | "in-article" | "sidebar";
}) {
  const adsEnabled =
    process.env.NEXT_PUBLIC_ENABLE_ADS === "true" && Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);

  if (adsEnabled) {
    return (
      <ins
        className={cn("adsbygoogle block min-h-24 rounded-lg border border-white/10 bg-white/[0.03]", className)}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
        data-ad-slot={id}
        data-ad-format={variant === "sidebar" ? "auto" : "fluid"}
        data-full-width-responsive="true"
      />
    );
  }

  return (
    <div
      className={cn(
        "flex min-h-24 items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.025] px-4 text-center text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500",
        variant === "sidebar" && "min-h-80",
        variant === "in-article" && "min-h-32",
        className
      )}
      aria-label={label}
    >
      Reserved {label.toLowerCase()}
    </div>
  );
}
