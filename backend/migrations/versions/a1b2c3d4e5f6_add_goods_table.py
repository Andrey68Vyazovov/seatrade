"""add goods table

Revision ID: a1b2c3d4e5f6
Revises: 13ba2c34bd1b
Create Date: 2026-05-31 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, None] = '13ba2c34bd1b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'goods',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.TEXT(), nullable=False),
        sa.Column('icon', sa.VARCHAR(50), nullable=False),
        sa.Column('min_price', sa.INTEGER(), nullable=False),
        sa.Column('max_price', sa.INTEGER(), nullable=False),
        sa.Column('is_active', sa.BOOLEAN(), nullable=False, server_default=sa.text('true')),
        sa.Column('sort_order', sa.INTEGER(), nullable=False, server_default=sa.text('0')),
        sa.Column('created_at', postgresql.TIMESTAMP(), nullable=False, server_default=sa.text('now()')),
        sa.PrimaryKeyConstraint('id'),
        sa.CheckConstraint('min_price > 0', name='goods_min_price_positive'),
        sa.CheckConstraint('max_price >= min_price', name='goods_max_price_gte_min'),
        schema='public',
    )
    op.create_index(op.f('ix_public_goods_id'), 'goods', ['id'], unique=False, schema='public')
    op.create_index('ix_public_goods_is_active', 'goods', ['is_active'], schema='public')


def downgrade() -> None:
    op.drop_index('ix_public_goods_is_active', table_name='goods', schema='public')
    op.drop_index(op.f('ix_public_goods_id'), table_name='goods', schema='public')
    op.drop_table('goods', schema='public')
