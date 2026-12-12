"use client";

import { BookOpen } from "lucide-react";
import type { UnitData } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

export function UnitBanner({ unit }: { unit: UnitData }) {
  const pushToast = useUserStore((s) => s.pushToast);

  return (
    <div
      className="w-full rounded-2xl p-5 text-white shadow-sm border-b-8 border-black/20 mb-8 flex items-center justify-between gap-4"
      style={{ backgroundColor: unit.color_hex }}
    >
      <div className="min-w-0">
        <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">
          Unit {unit.order_index}
        </p>
        <h2 className="text-2xl font-black mt-0.5 leading-tight">{unit.title}</h2>
        <p className="text-sm font-semibold opacity-95 mt-1">{unit.description}</p>
      </div>

      <button
        onClick={() => pushToast("Guidebook", "Coming soon")}
        className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-white/40 bg-white/10 hover:bg-white/20 font-extrabold text-sm uppercase tracking-wide transition-colors"
      >
        <BookOpen className="h-4 w-4" />
        <span className="hidden sm:inline">Guidebook</span>
      </button>
    </div>
  );
}
