from abc import ABC, abstractmethod

from seatrade.domain.auth_tokens.value_objects import AccessToken


class TokenEncoder(ABC):
    @abstractmethod
    def encode(self, user_id: str) -> str: ...

    @abstractmethod
    def decode(self, token: str) -> AccessToken: ...
