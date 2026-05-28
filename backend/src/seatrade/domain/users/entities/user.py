from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class User:
    username: str
    password_hash: str
    created_at: datetime = field(default_factory=datetime.utcnow)
    id: int | None = None
    email: str | None = None
    is_active: bool = True
