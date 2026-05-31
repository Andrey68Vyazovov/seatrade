from dataclasses import dataclass, field
from datetime import datetime
from uuid import UUID, uuid4


@dataclass
class Good:
    name: str
    icon: str
    min_price: int
    max_price: int
    id: UUID = field(default_factory=uuid4)
    is_active: bool = True
    sort_order: int = 0
    created_at: datetime = field(default_factory=datetime.utcnow)
