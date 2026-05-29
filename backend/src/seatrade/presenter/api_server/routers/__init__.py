from .auth import auth_router
from .game import game_router
from . import dependencies

__all__ = ["auth_router", "game_router", "dependencies"]
