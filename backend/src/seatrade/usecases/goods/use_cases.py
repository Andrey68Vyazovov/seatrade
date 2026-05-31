from dataclasses import dataclass
from uuid import UUID

from seatrade.domain.goods.entities import Good
from seatrade.interfaces.goods_repository import GoodsRepository


@dataclass
class GoodsUseCases:
    list_all: "ListGoodsUseCase"
    list_active: "ListActiveGoodsUseCase"
    create: "CreateGoodUseCase"
    update: "UpdateGoodUseCase"
    delete: "DeleteGoodUseCase"


class ListGoodsUseCase:
    def __init__(self, repo: GoodsRepository) -> None:
        self._repo = repo

    async def execute(self) -> list[Good]:
        return await self._repo.list_all()


class ListActiveGoodsUseCase:
    def __init__(self, repo: GoodsRepository) -> None:
        self._repo = repo

    async def execute(self) -> list[Good]:
        return await self._repo.list_active()


class CreateGoodUseCase:
    def __init__(self, repo: GoodsRepository) -> None:
        self._repo = repo

    async def execute(self, name: str, icon: str, min_price: int, max_price: int, sort_order: int = 0) -> Good:
        if max_price < min_price:
            raise ValueError("max_price must be >= min_price")
        good = Good(name=name, icon=icon, min_price=min_price, max_price=max_price, sort_order=sort_order)
        return await self._repo.create(good)


class UpdateGoodUseCase:
    def __init__(self, repo: GoodsRepository) -> None:
        self._repo = repo

    async def execute(
        self,
        good_id: UUID,
        name: str | None = None,
        icon: str | None = None,
        min_price: int | None = None,
        max_price: int | None = None,
        is_active: bool | None = None,
        sort_order: int | None = None,
    ) -> Good:
        good = await self._repo.get_by_id(good_id)
        if not good:
            raise ValueError("Good not found")

        if name is not None:
            good.name = name
        if icon is not None:
            good.icon = icon
        if min_price is not None:
            good.min_price = min_price
        if max_price is not None:
            good.max_price = max_price
        if is_active is not None:
            good.is_active = is_active
        if sort_order is not None:
            good.sort_order = sort_order

        if good.max_price < good.min_price:
            raise ValueError("max_price must be >= min_price")

        return await self._repo.update(good)


class DeleteGoodUseCase:
    def __init__(self, repo: GoodsRepository) -> None:
        self._repo = repo

    async def execute(self, good_id: UUID) -> None:
        good = await self._repo.get_by_id(good_id)
        if not good:
            raise ValueError("Good not found")
        await self._repo.delete(good_id)


def build_goods_use_cases(repo: GoodsRepository) -> GoodsUseCases:
    return GoodsUseCases(
        list_all=ListGoodsUseCase(repo),
        list_active=ListActiveGoodsUseCase(repo),
        create=CreateGoodUseCase(repo),
        update=UpdateGoodUseCase(repo),
        delete=DeleteGoodUseCase(repo),
    )
