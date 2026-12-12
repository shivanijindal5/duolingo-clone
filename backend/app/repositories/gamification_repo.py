from datetime import date
from sqlalchemy.orm import Session, joinedload

from app.models.gamification import (
    Achievement,
    DailyActivity,
    League,
    LeagueMembership,
    UserAchievement,
    UserLessonCompletion,
    UserSkillProgress,
    XpEvent,
)


def get_skill_progress_map(db: Session, user_id: int) -> dict[int, UserSkillProgress]:
    rows = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == user_id).all()
    return {row.skill_id: row for row in rows}


def get_or_create_skill_progress(
    db: Session, user_id: int, skill_id: int, is_unlocked: bool = False
) -> UserSkillProgress:
    row = (
        db.query(UserSkillProgress)
        .filter(UserSkillProgress.user_id == user_id, UserSkillProgress.skill_id == skill_id)
        .first()
    )
    if row is None:
        row = UserSkillProgress(user_id=user_id, skill_id=skill_id, is_unlocked=is_unlocked)
        db.add(row)
        db.flush()
    return row


def get_daily_activity(db: Session, user_id: int, activity_date: date) -> DailyActivity | None:
    return (
        db.query(DailyActivity)
        .filter(DailyActivity.user_id == user_id, DailyActivity.activity_date == activity_date)
        .first()
    )


def add_daily_xp(db: Session, user_id: int, activity_date: date, xp: int) -> DailyActivity:
    row = get_daily_activity(db, user_id, activity_date)
    if row is None:
        row = DailyActivity(user_id=user_id, activity_date=activity_date, xp_earned=xp)
        db.add(row)
    else:
        row.xp_earned += xp
    db.flush()
    return row


def list_daily_activities(db: Session, user_id: int) -> list[DailyActivity]:
    return (
        db.query(DailyActivity)
        .filter(DailyActivity.user_id == user_id)
        .order_by(DailyActivity.activity_date.asc())
        .all()
    )


def count_lesson_completions(db: Session, user_id: int) -> int:
    return db.query(UserLessonCompletion).filter(UserLessonCompletion.user_id == user_id).count()


def record_lesson_completion(
    db: Session,
    user_id: int,
    lesson_id: int,
    xp_earned: int,
    accuracy: float,
    time_seconds: int,
    is_legendary: bool,
) -> UserLessonCompletion:
    row = UserLessonCompletion(
        user_id=user_id,
        lesson_id=lesson_id,
        xp_earned=xp_earned,
        accuracy=accuracy,
        time_seconds=time_seconds,
        is_legendary=is_legendary,
    )
    db.add(row)
    db.flush()
    return row


def record_xp_event(db: Session, user_id: int, amount: int, source: str) -> XpEvent:
    ev = XpEvent(user_id=user_id, amount=amount, source=source)
    db.add(ev)
    db.flush()
    return ev


def get_current_league_membership(db: Session, user_id: int) -> LeagueMembership | None:
    return (
        db.query(LeagueMembership)
        .options(joinedload(LeagueMembership.league))
        .filter(LeagueMembership.user_id == user_id)
        .order_by(LeagueMembership.week_start.desc())
        .first()
    )


def get_league_standings(db: Session, league_id: int, week_start: date) -> list[LeagueMembership]:
    return (
        db.query(LeagueMembership)
        .options(joinedload(LeagueMembership.user))
        .filter(LeagueMembership.league_id == league_id, LeagueMembership.week_start == week_start)
        .order_by(LeagueMembership.weekly_xp.desc(), LeagueMembership.user_id.asc())
        .all()
    )


def get_all_achievements(db: Session) -> list[Achievement]:
    return db.query(Achievement).order_by(Achievement.id.asc()).all()


def get_user_achievements_map(db: Session, user_id: int) -> dict[int, UserAchievement]:
    rows = db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
    return {row.achievement_id: row for row in rows}
