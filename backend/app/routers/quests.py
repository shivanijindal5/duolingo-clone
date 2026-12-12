from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.gamification import QuestClaimOut, QuestOut, QuestsResponseOut
from app.services.quest_service import claim_quest, get_quest_progress
from app.services.streak_service import get_effective_today

router = APIRouter(tags=["quests"])


@router.get("/quests", response_model=QuestsResponseOut)
def list_quests(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    effective_today = get_effective_today(user)
    quests = get_quest_progress(db, user, effective_today)
    return QuestsResponseOut(
        effective_today=effective_today,
        quests=[QuestOut(**q) for q in quests],
    )


@router.post("/quests/{quest_id}/claim", response_model=QuestClaimOut)
def claim_quest_endpoint(
    quest_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        result = claim_quest(db, user, quest_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    return QuestClaimOut(
        quest_id=result["quest_id"],
        claimed=result["claimed"],
        gems_awarded=result["gems_awarded"],
        total_gems=result["total_gems"],
    )
