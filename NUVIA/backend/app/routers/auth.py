
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import RegisterIn, LoginIn, TokenOut, UserOut
from ..security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_admin
)


router = APIRouter(prefix="/auth", tags=["auth"])


# Registration — обычный пользователь
@router.post(
    "/register",
    response_model=TokenOut,
    status_code=201
)
def register(
    data: RegisterIn,
    db: Session = Depends(get_db)
):
    email = str(data.email).lower()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Этот email уже зарегистрирован"
        )

    user = User(
        name=data.name.strip(),
        email=email,
        hashed_password=hash_password(data.password),
        role="user"
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "access_token": create_access_token(user.id),
        "user": user
    }


# Login для frontend — JSON
@router.post("/login", response_model=TokenOut)
def login(
    data: LoginIn,
    db: Session = Depends(get_db)
):
    email = str(data.email).lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user or not verify_password(
        data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Неверный email или пароль"
        )

    return {
        "access_token": create_access_token(user.id),
        "user": user
    }


# Login для Swagger — OAuth2 Form Data
@router.post("/token")
def swagger_login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    email = form_data.username.lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user or not verify_password(
        form_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Неверный email или пароль"
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer"
    }


# Current authenticated user
@router.get("/me", response_model=UserOut)
def me(
    user: User = Depends(get_current_user)
):
    return user


# Admin-only endpoint
@router.get("/admin-check")
def admin_check(
    admin: User = Depends(require_admin)
):
    return {
        "message": "Доступ разрешён",
        "admin_id": admin.id,
        "admin_email": admin.email,
        "role": admin.role
    }
