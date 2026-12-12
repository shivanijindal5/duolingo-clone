from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.repositories import gamification_repo
from app.schemas.gamification import AchievementOut, LeaderboardEntryOut, LeaderboardOut

router = APIRouter(tags=["gamification"])


@router.get("/leaderboard", response_model=LeaderboardOut)
def get_leaderboard(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    membership = gamification_repo.get_current_league_membership(db, user.id)
    if membership is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No league membership")

    standings = gamification_repo.get_league_standings(db, membership.league_id, membership.week_start)
    total = len(standings)
    entries: list[LeaderboardEntryOut] = []

    for rank, row in enumerate(standings, start=1):
        if rank <= 3:
            zone = "promotion"
        elif rank > max(3, total - 2):
            zone = "demotion"
        else:
            zone = "safe"

        entries.append(
            LeaderboardEntryOut(
                rank=rank,
                user_id=row.user_id,
                username=row.user.username,
                display_name=row.user.display_name,
                avatar_url=row.user.avatar_url,
                weekly_xp=row.weekly_xp,
                is_current_user=row.user_id == user.id,
                zone=zone,
            )
        )

    return LeaderboardOut(
        league_name=membership.league.name,
        tier_order=membership.league.tier_order,
        week_start=membership.week_start,
        entries=entries,
    )


@router.get("/achievements", response_model=list[AchievementOut])
def get_achievements(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    all_ach = gamification_repo.get_all_achievements(db)
    unlocked_map = gamification_repo.get_user_achievements_map(db, user.id)

    return [
        AchievementOut(
            id=ach.id,
            key=ach.key,
            title=ach.title,
            description=ach.description,
            icon=ach.icon,
            threshold=ach.threshold,
            unlocked=ach.id in unlocked_map,
            unlocked_at=unlocked_map[ach.id].unlocked_at if ach.id in unlocked_map else None,
        )
        for ach in all_ach
    ]
