export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`shimmer rounded-lg border border-white/10 bg-white/[0.06] ${className}`} />
  );
}
