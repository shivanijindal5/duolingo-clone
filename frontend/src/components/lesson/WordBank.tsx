"use client";

interface Props {
  tiles: string[];
  selectedIndices: number[];
  disabled: boolean;
  onToggleIndex: (idx: number) => void;
}

export function WordBank({ tiles, selectedIndices, disabled, onToggleIndex }: Props) {
  return (
    <div className="mt-6 flex flex-col gap-6">
      {/* Answer tray */}
      <div className="min-h-[68px] p-3 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap gap-2 items-center">
        {selectedIndices.length === 0 ? (
          <span className="text-sm font-bold text-duo-muted">
            Tap words below to build your answer
          </span>
        ) : (
          selectedIndices.map((tileIdx) => (
            <button
              key={`tray-${tileIdx}`}
              type="button"
              disabled={disabled}
              onClick={() => onToggleIndex(tileIdx)}
              className="px-3.5 py-2 rounded-xl border-2 border-b-4 border-duo-gray dark:border-slate-600 bg-white dark:bg-[#1B2B32] font-extrabold text-sm shadow-sm hover:bg-slate-50 active:translate-y-[1px]"
            >
              {tiles[tileIdx]}
            </button>
          ))
        )}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {tiles.map((word, idx) => {
          const used = selectedIndices.includes(idx);
          return (
            <button
              key={`bank-${idx}-${word}`}
              type="button"
              disabled={disabled || used}
              onClick={() => onToggleIndex(idx)}
              className={`px-4 py-2.5 rounded-xl border-2 border-b-4 font-extrabold text-sm transition-all ${
                used
                  ? "bg-duo-gray/60 dark:bg-slate-800 border-duo-gray dark:border-slate-800 text-transparent select-none cursor-default"
                  : "bg-white dark:bg-[#1B2B32] border-duo-gray dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[2px]"
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
