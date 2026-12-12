"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { Button3D } from "@/components/ui/Button3D";
import type { LessonPhase } from "@/store/lessonStore";

interface FeedbackBarProps {
  phase: LessonPhase;
  canCheck: boolean;
  submitting: boolean;
  correctSolution: string;
  onCheck: () => void;
  onContinue: () => void;
}

export function FeedbackBar({
  phase,
  canCheck,
  submitting,
  correctSolution,
  onCheck,
  onContinue,
}: FeedbackBarProps) {
  const isCorrect = phase === "feedback_correct";
  const isWrong = phase === "feedback_wrong";

  return (
    <div
      className={`border-t-2 transition-colors duration-200 ${
        isCorrect
          ? "bg-[#D7FFB8] dark:bg-emerald-950 border-duo-green/40"
          : isWrong
          ? "bg-[#FFDFE0] dark:bg-rose-950 border-duo-red/40"
          : "bg-white dark:bg-[#131F24] border-duo-gray dark:border-slate-800"
      }`}
    >
      <div
        className={`max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 min-h-[108px] ${
          isCorrect || isWrong ? "animate-slide-up" : ""
        }`}
      >
        {isCorrect ? (
          <div className="flex items-center gap-3 text-duo-greenDark dark:text-emerald-300 w-full sm:w-auto">
            <div className="h-12 w-12 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="font-black text-2xl leading-tight">Nicely done!</p>
            </div>
          </div>
        ) : isWrong ? (
          <div className="flex items-start gap-3 text-duo-redDark dark:text-rose-300 w-full sm:w-auto">
            <div className="h-12 w-12 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center shrink-0">
              <XCircle className="h-8 w-8" />
            </div>
            <div>
              <p className="font-black text-xl leading-tight">Correct solution:</p>
              <p className="font-semibold text-sm mt-1">{correctSolution}</p>
            </div>
          </div>
        ) : (
          <div className="hidden sm:block text-xs font-bold text-duo-muted">
            Press Enter to check
          </div>
        )}

        <div className="w-full sm:w-auto sm:min-w-[170px]">
          {isCorrect || isWrong ? (
            <Button3D
              variant={isCorrect ? "primary" : "danger"}
              size="lg"
              fullWidth
              onClick={onContinue}
              className="rounded-2xl"
            >
              Continue
            </Button3D>
          ) : (
            <Button3D
              variant="primary"
              size="lg"
              fullWidth
              disabled={!canCheck || submitting}
              onClick={onCheck}
              className="rounded-2xl"
            >
              {submitting ? "Checking..." : "Check"}
            </Button3D>
          )}
        </div>
      </div>
    </div>
  );
}
