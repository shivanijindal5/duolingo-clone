"use client";

interface Props {
  options: string[];
  selected: string | null;
  disabled: boolean;
  onSelect: (val: string) => void;
}

export function FillBlank({ options, selected, disabled, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-3 mt-6 justify-center">
      {options.map((opt, idx) => {
        const isSelected = selected === opt;
        return (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opt)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-b-4 font-extrabold text-sm transition-all ${
              isSelected
                ? "border-duo-blue bg-sky-50 dark:bg-sky-950/40 text-duo-blue"
                : "border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <span className="text-xs text-duo-muted">{idx + 1}</span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}
