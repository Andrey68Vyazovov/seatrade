"""drop sort_order from goods

Revision ID: c3d4e5f6a7b8
Revises: b2c3d4e5f6a7
Create Date: 2026-05-31 00:00:02.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = 'c3d4e5f6a7b8'
down_revision: Union[str, None] = 'b2c3d4e5f6a7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_column('goods', 'sort_order', schema='public')


def downgrade() -> None:
    op.add_column(
        'goods',
        sa.Column('sort_order', sa.INTEGER(), nullable=False, server_default=sa.text('0')),
        schema='public',
    )
