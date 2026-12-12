import { create } from "zustand";
import type { CompleteResponse, Exercise, LessonDetail } from "@/lib/types";

export type LessonPhase =
  | "active"
  | "feedback_correct"
  | "feedback_wrong"
  | "completed"
  | "out_of_hearts"
  | "legendary_failed";

interface LessonStore {
  lesson: LessonDetail | null;
  queue: Exercise[];
  currentIndex: number;
  originalCount: number;
  mistakes: number;
  attempts: number;
  startedAt: number;
  isLegendary: boolean;
  phase: LessonPhase;
  correctSolution: string;
  completionResult: CompleteResponse | null;
  initLesson: (lesson: LessonDetail, isLegendary: boolean) => void;
  markCorrect: () => void;
  markWrong: (correctSolution: string, outOfHearts: boolean) => void;
  advanceNext: () => boolean; // returns true if queue finished
  setCompleted: (result: CompleteResponse) => void;
  reset: () => void;
}

export const useLessonStore = create<LessonStore>((set, get) => ({
  lesson: null,
  queue: [],
  currentIndex: 0,
  originalCount: 0,
  mistakes: 0,
  attempts: 0,
  startedAt: 0,
  isLegendary: false,
  phase: "active",
  correctSolution: "",
  completionResult: null,

  initLesson: (lesson, isLegendary) =>
    set({
      lesson,
      queue: [...lesson.exercises],
      currentIndex: 0,
      originalCount: lesson.exercises.length,
      mistakes: 0,
      attempts: 0,
      startedAt: Date.now(),
      isLegendary,
      phase: "active",
      correctSolution: "",
      completionResult: null,
    }),

  markCorrect: () =>
    set((s) => ({
      attempts: s.attempts + 1,
      phase: "feedback_correct",
      correctSolution: "",
    })),

  markWrong: (correctSolution, outOfHearts) =>
    set((s) => {
      const currentEx = s.queue[s.currentIndex];
      // Re-queue wrong exercise at the end (Duolingo behavior) unless legendary
      const nextQueue =
        !s.isLegendary && currentEx ? [...s.queue, currentEx] : s.queue;
      return {
        queue: nextQueue,
        mistakes: s.mistakes + 1,
        attempts: s.attempts + 1,
        phase: s.isLegendary
          ? "legendary_failed"
          : outOfHearts
          ? "out_of_hearts"
          : "feedback_wrong",
        correctSolution,
      };
    }),

  advanceNext: () => {
    const { currentIndex, queue } = get();
    const nextIdx = currentIndex + 1;
    if (nextIdx >= queue.length) {
      return true;
    }
    set({ currentIndex: nextIdx, phase: "active", correctSolution: "" });
    return false;
  },

  setCompleted: (result) => set({ phase: "completed", completionResult: result }),

  reset: () =>
    set({
      lesson: null,
      queue: [],
      currentIndex: 0,
      originalCount: 0,
      mistakes: 0,
      attempts: 0,
      phase: "active",
      correctSolution: "",
      completionResult: null,
    }),
}));
