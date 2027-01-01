#!/usr/bin/env bash
# Runs an agent, or any other command, with the limits in `fence.jsonc`:
#
#   scripts/agent.sh claude --resume
#   scripts/agent.sh --check          say whether the sandbox works on this computer
#
# Secrets in `.env.schema` do not reach it. Those marked `@proxy(domain="…")` are replaced by a
# placeholder, and varlock puts in the real value when a request leaves for that domain.
set -euo pipefail
cd "$(dirname "$0")/.."
export VARLOCK_TELEMETRY_DISABLED=1

if [[ $# == 0 ]]; then
  echo "usage: scripts/agent.sh <command>|--check" >&2
  exit 2
fi
if [[ -n "${FENCE_SANDBOX:-}" ]]; then
  echo "error: this is already the sandbox" >&2
  exit 1
fi

# Runs in the environment that varlock prepared.
if [[ "$1" == --inside-varlock ]]; then
  shift
  # Keeps Git and `gh` from using saved logins. fence's own rule against `git push` only applies to the command
  # it starts, not to what an agent runs later. Its strict mode does, but blocks rustup, and needs Linux.
  unset GH_TOKEN
  count="${GIT_CONFIG_COUNT:-0}"
  export GIT_CONFIG_COUNT="$((count + 1))" GIT_TERMINAL_PROMPT=0
  export "GIT_CONFIG_KEY_$count=credential.helper" "GIT_CONFIG_VALUE_$count="
  if [[ -n "${AGENT_PROXY_DIRECTORY:-}" ]]; then
    # Hosts that `fence.jsonc` does not allow go to varlock. It refuses those without a secret, because
    # of `egress=strict` in the schema.
    settings="$AGENT_PROXY_DIRECTORY/fence.json"
    printf '{"extends":"%s/fence.jsonc","network":{"defaultAction":"proxy","upstreamProxy":"%s"}}' \
      "$PWD" "$HTTPS_PROXY" >"$settings"
    exec fence --settings "$settings" -- "$@"
  fi
  exec fence -- "$@"
fi

# On Linux, files that do not exist yet cannot be protected. Without this, an agent could create
# `.env.local` with a command in it, which varlock would run outside the sandbox. Nor can folders be made
# writable before they exist, such as `~/.cache`.
touch .env .env.local
mkdir -p ~/.cache ~/.config/{fence,git,mise,varlock} ~/.local/share/mise

if [[ "$(uname)" == Linux ]]; then
  # Where the system forbids private networks, fence continues without one, and programs that ignore
  # the proxy could reach any host.
  inside="$(fence -- readlink /proc/self/ns/net 2>/dev/null | tail -n 1 || true)"
  if [[ "$inside" != net:* || "$inside" == "$(readlink /proc/self/ns/net)" ]]; then
    echo "error: this system does not allow the sandbox. Run \`fence --linux-features\` to see why." >&2
    echo "On Ubuntu, AppArmor is the usual reason: https://github.com/fencesandbox/fence/blob/main/docs/troubleshooting.md" >&2
    exit 1
  fi
fi

case "$1" in
  --check) set -- bash scripts/agent-check.sh ;;
  # Codex has a sandbox of its own, which cannot start inside another. This one replaces it.
  codex) set -- codex --sandbox danger-full-access "${@:2}" ;;
esac

if grep -qE '^#.*@proxy\(' .env.schema; then
  # Not in `/tmp`, of which the sandbox has its own.
  AGENT_PROXY_DIRECTORY="$(mktemp -d ~/.cache/agent-proxy.XXXXXX)"
  export AGENT_PROXY_DIRECTORY
  trap 'rm -rf "$AGENT_PROXY_DIRECTORY"' EXIT
  varlock proxy run --path ./ --new --cert-dir "$AGENT_PROXY_DIRECTORY" -- \
    scripts/agent.sh --inside-varlock "$@"
else
  exec varlock run --path ./ --inject vars --filter '!@sensitive' -- \
    scripts/agent.sh --inside-varlock "$@"
fi
