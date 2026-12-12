import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.repositories import course_repo
from app.schemas.course import (
    AnswerIn,
    AnswerOut,
    CompleteIn,
    CompleteOut,
    ExerciseOut,
    LessonOut,
)
from app.services import hearts_service, lesson_service

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("/{lesson_id}", response_model=LessonOut)
def get_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    lesson = course_repo.get_lesson_with_exercises(db, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    exercises_out = [
        ExerciseOut(
            id=ex.id,
            order_index=ex.order_index,
            type=ex.type,
            prompt=ex.prompt,
            payload=json.loads(ex.payload_json),
            audio_text=ex.audio_text,
        )
        for ex in lesson.exercises
    ]

    return LessonOut(
        id=lesson.id,
        skill_id=lesson.skill_id,
        skill_title=lesson.skill.title,
        unit_color=lesson.skill.unit.color_hex,
        order_index=lesson.order_index,
        title=lesson.title,
        xp_reward=lesson.xp_reward,
        exercises=exercises_out,
    )


@router.post("/{lesson_id}/start")
def start_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    lesson = course_repo.get_lesson_with_exercises(db, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")
    if user.hearts <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Out of hearts")
    return {"lesson_id": lesson.id, "hearts": user.hearts}


@router.post("/{lesson_id}/answer", response_model=AnswerOut)
def submit_answer(
    lesson_id: int,
    body: AnswerIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    exercise = course_repo.get_exercise_by_id(db, body.exercise_id, lesson_id)
    if exercise is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")

    correct = lesson_service.grade_exercise(exercise, body.answer)
    if not correct and not body.is_legendary:
        hearts_service.deduct_heart(user)
        db.commit()

    return AnswerOut(
        correct=correct,
        correct_answer=exercise.correct_answer,
        hearts_remaining=user.hearts,
        out_of_hearts=user.hearts <= 0,
    )


@router.post("/{lesson_id}/complete", response_model=CompleteOut)
def complete_lesson(
    lesson_id: int,
    body: CompleteIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    lesson = course_repo.get_lesson_with_exercises(db, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    result = lesson_service.complete_lesson(
        db=db,
        user=user,
        lesson=lesson,
        accuracy=body.accuracy,
        time_seconds=body.time_seconds,
        is_legendary=body.is_legendary,
    )
    return CompleteOut(**result)
