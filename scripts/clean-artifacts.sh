#!/usr/bin/env sh
set -eu

PROJECT_ROOT="$(CDPATH="" cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$PROJECT_ROOT"

rm -rf export examples/out dist coverage playwright-report test-results

echo "Removed generated build, coverage, browser, and example output artifacts."
