from fastapi import APIRouter, HTTPException

from .. import dependencies
from .schema import LoginRequest, RegisterRequest, TokensResponse

auth_router = APIRouter(prefix="/api/auth", tags=["auth"])


@auth_router.post("/register", response_model=TokensResponse)
async def register(body: RegisterRequest):
    try:
        result = await dependencies.usecases.auth.register.execute(body.username, body.password)
        return TokensResponse(access_token=result.tokens.access_token, role=result.role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@auth_router.post("/login", response_model=TokensResponse)
async def login(body: LoginRequest):
    try:
        result = await dependencies.usecases.auth.login.execute(body.username, body.password)
        return TokensResponse(access_token=result.tokens.access_token, role=result.role)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
