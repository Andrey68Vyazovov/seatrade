#!/usr/bin/env sh
set -e

export PYTHONPATH="/app/src:${PYTHONPATH}"

alembic upgrade head

python3.11 /app/src/start.py
