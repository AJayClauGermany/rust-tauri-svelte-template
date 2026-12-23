#!/usr/bin/env bash
# Checks all SQL in `crates/storage` against its migrations, and saves the result in `.sqlx` so that
# compiling needs no database. Run it after changing a query or a migration. With `--check`, fails
# if that was forgotten. Needs sqlx-cli: `mask sql` provides it,
# or use `cargo install sqlx-cli`.
set -euo pipefail
cd "$(dirname "$0")/../crates/storage"

directory="$(mktemp -d)"
trap 'rm -rf "$directory"' EXIT
export DATABASE_URL="sqlite:$directory/schema.db"

cargo sqlx database setup
cargo sqlx prepare "$@" -- --all-features --all-targets
