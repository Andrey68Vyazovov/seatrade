from dataclasses import dataclass


@dataclass(frozen=True)
class AccessToken:
    value: str
    user_id: str
