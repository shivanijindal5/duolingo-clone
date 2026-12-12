from datetime import date, datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
from app.dependencies import get_db
from app.main import app
from app.models.user import User
from app.seed import seed_database
from app.services.hearts_service import deduct_heart, refill_hearts_with_gems, sync_hearts
from app.services.streak_service import record_activity_streak, sync_streak_on_read


def _make_user(**kwargs) -> User:
    defaults = dict(
        username="tester",
        display_name="Tester",
        total_xp=0,
        gems=500,
        current_streak=0,
        longest_streak=0,
        last_activity_date=None,
        hearts=5,
        max_hearts=5,
        last_heart_lost_at=None,
        simulated_date_offset_days=0,
    )
    defaults.update(kwargs)
    return User(**defaults)


def test_streak_increments_and_resets():
    day1 = date(2026, 12, 1)
    user = _make_user()

    # First activity starts streak at 1
    assert record_activity_streak(user, day1) is True
    assert user.current_streak == 1

    # Second activity on same day does not double-increment
    assert record_activity_streak(user, day1) is False
    assert user.current_streak == 1

    # Activity on consecutive day increments streak
    day2 = day1 + timedelta(days=1)
    assert record_activity_streak(user, day2) is True
    assert user.current_streak == 2
    assert user.longest_streak == 2

    # Missing a full day resets streak on read
    day4 = day2 + timedelta(days=2)
    sync_streak_on_read(user, day4)
    assert user.current_streak == 0
    assert user.longest_streak == 2


def test_hearts_lazy_regeneration_and_gem_refill():
    t0 = datetime(2026, 12, 1, 10, 0, tzinfo=timezone.utc)
    user = _make_user(hearts=5, max_hearts=5, gems=400)

    deduct_heart(user, now=t0)
    deduct_heart(user, now=t0 + timedelta(minutes=1))
    assert user.hearts == 3
    assert user.last_heart_lost_at == t0

    # After 35 minutes with 30-min interval -> +1 heart (4 total)
    remaining = sync_hearts(user, now=t0 + timedelta(minutes=35), regen_minutes=30)
    assert user.hearts == 4
    assert remaining == 25 * 60

    # Refill with gems restores to 5 and clears timer
    refill_hearts_with_gems(user, cost_gems=350)
    assert user.hearts == 5
    assert user.gems == 50
    assert user.last_heart_lost_at is None


def test_api_xp_and_skill_unlock_flow(tmp_path):
    db_file = tmp_path / "test.db"
    engine = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSession() as db:
        seed_database(db)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        client = TestClient(app)
        me_before = client.get("/api/v1/me").json()
        path_before = client.get("/api/v1/path").json()

        # Skill 2 ("Greetings") starts with 1/3 completed and is available
        skill2 = path_before["units"][0]["skills"][1]
        assert skill2["state"] == "available"
        lesson_id = skill2["next_lesson_id"]

        # Complete two lessons to finish Skill 2 (2/3 -> 3/3) and unlock Skill 3
        res1 = client.post(
            f"/api/v1/lessons/{lesson_id}/complete",
            json={"accuracy": 100.0, "time_seconds": 45, "is_legendary": False},
        )
        assert res1.status_code == 200
        data1 = res1.json()
        assert data1["xp_earned"] == 20  # 15 base + 5 perfect bonus
        assert data1["total_xp"] == me_before["total_xp"] + 20

        res2 = client.post(
            f"/api/v1/lessons/{lesson_id}/complete",
            json={"accuracy": 90.0, "time_seconds": 50, "is_legendary": False},
        )
        assert res2.status_code == 200
        data2 = res2.json()
        assert data2["skill_completed_lessons"] == 3
        assert data2["unlocked_next_skill_id"] is not None

        path_after = client.get("/api/v1/path").json()
        skill3 = path_after["units"][0]["skills"][2]
        assert skill3["state"] == "available"
    finally:
        app.dependency_overrides.clear()


def test_quest_claim_only_once(tmp_path):
    db_file = tmp_path / "test_quests.db"
    engine = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSession() as db:
        seed_database(db)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        client = TestClient(app)
        path = client.get("/api/v1/path").json()
        lesson_id = path["units"][0]["skills"][1]["next_lesson_id"]

        complete = client.post(
            f"/api/v1/lessons/{lesson_id}/complete",
            json={"accuracy": 100.0, "time_seconds": 40, "is_legendary": False},
        )
        assert complete.status_code == 200

        quests = client.get("/api/v1/quests").json()
        target = next(q for q in quests["quests"] if q["id"] == "complete_lesson")
        assert target["completed"] is True
        assert target["claimed"] is False

        claim1 = client.post("/api/v1/quests/complete_lesson/claim")
        assert claim1.status_code == 200
        body1 = claim1.json()
        assert body1["gems_awarded"] == 10
        gems_after_first = body1["total_gems"]

        claim2 = client.post("/api/v1/quests/complete_lesson/claim")
        assert claim2.status_code == 200
        body2 = claim2.json()
        assert body2["gems_awarded"] == 0
        assert body2["total_gems"] == gems_after_first

        quests_after = client.get("/api/v1/quests").json()
        target_after = next(q for q in quests_after["quests"] if q["id"] == "complete_lesson")
        assert target_after["claimed"] is True
    finally:
        app.dependency_overrides.clear()
