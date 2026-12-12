export type ExerciseType =
  | "multiple_choice"
  | "word_bank"
  | "match_pairs"
  | "fill_blank"
  | "type_answer";

export interface UserSettings {
  daily_xp_goal: number;
  sound_enabled: boolean;
  dark_mode: boolean;
}

export interface UserMe {
  id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  total_xp: number;
  gems: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  effective_today: string;
  simulated_date_offset_days: number;
  hearts: number;
  max_hearts: number;
  next_heart_in_seconds: number | null;
  daily_xp: number;
  league_name: string;
  settings: UserSettings;
}

export interface DailyActivity {
  activity_date: string;
  xp_earned: number;
}

export interface UserStats {
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  lessons_completed: number;
  daily_activity: DailyActivity[];
}

export type SkillState = "completed" | "available" | "locked";

export interface SkillNodeData {
  id: number;
  unit_id: number;
  order_index: number;
  title: string;
  icon_name: string;
  total_levels: number;
  completed_lessons: number;
  is_unlocked: boolean;
  is_legendary: boolean;
  state: SkillState;
  next_lesson_id: number | null;
}

export interface UnitData {
  id: number;
  order_index: number;
  title: string;
  description: string;
  color_hex: string;
  skills: SkillNodeData[];
}

export interface LearningPath {
  course_id: number;
  course_title: string;
  source_language: string;
  target_language: string;
  units: UnitData[];
}

export interface ExercisePayload {
  options?: string[];
  tiles?: string[];
  left?: string[];
  right?: string[];
  hint?: string;
}

export interface Exercise {
  id: number;
  order_index: number;
  type: ExerciseType;
  prompt: string;
  payload: ExercisePayload;
  audio_text: string | null;
}

export interface LessonDetail {
  id: number;
  skill_id: number;
  skill_title: string;
  unit_color: string;
  order_index: number;
  title: string;
  xp_reward: number;
  exercises: Exercise[];
}

export interface AnswerResponse {
  correct: boolean;
  correct_answer: string;
  hearts_remaining: number;
  out_of_hearts: boolean;
}

export interface UnlockedAchievement {
  key: string;
  title: string;
  description: string;
  icon: string;
}

export interface CompleteResponse {
  xp_earned: number;
  total_xp: number;
  daily_xp: number;
  current_streak: number;
  streak_updated: boolean;
  skill_completed_lessons: number;
  skill_total_levels: number;
  unlocked_next_skill_id: number | null;
  newly_unlocked_achievements: UnlockedAchievement[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  weekly_xp: number;
  is_current_user: boolean;
  zone: "promotion" | "safe" | "demotion";
}

export interface LeaderboardData {
  league_name: string;
  tier_order: number;
  week_start: string;
  entries: LeaderboardEntry[];
}

export interface Achievement {
  id: number;
  key: string;
  title: string;
  description: string;
  icon: string;
  threshold: number;
  unlocked: boolean;
  unlocked_at: string | null;
}

export interface HeartsAction {
  hearts: number;
  max_hearts: number;
  gems: number;
  next_heart_in_seconds: number | null;
}

export interface DevAdvanceDayResponse {
  simulated_date_offset_days: number;
  effective_today: string;
  current_streak: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  gem_reward: number;
}

export interface QuestsResponse {
  effective_today: string;
  quests: Quest[];
}

export interface QuestClaimResponse {
  quest_id: string;
  claimed: boolean;
  gems_awarded: number;
  total_gems: number;
}
