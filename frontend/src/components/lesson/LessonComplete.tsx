"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { Clock, Flame, Target, Zap } from "lucide-react";
import type { CompleteResponse } from "@/lib/types";
import { Mascot } from "@/components/ui/Mascot";
import { Button3D } from "@/components/ui/Button3D";

interface Props {
  result: CompleteResponse;
  accuracy: number;
  timeSeconds: number;
  onContinue: () => void;
}

export function LessonComplete({
  result,
  accuracy,
  timeSeconds,
  onContinue,
}: Props) {
  useEffect(() => {
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
    });
  }, []);

  const mins = Math.floor(timeSeconds / 60);
  const secs = timeSeconds % 60;
  const formattedTime = mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${secs}s`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24]">
      <div className="max-w-md w-full text-center">
        <Mascot mood="cheering" size={120} className="mx-auto mb-4 animate-bounce-subtle" />
        <h1 className="text-3xl font-black text-duo-goldDark mb-2">
          Lesson Complete!
        </h1>
        <p className="text-duo-muted dark:text-slate-300 font-bold mb-6">
          You are making awesome progress in Spanish.
        </p>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="rounded-2xl border-2 border-duo-gold bg-amber-50 dark:bg-amber-950/30 p-3">
            <div className="flex items-center justify-center gap-1 text-duo-goldDark font-black text-lg">
              <Zap className="h-5 w-5 fill-duo-gold" />
              +{result.xp_earned}
            </div>
            <p className="text-[11px] font-extrabold uppercase text-duo-muted mt-1">
              Total XP
            </p>
          </div>

          <div className="rounded-2xl border-2 border-duo-green bg-lime-50 dark:bg-lime-950/30 p-3">
            <div className="flex items-center justify-center gap-1 text-duo-greenDark font-black text-lg">
              <Target className="h-5 w-5" />
              {Math.round(accuracy)}%
            </div>
            <p className="text-[11px] font-extrabold uppercase text-duo-muted mt-1">
              Accuracy
            </p>
          </div>

          <div className="rounded-2xl border-2 border-duo-blue bg-sky-50 dark:bg-sky-950/30 p-3">
            <div className="flex items-center justify-center gap-1 text-duo-blueDark font-black text-lg">
              <Clock className="h-5 w-5" />
              {formattedTime}
            </div>
            <p className="text-[11px] font-extrabold uppercase text-duo-muted mt-1">
              Time
            </p>
          </div>
        </div>

        {result.streak_updated && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/30 p-4 mb-6 flex items-center justify-center gap-3">
            <Flame className="h-7 w-7 text-amber-500 fill-amber-500" />
            <span className="font-black text-amber-600 dark:text-amber-300">
              {result.current_streak} Day Streak Extended!
            </span>
          </div>
        )}

        <Button3D variant="primary" size="lg" fullWidth onClick={onContinue}>
          Continue
        </Button3D>
      </div>
    </div>
  );
}
