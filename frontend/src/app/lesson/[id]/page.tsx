"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Heart, Sparkles, Timer, Volume2, X } from "lucide-react";
import { api } from "@/lib/api";
import { useLessonStore } from "@/store/lessonStore";
import { useUserStore } from "@/store/userStore";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { useSpeech } from "@/hooks/useSpeech";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button3D } from "@/components/ui/Button3D";
import { Modal } from "@/components/ui/Modal";
import { Mascot } from "@/components/ui/Mascot";
import { Skeleton } from "@/components/ui/Skeleton";
import { MultipleChoice } from "@/components/lesson/MultipleChoice";
import { WordBank } from "@/components/lesson/WordBank";
import { MatchPairs } from "@/components/lesson/MatchPairs";
import { FillBlank } from "@/components/lesson/FillBlank";
import { TypeAnswer } from "@/components/lesson/TypeAnswer";
import { FeedbackBar } from "@/components/lesson/FeedbackBar";
import { LessonComplete } from "@/components/lesson/LessonComplete";

export default function LessonPlayerPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const lessonId = Number(params.id);
  const isLegendary = searchParams.get("mode") === "legendary";

  const user = useUserStore((s) => s.user);
  const fetchMe = useUserStore((s) => s.fetchMe);
  const setHeartsAndGems = useUserStore((s) => s.setHeartsAndGems);
  const pushAchievementToasts = useUserStore((s) => s.pushAchievementToasts);

  const {
    lesson,
    queue,
    currentIndex,
    originalCount,
    mistakes,
    attempts,
    startedAt,
    phase,
    correctSolution,
    completionResult,
    initLesson,
    markCorrect,
    markWrong,
    advanceNext,
    setCompleted,
    reset,
  } = useLessonStore();

  const { playCorrect, playWrong, playComplete } = useSoundEffects();
  const { speak } = useSpeech();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const [shake, setShake] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);

  // Per-exercise local answer state
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [wordIndices, setWordIndices] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [typedText, setTypedText] = useState("");

  const resetInputs = useCallback(() => {
    setSelectedChoice(null);
    setWordIndices([]);
    setMatchedPairs({});
    setTypedText("");
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      await fetchMe();
      const data = await api.getLesson(lessonId);
      if (!cancelled) {
        initLesson(data, isLegendary);
        setLoading(false);
      }
    }
    load().catch(() => router.push("/"));
    return () => {
      cancelled = true;
      reset();
    };
  }, [lessonId, isLegendary, fetchMe, initLesson, reset, router]);

  // Legendary mode countdown timer
  useEffect(() => {
    if (!isLegendary || phase === "completed" || phase === "legendary_failed") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isLegendary, phase]);

  const currentExercise = queue[currentIndex];

  const canCheck = useMemo(() => {
    if (!currentExercise) return false;
    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
        return selectedChoice !== null;
      case "word_bank":
        return wordIndices.length > 0;
      case "match_pairs":
        return (
          Object.keys(matchedPairs).length ===
          (currentExercise.payload.left?.length ?? 0)
        );
      case "type_answer":
        return typedText.trim().length > 0;
    }
  }, [currentExercise, selectedChoice, wordIndices, matchedPairs, typedText]);

  const buildSubmittedAnswer = () => {
    if (!currentExercise) return null;
    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
        return selectedChoice;
      case "word_bank": {
        const tiles = currentExercise.payload.tiles ?? [];
        return wordIndices.map((i) => tiles[i]);
      }
      case "match_pairs":
        return matchedPairs;
      case "type_answer":
        return typedText;
    }
  };

  const handleCheck = useCallback(async () => {
    if (!currentExercise || !canCheck || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.submitAnswer(
        lessonId,
        currentExercise.id,
        buildSubmittedAnswer(),
        isLegendary
      );
      if (user) {
        setHeartsAndGems(res.hearts_remaining, user.gems, user.next_heart_in_seconds);
      }
      if (res.correct) {
        playCorrect();
        markCorrect();
      } else {
        playWrong();
        setShake(true);
        setTimeout(() => setShake(false), 400);
        markWrong(res.correct_answer, res.out_of_hearts);
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    currentExercise,
    canCheck,
    submitting,
    lessonId,
    isLegendary,
    user,
    setHeartsAndGems,
    playCorrect,
    playWrong,
    markCorrect,
    markWrong,
  ]);

  const handleContinue = useCallback(async () => {
    const finished = advanceNext();
    resetInputs();
    if (finished) {
      const timeSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const accuracy =
        attempts > 0 ? Math.max(0, ((attempts - mistakes) / attempts) * 100) : 100;
      const result = await api.completeLesson(
        lessonId,
        accuracy,
        timeSeconds,
        isLegendary
      );
      playComplete();
      await fetchMe();
      if (result.newly_unlocked_achievements.length > 0) {
        pushAchievementToasts(result.newly_unlocked_achievements);
      }
      setCompleted(result);
    }
  }, [
    advanceNext,
    resetInputs,
    startedAt,
    attempts,
    mistakes,
    lessonId,
    isLegendary,
    playComplete,
    fetchMe,
    pushAchievementToasts,
    setCompleted,
  ]);

  // Keyboard shortcuts: Enter to check/continue, 1-4 for choices
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (quitOpen) return;
      if (e.key === "Enter" && !e.shiftKey) {
        if (phase === "active" && canCheck) {
          e.preventDefault();
          handleCheck();
        } else if (phase === "feedback_correct" || phase === "feedback_wrong") {
          e.preventDefault();
          handleContinue();
        }
      }
      if (
        phase === "active" &&
        currentExercise &&
        (currentExercise.type === "multiple_choice" ||
          currentExercise.type === "fill_blank")
      ) {
        const num = Number(e.key);
        const options = currentExercise.payload.options ?? [];
        if (num >= 1 && num <= options.length) {
          setSelectedChoice(options[num - 1]);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quitOpen, phase, canCheck, handleCheck, handleContinue, currentExercise]);

  if (loading || !lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-xl w-full space-y-6">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (phase === "completed" && completionResult) {
    const timeSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const accuracy =
      attempts > 0 ? Math.max(0, ((attempts - mistakes) / attempts) * 100) : 100;
    return (
      <LessonComplete
        result={completionResult}
        accuracy={accuracy}
        timeSeconds={timeSeconds}
        onContinue={() => router.push("/")}
      />
    );
  }

  const progressPct =
    queue.length > 0 ? Math.round((currentIndex / Math.max(originalCount, queue.length)) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24]">
      {/* Top Bar */}
      <header className="max-w-4xl w-full mx-auto px-4 pt-6 pb-3 flex items-center gap-4">
        <button
          onClick={() => setQuitOpen(true)}
          aria-label="Quit lesson"
          className="text-duo-muted hover:text-duo-ink dark:hover:text-white p-1"
        >
          <X className="h-7 w-7" />
        </button>

        <div className="flex-1">
          <ProgressBar
            value={progressPct}
            colorClass={isLegendary ? "bg-duo-purple" : "bg-duo-green"}
            heightClass="h-4"
          />
        </div>

        {isLegendary ? (
          <div className="flex items-center gap-1.5 font-black text-duo-purpleDark shrink-0">
            <Timer className="h-6 w-6" />
            <span>{secondsLeft}s</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 font-black text-duo-red shrink-0">
            <Heart className="h-7 w-7 fill-duo-red" />
            <span className="text-base">{user?.hearts ?? 5}</span>
          </div>
        )}
      </header>

      {/* Exercise Body */}
      <main
        className={`flex-1 max-w-2xl w-full mx-auto px-4 py-8 flex flex-col justify-center ${
          shake ? "animate-shake" : ""
        }`}
      >
        {isLegendary && (
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/50 text-duo-purpleDark text-xs font-black uppercase mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Legendary Mode (No mistakes!)
          </div>
        )}

        {currentExercise && (
          <div>
            <div className="flex items-start gap-3">
              {currentExercise.audio_text && (
                <button
                  type="button"
                  onClick={() => speak(currentExercise.audio_text!)}
                  aria-label="Listen to pronunciation"
                  className="mt-1 p-3 rounded-2xl border-2 border-b-4 border-duo-gray dark:border-slate-700 bg-white dark:bg-[#1B2B32] text-duo-blue hover:bg-sky-50 active:translate-y-[1px]"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              )}
              <h1 className="text-2xl sm:text-3xl font-black text-duo-ink dark:text-white">
                {currentExercise.prompt}
              </h1>
            </div>

            {currentExercise.type === "multiple_choice" && (
              <MultipleChoice
                options={currentExercise.payload.options ?? []}
                selected={selectedChoice}
                disabled={phase !== "active"}
                onSelect={setSelectedChoice}
              />
            )}

            {currentExercise.type === "word_bank" && (
              <WordBank
                tiles={currentExercise.payload.tiles ?? []}
                selectedIndices={wordIndices}
                disabled={phase !== "active"}
                onToggleIndex={(idx) =>
                  setWordIndices((prev) =>
                    prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                  )
                }
              />
            )}

            {currentExercise.type === "match_pairs" && (
              <MatchPairs
                leftItems={currentExercise.payload.left ?? []}
                rightItems={currentExercise.payload.right ?? []}
                matchedPairs={matchedPairs}
                disabled={phase !== "active"}
                onPair={(left, right) =>
                  setMatchedPairs((prev) => ({ ...prev, [left]: right }))
                }
              />
            )}

            {currentExercise.type === "fill_blank" && (
              <FillBlank
                options={currentExercise.payload.options ?? []}
                selected={selectedChoice}
                disabled={phase !== "active"}
                onSelect={setSelectedChoice}
              />
            )}

            {currentExercise.type === "type_answer" && (
              <TypeAnswer
                value={typedText}
                hint={currentExercise.payload.hint}
                disabled={phase !== "active"}
                onChange={setTypedText}
              />
            )}
          </div>
        )}
      </main>

      {/* Bottom Feedback Bar */}
      <FeedbackBar
        phase={phase}
        canCheck={canCheck}
        submitting={submitting}
        correctSolution={correctSolution}
        onCheck={handleCheck}
        onContinue={handleContinue}
      />

      {/* Quit Confirmation Modal */}
      <Modal
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title="Wait, don't go!"
      >
        <p className="text-sm text-duo-muted dark:text-slate-300 mb-5">
          Are you sure you want to quit? You will lose your progress in this lesson.
        </p>
        <div className="flex flex-col gap-2">
          <Button3D variant="secondary" fullWidth onClick={() => setQuitOpen(false)}>
            Keep Learning
          </Button3D>
          <Button3D variant="danger" fullWidth onClick={() => router.push("/")}>
            Quit Lesson
          </Button3D>
        </div>
      </Modal>

      {/* Out of Hearts Modal */}
      <Modal open={phase === "out_of_hearts"} title="You ran out of hearts!">
        <div className="text-center">
          <Mascot mood="sad" size={84} className="mx-auto mb-3" />
          <p className="text-sm text-duo-muted dark:text-slate-300 mb-5">
            Refill your hearts with gems or do a quick practice to keep learning.
          </p>
          <div className="flex flex-col gap-2.5">
            <Button3D
              variant="primary"
              fullWidth
              onClick={async () => {
                const res = await api.practiceForHeart();
                setHeartsAndGems(res.hearts, res.gems, res.next_heart_in_seconds);
                handleContinue();
              }}
            >
              Practice (+1 Heart)
            </Button3D>
            <Button3D
              variant="secondary"
              fullWidth
              disabled={(user?.gems ?? 0) < 350}
              onClick={async () => {
                const res = await api.refillHearts();
                setHeartsAndGems(res.hearts, res.gems, res.next_heart_in_seconds);
                handleContinue();
              }}
            >
              Refill Full (350 Gems)
            </Button3D>
            <Button3D variant="outline" fullWidth onClick={() => router.push("/")}>
              Quit to Home
            </Button3D>
          </div>
        </div>
      </Modal>

      {/* Legendary Failed Modal */}
      <Modal open={phase === "legendary_failed" || (isLegendary && secondsLeft === 0)} title="Legendary Challenge Ended">
        <div className="text-center">
          <Mascot mood="sad" size={84} className="mx-auto mb-3" />
          <p className="text-sm text-duo-muted dark:text-slate-300 mb-5">
            {secondsLeft === 0
              ? "Time ran out! Try again to earn the Legendary crown."
              : `No mistakes allowed in Legendary mode! Correct answer: "${correctSolution}"`}
          </p>
          <Button3D variant="primary" fullWidth onClick={() => router.push("/")}>
            Back to Path
          </Button3D>
        </div>
      </Modal>
    </div>
  );
}
