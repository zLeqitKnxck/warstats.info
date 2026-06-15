import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("glass-panel rounded-lg", className)} {...props} />;
}

export function SectionHeader({
  eyebrow,
  title,
  children,
  className
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-neon-pink">{eyebrow}</p>
      ) : null}
      <h2 className="text-balance text-3xl font-black text-white sm:text-4xl">{title}</h2>
      {children ? <div className="mt-4 text-sm leading-7 text-zinc-300 sm:text-base">{children}</div> : null}
    </div>
  );
}
