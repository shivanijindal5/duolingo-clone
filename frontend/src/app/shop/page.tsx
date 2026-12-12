"use client";

import { Globe, Mic, Sparkles, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Mascot } from "@/components/ui/Mascot";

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
  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl border-2 border-duo-purple bg-purple-50 dark:bg-purple-950/30 p-6 flex items-center gap-5">
          <Mascot mood="cheering" size={76} className="shrink-0" />
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-duo-purple text-white text-xs font-black uppercase">
              Coming Soon
            </span>
            <h1 className="text-2xl font-black mt-2">Shop &amp; Upcoming Features</h1>
            <p className="text-sm font-bold text-duo-muted dark:text-slate-300 mt-1">
              Hearts can already be refilled with gems from the top bar!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COMING_SOON.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border-2 border-duo-gray dark:border-slate-700 p-5 bg-white dark:bg-[#1B2B32]"
              >
                <Icon className={`h-7 w-7 ${item.color} mb-2`} />
                <h2 className="font-black text-base">{item.title}</h2>
                <p className="text-xs font-semibold text-duo-muted dark:text-slate-300 mt-1">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
