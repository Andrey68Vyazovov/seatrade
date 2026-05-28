from sqlalchemy import Sequence
from sqlalchemy.orm import Mapped, mapped_column

from models._base_class import Base
from models._annotations import (
    BigintPrimaryKey,
    TextColumn,
    BoolColumn,
    TimestampWTColumn,
)


class UserModel(Base):
    __tablename__ = "users"

    id: Mapped[BigintPrimaryKey] = mapped_column(Sequence("users_id_sequence"))
    username: Mapped[TextColumn] = mapped_column(unique=True, nullable=False)
    password_hash: Mapped[TextColumn] = mapped_column(nullable=False)
    email: Mapped[TextColumn] = mapped_column(nullable=True)
    is_active: Mapped[BoolColumn] = mapped_column(nullable=False, default=True)
    created_at: Mapped[TimestampWTColumn] = mapped_column(nullable=False)
