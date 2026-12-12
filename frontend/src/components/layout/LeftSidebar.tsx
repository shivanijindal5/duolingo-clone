"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Trophy,
  Target,
  ShoppingBag,
  User,
  Settings,
  MoreHorizontal,
} from "lucide-react";
import { useState } from "react";
import { Mascot } from "@/components/ui/Mascot";

const NAV_ITEMS = [
  { href: "/", label: "Learn", icon: Home, color: "text-duo-green" },
  { href: "/leaderboard", label: "Leaderboards", icon: Trophy, color: "text-duo-goldDark" },
  { href: "/quests", label: "Quests", icon: Target, color: "text-duo-blue" },
  { href: "/shop", label: "Shop", icon: ShoppingBag, color: "text-duo-red" },
  { href: "/profile", label: "Profile", icon: User, color: "text-duo-purpleDark" },
];

export function LeftSidebar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <aside className="hidden md:flex flex-col justify-between w-20 xl:w-64 shrink-0 border-r-2 border-duo-gray dark:border-slate-800 bg-white dark:bg-[#131F24] px-3 py-6 sticky top-0 h-screen">
      <div>
        <Link href="/" className="flex items-center gap-3 px-3 mb-8">
          <Mascot size={40} />
          <span className="hidden xl:inline text-2xl font-black tracking-tight text-duo-green">
            duolingual
          </span>
        </Link>

        <nav className="flex flex-col gap-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center xl:justify-start gap-4 px-3 py-3 rounded-2xl border-2 font-extrabold text-[13px] uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-sky-100/80 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-duo-blue"
                    : "border-transparent text-duo-muted dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                }`}
              >
                <Icon className={`h-7 w-7 shrink-0 ${active ? "text-duo-blue" : item.color}`} />
                <span className="hidden xl:inline">{item.label}</span>
              </Link>
            );
          })}

          <div className="relative">
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className="w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-3 rounded-2xl border-2 border-transparent font-extrabold text-[13px] uppercase tracking-wider text-duo-muted dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              <MoreHorizontal className="h-7 w-7 shrink-0 text-duo-purpleDark" />
              <span className="hidden xl:inline">More</span>
            </button>

            {moreOpen && (
              <div className="absolute left-0 xl:left-4 bottom-full mb-2 w-52 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] p-2 shadow-xl z-40">
                <Link
                  href="/settings"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm"
                >
                  <Settings className="h-4 w-4 text-duo-muted" />
                  Settings
                </Link>
                <Link
                  href="/shop?tab=languages"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm"
                >
                  <span className="text-base">🌐</span>
                  Languages (Soon)
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>

      <Link
        href="/settings"
        className="flex items-center justify-center xl:justify-start gap-4 px-3 py-3 rounded-2xl text-duo-muted dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-bold text-sm"
      >
        <Settings className="h-6 w-6 shrink-0" />
        <span className="hidden xl:inline">Settings</span>
      </Link>
    </aside>
  );
}
