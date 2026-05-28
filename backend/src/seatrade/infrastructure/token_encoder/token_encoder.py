import hashlib
import hmac
import json
import base64

from seatrade.domain.auth_tokens.value_objects import AccessToken
from seatrade.interfaces.token_encoder import TokenEncoder
from .config import TokenEncoderConfig


class HMACTokenEncoder(TokenEncoder):
    def __init__(self, config: TokenEncoderConfig) -> None:
        self._secret = config.secret.encode()

    def encode(self, user_id: str) -> str:
        payload = json.dumps({"user_id": user_id}).encode()
        token = base64.urlsafe_b64encode(payload).decode()
        sig = hmac.new(self._secret, payload, hashlib.sha256).hexdigest()
        return f"{token}.{sig}"

    def decode(self, token: str) -> AccessToken:
        try:
            encoded, sig = token.rsplit(".", 1)
            payload = base64.urlsafe_b64decode(encoded.encode())
            expected_sig = hmac.new(self._secret, payload, hashlib.sha256).hexdigest()
            if not hmac.compare_digest(sig, expected_sig):
                raise ValueError("Invalid token signature")
            data = json.loads(payload)
            return AccessToken(value=token, user_id=data["user_id"])
        except Exception as e:
            raise ValueError(f"Invalid token: {e}") from e
