#!/usr/bin/env sh
set -e

export PYTHONPATH="/app/src:${PYTHONPATH}"

python3.11 /app/src/start.py
