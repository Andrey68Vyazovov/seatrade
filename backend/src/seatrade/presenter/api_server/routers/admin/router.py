from fastapi import APIRouter, Depends

from ..dependencies import require_admin
from .goods import goods_admin_router

admin_router = APIRouter(prefix="/api/admin", tags=["admin"])
admin_router.include_router(goods_admin_router)


@admin_router.get("/panel")
async def get_panel(_: str = Depends(require_admin)):
    return {"status": "ok"}
