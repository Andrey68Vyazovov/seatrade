from fastapi import HTTPException, Header
from .. import dependencies


def get_current_user_id(authorization: str = Header(...)) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = authorization.removeprefix("Bearer ")
    try:
        access_token = dependencies.tokens_service.decode_access_token(token)
        return access_token.user_id
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
