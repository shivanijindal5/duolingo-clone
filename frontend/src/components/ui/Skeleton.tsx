export function Skeleton({ className = "h-6 w-full" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-duo-gray/70 dark:bg-slate-700/70 ${className}`}
    />
  );
}
