"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Flame, Gem, Target, Trophy } from "lucide-react";
import { useUserStore } from "@/store/userStore";
import { api } from "@/lib/api";
import type { LeaderboardData, Quest } from "@/lib/types";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button3D } from "@/components/ui/Button3D";
import { StatsRow } from "./StatsRow";

export function RightSidebar() {
  const user = useUserStore((s) => s.user);
  const fetchMe = useUserStore((s) => s.fetchMe);
  const pushToast = useUserStore((s) => s.pushToast);
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [advancing, setAdvancing] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  useEffect(() => {
    api.getLeaderboard().then(setLeaderboard).catch(() => null);
  }, [user?.total_xp]);

  useEffect(() => {
    api
      .getQuests()
      .then((r) => setQuests(r.quests))
      .catch(() => setQuests([]));
  }, [user?.daily_xp, user?.current_streak, user?.last_activity_date, user?.gems]);

  if (!user) return null;

  const goalPct = Math.min(100, Math.round((user.daily_xp / user.settings.daily_xp_goal) * 100));

  const handleAdvanceDay = async () => {
    setAdvancing(true);
    try {
      const res = await api.advanceDay(1);
      await fetchMe();
      pushToast("Date simulated (+1 day)", `Now on ${res.effective_today}`);
    } finally {
      setAdvancing(false);
    }
  };

  const handleClaim = async (quest: Quest) => {
    setClaimingId(quest.id);
    try {
      const res = await api.claimQuest(quest.id);
      setQuests((prev) => prev.map((q) => (q.id === quest.id ? { ...q, claimed: true } : q)));
      await fetchMe();
      if (res.gems_awarded > 0) pushToast("Quest claimed!", `+${res.gems_awarded} gems`);
    } catch (err) {
      pushToast("Could not claim", err instanceof Error ? err.message : "Error");
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <aside className="hidden lg:flex flex-col gap-5 w-80 min-w-0 shrink-0 py-6 pr-4">
      <StatsRow />

      <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Target className="h-5 w-5 text-duo-green" />
            Daily Goal
          </h3>
          <Link href="/settings" className="text-xs font-extrabold uppercase text-duo-blue">
            Edit
          </Link>
        </div>
        <ProgressBar value={goalPct} colorClass="bg-duo-gold" heightClass="h-3.5" />
        <p className="text-xs font-bold text-duo-muted dark:text-slate-300 mt-2">
          {user.daily_xp} / {user.settings.daily_xp_goal} XP earned today
        </p>
      </div>

      <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-duo-purpleDark dark:text-purple-300">
              Try Super for free
            </h3>
            <p className="text-xs text-duo-muted dark:text-slate-300 mt-1">
              No ads, personalized practice, and unlimited hearts.
            </p>
            <button
              onClick={() => pushToast("Super Duolingo", "Coming soon")}
              className="mt-3 text-xs font-extrabold uppercase tracking-wide text-duo-blue hover:underline"
            >
              Try 2 weeks free
            </button>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white font-black text-xl shrink-0">
            ★
          </div>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Trophy className="h-5 w-5 text-duo-goldDark" />
            {leaderboard?.league_name ?? user.league_name} League
          </h3>
          <Link href="/leaderboard" className="text-xs font-extrabold uppercase text-duo-blue">
            View all
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {(leaderboard?.entries.slice(0, 3) ?? []).map((entry) => (
            <div
              key={entry.user_id}
              className={`flex items-center justify-between text-sm px-2.5 py-1.5 rounded-xl ${
                entry.is_current_user
                  ? "bg-sky-50 dark:bg-sky-950/50 font-extrabold text-duo-blue"
                  : "font-bold"
              }`}
            >
              <span className="truncate">
                #{entry.rank} {entry.display_name}
              </span>
              <span className="text-duo-muted dark:text-slate-300">{entry.weekly_xp} XP</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
        <div className="flex items-center gap-2 mb-1">
          <Flame className="h-5 w-5 text-amber-500 fill-amber-500" />
          <h3 className="font-extrabold text-base">{user.current_streak} Day Streak</h3>
        </div>
        <p className="text-xs text-duo-muted dark:text-slate-300 mb-3 flex items-center gap-1.5">
          <CalendarClock className="h-3.5 w-3.5" />
          Sim Date: {user.effective_today}
        </p>
        <Button3D
          size="sm"
          variant="outline"
          fullWidth
          disabled={advancing}
          onClick={handleAdvanceDay}
        >
          Simulate Next Day
        </Button3D>
      </div>

      <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-4 bg-white dark:bg-[#1B2B32]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-base">Daily Quests</h3>
          <Link href="/quests" className="text-xs font-extrabold uppercase text-duo-blue">
            See all
          </Link>
        </div>
        <div className="space-y-3">
          {quests.slice(0, 2).map((quest) => {
            const pct = Math.min(100, (quest.progress / Math.max(1, quest.target)) * 100);
            return (
              <div key={quest.id}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-xs font-extrabold truncate">{quest.title}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-duo-blue shrink-0">
                    <Gem className="h-3 w-3 fill-duo-blue" />
                    {quest.gem_reward}
                  </span>
                </div>
                <ProgressBar
                  value={pct}
                  colorClass={quest.completed ? "bg-duo-green" : "bg-duo-gold"}
                  heightClass="h-2.5"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-duo-muted dark:text-slate-300">
                    {Math.min(quest.progress, quest.target)}/{quest.target}
                  </span>
                  {quest.claimed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-duo-greenDark dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Claimed
                    </span>
                  ) : quest.completed ? (
                    <button
                      onClick={() => handleClaim(quest)}
                      disabled={claimingId === quest.id}
                      className="text-[11px] font-extrabold uppercase text-duo-blue hover:underline disabled:opacity-50"
                    >
                      {claimingId === quest.id ? "..." : "Claim"}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
          {quests.length === 0 && (
            <p className="text-xs text-duo-muted dark:text-slate-300">No quests loaded yet.</p>
          )}
        </div>
      </div>
    </aside>
  );
}
