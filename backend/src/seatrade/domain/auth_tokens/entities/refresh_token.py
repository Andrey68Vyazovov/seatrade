import uuid
from dataclasses import dataclass
from datetime import datetime


@dataclass
class RefreshToken:
    id: uuid.UUID
    user_id: int
    token: str
    expires_at: datetime
