#!/usr/bin/env bash
# Installs what `mise bootstrap` does, where that fails because GitHub's API is blocked, as in many cloud
# sessions. Uses crates.io, npm and apt instead. Safe to repeat.
#
#   scripts/setup-without-mise.sh             everything but Tauri's libraries
#   scripts/setup-without-mise.sh --desktop   those too, on Debian and Ubuntu
#
# Needs Node.js, pnpm and rustup. Leaves out fence, because a cloud session is a sandbox already.
set -euo pipefail
cd "$(dirname "$0")/.."

# The version of a tool in `mise.toml`, so that there is only one place to change it.
version() {
  sed -nE "s#^\"?$1\"? = (\{ version = )?\"([^\"]+)\".*#\2#p" mise.toml
}

has() { # has <version> <command to print it>
  local wanted="$1"
  shift
  [[ "$("$@" 2>/dev/null)" == *"$wanted"* ]]
}

# Compiled together, which shares the work.
crates=()
wanted="$(version mask)" && has "$wanted" mask --version || crates+=("mask@$wanted")
wanted="$(version cargo-deny)" && has "$wanted" cargo deny --version || crates+=("cargo-deny@$wanted")
wanted="$(version cargo:cargo-shear)" && has "$wanted" cargo shear --version || crates+=("cargo-shear@$wanted")
if ((${#crates[@]})); then
  echo "Compiling ${crates[*]}. This takes some minutes, once."
  cargo install --quiet --locked "${crates[@]}"
fi

wanted="$(version cargo-nextest)"
if ! has "$wanted" cargo nextest --version; then
  case "$(uname)" in
    Darwin) platform=mac ;;
    *) platform="$([[ "$(uname -m)" == aarch64 ]] && echo linux-arm || echo linux)" ;;
  esac
  curl -fsSL "https://get.nexte.st/$wanted/$platform" | tar xz -C "${CARGO_HOME:-$HOME/.cargo}/bin" ||
    cargo install --quiet --locked "cargo-nextest@$wanted"
fi

wanted="$(version github:dmno-dev/varlock)"
has "$wanted" varlock --version || npm install --global --silent "varlock@$wanted"

if [[ -f package.json ]]; then
  pnpm install
  # Cloud sessions may come with a browser, which `web/playwright.config.ts` finds.
  if [[ ! -e "${PLAYWRIGHT_BROWSERS_PATH:-}/chromium" ]]; then
    pnpm --filter web exec playwright install --no-shell chromium
  fi
else
  # After `mask eject rust`, for `mask check docs`.
  npm install --global --silent \
    "@fission-ai/openspec@$(version npm:@fission-ai/openspec)" "archgate@$(version npm:archgate)"
fi

if [[ "${1:-}" == --desktop ]]; then
  mapfile -t packages < <(sed -nE '/^# What Tauri needs/,/^$/s/^"apt:([^"]+)".*/\1/p' mise.toml)
  sudo="$([[ "$(id -u)" == 0 ]] || echo sudo)"
  $sudo apt-get update
  $sudo apt-get install -y "${packages[@]}"
fi

echo "Done. Try: mask check"
