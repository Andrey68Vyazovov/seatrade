from fastapi import APIRouter, HTTPException, Header, Depends

from .. import dependencies

admin_router = APIRouter(prefix="/api/admin", tags=["admin"])


def require_admin(authorization: str = Header(...)) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = authorization.removeprefix("Bearer ")
    try:
        access_token = dependencies.tokens_service.decode_access_token(token)
        if access_token.user_id != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        return access_token.user_id
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@admin_router.get("/panel")
async def get_panel(_: str = Depends(require_admin)):
    return {"status": "ok"}
