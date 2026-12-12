from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.gamification import DevAdvanceDayIn, DevAdvanceDayOut
from app.seed import seed_database
from app.services.streak_service import get_effective_today, sync_streak_on_read

router = APIRouter(prefix="/dev", tags=["dev"])


@router.post("/advance-day", response_model=DevAdvanceDayOut)
def advance_day(
    body: DevAdvanceDayIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    user.simulated_date_offset_days += body.days
    effective_today = get_effective_today(user)
    sync_streak_on_read(user, effective_today)
    db.commit()
    return DevAdvanceDayOut(
        simulated_date_offset_days=user.simulated_date_offset_days,
        effective_today=effective_today,
        current_streak=user.current_streak,
    )


@router.post("/reset")
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    return {"status": "reset_complete"}
