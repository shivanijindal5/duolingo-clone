from typing import Any
from pydantic import BaseModel, Field

from app.models.course import ExerciseType


class SkillOut(BaseModel):
    id: int
    unit_id: int
    order_index: int
    title: str
    icon_name: str
    total_levels: int
    completed_lessons: int
    is_unlocked: bool
    is_legendary: bool
    state: str  # "completed" | "available" | "locked"
    next_lesson_id: int | None


class UnitOut(BaseModel):
    id: int
    order_index: int
    title: str
    description: str
    color_hex: str
    skills: list[SkillOut]


class PathOut(BaseModel):
    course_id: int
    course_title: str
    source_language: str
    target_language: str
    units: list[UnitOut]


class ExerciseOut(BaseModel):
    id: int
    order_index: int
    type: ExerciseType
    prompt: str
    payload: dict[str, Any]
    audio_text: str | None


class LessonOut(BaseModel):
    id: int
    skill_id: int
    skill_title: str
    unit_color: str
    order_index: int
    title: str
    xp_reward: int
    exercises: list[ExerciseOut]


class AnswerIn(BaseModel):
    exercise_id: int
    answer: Any
    is_legendary: bool = False


class AnswerOut(BaseModel):
    correct: bool
    correct_answer: str
    hearts_remaining: int
    out_of_hearts: bool


class CompleteIn(BaseModel):
    accuracy: float = Field(ge=0.0, le=100.0)
    time_seconds: int = Field(ge=0)
    is_legendary: bool = False


class UnlockedAchievementOut(BaseModel):
    key: str
    title: str
    description: str
    icon: str


class CompleteOut(BaseModel):
    xp_earned: int
    total_xp: int
    daily_xp: int
    current_streak: int
    streak_updated: bool
    skill_completed_lessons: int
    skill_total_levels: int
    unlocked_next_skill_id: int | None
    newly_unlocked_achievements: list[UnlockedAchievementOut]
