from pydantic import BaseModel


class StartResponse(BaseModel):
    gold: int


class SyncRequest(BaseModel):
    delta: int


class SyncResponse(BaseModel):
    gold: int
    game_over: bool
