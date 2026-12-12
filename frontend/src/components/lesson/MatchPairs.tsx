"use client";

import { useState } from "react";

interface Props {
  leftItems: string[];
  rightItems: string[];
  matchedPairs: Record<string, string>;
  disabled: boolean;
  onPair: (left: string, right: string) => void;
}

export function MatchPairs({
  leftItems,
  rightItems,
  matchedPairs,
  disabled,
  onPair,
}: Props) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const matchedRightSet = new Set(Object.values(matchedPairs));

  const handleLeft = (item: string) => {
    if (disabled || matchedPairs[item]) return;
    setSelectedLeft(item === selectedLeft ? null : item);
  };

  const handleRight = (item: string) => {
    if (disabled || matchedRightSet.has(item)) return;
    if (selectedLeft) {
      onPair(selectedLeft, item);
      setSelectedLeft(null);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 mt-6">
      <div className="flex flex-col gap-3">
        {leftItems.map((item) => {
          const isMatched = Boolean(matchedPairs[item]);
          const isSelected = selectedLeft === item;
          return (
            <button
              key={`l-${item}`}
              type="button"
              disabled={disabled || isMatched}
              onClick={() => handleLeft(item)}
              className={`p-3.5 rounded-2xl border-2 border-b-4 font-bold text-sm transition-all ${
                isMatched
                  ? "border-duo-green bg-lime-50 dark:bg-lime-950/30 text-duo-greenDark opacity-75"
                  : isSelected
                  ? "border-duo-blue bg-sky-50 dark:bg-sky-950/40 text-duo-blue"
                  : "border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] hover:bg-slate-50"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {rightItems.map((item) => {
          const isMatched = matchedRightSet.has(item);
          return (
            <button
              key={`r-${item}`}
              type="button"
              disabled={disabled || isMatched}
              onClick={() => handleRight(item)}
              className={`p-3.5 rounded-2xl border-2 border-b-4 font-bold text-sm transition-all ${
                isMatched
                  ? "border-duo-green bg-lime-50 dark:bg-lime-950/30 text-duo-greenDark opacity-75"
                  : "border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] hover:bg-slate-50"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
