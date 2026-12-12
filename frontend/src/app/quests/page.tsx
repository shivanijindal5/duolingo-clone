"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flame, Gem, Target, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button3D } from "@/components/ui/Button3D";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { Quest } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

const ICONS: Record<string, typeof Target> = {
  complete_lesson: Target,
  earn_xp: Zap,
  perfect_lesson: CheckCircle2,
  maintain_streak: Flame,
};

export default function QuestsPage() {
  const user = useUserStore((s) => s.user);
  const fetchMe = useUserStore((s) => s.fetchMe);
  const pushToast = useUserStore((s) => s.pushToast);
  const [quests, setQuests] = useState<Quest[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    const res = await api.getQuests();
    setQuests(res.quests);
  };

  useEffect(() => {
    load().catch(() => setQuests([]));
  }, [user?.daily_xp, user?.current_streak, user?.last_activity_date]);

  const handleClaim = async (quest: Quest) => {
    setBusyId(quest.id);
    try {
      const res = await api.claimQuest(quest.id);
      setQuests((prev) =>
        (prev ?? []).map((q) => (q.id === quest.id ? { ...q, claimed: true } : q))
      );
      await fetchMe();
      if (res.gems_awarded > 0) {
        pushToast("Quest claimed!", `+${res.gems_awarded} gems added.`);
      }
    } catch (err) {
      pushToast("Could not claim", err instanceof Error ? err.message : "Error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-sky-100 dark:bg-sky-950/40 text-duo-blue">
            <Target className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Daily Quests</h1>
            <p className="text-sm font-bold text-duo-muted dark:text-slate-300">
              Complete quests and claim gem rewards.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] overflow-hidden">
          {!quests && (
            <div className="p-5 space-y-4">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          )}
          {quests?.map((quest, idx) => {
            const Icon = ICONS[quest.id] ?? Target;
            const pct = Math.min(100, (quest.progress / Math.max(1, quest.target)) * 100);
            return (
              <div
                key={quest.id}
                className={`p-5 flex items-start gap-4 ${idx !== quests.length - 1 ? "border-b border-duo-gray dark:border-slate-800" : ""}`}
              >
                <div className={`p-2.5 rounded-xl shrink-0 ${quest.completed ? "bg-lime-100 text-duo-greenDark dark:bg-emerald-950/40" : "bg-slate-100 dark:bg-slate-800 text-duo-muted"}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-sm">{quest.title}</p>
                      <p className="text-xs text-duo-muted dark:text-slate-300 mt-0.5">
                        {quest.description}
                      </p>
                    </div>
                    <div className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-sky-50 dark:bg-sky-950/40 text-duo-blue text-xs font-black">
                      <Gem className="h-3.5 w-3.5 fill-duo-blue" />
                      {quest.gem_reward}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar value={pct} colorClass={quest.completed ? "bg-duo-green" : "bg-duo-gold"} heightClass="h-3" />
                    </div>
                    <span className="text-xs font-bold text-duo-muted dark:text-slate-300 w-12 text-right">
                      {Math.min(quest.progress, quest.target)}/{quest.target}
                    </span>
                  </div>
                  <div className="mt-3">
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-duo-greenDark dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" /> Claimed
                      </span>
                    ) : quest.completed ? (
                      <Button3D size="sm" variant="primary" disabled={busyId === quest.id} onClick={() => handleClaim(quest)}>
                        {busyId === quest.id ? "Claiming..." : "Claim"}
                      </Button3D>
                    ) : (
                      <span className="text-xs font-bold text-duo-muted dark:text-slate-400">In progress</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
