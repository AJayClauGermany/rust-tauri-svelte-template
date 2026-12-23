#!/usr/bin/env bash
# Environment variables, as described in `.env.schema`:
#
#   scripts/env.sh show              say which values are missing or wrong
#   scripts/env.sh run <command>     run a command with the values, if they are all right
#   scripts/env.sh generate          regenerate the types for Rust and TypeScript
#   scripts/env.sh check             fail if the types are out of date
#
# Always names the path. Otherwise varlock follows `varlock.loadPath` in `package.json`, which agents
# can write, to a schema that may run commands.
set -euo pipefail
cd "$(dirname "$0")/.."
export VARLOCK_TELEMETRY_DISABLED=1

command="${1:-show}"
shift || true
case "$command" in
  show)
    if [[ -n "${FENCE_SANDBOX:-}" ]]; then
      echo "The sandbox hides values. Read .env.schema, and ask the user to run: mask env" >&2
      exit 1
    fi
    varlock load --path ./
    ;;
  run)
    # `scripts/agent.sh` already did this before it started the sandbox.
    if [[ -n "${FENCE_SANDBOX:-}" ]]; then
      exec "$@"
    fi
    exec varlock run --path ./ -- "$@"
    ;;
  # These name the file, not the folder, which leaves out everyone's own values.
  generate)
    varlock codegen --path .env.schema
    ;;
  check)
    directory="$(mktemp -d)"
    trap 'rm -rf "$directory"' EXIT
    cp .env.schema "$directory"
    varlock codegen --path "$directory/.env.schema" >/dev/null
    if ! (cd "$directory" && find . -type f ! -name .env.schema) | while read -r file; do
      diff -u "$file" "$directory/$file"
    done; then
      echo "error: the types do not match .env.schema. Run: mask bindings" >&2
      exit 1
    fi
    ;;
  *)
    echo "usage: scripts/env.sh show|run|generate|check" >&2
    exit 2
    ;;
esac
