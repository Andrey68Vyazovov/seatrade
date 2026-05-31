from uuid import UUID

from sqlalchemy import select

from seatrade.domain.goods.entities import Good
from seatrade.interfaces.goods_repository import GoodsRepository
from ..base import BaseRepository
from .models import GoodModel


class PostgresGoodsRepository(BaseRepository, GoodsRepository):
    async def list_all(self) -> list[Good]:
        async with self._get_session() as session:
            result = await session.execute(
                select(GoodModel).order_by(GoodModel.sort_order, GoodModel.created_at)
            )
            return [self._to_domain(row) for row in result.scalars().all()]

    async def list_active(self) -> list[Good]:
        async with self._get_session() as session:
            result = await session.execute(
                select(GoodModel)
                .where(GoodModel.is_active == True)  # noqa: E712
                .order_by(GoodModel.sort_order, GoodModel.created_at)
            )
            return [self._to_domain(row) for row in result.scalars().all()]

    async def get_by_id(self, good_id: UUID) -> Good | None:
        async with self._get_session() as session:
            result = await session.execute(select(GoodModel).where(GoodModel.id == good_id))
            row = result.scalar_one_or_none()
            return self._to_domain(row) if row else None

    async def create(self, good: Good) -> Good:
        async with self._get_session() as session:
            row = GoodModel(
                id=good.id,
                name=good.name,
                icon=good.icon,
                min_price=good.min_price,
                max_price=good.max_price,
                is_active=good.is_active,
                sort_order=good.sort_order,
                created_at=good.created_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return self._to_domain(row)

    async def update(self, good: Good) -> Good:
        async with self._get_session() as session:
            result = await session.execute(select(GoodModel).where(GoodModel.id == good.id))
            row = result.scalar_one()
            row.name = good.name
            row.icon = good.icon
            row.min_price = good.min_price
            row.max_price = good.max_price
            row.is_active = good.is_active
            row.sort_order = good.sort_order
            await session.commit()
            await session.refresh(row)
            return self._to_domain(row)

    async def delete(self, good_id: UUID) -> None:
        async with self._get_session() as session:
            result = await session.execute(select(GoodModel).where(GoodModel.id == good_id))
            row = result.scalar_one()
            await session.delete(row)
            await session.commit()

    @staticmethod
    def _to_domain(row: GoodModel) -> Good:
        return Good(
            id=row.id,
            name=row.name,
            icon=row.icon,
            min_price=row.min_price,
            max_price=row.max_price,
            is_active=row.is_active,
            sort_order=row.sort_order,
            created_at=row.created_at,
        )
