"use client";

import { Target, Zap, Flame } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useUserStore } from "@/store/userStore";
import { ProgressBar } from "@/components/ui/ProgressBar";

export default function QuestsPage() {
  const user = useUserStore((s) => s.user);
  const dailyXp = user?.daily_xp ?? 0;
  const goal = user?.settings.daily_xp_goal ?? 20;

  return (
    <AppShell>
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-sky-100 dark:bg-sky-950/40 text-duo-blue">
            <Target className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Daily Quests</h1>
            <p className="text-sm font-bold text-duo-muted">
              Complete quests to earn bonus gems!
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32] space-y-4">
          <div className="flex items-center gap-3">
            <Zap className="h-6 w-6 text-duo-gold fill-duo-gold shrink-0" />
            <div className="flex-1">
              <p className="font-extrabold text-sm mb-1.5">
                Earn {goal} XP today ({dailyXp}/{goal})
              </p>
              <ProgressBar
                value={(dailyXp / goal) * 100}
                colorClass="bg-duo-gold"
                heightClass="h-3"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-duo-gray dark:border-slate-800">
            <Flame className="h-6 w-6 text-amber-500 fill-amber-500 shrink-0" />
            <div className="flex-1">
              <p className="font-extrabold text-sm mb-1.5">
                Extend your streak ({user?.current_streak ?? 0} days)
              </p>
              <ProgressBar
                value={dailyXp > 0 ? 100 : 0}
                colorClass="bg-duo-green"
                heightClass="h-3"
              />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
