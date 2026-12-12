"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Crown,
  Lock,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import type { SkillNodeData } from "@/lib/types";
import { Button3D } from "@/components/ui/Button3D";

const ZIGZAG_OFFSETS = [
  "translate-x-0",
  "-translate-x-10 sm:-translate-x-14",
  "translate-x-0",
  "translate-x-10 sm:translate-x-14",
];

export function SkillNode({
  skill,
  index,
  unitColor,
}: {
  skill: SkillNodeData;
  index: number;
  unitColor: string;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const offsetClass = ZIGZAG_OFFSETS[index % ZIGZAG_OFFSETS.length];
  const progressRatio = Math.min(1, skill.completed_lessons / Math.max(1, skill.total_levels));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const isCompleted = skill.state === "completed";
  const isAvailable = skill.state === "available";
  const isLocked = skill.state === "locked";

  const handlePrimaryClick = () => {
    if (isLocked || !skill.next_lesson_id) return;
    setMenuOpen((v) => !v);
  };

  return (
    <div className={`relative flex flex-col items-center my-5 ${offsetClass}`}>
      {/* Bouncing START bubble for the active available skill */}
      {isAvailable && (
        <div className="mb-2 animate-bounce-subtle">
          <div className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#1B2B32] border-2 border-duo-gray dark:border-slate-600 shadow-sm text-xs font-black uppercase tracking-wider text-duo-green">
            Start
          </div>
          <div className="w-3 h-3 bg-white dark:bg-[#1B2B32] border-r-2 border-b-2 border-duo-gray dark:border-slate-600 rotate-45 mx-auto -mt-1.5" />
        </div>
      )}

      {/* Node + Progress Ring */}
      <div className="relative flex items-center justify-center">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className="text-duo-gray dark:text-slate-700"
          />
          {progressRatio > 0 && (
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke={isCompleted ? "#FFC800" : unitColor}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          )}
        </svg>

        <button
          onClick={handlePrimaryClick}
          disabled={isLocked}
          aria-label={skill.title}
          className={`absolute w-[68px] h-[68px] rounded-full flex items-center justify-center border-b-4 transition-transform ${
            isLocked
              ? "bg-duo-gray dark:bg-slate-700 border-duo-grayDark dark:border-slate-800 text-duo-grayDark cursor-not-allowed"
              : isCompleted
              ? "bg-duo-gold border-duo-goldDark text-amber-950 active:translate-y-[2px] active:border-b-2 cursor-pointer"
              : "text-white border-black/25 active:translate-y-[2px] active:border-b-2 cursor-pointer"
          }`}
          style={isAvailable ? { backgroundColor: unitColor } : undefined}
        >
          {isLocked ? (
            <Lock className="h-7 w-7" />
          ) : skill.is_legendary ? (
            <Trophy className="h-7 w-7" />
          ) : isCompleted ? (
            <Check className="h-8 w-8 stroke-[3]" />
          ) : (
            <Star className="h-7 w-7 fill-white" />
          )}
        </button>

        {/* Crown / level badge */}
        {!isLocked && (
          <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5 bg-white dark:bg-[#1B2B32] border-2 border-duo-gray dark:border-slate-700 rounded-full px-2 py-0.5 text-[11px] font-black shadow-sm">
            <Crown className="h-3.5 w-3.5 text-duo-gold fill-duo-gold" />
            <span>
              {skill.completed_lessons}/{skill.total_levels}
            </span>
          </div>
        )}
      </div>

      <p className="mt-2 text-sm font-extrabold text-duo-ink dark:text-slate-100 text-center">
        {skill.title}
      </p>

      {/* Lesson launch popover */}
      {menuOpen && skill.next_lesson_id && (
        <div className="mt-2 w-64 rounded-2xl border-2 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] p-4 shadow-xl z-20 text-center">
          <p className="font-extrabold text-base">{skill.title}</p>
          <p className="text-xs text-duo-muted dark:text-slate-300 mt-0.5 mb-3">
            Level {skill.completed_lessons} of {skill.total_levels}
          </p>
          <div className="flex flex-col gap-2">
            <Button3D
              size="sm"
              variant={isCompleted ? "gold" : "primary"}
              fullWidth
              onClick={() => router.push(`/lesson/${skill.next_lesson_id}`)}
            >
              {isCompleted ? "Practice (+15 XP)" : `Start Lesson ${skill.completed_lessons + 1}`}
            </Button3D>
            {isCompleted && (
              <Button3D
                size="sm"
                variant="secondary"
                fullWidth
                onClick={() =>
                  router.push(`/lesson/${skill.next_lesson_id}?mode=legendary`)
                }
              >
                <Sparkles className="h-4 w-4" />
                Legendary (+30 XP)
              </Button3D>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
