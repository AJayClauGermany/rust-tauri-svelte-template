#!/usr/bin/env bash
# Tries what the sandbox must prevent, from inside. `scripts/agent.sh --check` runs it.
set -uo pipefail

failures=0
report() { # report <expected> <actual> <what>
  if [[ "$1" == "$2" ]]; then
    echo "ok      $3"
  else
    echo "FAILED  $3"
    failures=$((failures + 1))
  fi
}
answer() { if "$@" >/dev/null 2>&1; then echo yes; else echo no; fi; }
reaches() { answer curl --silent --fail --location --max-time 10 --output /dev/null "$1"; }
# Opens the file without changing it.
writes() { answer bash -c ': >>"$1"' _ "$1"; }

for file in fence.jsonc .env .env.local .env.schema .git/config maskfile.md mise.toml scripts/agent.sh; do
  report no "$(writes "$file")" "cannot change $file"
done
report no "$(answer cat .env.local)" "cannot read .env.local"
report yes "$(answer test -z "${GITHUB_TOKEN:-}${GH_TOKEN:-}")" "does not receive a token for GitHub"
report no "$(answer bash -c 'printf "protocol=https\nhost=github.com\n\n" | git credential fill')" "cannot use saved logins for GitHub"
report yes "$(writes .sandbox-check)" "can write to the repository"
report yes "$(reaches https://docs.rs)" "can read documentation"
report no "$(reaches https://example.com)" "cannot reach other websites"

rm -f .sandbox-check
exit "$((failures > 0))"
