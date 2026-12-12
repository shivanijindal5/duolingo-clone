"use client";

interface Props {
  options: string[];
  selected: string | null;
  disabled: boolean;
  onSelect: (val: string) => void;
}

export function MultipleChoice({ options, selected, disabled, onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
      {options.map((opt, idx) => {
        const isSelected = selected === opt;
        return (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opt)}
            className={`flex items-center gap-3 p-4 rounded-2xl border-2 border-b-4 text-left font-bold transition-all ${
              isSelected
                ? "border-duo-blue bg-sky-50 dark:bg-sky-950/40 text-duo-blue"
                : "border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <span
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                isSelected
                  ? "border-duo-blue text-duo-blue"
                  : "border-duo-gray dark:border-slate-600 text-duo-muted"
              }`}
            >
              {idx + 1}
            </span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}
