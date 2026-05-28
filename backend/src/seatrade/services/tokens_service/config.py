from dataclasses import dataclass


@dataclass
class TokensServiceConfig:
    access_token_ttl: int
    refresh_token_ttl: int
