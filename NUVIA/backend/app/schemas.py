from datetime import date
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    currency: str
    role: str

    model_config = ConfigDict(from_attributes=True)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class TransactionIn(BaseModel):
    type: Literal["income", "expense"]
    amount: float = Field(gt=0, le=1_000_000_000)
    category: str = Field(min_length=1, max_length=60)
    description: str = Field(default="", max_length=240)
    date: date


class TransactionOut(TransactionIn):
    id: int

    model_config = ConfigDict(from_attributes=True)


class GoalIn(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    target_amount: float = Field(gt=0, le=1_000_000_000)
    saved_amount: float = Field(default=0, ge=0, le=1_000_000_000)
    target_date: date | None = None


class GoalOut(GoalIn):
    id: int

    model_config = ConfigDict(from_attributes=True)


class BudgetIn(BaseModel):
    month: str = Field(pattern=r"^\d{4}-\d{2}$")
    category: str = Field(min_length=1, max_length=60)
    amount: float = Field(gt=0, le=1_000_000_000)


class BudgetOut(BudgetIn):
    id: int

    model_config = ConfigDict(from_attributes=True)