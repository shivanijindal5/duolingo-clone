"use client";

import { useState } from "react";
import { Gem, Globe, Heart, Mic, Sparkles, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Mascot } from "@/components/ui/Mascot";
import { Button3D } from "@/components/ui/Button3D";
import { Modal } from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/userStore";

const COMING_SOON = [
  {
    title: "Super Duolingual",
    desc: "Unlimited hearts, personalized practice, and zero ads.",
    icon: Sparkles,
    color: "text-duo-purpleDark",
  },
  {
    title: "Friends & Duels",
    desc: "Add friends, send streak nudges, and compete in Friend Quests.",
    icon: Users,
    color: "text-duo-blue",
  },
  {
    title: "Speaking Exercises",
    desc: "Practice Spanish pronunciation with real-time speech recognition.",
    icon: Mic,
    color: "text-duo-green",
  },
  {
    title: "More Languages",
    desc: "French, Japanese, German, and Korean courses are on the way.",
    icon: Globe,
    color: "text-duo-goldDark",
  },
];

export default function ShopPage() {
  const user = useUserStore((s) => s.user);
  const setHeartsAndGems = useUserStore((s) => s.setHeartsAndGems);
  const pushToast = useUserStore((s) => s.pushToast);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<(typeof COMING_SOON)[number] | null>(null);

  const heartsFull = (user?.hearts ?? 0) >= (user?.max_hearts ?? 5);
  const notEnoughGems = (user?.gems ?? 0) < 350;
  const refillDisabled = busy || heartsFull || notEnoughGems;

  const handleRefill = async () => {
    setBusy(true);
    try {
      const res = await api.refillHearts();
      setHeartsAndGems(res.hearts, res.gems, res.next_heart_in_seconds);
      pushToast("Hearts refilled!", "All 5 hearts restored.");
    } catch (err) {
      pushToast("Cannot refill", err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl border-2 border-duo-purple bg-purple-50 dark:bg-purple-950/30 p-6 flex items-center gap-5">
          <Mascot mood="cheering" size={76} className="shrink-0" />
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-duo-purple text-white text-xs font-black uppercase">
              Shop
            </span>
            <h1 className="text-2xl font-black mt-2">Shop</h1>
            <p className="text-sm font-bold text-duo-muted dark:text-slate-300 mt-1">
              Spend gems on power-ups and check out what is coming next.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-black">Power-ups</h2>
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32] flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-rose-100 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
              <Heart className="h-7 w-7 text-duo-red fill-duo-red" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-base">Refill hearts</p>
              <p className="text-xs font-semibold text-duo-muted dark:text-slate-300 mt-0.5">
                Get back to full health so you can keep learning.
              </p>
              <div className="mt-2 inline-flex items-center gap-1 text-sm font-black text-duo-blue">
                <Gem className="h-4 w-4 fill-duo-blue" />
                350
              </div>
            </div>
            <div className="shrink-0">
              <Button3D
                variant="secondary"
                size="sm"
                disabled={refillDisabled}
                onClick={handleRefill}
              >
                {heartsFull ? "Full" : busy ? "..." : "Buy"}
              </Button3D>
            </div>
          </div>
          {notEnoughGems && !heartsFull && (
            <p className="text-xs font-bold text-duo-muted dark:text-slate-400 px-1">
              You need 350 gems to refill hearts.
            </p>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-black">Coming soon</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COMING_SOON.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  onClick={() => setSelected(item)}
                  className="text-left rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32] hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <Icon className={`h-7 w-7 ${item.color} mb-2`} />
                  <h3 className="font-black text-base">{item.title}</h3>
                  <p className="text-xs font-semibold text-duo-muted dark:text-slate-300 mt-1">
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title}
      >
        <div className="flex flex-col items-center text-center gap-3 pt-1">
          <Mascot mood="happy" size={96} />
          <p className="font-extrabold text-duo-ink dark:text-white">Coming Soon</p>
          <p className="text-sm text-duo-muted dark:text-slate-300">
            {selected?.desc}
          </p>
          <div className="w-full mt-2">
            <Button3D variant="primary" fullWidth onClick={() => setSelected(null)}>
              Got it
            </Button3D>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
