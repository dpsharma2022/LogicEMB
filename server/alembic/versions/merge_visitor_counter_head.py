"""Merge the site visitor counter migration into the main schema history."""

from typing import Sequence, Union


revision: str = "merge_visitor_counter_20261223"
down_revision: Union[str, Sequence[str], None] = ("2eacc9edacd7", "visitor_counter_001")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
