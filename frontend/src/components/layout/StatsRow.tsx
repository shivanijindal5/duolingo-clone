"use client";

import { useState } from "react";
import { Flame, Gem, Heart, Moon, Sun, Volume2, VolumeX, Zap } from "lucide-react";
import { useUserStore } from "@/store/userStore";
import { api } from "@/lib/api";
import { Button3D } from "@/components/ui/Button3D";

export function StatsRow() {
  const user = useUserStore((s) => s.user);
  const fetchMe = useUserStore((s) => s.fetchMe);
  const updateSettings = useUserStore((s) => s.updateSettings);
  const setHeartsAndGems = useUserStore((s) => s.setHeartsAndGems);
  const pushToast = useUserStore((s) => s.pushToast);

  const [openPopover, setOpenPopover] = useState<"streak" | "hearts" | "gems" | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const formatTimer = (seconds: number | null) => {
    if (!seconds) return "Full";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const handleRefill = async () => {
    setBusy(true);
    try {
      const res = await api.refillHearts();
      setHeartsAndGems(res.hearts, res.gems, res.next_heart_in_seconds);
      pushToast("Hearts refilled!", "All 5 hearts restored.");
      setOpenPopover(null);
    } catch (err) {
      pushToast("Cannot refill", err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const handlePracticeHeart = async () => {
    setBusy(true);
    try {
      const res = await api.practiceForHeart();
      setHeartsAndGems(res.hearts, res.gems, res.next_heart_in_seconds);
      pushToast("+1 Heart earned!", "Quick practice complete.");
    } finally {
      setBusy(false);
    }
  };

  const handleAdvanceDay = async () => {
    setBusy(true);
    try {
      const res = await api.advanceDay(1);
      await fetchMe();
      pushToast("Simulated +1 Day", `Effective date: ${res.effective_today}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-1 relative min-w-0">
      <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl border-2 border-duo-gray dark:border-slate-700 font-extrabold text-sm shrink-0">
        <span className="text-lg leading-none" role="img" aria-label="Spanish">
          🇪🇸
        </span>
      </div>

      <div className="flex items-center gap-0.5 min-w-0">
        <button
          onClick={() => setOpenPopover(openPopover === "streak" ? null : "streak")}
          className="flex items-center gap-1 px-1.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-extrabold text-amber-500"
        >
          <Flame className="h-5 w-5 fill-amber-500" />
          <span className="text-sm">{user.current_streak}</span>
        </button>

        <div
          className="flex items-center gap-1 px-1.5 py-1.5 rounded-xl font-extrabold text-duo-blue"
          title="Total XP"
        >
          <Zap className="h-5 w-5 fill-duo-blue" />
          <span className="text-sm">{user.total_xp}</span>
        </div>

        <button
          onClick={() => setOpenPopover(openPopover === "gems" ? null : "gems")}
          className="flex items-center gap-1 px-1.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-extrabold text-duo-blue"
        >
          <Gem className="h-5 w-5 fill-duo-blue" />
          <span className="text-sm">{user.gems}</span>
        </button>

        <button
          onClick={() => setOpenPopover(openPopover === "hearts" ? null : "hearts")}
          className="flex items-center gap-1 px-1.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-extrabold text-duo-red"
        >
          <Heart className="h-5 w-5 fill-duo-red" />
          <span className="text-sm">{user.hearts}</span>
        </button>

        <button
          onClick={() => updateSettings({ sound_enabled: !user.settings.sound_enabled })}
          aria-label="Toggle sound"
          className="p-1.5 rounded-xl text-duo-muted hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {user.settings.sound_enabled ? (
            <Volume2 className="h-5 w-5" />
          ) : (
            <VolumeX className="h-5 w-5" />
          )}
        </button>

        <button
          onClick={() => updateSettings({ dark_mode: !user.settings.dark_mode })}
          aria-label="Toggle dark mode"
          className="p-1.5 rounded-xl text-duo-muted hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {user.settings.dark_mode ? (
            <Sun className="h-5 w-5 text-duo-gold" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>
      </div>

      {openPopover === "streak" && (
        <div className="absolute right-0 top-12 w-72 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] p-4 shadow-xl z-50">
          <p className="font-extrabold text-base mb-1">{user.current_streak} Day Streak</p>
          <p className="text-xs text-duo-muted dark:text-slate-300 mb-3">
            Effective date: <span className="font-bold">{user.effective_today}</span> (offset:{" "}
            {user.simulated_date_offset_days}d). Longest: {user.longest_streak}d.
          </p>
          <Button3D size="sm" variant="secondary" fullWidth disabled={busy} onClick={handleAdvanceDay}>
            Simulate +1 Day (Dev)
          </Button3D>
        </div>
      )}

      {openPopover === "hearts" && (
        <div className="absolute right-0 top-12 w-72 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] p-4 shadow-xl z-50">
          <p className="font-extrabold text-base mb-1">
            Hearts: {user.hearts} / {user.max_hearts}
          </p>
          <p className="text-xs text-duo-muted dark:text-slate-300 mb-3">
            {user.hearts >= user.max_hearts
              ? "You have full hearts!"
              : `Next heart in: ${formatTimer(user.next_heart_in_seconds)}`}
          </p>
          <div className="flex flex-col gap-2">
            <Button3D
              size="sm"
              variant="primary"
              fullWidth
              disabled={busy || user.hearts >= user.max_hearts}
              onClick={handlePracticeHeart}
            >
              Practice (+1 Heart)
            </Button3D>
            <Button3D
              size="sm"
              variant="secondary"
              fullWidth
              disabled={busy || user.hearts >= user.max_hearts || user.gems < 350}
              onClick={handleRefill}
            >
              Refill Full (350 Gems)
            </Button3D>
          </div>
        </div>
      )}

      {openPopover === "gems" && (
        <div className="absolute right-0 top-12 w-64 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] p-4 shadow-xl z-50">
          <p className="font-extrabold text-base mb-1">{user.gems} Gems</p>
          <p className="text-xs text-duo-muted dark:text-slate-300">
            Earn gems by completing lessons and streaks. Use them to refill hearts!
          </p>
        </div>
      )}
    </div>
  );
}
