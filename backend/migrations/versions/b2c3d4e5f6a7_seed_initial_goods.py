"""seed initial goods

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-05-31 00:00:01.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = 'b2c3d4e5f6a7'
down_revision: Union[str, None] = 'a1b2c3d4e5f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

GOODS = [
    {'name': 'Рыба',     'icon': '🐟', 'min_price': 8,  'max_price': 15, 'sort_order': 0},
    {'name': 'Лес',      'icon': '🌲', 'min_price': 10, 'max_price': 18, 'sort_order': 1},
    {'name': 'Уголь',    'icon': '⚫', 'min_price': 12, 'max_price': 20, 'sort_order': 2},
    {'name': 'Вино',     'icon': '🍷', 'min_price': 25, 'max_price': 40, 'sort_order': 3},
    {'name': 'Пряности', 'icon': '🌶️', 'min_price': 45, 'max_price': 80, 'sort_order': 4},
]


def upgrade() -> None:
    op.execute(
        sa.text("""
            INSERT INTO public.goods (id, name, icon, min_price, max_price, is_active, sort_order, created_at)
            VALUES
              (gen_random_uuid(), 'Рыба',     '🐟', 8,  15, true, 0, now()),
              (gen_random_uuid(), 'Лес',      '🌲', 10, 18, true, 1, now()),
              (gen_random_uuid(), 'Уголь',    '⚫', 12, 20, true, 2, now()),
              (gen_random_uuid(), 'Вино',     '🍷', 25, 40, true, 3, now()),
              (gen_random_uuid(), 'Пряности', '🌶️', 45, 80, true, 4, now())
        """)
    )


def downgrade() -> None:
    op.execute(sa.text("DELETE FROM public.goods WHERE name IN ('Рыба', 'Лес', 'Уголь', 'Вино', 'Пряности')"))
