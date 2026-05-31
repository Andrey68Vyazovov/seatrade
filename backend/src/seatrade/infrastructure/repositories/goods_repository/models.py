import uuid
from datetime import datetime

from sqlalchemy import func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from models._base_class import Base
from models._annotations import TextColumn, BoolColumn, IntegerColumn, TimestampWTColumn, VarcharColumn


class GoodModel(Base):
    __tablename__ = "goods"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, nullable=False
    )
    name: Mapped[TextColumn] = mapped_column(nullable=False)
    icon: Mapped[VarcharColumn] = mapped_column(nullable=False)
    min_price: Mapped[IntegerColumn] = mapped_column(nullable=False)
    max_price: Mapped[IntegerColumn] = mapped_column(nullable=False)
    is_active: Mapped[BoolColumn] = mapped_column(nullable=False, default=True)
    sort_order: Mapped[IntegerColumn] = mapped_column(nullable=False, default=0)
    created_at: Mapped[TimestampWTColumn] = mapped_column(nullable=False, server_default=func.now())
