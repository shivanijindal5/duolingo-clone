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
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });
  }, []);

  const mins = Math.floor(timeSeconds / 60);
  const secs = timeSeconds % 60;
  const formattedTime = mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${secs}s`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24]">
      <div className="max-w-2xl w-full text-center flex flex-col items-center">
        <Mascot mood="cheering" size={140} className="mx-auto mb-4 animate-bounce-subtle" />
        <h1 className="text-4xl sm:text-5xl font-black text-duo-goldDark mb-2">
          Lesson Complete!
        </h1>
        <p className="text-duo-muted dark:text-slate-300 font-bold mb-10">
          You are making awesome progress in Spanish.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 w-full">
          <div className="rounded-2xl border-2 border-duo-gold overflow-hidden bg-white dark:bg-[#1B2B32]">
            <div className="bg-duo-gold text-amber-950 text-xs font-black uppercase tracking-widest py-1.5">
              Total XP
            </div>
            <div className="flex items-center justify-center gap-2 text-duo-goldDark font-black text-2xl py-5">
              <Zap className="h-6 w-6 fill-duo-gold" />
              <span>{result.xp_earned}</span>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-duo-green overflow-hidden bg-white dark:bg-[#1B2B32]">
            <div className="bg-duo-green text-white text-xs font-black uppercase tracking-widest py-1.5">
              Speed
            </div>
            <div className="flex items-center justify-center gap-2 text-duo-greenDark dark:text-duo-green font-black text-2xl py-5">
              <Clock className="h-6 w-6" />
              <span>{formattedTime}</span>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-duo-blue overflow-hidden bg-white dark:bg-[#1B2B32]">
            <div className="bg-duo-blue text-white text-xs font-black uppercase tracking-widest py-1.5">
              Accuracy
            </div>
            <div className="flex items-center justify-center gap-2 text-duo-blueDark dark:text-duo-blue font-black text-2xl py-5">
              <Target className="h-6 w-6" />
              <span>{Math.round(accuracy)}%</span>
            </div>
          </div>
        </div>

        {result.streak_updated && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/30 p-4 mb-8 flex items-center justify-center gap-3 w-full">
            <Flame className="h-7 w-7 text-amber-500 fill-amber-500" />
            <span className="font-black text-amber-600 dark:text-amber-300">
              {result.current_streak} Day Streak Extended!
            </span>
          </div>
        )}

        <div className="w-full max-w-sm">
          <Button3D variant="primary" size="lg" fullWidth onClick={onContinue}>
            Continue
          </Button3D>
        </div>
      </div>
    </div>
  );
}
