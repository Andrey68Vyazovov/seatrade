from abc import ABC, abstractmethod
from uuid import UUID

from seatrade.domain.goods.entities import Good


class GoodsRepository(ABC):
    @abstractmethod
    async def list_all(self) -> list[Good]: ...

    @abstractmethod
    async def list_active(self) -> list[Good]: ...

    @abstractmethod
    async def get_by_id(self, good_id: UUID) -> Good | None: ...

    @abstractmethod
    async def create(self, good: Good) -> Good: ...

    @abstractmethod
    async def update(self, good: Good) -> Good: ...

    @abstractmethod
    async def delete(self, good_id: UUID) -> None: ...
