from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Budget, User
from ..schemas import BudgetIn, BudgetOut
from ..security import get_current_user

router = APIRouter(prefix="/budgets", tags=["budgets"])


@router.get("", response_model=list[BudgetOut])
def list_budgets(
    month: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == month
    ).all()


@router.post("", response_model=BudgetOut, status_code=201)
def create_budget(
    data: BudgetIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    existing = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == data.month,
        Budget.category == data.category
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Бюджет для этой категории уже существует"
        )

    budget = Budget(**data.model_dump(), user_id=user.id)

    db.add(budget)
    db.commit()
    db.refresh(budget)

    return budget


@router.put("/{budget_id}", response_model=BudgetOut)
def update_budget(
    budget_id: int,
    data: BudgetIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == user.id
    ).first()

    if not budget:
        raise HTTPException(404, "Бюджет не найден")

    duplicate = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == data.month,
        Budget.category == data.category,
        Budget.id != budget_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="Бюджет для этой категории уже существует"
        )

    for key, value in data.model_dump().items():
        setattr(budget, key, value)

    db.commit()
    db.refresh(budget)

    return budget


@router.delete("/{budget_id}", status_code=204)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == user.id
    ).first()

    if not budget:
        raise HTTPException(404, "Бюджет не найден")

    db.delete(budget)
    db.commit()