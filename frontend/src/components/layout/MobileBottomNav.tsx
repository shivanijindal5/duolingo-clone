"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Target, ShoppingBag, User } from "lucide-react";

const TABS = [
  { href: "/", label: "Learn", icon: Home },
  { href: "/leaderboard", label: "Ranks", icon: Trophy },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t-2 border-duo-gray dark:border-slate-800 bg-white dark:bg-[#131F24] py-2 px-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
              active ? "text-duo-blue" : "text-duo-muted dark:text-slate-400"
            }`}
          >
            <Icon className="h-6 w-6" />
            <span className="text-[11px] font-extrabold">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
