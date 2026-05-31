from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, model_validator

from .. import dependencies
from ..dependencies import require_admin

goods_admin_router = APIRouter(prefix="/goods", dependencies=[Depends(require_admin)])

AVAILABLE_ICONS = [
    {"emoji": "🐟", "label": "Рыба"},
    {"emoji": "🌲", "label": "Лес"},
    {"emoji": "⚫", "label": "Уголь"},
    {"emoji": "🍷", "label": "Вино"},
    {"emoji": "🌶️", "label": "Пряности"},
    {"emoji": "🧵", "label": "Ткань"},
    {"emoji": "⚔️", "label": "Оружие"},
    {"emoji": "💎", "label": "Самоцветы"},
    {"emoji": "🌾", "label": "Зерно"},
    {"emoji": "🍺", "label": "Пиво"},
    {"emoji": "🥩", "label": "Мясо"},
    {"emoji": "🧂", "label": "Соль"},
    {"emoji": "🌳", "label": "Брёвна"},
    {"emoji": "⚓", "label": "Железо"},
    {"emoji": "💰", "label": "Золото"},
    {"emoji": "🏺", "label": "Керамика"},
    {"emoji": "📜", "label": "Бумага"},
    {"emoji": "🧈", "label": "Масло"},
    {"emoji": "🍶", "label": "Масло (раст.)"},
    {"emoji": "🍯", "label": "Мёд"},
    {"emoji": "🌿", "label": "Оливки"},
    {"emoji": "🦪", "label": "Жемчуг"},
    {"emoji": "🍎", "label": "Фрукты"},
    {"emoji": "🧪", "label": "Зелья"},
    {"emoji": "🧶", "label": "Пряжа"},
    {"emoji": "🔨", "label": "Инструменты"},
    {"emoji": "🏹", "label": "Лук"},
    {"emoji": "🧱", "label": "Кирпич"},
    {"emoji": "💍", "label": "Драгоценности"},
]


class GoodResponse(BaseModel):
    id: str
    name: str
    icon: str
    min_price: int
    max_price: int
    is_active: bool
    sort_order: int
    created_at: str

    @classmethod
    def from_domain(cls, good) -> "GoodResponse":
        return cls(
            id=str(good.id),
            name=good.name,
            icon=good.icon,
            min_price=good.min_price,
            max_price=good.max_price,
            is_active=good.is_active,
            sort_order=good.sort_order,
            created_at=good.created_at.isoformat(),
        )


class CreateGoodRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    icon: str = Field(min_length=1, max_length=50)
    min_price: int = Field(gt=0)
    max_price: int = Field(gt=0)
    sort_order: int = Field(default=0, ge=0)

    @model_validator(mode="after")
    def prices_valid(self):
        if self.max_price < self.min_price:
            raise ValueError("max_price must be >= min_price")
        return self


class UpdateGoodRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    icon: str | None = Field(default=None, min_length=1, max_length=50)
    min_price: int | None = Field(default=None, gt=0)
    max_price: int | None = Field(default=None, gt=0)
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0)


@goods_admin_router.get("/icons")
async def list_icons():
    return AVAILABLE_ICONS


@goods_admin_router.get("", response_model=list[GoodResponse])
async def list_goods():
    goods = await dependencies.usecases.goods.list_all.execute()
    return [GoodResponse.from_domain(g) for g in goods]


@goods_admin_router.post("", response_model=GoodResponse, status_code=201)
async def create_good(body: CreateGoodRequest):
    try:
        good = await dependencies.usecases.goods.create.execute(
            name=body.name,
            icon=body.icon,
            min_price=body.min_price,
            max_price=body.max_price,
            sort_order=body.sort_order,
        )
        return GoodResponse.from_domain(good)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@goods_admin_router.patch("/{good_id}", response_model=GoodResponse)
async def update_good(good_id: UUID, body: UpdateGoodRequest):
    try:
        good = await dependencies.usecases.goods.update.execute(
            good_id=good_id,
            name=body.name,
            icon=body.icon,
            min_price=body.min_price,
            max_price=body.max_price,
            is_active=body.is_active,
            sort_order=body.sort_order,
        )
        return GoodResponse.from_domain(good)
    except ValueError as e:
        status = 404 if "not found" in str(e).lower() else 400
        raise HTTPException(status_code=status, detail=str(e))


@goods_admin_router.delete("/{good_id}", status_code=204)
async def delete_good(good_id: UUID):
    try:
        await dependencies.usecases.goods.delete.execute(good_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
