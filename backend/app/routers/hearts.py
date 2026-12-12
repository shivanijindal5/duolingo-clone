from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.gamification import HeartsActionOut
from app.services import hearts_service

router = APIRouter(prefix="/hearts", tags=["hearts"])


@router.post("/refill", response_model=HeartsActionOut)
def refill_hearts(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        hearts_service.refill_hearts_with_gems(user)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    db.commit()
    return HeartsActionOut(
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        gems=user.gems,
        next_heart_in_seconds=None,
    )


@router.post("/practice", response_model=HeartsActionOut)
def practice_for_heart(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    hearts_service.earn_heart_from_practice(user)
    next_in = hearts_service.sync_hearts(user)
    db.commit()
    return HeartsActionOut(
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        gems=user.gems,
        next_heart_in_seconds=next_in,
    )
