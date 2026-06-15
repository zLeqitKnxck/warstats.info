import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
};

const variants = {
  primary:
    "bg-neon-pink text-white shadow-glow hover:bg-pink-500 active:bg-pink-600 disabled:bg-zinc-700",
  secondary:
    "border border-white/10 bg-white/[0.06] text-white hover:border-neon-pink/50 hover:bg-white/[0.09]",
  ghost: "text-zinc-300 hover:bg-white/[0.07] hover:text-white",
  danger: "border border-red-400/30 bg-red-500/10 text-red-100 hover:bg-red-500/15"
};

const sizes = {
  sm: "h-9 gap-2 px-3 text-sm",
  md: "h-11 gap-2 px-4 text-sm",
  icon: "h-10 w-10 p-0"
};

export function Button({ className, variant = "secondary", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "focus-ring inline-flex items-center justify-center rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  className,
  variant = "secondary",
  size = "md",
  href,
  children
}: {
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-ring inline-flex items-center justify-center rounded-lg font-semibold transition",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </Link>
  );
}
