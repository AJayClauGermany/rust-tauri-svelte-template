#!/usr/bin/env bash
# Reduces this template to one half:
#
#   scripts/eject.sh rust   keep the crates that do not need Tauri
#   scripts/eject.sh web    keep web/
#
# Needs a clean working tree, so `git restore .` undoes it.
set -euo pipefail
cd "$(dirname "$0")/.."

target="${1:-}"
if [[ "$target" != rust && "$target" != web ]]; then
  echo "usage: scripts/eject.sh rust|web" >&2
  exit 2
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "error: commit or stash your changes first" >&2
  exit 1
fi

if [[ "$target" == rust ]]; then
  if [[ "$(git config --get core.hooksPath)" == .vite-hooks/_ ]]; then
    git config --unset core.hooksPath
  fi
  rm -rf ./web ./crates/desktop ./node_modules ./.vite-hooks
  rm -f ./package.json ./pnpm-lock.yaml ./pnpm-workspace.yaml ./vite.config.ts ./.node-version
  rm -rf ./.github/drafts
  rm -f ./.github/workflows/web.yml ./.github/workflows/desktop.yml ./.github/workflows/eject.yml
  cargo update --workspace # drops the removed crates from Cargo.lock
else
  rm -rf ./crates ./.cargo ./.config ./target
  rm -f ./Cargo.toml ./Cargo.lock ./clippy.toml ./deny.toml ./rust-toolchain.toml ./rustfmt.toml
  rm -rf ./.github/drafts
  rm -f ./.github/workflows/rust.yml ./.github/workflows/desktop.yml ./.github/workflows/eject.yml
  rm -rf ./web/src/lib/platform/tauri
  cat >web/src/lib/platform/index.ts <<'TS'
export { WebPlatform as PlatformLive } from "./web/index.ts";
TS
  pnpm pkg delete scripts.desktop scripts.bindings 'scripts["e2e:desktop"]'
  pnpm --filter web remove @tauri-apps/api @tauri-apps/plugin-http @tauri-apps/plugin-notification
fi

rm -f ./scripts/eject.sh
rmdir ./scripts 2>/dev/null || true
echo "Done. README.md and AGENTS.md still describe the full template; trim them to match."
