import uuid
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class User:
    id: uuid.UUID
    username: str
    password_hash: str
    created_at: datetime = field(default_factory=datetime.utcnow)
    email: str | None = None
