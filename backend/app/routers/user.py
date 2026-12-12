from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.repositories import gamification_repo, user_repo
from app.schemas.user import (
    DailyActivityOut,
    SettingsPatchIn,
    StatsOut,
    UserMeOut,
    UserSettingsOut,
)
from app.services.hearts_service import sync_hearts
from app.services.streak_service import get_effective_today

router = APIRouter(tags=["user"])


@router.get("/me", response_model=UserMeOut)
def get_me(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    effective_today = get_effective_today(user)
    next_heart_in = sync_hearts(user)
    daily = gamification_repo.get_daily_activity(db, user.id, effective_today)
    membership = gamification_repo.get_current_league_membership(db, user.id)

    return UserMeOut(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        total_xp=user.total_xp,
        gems=user.gems,
        current_streak=user.current_streak,
        longest_streak=user.longest_streak,
        last_activity_date=user.last_activity_date,
        effective_today=effective_today,
        simulated_date_offset_days=user.simulated_date_offset_days,
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        next_heart_in_seconds=next_heart_in,
        daily_xp=daily.xp_earned if daily else 0,
        league_name=membership.league.name if membership else "Bronze",
        settings=UserSettingsOut.model_validate(user.settings),
    )


@router.get("/me/stats", response_model=StatsOut)
def get_my_stats(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    activities = gamification_repo.list_daily_activities(db, user.id)
    completions = gamification_repo.count_lesson_completions(db, user.id)
    return StatsOut(
        total_xp=user.total_xp,
        current_streak=user.current_streak,
        longest_streak=user.longest_streak,
        lessons_completed=completions,
        daily_activity=[DailyActivityOut.model_validate(a) for a in activities],
    )


@router.patch("/settings", response_model=UserSettingsOut)
def patch_settings(
    body: SettingsPatchIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    updated = user_repo.update_settings(
        db,
        user.settings,
        daily_xp_goal=body.daily_xp_goal,
        sound_enabled=body.sound_enabled,
        dark_mode=body.dark_mode,
    )
    db.commit()
    return UserSettingsOut.model_validate(updated)
