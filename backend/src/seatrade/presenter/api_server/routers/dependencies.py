from fastapi import Header, HTTPException

from seatrade.services.tokens_service import TokensService
from seatrade.usecases.usecase_builder import UseCases

usecases: UseCases = None  # type: ignore[assignment]
tokens_service: TokensService = None  # type: ignore[assignment]


def require_admin(authorization: str = Header(...)) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = authorization.removeprefix("Bearer ")
    try:
        access_token = tokens_service.decode_access_token(token)
        if access_token.user_id != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        return access_token.user_id
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
