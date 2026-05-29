from fastapi import APIRouter, Depends

from .schema import StartResponse, SyncRequest, SyncResponse
from .auth_dep import get_current_user_id
from . import balance_store

game_router = APIRouter(prefix="/api/game", tags=["game"])


@game_router.post("/start", response_model=StartResponse)
def start_game(user_id: str = Depends(get_current_user_id)):
    gold = balance_store.start(user_id)
    return StartResponse(gold=gold)


@game_router.post("/sync", response_model=SyncResponse)
def sync_balance(body: SyncRequest, user_id: str = Depends(get_current_user_id)):
    gold, game_over = balance_store.sync(user_id, body.delta)
    return SyncResponse(gold=gold, game_over=game_over)
