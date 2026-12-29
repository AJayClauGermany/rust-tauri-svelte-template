#!/usr/bin/env bash
# Reduces this template to one half:
#
#   scripts/eject.sh rust         keep the crates that do not need Tauri
#   scripts/eject.sh web          keep web/, as a static site with SvelteKit
#   scripts/eject.sh web server   keep web/, with SvelteKit as its server
#   scripts/eject.sh web remote   the same, called through SvelteKit's experimental remote functions
#
# `scripts/eject/` holds what SvelteKit needs instead of Rust. It replaces files with the same path.
#
# Needs a clean working tree, so `git restore .` undoes it. Keeps `mise.toml` and `maskfile.md`, without
# the tools and commands that only the other half needs.
set -euo pipefail
cd "$(dirname "$0")/.."

target="${1:-}"
kind="${2:-static}"
case "$target $kind $#" in
  "rust static 1" | "web static "[12] | "web server 2" | "web remote 2") ;;
  *)
    echo "usage: scripts/eject.sh rust | web [static|server|remote]" >&2
    exit 2
    ;;
esac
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
# `shell.nix` adapts by itself, but not what CI runs in it.
sed -i.bak '/mask e2e desktop/,/if:/d' .github/workflows/nix.yml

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
  rm -f ./.github/workflows/web.yml ./.github/workflows/desktop.yml ./.github/workflows/platforms.yml ./.github/workflows/eject.yml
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
  sed -i.bak '/^# Which crates may depend/,/^\]$/d; /^ignore = \[$/,/^\]$/d' deny.toml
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
  sed -i.bak '/mask sql/d; /^env:/,/^$/d' .github/workflows/nix.yml
  sed -i.bak 's/, "rust"//; s/, `package.json` and `rust-toolchain.toml`/ and `package.json`/; /cargo/d' mise.toml
  sed -i.bak '/@generateRustEnv/d' .env.schema
  rm -rf ./crates ./.cargo ./.config ./target ./scripts/sql.sh
  rm -f ./docs/decisions/ARCH-001-* ./docs/decisions/ARCH-003-*
  rm -f ./Cargo.toml ./Cargo.lock ./clippy.toml ./deny.toml ./rust-toolchain.toml ./rustfmt.toml
  rm -rf ./.github/drafts
  rm -f ./.github/workflows/rust.yml ./.github/workflows/desktop.yml ./.github/workflows/platforms.yml ./.github/workflows/eject.yml
  rm -rf ./web/src/lib/platform/tauri ./web/src/lib/platform/web/wasm
  rm -f ./web/src/lib/platform/command.ts ./web/scripts/wasm.ts
  sed -i.bak 's/"tauri", "web"/"web"/; s/, "allowTypeOnly": \["tauri"\]//; /[tT]auri/d; /Generated for every command/d; /what only the desktop app/d' .fallowrc.jsonc
  sed -i.bak 's|, "web/src/lib/platform/web/wasm/\*\*"||; s|"scripts/eject/\*\*"||' .fallowrc.jsonc
  # SvelteKit takes over from `index.html` and `main.ts`.
  rm -f ./web/index.html ./web/src/main.ts ./web/scripts/service-worker.ts
  sed -i.bak 's|"web/src/main.ts"|"web/src/routes/dev/contract/+page.ts"|; /Only makes sense once it is in place/d; /scripts\/eject/d' vite.config.ts
  mkdir -p web/src/routes
  mv web/src/App.svelte web/src/routes/+page.svelte
  cp -R scripts/eject/kit/. .
  if [[ "$kind" == remote ]]; then
    cp -R scripts/eject/server/. .
    rm -rf ./web/src/routes/api
  fi
  cp -R "scripts/eject/$kind/." .
  sed -i.bak 's|, "src/lib/platform/web/wasm/\*.js"||' web/tsconfig.json
  if [[ "$kind" != static ]]; then
    adapter=@sveltejs/adapter-node@^6.0.0
    edit_command describe build "Build the server for release, into web/build. Start it with: node web/build"
    # Without the server, there is nothing to use offline.
    rm -rf ./web/src/service-worker ./web/src/lib/platform/web/service-worker.ts
    pnpm --filter web pkg set 'scripts.check=svelte-check --tsconfig tsconfig.svelte.json --fail-on-warnings && effect-tsgo diagnostics --strict --project tsconfig.json'
    # Only the routes and the platform may use what is on the server.
    sed -i.bak 's|^\( *\){ "name": "features".*|\1{ "name": "server", "patterns": ["web/src/lib/server/**"] },\n&|; s|^\( *\){ "from": "features".*|&\n\1{ "from": "server", "allow": ["platform"] },|; /"from": "\(web\|app\)"/s/"platform"/&, "server"/' .fallowrc.jsonc
    # What the example cannot do without its server.
    sed -i.bak 's|^\( *\)EmptyName: () =>.*|&\n\1Unreachable: () => "The server does not answer. Try again later.",|' web/src/lib/greeting/Greeter.svelte
  else
    adapter=@sveltejs/adapter-static@^4.0.0
  fi
  rm -f ./vite.config.ts.bak ./.fallowrc.jsonc.bak ./web/tsconfig.json.bak ./web/src/lib/greeting/Greeter.svelte.bak
  pnpm pkg delete scripts.desktop scripts.bindings 'scripts["e2e:desktop"]'
  pnpm --filter web remove @tauri-apps/api @tauri-apps/plugin-http @tauri-apps/plugin-notification
  pnpm --filter web pkg set 'scripts.prepare=svelte-kit sync'
  pnpm --filter web add --save-dev @sveltejs/kit@^3.0.0 "$adapter"
  pnpm --filter web exec svelte-kit sync
  pnpm exec vp fmt web
fi

rm -f ./mise.toml.bak ./fence.jsonc.bak ./.env.schema.bak ./.github/workflows/setup.yml.bak ./.github/workflows/nix.yml.bak
rm -rf ./scripts/eject ./scripts/eject.sh ./docs/recipes.md
echo "Done. README.md and AGENTS.md still describe the full template; trim them to match."
