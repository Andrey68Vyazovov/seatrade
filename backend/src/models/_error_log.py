from sqlalchemy import Sequence, func
from sqlalchemy.orm import Mapped, mapped_column

from models._base_class import Base
from models._annotations import BigintPrimaryKey, IntegerColumn, TextColumn, TimestampWTColumn, JsonbColumn


class ErrorLog(Base):
    __tablename__ = "_error_log"

    id: Mapped[BigintPrimaryKey] = mapped_column(Sequence("_error_log_id_sequence"))
    user_id: Mapped[IntegerColumn] = mapped_column(index=True, nullable=True)
    app_name: Mapped[TextColumn] = mapped_column(index=True, nullable=False)
    call_params: Mapped[JsonbColumn] = mapped_column(nullable=True)
    response_body: Mapped[JsonbColumn] = mapped_column(index=True, nullable=True)
    created_at: Mapped[TimestampWTColumn] = mapped_column(
        index=True, nullable=False, default=func.now()
    )
