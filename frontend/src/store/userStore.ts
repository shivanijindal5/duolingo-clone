import { create } from "zustand";
import { api } from "@/lib/api";
import type { UnlockedAchievement, UserMe, UserSettings } from "@/lib/types";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
}

interface UserStore {
  user: UserMe | null;
  loading: boolean;
  error: string | null;
  toasts: ToastItem[];
  fetchMe: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  setHeartsAndGems: (hearts: number, gems: number, nextIn: number | null) => void;
  pushAchievementToasts: (achievements: UnlockedAchievement[]) => void;
  pushToast: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  toasts: [],

  fetchMe: async () => {
    set({ loading: true, error: null });
    try {
      const user = await api.getMe();
      set({ user, loading: false });
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", user.settings.dark_mode);
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to load user",
        loading: false,
      });
    }
  },

  updateSettings: async (patch) => {
    const prev = get().user;
    if (!prev) return;
    const optimistic: UserMe = {
      ...prev,
      settings: { ...prev.settings, ...patch },
    };
    set({ user: optimistic });
    if (typeof document !== "undefined" && patch.dark_mode !== undefined) {
      document.documentElement.classList.toggle("dark", patch.dark_mode);
    }
    try {
      const updated = await api.updateSettings(patch);
      set({ user: { ...optimistic, settings: updated } });
    } catch {
      set({ user: prev });
    }
  },

  setHeartsAndGems: (hearts, gems, nextIn) => {
    const prev = get().user;
    if (!prev) return;
    set({
      user: {
        ...prev,
        hearts,
        gems,
        next_heart_in_seconds: nextIn,
      },
    });
  },

  pushAchievementToasts: (achievements) => {
    for (const ach of achievements) {
      get().pushToast(`Badge Unlocked: ${ach.title}`, ach.description);
    }
  },

  pushToast: (title, description) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts, { id, title, description }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4500);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));
