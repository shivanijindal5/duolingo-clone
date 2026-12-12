"use client";

import { useEffect, useState } from "react";
import { Award, Calendar, Flame, Trophy, Zap } from "lucide-react";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/userStore";
import type { Achievement, UserStats } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ProfilePage() {
  const user = useUserStore((s) => s.user);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getMyStats(), api.getAchievements()])
      .then(([s, a]) => {
        setStats(s);
        setAchievements(a);
      })
      .finally(() => setLoading(false));
  }, []);

  const activityMap = new Map(
    (stats?.daily_activity ?? []).map((d) => [d.activity_date, d.xp_earned])
  );

  // Build 28-day streak calendar ending on effective_today
  const calendarDays: { dateStr: string; xp: number }[] = [];
  if (user) {
    const base = new Date(user.effective_today + "T00:00:00");
    for (let i = 27; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      calendarDays.push({ dateStr: iso, xp: activityMap.get(iso) ?? 0 });
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        {user ? (
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-6 bg-white dark:bg-[#1B2B32] flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-duo-green text-white flex items-center justify-center text-3xl font-black shrink-0">
              {user.display_name[0]}
            </div>
            <div>
              <h1 className="text-2xl font-black">{user.display_name}</h1>
              <p className="text-sm font-bold text-duo-muted">@{user.username}</p>
              <p className="text-xs font-bold text-duo-muted mt-1">
                Joined {new Date(user.created_at).toLocaleDateString()} • Learning Spanish 🇪🇸
              </p>
            </div>
          </div>
        ) : (
          <Skeleton className="h-28 w-full" />
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
            <Flame className="h-5 w-5 text-amber-500 fill-amber-500 mb-1" />
            <p className="text-xl font-black">{stats?.current_streak ?? 0}</p>
            <p className="text-xs font-bold text-duo-muted">Day Streak</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
            <Zap className="h-5 w-5 text-duo-blue fill-duo-blue mb-1" />
            <p className="text-xl font-black">{stats?.total_xp ?? 0}</p>
            <p className="text-xs font-bold text-duo-muted">Total XP</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
            <Trophy className="h-5 w-5 text-duo-goldDark mb-1" />
            <p className="text-xl font-black">{user?.league_name ?? "Silver"}</p>
            <p className="text-xs font-bold text-duo-muted">Current League</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
            <Award className="h-5 w-5 text-duo-purpleDark mb-1" />
            <p className="text-xl font-black">{stats?.lessons_completed ?? 0}</p>
            <p className="text-xs font-bold text-duo-muted">Lessons Done</p>
          </div>
        </div>

        {/* Streak Calendar (28 days) */}
        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32]">
          <h2 className="font-extrabold text-base flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-duo-green" />
            28-Day Streak Calendar
          </h2>
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day) => (
                <div
                  key={day.dateStr}
                  title={`${day.dateStr}: ${day.xp} XP`}
                  className={`h-9 rounded-xl flex items-center justify-center text-xs font-extrabold border ${
                    day.xp >= 30
                      ? "bg-duo-green text-white border-duo-greenDark"
                      : day.xp > 0
                      ? "bg-lime-200 dark:bg-emerald-800 text-duo-greenDark dark:text-emerald-100 border-duo-green/40"
                      : "bg-slate-100 dark:bg-slate-800 text-duo-muted border-transparent"
                  }`}
                >
                  {day.dateStr.slice(8)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32]">
          <h2 className="font-extrabold text-base mb-4">Achievements</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border-2 flex items-start gap-3 ${
                  ach.unlocked
                    ? "border-duo-gold bg-amber-50/50 dark:bg-amber-950/20"
                    : "border-duo-gray dark:border-slate-700 opacity-60"
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    ach.unlocked
                      ? "bg-duo-gold text-amber-950"
                      : "bg-duo-gray dark:bg-slate-700 text-duo-muted"
                  }`}
                >
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-extrabold text-sm">{ach.title}</p>
                  <p className="text-xs text-duo-muted dark:text-slate-300 mt-0.5">
                    {ach.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
