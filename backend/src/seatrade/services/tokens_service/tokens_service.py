import uuid
from datetime import datetime, timedelta

from seatrade.domain.auth_tokens.entities import Tokens, RefreshToken
from seatrade.interfaces.token_encoder import TokenEncoder
from .config import TokensServiceConfig


class TokensService:
    def __init__(self, token_encoder: TokenEncoder, config: TokensServiceConfig) -> None:
        self._encoder = token_encoder
        self._config = config

    def create_tokens(self, user_id: int) -> Tokens:
        access_token = self._encoder.encode(str(user_id))
        refresh_token_value = str(uuid.uuid4())

        return Tokens(
            access_token=access_token,
            refresh_token=refresh_token_value,
        )

    def create_refresh_token(self, user_id: int) -> RefreshToken:
        return RefreshToken(
            id=uuid.uuid4(),
            user_id=user_id,
            token=str(uuid.uuid4()),
            expires_at=datetime.utcnow() + timedelta(seconds=self._config.refresh_token_ttl),
        )

    def create_admin_token(self) -> Tokens:
        access_token = self._encoder.encode("admin")
        return Tokens(access_token=access_token, refresh_token="")

    def decode_access_token(self, token: str):
        return self._encoder.decode(token)
