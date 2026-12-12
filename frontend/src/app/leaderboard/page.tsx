"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import type { LeaderboardData } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLeaderboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-amber-100 dark:bg-amber-950/40 text-duo-goldDark">
            <Trophy className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">
              {data ? `${data.league_name} League` : "Leaderboard"}
            </h1>
            <p className="text-sm font-bold text-duo-muted">
              Top 3 promote to the next league. Bottom 2 demote.
            </p>
          </div>
        </div>

        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        )}

        {!loading && data && (
          <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 overflow-hidden bg-white dark:bg-[#1B2B32]">
            {data.entries.map((entry) => {
              const isPromo = entry.zone === "promotion";
              const isDemo = entry.zone === "demotion";
              return (
                <div
                  key={entry.user_id}
                  className={`flex items-center justify-between px-4 py-3.5 border-b last:border-b-0 border-duo-gray dark:border-slate-800 ${
                    entry.is_current_user
                      ? "bg-sky-50 dark:bg-sky-950/40"
                      : isPromo
                      ? "bg-lime-50/40 dark:bg-emerald-950/20"
                      : isDemo
                      ? "bg-rose-50/40 dark:bg-rose-950/20"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 text-center font-black ${
                        isPromo
                          ? "text-duo-greenDark"
                          : isDemo
                          ? "text-duo-red"
                          : "text-duo-muted"
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-duo-blue/20 text-duo-blue flex items-center justify-center font-black text-sm">
                      {entry.display_name[0]}
                    </div>
                    <div>
                      <p className="font-extrabold text-sm">
                        {entry.display_name}{" "}
                        {entry.is_current_user && (
                          <span className="text-xs text-duo-blue">(You)</span>
                        )}
                      </p>
                      <p className="text-xs text-duo-muted">@{entry.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isPromo && <ArrowUp className="h-4 w-4 text-duo-green" />}
                    {isDemo && <ArrowDown className="h-4 w-4 text-duo-red" />}
                    <span className="font-black text-sm">{entry.weekly_xp} XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
