"use client";

interface ProgressBarProps {
  value: number; // 0 to 100
  colorClass?: string;
  heightClass?: string;
}

export function ProgressBar({
  value,
  colorClass = "bg-duo-green",
  heightClass = "h-4",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full ${heightClass} bg-duo-gray dark:bg-slate-700 rounded-full overflow-hidden relative`}
    >
      <div
        className={`h-full ${colorClass} rounded-full transition-all duration-300 ease-out relative`}
        style={{ width: `${clamped}%` }}
      >
        {clamped > 4 && (
          <div className="absolute top-1 left-2 right-2 h-[35%] bg-white/30 rounded-full" />
        )}
      </div>
    </div>
  );
}
