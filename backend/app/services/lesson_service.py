import json
import re
from typing import Any
from sqlalchemy.orm import Session

from app.models.course import Exercise, ExerciseType, Lesson
from app.models.gamification import Achievement, UserAchievement
from app.models.user import User
from app.repositories import course_repo, gamification_repo
from app.services.streak_service import get_effective_today, record_activity_streak


def _normalize_text(value: str) -> str:
    cleaned = value.strip().lower()
    cleaned = re.sub(r"[.!?,¡¿\"']", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned


def grade_exercise(exercise: Exercise, submitted: Any) -> bool:
    if exercise.type == ExerciseType.MATCH_PAIRS:
        expected_pairs: dict[str, str] = json.loads(exercise.correct_answer)
        if not isinstance(submitted, dict):
            return False
        normalized_expected = {_normalize_text(k): _normalize_text(v) for k, v in expected_pairs.items()}
        normalized_submitted = {_normalize_text(str(k)): _normalize_text(str(v)) for k, v in submitted.items()}
        return normalized_expected == normalized_submitted

    if exercise.type == ExerciseType.WORD_BANK:
        if isinstance(submitted, list):
            joined = " ".join(str(token) for token in submitted)
        else:
            joined = str(submitted)
        return _normalize_text(joined) == _normalize_text(exercise.correct_answer)

    return _normalize_text(str(submitted)) == _normalize_text(exercise.correct_answer)


def _check_and_award_achievements(
    db: Session, user: User, accuracy: float, is_legendary: bool
) -> list[Achievement]:
    all_achievements = gamification_repo.get_all_achievements(db)
    existing = gamification_repo.get_user_achievements_map(db, user.id)
    completions_count = gamification_repo.count_lesson_completions(db, user.id)
    newly_unlocked: list[Achievement] = []

    for ach in all_achievements:
        if ach.id in existing:
            continue
        unlocked = False
        if ach.key == "first_lesson" and completions_count >= 1:
            unlocked = True
        elif ach.key == "perfect_lesson" and accuracy >= 100.0:
            unlocked = True
        elif ach.key == "wildfire_3" and user.current_streak >= ach.threshold:
            unlocked = True
        elif ach.key == "sage_500" and user.total_xp >= ach.threshold:
            unlocked = True
        elif ach.key == "legendary_1" and is_legendary:
            unlocked = True

        if unlocked:
            db.add(UserAchievement(user_id=user.id, achievement_id=ach.id))
            newly_unlocked.append(ach)

    db.flush()
    return newly_unlocked


def complete_lesson(
    db: Session,
    user: User,
    lesson: Lesson,
    accuracy: float,
    time_seconds: int,
    is_legendary: bool,
) -> dict[str, Any]:
    today = get_effective_today(user)
    base_xp = lesson.xp_reward
    bonus_xp = (15 if is_legendary else 0) + (5 if accuracy >= 100.0 else 0)
    xp_earned = base_xp + bonus_xp

    user.total_xp += xp_earned
    user.gems += 10 if is_legendary else 5

    gamification_repo.record_lesson_completion(
        db, user.id, lesson.id, xp_earned, accuracy, time_seconds, is_legendary
    )
    gamification_repo.record_xp_event(
        db, user.id, xp_earned, "legendary" if is_legendary else "lesson"
    )
    daily = gamification_repo.add_daily_xp(db, user.id, today, xp_earned)

    membership = gamification_repo.get_current_league_membership(db, user.id)
    if membership is not None:
        membership.weekly_xp += xp_earned

    streak_updated = record_activity_streak(user, today)

    skill = lesson.skill
    skill_progress = gamification_repo.get_or_create_skill_progress(
        db, user.id, skill.id, is_unlocked=True
    )
    skill_progress.is_unlocked = True
    if is_legendary:
        skill_progress.is_legendary = True
    if skill_progress.completed_lessons < skill.total_levels:
        skill_progress.completed_lessons += 1

    unlocked_next_skill_id: int | None = None
    if skill_progress.completed_lessons >= skill.total_levels:
        ordered_skills = course_repo.get_ordered_skills_for_course(db, skill.unit.course_id)
        for idx, s in enumerate(ordered_skills):
            if s.id == skill.id and idx + 1 < len(ordered_skills):
                next_skill = ordered_skills[idx + 1]
                next_progress = gamification_repo.get_or_create_skill_progress(
                    db, user.id, next_skill.id, is_unlocked=True
                )
                if not next_progress.is_unlocked:
                    next_progress.is_unlocked = True
                unlocked_next_skill_id = next_skill.id
                break

    newly_unlocked = _check_and_award_achievements(db, user, accuracy, is_legendary)
    db.commit()

    return {
        "xp_earned": xp_earned,
        "total_xp": user.total_xp,
        "daily_xp": daily.xp_earned,
        "current_streak": user.current_streak,
        "streak_updated": streak_updated,
        "skill_completed_lessons": skill_progress.completed_lessons,
        "skill_total_levels": skill.total_levels,
        "unlocked_next_skill_id": unlocked_next_skill_id,
        "newly_unlocked_achievements": [
            {
                "key": a.key,
                "title": a.title,
                "description": a.description,
                "icon": a.icon,
            }
            for a in newly_unlocked
        ],
    }
