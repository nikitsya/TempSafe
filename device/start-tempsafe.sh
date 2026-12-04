#!/usr/bin/env bash
cd -- "$(dirname -- "$0")" || exit 1
if [[ ! -x .venv/bin/python ]]; then
    echo 'Python environment not found: .venv/bin/python'
    exit 1
fi
exec .venv/bin/python -u start_tempsafe.py
