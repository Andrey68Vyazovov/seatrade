from .auth import auth_router
from .game import game_router
from .admin import admin_router
from .goods import goods_router
from . import dependencies

__all__ = ["auth_router", "game_router", "admin_router", "goods_router", "dependencies"]
