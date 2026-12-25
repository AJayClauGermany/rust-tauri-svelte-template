#!/usr/bin/env bash
# Reduces this template to one half:
#
#   scripts/eject.sh rust   keep the crates that do not need Tauri
#   scripts/eject.sh web    keep web/
#
# Needs a clean working tree, so `git restore .` undoes it. Keeps `mise.toml` and `maskfile.md`, without
# the tools and commands that only the other half needs.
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

# Changes one command in `maskfile.md`. Fails if there is no such command.
edit_command() { # edit_command drop|describe|run <command> [text]
  # `$(…)` also removes the empty line that dropping the last command leaves behind.
  commands="$(action="$1" name="$2" text="${3:-}" awk '
    BEGIN { action = ENVIRON["action"] }
    !fenced && /^##+ / {
      level = index($0, " ") - 1
      title = substr($0, level + 2)
      sub(/ [(\[].*/, "", title)
      if (level <= dropping) dropping = 0
      current = title == ENVIRON["name"]
      if (current) found = 1
      if (current && action == "drop") dropping = level
    }
    /^```/ {
      fenced = !fenced
      if (current && fenced && action == "run") { print; print ENVIRON["text"]; skipping = 1; next }
      skipping = 0
    }
    current && action == "describe" && /^> / { print "> " ENVIRON["text"]; next }
    !dropping && !skipping
    END { exit !found }
  ' maskfile.md)"
  printf '%s\n' "$commands" >maskfile.md
}
# Removes commands, including their parts.
drop() { for name in "$@"; do edit_command drop "$name"; done; }

drop eject icons inspect "build desktop" "e2e desktop" "dev desktop"
sed -i.bak '/^# What Tauri needs/,/^$/{/./d;}' mise.toml

if [[ "$target" == rust ]]; then
  drop dev logs slow browser review e2e look "check web" "test web" "build web"
  edit_command run fix "cargo fmt --all"
  edit_command describe fix "Format everything"
  edit_command run check "mask check rust && mask check docs && scripts/env.sh check"
  edit_command run "check rust" "cargo fmt --check && cargo lint && cargo shear && cargo deny check"
  edit_command describe "check rust" "Check the Rust code"
  edit_command run test "mask test rust"
  edit_command describe "test rust" "Test the Rust code"
  edit_command describe test "Run all tests"
  edit_command run build "mask build cli"
  edit_command describe build "Build everything for release"
  edit_command run bindings "scripts/env.sh generate"
  edit_command describe bindings "Regenerate the types after changing .env.schema"
  node="$(cat .node-version)"
  openspec="$(sed -n 's/.*"@fission-ai\/openspec": "\(.*\)".*/\1/p' package.json)"
  archgate="$(sed -n 's/.*"archgate": "\(.*\)".*/\1/p' package.json)"
  # Only the frontend needs more than tools.
  sed -i.bak 's/"node", "pnpm", "rust"/"rust"/; s/^# These have their versions.*/# Its version is in `rust-toolchain.toml`./; /^# Runs last/,$d' mise.toml
  if [[ "$(git config --get core.hooksPath)" == .vite-hooks/_ ]]; then
    git config --unset core.hooksPath
  fi
  rm -rf ./web ./crates/desktop ./crates/wasm ./node_modules ./.vite-hooks
  rm -f ./package.json ./pnpm-lock.yaml ./pnpm-workspace.yaml ./vite.config.ts ./.node-version ./.fallowrc.jsonc
  rm -rf ./.github/drafts
  rm -f ./.github/workflows/web.yml ./.github/workflows/desktop.yml ./.github/workflows/eject.yml
  # Without `package.json`, mise installs what `scripts/docs.sh` needs.
  sed -i.bak "s|^\[tools\]|&\nnode = \"$node\"\n\"npm:@fission-ai/openspec\" = \"$openspec\"\n\"npm:archgate\" = \"$archgate\"|" mise.toml
  sed -i.bak '/setup-vp/,/cache: true/d; s|vp run docs:check|scripts/docs.sh check|; s|^\( *\)# Installs.*|\1- uses: jdx/mise-action@v5\n\1  with:\n\1    install_args: node npm:@fission-ai/openspec npm:archgate|' .github/workflows/docs.yml
  rm -f ./docs/tsconfig.json ./.github/workflows/docs.yml.bak
  # These are about how the frontend and the core fit together.
  rm -f ./docs/decisions/ARCH-*.md
  # Nothing runs in a browser any more.
  rm -f ./crates/core/clippy.toml
  sed -i.bak '/wasm/d; /browser/d; /WebAssembly/d' .cargo/config.toml rust-toolchain.toml
  sed -i.bak '/^# For the browser/,$d' Cargo.toml
  # Nor does TypeScript read environment variables.
  sed -i.bak '/effect-plugin/d; /@generateEffectConfig/d' .env.schema
  sed -i.bak '/\.vite-hooks/d' fence.jsonc
  # Neither does Tauri exist to be kept out of the other crates.
  sed -i.bak '/^# Which crates may depend/,/^\]$/d' deny.toml
  rm -f ./.cargo/config.toml.bak ./rust-toolchain.toml.bak ./Cargo.toml.bak ./deny.toml.bak
  cargo update --workspace # drops the removed crates from Cargo.lock
else
  drop cli tui sql mutants prove "check rust" "test rust" "build cli"
  edit_command run e2e "mask e2e web"
  edit_command describe e2e "Run the end-to-end tests in a browser"
  edit_command describe build "Build the web app for release"
  edit_command run bindings "scripts/env.sh generate"
  edit_command describe bindings "Regenerate the types after changing .env.schema"
  sed -i.bak '/rust-cache/d; /mask sql/d; /^env:/,/^$/d' .github/workflows/setup.yml
  sed -i.bak 's/, "rust"//; s/, `package.json` and `rust-toolchain.toml`/ and `package.json`/; /cargo/d' mise.toml
  sed -i.bak '/@generateRustEnv/d' .env.schema
  rm -rf ./crates ./.cargo ./.config ./target ./scripts/sql.sh
  rm -f ./docs/decisions/ARCH-001-*
  rm -f ./Cargo.toml ./Cargo.lock ./clippy.toml ./deny.toml ./rust-toolchain.toml ./rustfmt.toml
  rm -rf ./.github/drafts
  rm -f ./.github/workflows/rust.yml ./.github/workflows/desktop.yml ./.github/workflows/eject.yml
  rm -rf ./web/src/lib/platform/tauri ./web/src/lib/platform/web/wasm
  rm -f ./web/src/lib/platform/command.ts ./web/src/lib/testing/load-wasm.ts ./web/scripts/wasm.ts
  sed -i.bak '/[wW]asm/d' web/vite.config.ts
  sed -i.bak 's|, "src/lib/platform/web/wasm/\*.js"||' web/tsconfig.json
  rm -f ./web/vite.config.ts.bak ./web/tsconfig.json.bak
  sed -i.bak 's/"tauri", "web"/"web"/; /tauri/d; /Generated for every command/d' .fallowrc.jsonc
  rm -f ./.fallowrc.jsonc.bak
  # Without Rust, the example backend is TypeScript.
  cat >web/src/lib/platform/backend.ts <<'TS'
import { Context, type Effect } from "effect";

interface Greeting {
  readonly message: string;
}

export type GreetError =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

/** Your own application logic, or calls to a server. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
TS
  cat >web/src/lib/platform/web/backend.ts <<'TS'
import { Effect, Layer } from "effect";

import { Backend, type GreetError } from "../backend.ts";

const MAX_NAME_LENGTH = 50;

export const WebBackend = Layer.succeed(Backend, {
  greet: Effect.fn("WebBackend.greet")(function* (input: string) {
    const name = input.trim();
    if (name === "") {
      return yield* Effect.fail<GreetError>({ _tag: "EmptyName" });
    }
    if (Array.from(name).length > MAX_NAME_LENGTH) {
      return yield* Effect.fail<GreetError>({ _tag: "NameTooLong", max: MAX_NAME_LENGTH });
    }
    return { message: `Hello, ${name}!` };
  }),
});
TS
  cat >web/src/lib/platform/index.ts <<'TS'
import type { PlatformLayer } from "./platform.ts";
import { WebPlatform } from "./web/index.ts";

export const PlatformLive: PlatformLayer = WebPlatform;
TS
  pnpm pkg delete scripts.desktop scripts.bindings 'scripts["e2e:desktop"]'
  pnpm --filter web remove @tauri-apps/api @tauri-apps/plugin-http @tauri-apps/plugin-notification
  pnpm exec vp fmt web
fi

rm -f ./mise.toml.bak ./fence.jsonc.bak ./.env.schema.bak ./.github/workflows/setup.yml.bak ./scripts/eject.sh
echo "Done. README.md and AGENTS.md still describe the full template; trim them to match."
