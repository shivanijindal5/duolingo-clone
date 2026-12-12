import type {
  Achievement,
  AnswerResponse,
  CompleteResponse,
  DevAdvanceDayResponse,
  HeartsAction,
  LeaderboardData,
  LearningPath,
  LessonDetail,
  QuestClaimResponse,
  QuestsResponse,
  UserMe,
  UserSettings,
  UserStats,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
    ...init,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export const api = {
  getMe: () => request<UserMe>("/me"),
  getMyStats: () => request<UserStats>("/me/stats"),
  getPath: () => request<LearningPath>("/path"),
  getLesson: (id: number) => request<LessonDetail>(`/lessons/${id}`),
  startLesson: (id: number) =>
    request<{ lesson_id: number; hearts: number }>(`/lessons/${id}/start`, {
      method: "POST",
    }),
  submitAnswer: (
    lessonId: number,
    exerciseId: number,
    answer: unknown,
    isLegendary = false
  ) =>
    request<AnswerResponse>(`/lessons/${lessonId}/answer`, {
      method: "POST",
      body: JSON.stringify({
        exercise_id: exerciseId,
        answer,
        is_legendary: isLegendary,
      }),
    }),
  completeLesson: (
    lessonId: number,
    accuracy: number,
    timeSeconds: number,
    isLegendary = false
  ) =>
    request<CompleteResponse>(`/lessons/${lessonId}/complete`, {
      method: "POST",
      body: JSON.stringify({
        accuracy,
        time_seconds: timeSeconds,
        is_legendary: isLegendary,
      }),
    }),
  refillHearts: () =>
    request<HeartsAction>("/hearts/refill", { method: "POST" }),
  practiceForHeart: () =>
    request<HeartsAction>("/hearts/practice", { method: "POST" }),
  getLeaderboard: () => request<LeaderboardData>("/leaderboard"),
  getAchievements: () => request<Achievement[]>("/achievements"),
  getQuests: () => request<QuestsResponse>("/quests"),
  claimQuest: (questId: string) =>
    request<QuestClaimResponse>(`/quests/${questId}/claim`, { method: "POST" }),
  updateSettings: (patch: Partial<UserSettings>) =>
    request<UserSettings>("/settings", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  advanceDay: (days = 1) =>
    request<DevAdvanceDayResponse>("/dev/advance-day", {
      method: "POST",
      body: JSON.stringify({ days }),
    }),
  resetDev: () => request<{ status: string }>("/dev/reset", { method: "POST" }),
};
