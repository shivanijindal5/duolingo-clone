"use client";

interface Props {
  value: string;
  hint?: string;
  disabled: boolean;
  onChange: (val: string) => void;
}

export function TypeAnswer({ value, hint, disabled, onChange }: Props) {
  return (
    <div className="mt-6">
      <textarea
        rows={3}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type in Spanish..."
        autoFocus
        className="w-full rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-slate-50 dark:bg-[#1B2B32] p-4 text-base font-bold focus:outline-none focus:border-duo-blue resize-none"
      />
      {hint && (
        <p className="text-xs font-bold text-duo-muted mt-2">Hint: {hint}</p>
      )}
    </div>
  );
}
