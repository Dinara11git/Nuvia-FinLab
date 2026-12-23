
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Goal, User
from ..schemas import GoalIn, GoalOut
from ..security import get_current_user

router = APIRouter(prefix="/goals", tags=["goals"])


# GET: получить список всех целей текущего пользователя
@router.get("", response_model=list[GoalOut])
def list_goals(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return (
        db.query(Goal)
        .filter(Goal.user_id == user.id)
        .order_by(Goal.id.desc())
        .all()
    )


# GET: получить одну цель по ID
@router.get("/{goal_id}", response_model=GoalOut)
def get_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    row = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == user.id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Цель не найдена"
        )

    return row


# POST: создать новую финансовую цель
@router.post("", response_model=GoalOut, status_code=201)
def create_goal(
    data: GoalIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    row = Goal(**data.model_dump(), user_id=user.id)

    db.add(row)
    db.commit()
    db.refresh(row)

    return row


# PUT: обновить существующую цель
@router.put("/{goal_id}", response_model=GoalOut)
def update_goal(
    goal_id: int,
    data: GoalIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    row = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == user.id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Цель не найдена"
        )

    for key, value in data.model_dump().items():
        setattr(row, key, value)

    db.commit()
    db.refresh(row)

    return row


# DELETE: удалить финансовую цель
@router.delete("/{goal_id}", status_code=204)
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    row = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == user.id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Цель не найдена"
        )

    db.delete(row)
    db.commit()
