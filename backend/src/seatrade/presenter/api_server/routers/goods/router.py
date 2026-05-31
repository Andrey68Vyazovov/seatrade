from fastapi import APIRouter, Depends
from pydantic import BaseModel

from .. import dependencies
from ..game.auth_dep import get_current_user_id

goods_router = APIRouter(prefix="/api/goods", tags=["goods"])


class GoodResponse(BaseModel):
    id: str
    name: str
    icon: str
    min_price: int
    max_price: int
    sort_order: int

    @classmethod
    def from_domain(cls, good) -> "GoodResponse":
        return cls(
            id=str(good.id),
            name=good.name,
            icon=good.icon,
            min_price=good.min_price,
            max_price=good.max_price,
            sort_order=good.sort_order,
        )


@goods_router.get("", response_model=list[GoodResponse])
async def list_active_goods(_: str = Depends(get_current_user_id)):
    goods = await dependencies.usecases.goods.list_active.execute()
    return [GoodResponse.from_domain(g) for g in goods]
