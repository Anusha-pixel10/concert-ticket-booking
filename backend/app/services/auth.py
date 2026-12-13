"""Registration and login logic."""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import ROLE_USER
from app.errors import ConflictError, UnauthorizedError
from app.models import User
from app.schemas import LoginIn, RegisterIn
from app.security import hash_password, verify_password


def register_user(db: Session, data: RegisterIn) -> User:
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise ConflictError("An account with this email already exists.")
    user = User(name=data.name, email=email, password_hash=hash_password(data.password), role=ROLE_USER)
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # two simultaneous sign-ups with the same email
        db.rollback()
        raise ConflictError("An account with this email already exists.")
    return user


def authenticate(db: Session, data: LoginIn) -> User:
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user is None or not verify_password(data.password, user.password_hash):
        raise UnauthorizedError("Incorrect email or password.")
    return user
