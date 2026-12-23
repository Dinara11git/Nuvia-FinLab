from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..database import get_db
from ..models import Transaction, User
from ..schemas import TransactionIn, TransactionOut
from ..security import get_current_user

router = APIRouter(prefix="/transactions", tags=["transactions"])

@router.get("", response_model=list[TransactionOut])
def list_transactions(month: str | None = Query(default=None, pattern=r"^\d{4}-\d{2}$"),
                      db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(Transaction).filter(Transaction.user_id == user.id)
    if month:
        q = q.filter(Transaction.date >= f"{month}-01", Transaction.date < f"{month}-32")
    return q.order_by(desc(Transaction.date), desc(Transaction.id)).all()

@router.post("", response_model=TransactionOut, status_code=201)
def create_transaction(data: TransactionIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = Transaction(**data.model_dump(), user_id=user.id)
    db.add(row); db.commit(); db.refresh(row)
    return row

@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(transaction_id: int, data: TransactionIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = db.query(Transaction).filter(Transaction.id == transaction_id, Transaction.user_id == user.id).first()
    if not row: raise HTTPException(404, "Операция не найдена")
    for key, value in data.model_dump().items(): setattr(row, key, value)
    db.commit(); db.refresh(row)
    return row

@router.delete("/{transaction_id}", status_code=204)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = db.query(Transaction).filter(Transaction.id == transaction_id, Transaction.user_id == user.id).first()
    if not row: raise HTTPException(404, "Операция не найдена")
    db.delete(row); db.commit()
