import type { ClashCard } from "@/lib/clash/types";
import { canCardEvolve, getCardLevelLabel, hasCardEvolution } from "@/lib/clash/cards";
import { cn } from "@/lib/utils";

export function CardIcon({ card, compact = false }: { card: ClashCard; compact?: boolean }) {
  const evolved = hasCardEvolution(card);
  const evolutionCapable = canCardEvolve(card);
  const image =
    evolved && card.iconUrls?.evolutionMedium
      ? card.iconUrls.evolutionMedium
      : card.iconUrls?.medium || card.iconUrls?.evolutionMedium;
  const level = getCardLevelLabel(card);
  return (
    <div
      className={cn("grid shrink-0 place-items-center", compact ? "h-12 w-12" : "h-16 w-16")}
      title={card.name}
    >
      <div
        className={cn(
          "relative grid place-items-center overflow-hidden rounded-md border border-white/10 bg-gradient-to-br from-white/[0.1] to-white/[0.03]",
          compact ? "h-12 w-10" : "h-16 w-14"
        )}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-full w-full object-contain" loading="lazy" />
        ) : (
          <span className="px-1 text-center text-[10px] font-black leading-3 text-zinc-200">
            {card.name
              .split(" ")
              .map((word) => word[0])
              .join("")
              .slice(0, 3)}
          </span>
        )}
        {typeof card.elixirCost === "number" ? (
          <span className="absolute left-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded bg-neon-pink px-1 text-[10px] font-black text-white">
            {card.elixirCost}
          </span>
        ) : null}
        {level !== "N/A" ? (
          <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 text-[10px] font-black text-white">
            L{level}
          </span>
        ) : null}
        {evolved ? (
          <span className="absolute right-0.5 top-0.5 rounded bg-neon-lime px-1 text-[9px] font-black text-black">
            Evo
          </span>
        ) : evolutionCapable ? (
          <span className="absolute right-0.5 top-0.5 rounded bg-white/15 px-1 text-[9px] font-black text-zinc-200">
            Evo+
          </span>
        ) : null}
      </div>
    </div>
  );
}
