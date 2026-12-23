from datetime import date
from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import extract

from ..database import get_db
from ..models import Transaction, Goal, User, Budget
from ..security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
def summary(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    today = date.today()

    rows = db.query(Transaction).filter(
        Transaction.user_id == user.id,
        extract("year", Transaction.date) == today.year,
        extract("month", Transaction.date) == today.month
    ).all()

    income = sum(x.amount for x in rows if x.type == "income")
    expenses = sum(x.amount for x in rows if x.type == "expense")

    goals = db.query(Goal).filter(
        Goal.user_id == user.id
    ).all()

    recent = db.query(Transaction).filter(
        Transaction.user_id == user.id
    ).order_by(
        Transaction.date.desc(),
        Transaction.id.desc()
    ).limit(5).all()

    return {
        "currency": user.currency,
        "month": today.strftime("%Y-%m"),
        "income": round(income, 2),
        "expenses": round(expenses, 2),
        "balance": round(income - expenses, 2),
        "savings_rate": round(
            max(0, (income - expenses) / income * 100), 1
        ) if income else 0,

        "goals": [
            {
                "id": g.id,
                "title": g.title,
                "target_amount": g.target_amount,
                "saved_amount": g.saved_amount,
                "progress": round(
                    min(100, g.saved_amount / g.target_amount * 100), 1
                ) if g.target_amount else 0,
                "target_date": g.target_date
            }
            for g in goals
        ],

        "recent_transactions": [
            {
                "id": t.id,
                "type": t.type,
                "amount": t.amount,
                "category": t.category,
                "description": t.description,
                "date": t.date
            }
            for t in recent
        ]
    }


@router.get("/budget")
def budget(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    today = date.today()
    month = today.strftime("%Y-%m")

    rows = db.query(Transaction).filter(
        Transaction.user_id == user.id,
        Transaction.type == "expense",
        extract("year", Transaction.date) == today.year,
        extract("month", Transaction.date) == today.month
    ).all()

    totals = defaultdict(float)

    for row in rows:
        totals[row.category] += row.amount

    total = sum(totals.values())

    limits = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == month
    ).all()

    budget_map = {
        item.category: item
        for item in limits
    }

    categories = []

    all_categories = set(totals.keys()) | {
        item.category for item in limits
        if item.category != "__overall__"
    }

    for category in sorted(all_categories):
        spent = round(totals.get(category, 0), 2)
        limit = budget_map.get(category)

        limit_amount = limit.amount if limit else None
        progress = (
            round(spent / limit_amount * 100, 1)
            if limit_amount else 0
        )

        categories.append({
            "category": category,
            "amount": spent,
            "share": round(spent / total * 100, 1) if total else 0,
            "limit": limit_amount,
            "budget_id": limit.id if limit else None,
            "progress": progress,
            "status": (
                "exceeded" if limit_amount and spent > limit_amount
                else "warning" if limit_amount and progress >= 80
                else "normal"
            )
        })

    overall = budget_map.get("__overall__")
    overall_limit = overall.amount if overall else None

    overall_progress = (
        round(total / overall_limit * 100, 1)
        if overall_limit else 0
    )

    return {
        "month": month,
        "total_expenses": round(total, 2),

        "overall_limit": overall_limit,
        "overall_budget_id": overall.id if overall else None,
        "overall_progress": overall_progress,
        "overall_status": (
            "exceeded" if overall_limit and total > overall_limit
            else "warning" if overall_limit and overall_progress >= 80
            else "normal"
        ),

        "categories": sorted(
            categories,
            key=lambda x: x["amount"],
            reverse=True
        )
    }