import type { UnitData } from "@/lib/types";

export function UnitBanner({ unit }: { unit: UnitData }) {
  return (
    <div
      className="rounded-2xl p-5 text-white shadow-sm border-b-4 border-black/20 mb-8"
      style={{ backgroundColor: unit.color_hex }}
    >
      <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">
        Unit {unit.order_index}
      </p>
      <h2 className="text-xl font-black mt-0.5">{unit.title}</h2>
      <p className="text-sm font-semibold opacity-95 mt-1">{unit.description}</p>
    </div>
  );
}
