"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/userStore";
import { AppShell } from "@/components/layout/AppShell";
import { Button3D } from "@/components/ui/Button3D";

const GOALS = [10, 20, 30, 50];

export default function SettingsPage() {
  const user = useUserStore((s) => s.user);
  const updateSettings = useUserStore((s) => s.updateSettings);
  const fetchMe = useUserStore((s) => s.fetchMe);
  const pushToast = useUserStore((s) => s.pushToast);
  const [busy, setBusy] = useState(false);

  if (!user) return <AppShell>Loading...</AppShell>;

  const handleReset = async () => {
    setBusy(true);
    try {
      await api.resetDev();
      await fetchMe();
      pushToast("Database reset", "Seeded fresh learner & course data.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-black">Settings</h1>

        {/* Daily Goal */}
        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32]">
          <h2 className="font-extrabold text-base mb-3">Daily XP Goal</h2>
          <div className="grid grid-cols-4 gap-2">
            {GOALS.map((g) => (
              <Button3D
                key={g}
                size="sm"
                variant={user.settings.daily_xp_goal === g ? "primary" : "outline"}
                onClick={() => updateSettings({ daily_xp_goal: g })}
              >
                {g} XP
              </Button3D>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32] space-y-4">
          <h2 className="font-extrabold text-base">Preferences</h2>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-bold text-sm">Sound Effects</span>
            <input
              type="checkbox"
              checked={user.settings.sound_enabled}
              onChange={(e) => updateSettings({ sound_enabled: e.target.checked })}
              className="h-5 w-5 accent-duo-green"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-bold text-sm">Dark Mode</span>
            <input
              type="checkbox"
              checked={user.settings.dark_mode}
              onChange={(e) => updateSettings({ dark_mode: e.target.checked })}
              className="h-5 w-5 accent-duo-green"
            />
          </label>
        </div>

        {/* Dev Tools */}
        <div className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32] space-y-3">
          <h2 className="font-extrabold text-base">Developer Simulation</h2>
          <p className="text-xs text-duo-muted dark:text-slate-300">
            Simulated date: <strong>{user.effective_today}</strong> (offset{" "}
            {user.simulated_date_offset_days} days)
          </p>
          <div className="flex gap-2">
            <Button3D
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await api.advanceDay(1);
                await fetchMe();
                setBusy(false);
              }}
            >
              Advance +1 Day
            </Button3D>
            <Button3D size="sm" variant="danger" disabled={busy} onClick={handleReset}>
              Reset Demo DB
            </Button3D>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
