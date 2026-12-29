#!/usr/bin/env bash
# Turns this template into a project:
#
#   scripts/init.sh <name> [identifier] [icon]   such as: scripts/init.sh "My Notes" org.example.my-notes notes.svg
#   scripts/init.sh check                        fail if a project was made from the template, but not turned into one
#
# Sets the names and the icon, and removes the example, `scripts/eject.sh` and what is only about the
# template. So eject first. The identifier is where a desktop app keeps its data. An icon is a square SVG.
#
# Needs a clean working tree, so `git restore .` undoes it. Removes itself.
set -euo pipefail

fail() {
  echo "error: $1" >&2
  exit 1
}

name="${1:-}"
identifier="${2:-}"
icon="${3:-}"
[[ -z "$icon" ]] || icon="$(cd "$(dirname "$icon")" && pwd)/$(basename "$icon")"
cd "$(dirname "$0")/.."

if [[ "$name" == check && $# == 1 ]]; then
  repository="$(basename "${GITHUB_REPOSITORY:-$(git remote get-url origin 2>/dev/null || true)}" .git)"
  # Forks of the template have its name, and without a name there is no telling.
  if [[ -n "$repository" && "$(tr '[:upper:]' '[:lower:]' <<<"$repository")" != rust-tauri-svelte-template ]]; then
    fail 'this project still has the names, the icon and the example of the template. README.md says how to start: mask init "My Notes"'
  fi
  exit 0
fi

if (($# < 1 || $# > 3)); then
  sed -n '4,5s/^# *//p' "$0" >&2
  exit 2
fi
# It becomes the name of files, and is written into JSON and HTML.
case "$name" in
  "" | " "* | *" " | *[\"\\/:*?\<\>\|{}]* | *[[:cntrl:]]*) fail "the name becomes the name of files, so it has to do without \" \\ / : * ? < > | { } and spaces around it" ;;
esac
if [[ -d crates/desktop ]]; then
  [[ "$identifier" =~ ^[A-Za-z][A-Za-z0-9-]*(\.[A-Za-z0-9-]+)+$ ]] ||
    fail 'a desktop app needs an identifier that nobody else has, such as org.example.my-notes. Changing it later loses the data of the people who use the app'
  # macOS takes a folder that ends like this for the app itself.
  [[ "$identifier" != *.app ]] || fail "the identifier must not end in .app"
fi
if [[ -n "$icon" ]]; then
  [[ -d web ]] || fail "without web/, there is nothing that has an icon"
  grep -q "<svg" "$icon" 2>/dev/null || fail "$icon is not an SVG"
fi
# Files that Git does not know, such as the icon, are not in the way.
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || fail "commit or stash your changes first"

# What a program is called: "My Notes" becomes my-notes.
program="$(LC_ALL=C tr '[:upper:]' '[:lower:]' <<<"$name" | LC_ALL=C sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')"
if [[ ! "$program" =~ ^[a-z] ]]; then
  program="${identifier##*.}"
fi
[[ "$program" =~ ^[A-Za-z] ]] || fail "the name needs a letter from A to Z, to name the program after it"

# Replaces text in a file, once in each line. Fails if it is not there.
replace() { # replace <file> <text> <new text>
  text="$2" new="$3" awk '
    (start = index($0, ENVIRON["text"])) {
      $0 = substr($0, 1, start - 1) ENVIRON["new"] substr($0, start + length(ENVIRON["text"]))
      found = 1
    }
    { print }
    END { exit !found }
  ' "$1" >"$1.new" || fail "$1 does not contain $2"
  cat "$1.new" >"$1"
  rm "$1.new"
}

# The example, in every shape.
rm -rf ./crates/core/src/greeting.rs ./crates/cli/src/tui.rs ./crates/cli/src/snapshots \
  ./web/src/lib/greeting ./web/src/lib/server/greeting.ts ./web/src/lib/server/outcome.ts \
  ./web/src/routes/api/greet ./openspec/specs/greeting
if [[ -d crates/desktop ]]; then
  # Generated. Leaving out the example gives the same as generating it again, which takes minutes.
  bindings=web/src/lib/platform/tauri/bindings.ts
  awk '
    /^\tgreet: / { next }
    /^\/\*\*/ { comment = ""; held = 1 }
    held { comment = comment $0 "\n"; if (/\*\/$/) held = 0; next }
    /^export type (GreetError|Greeting) =/ { skipping = 1 }
    skipping { comment = ""; if (/;$/) { skipping = 0; ended = 1 } next }
    ended && /^$/ { ended = 0; next }
    { ended = 0; printf "%s", comment; comment = ""; print }
  ' "$bindings" >"$bindings.new"
  cat "$bindings.new" >"$bindings"
  rm "$bindings.new"
fi

scripts/regions.sh drop example template
scripts/regions.sh keep

# The names.
replace README.md "# Rust + Tauri + Svelte template" "# $name

What it does, and for whom."
template=https://github.com/AJayClauGermany/rust-tauri-svelte-template
cat >>README.md <<END

---

Made from [a template]($template), as it was on $(sed -n 's/^## //p' CHANGELOG.md | head -n 1). [Its changelog]($template/blob/main/CHANGELOG.md) says what has been fixed since.
END
if [[ -d crates/desktop ]]; then
  replace crates/desktop/tauri.conf.json '"productName": "App",' "\"productName\": \"$name\",
  \"mainBinaryName\": \"$program\","
  replace crates/desktop/tauri.conf.json '"com.example.app"' "\"$identifier\""
  replace crates/desktop/tauri.conf.json '"title": "App"' "\"title\": \"$name\""
  replace crates/desktop/tauri.conf.json '"shortDescription": "App"' "\"shortDescription\": \"$name\""
elif [[ -d crates/cli ]]; then
  # Without a desktop app, this is what people install.
  replace crates/cli/Cargo.toml 'name = "app"' "name = \"$program\""
  replace crates/cli/tests/cli.rs "CARGO_BIN_EXE_app" "CARGO_BIN_EXE_$program"
fi
if [[ -d web ]]; then
  replace package.json '"name": "app"' "\"name\": \"$program\""
  for page in web/index.html web/src/app.html; do
    [[ ! -f "$page" ]] || replace "$page" "<title>App</title>" "<title>$name</title>"
  done
  for page in web/src/App.svelte web/src/routes/+page.svelte; do
    [[ ! -f "$page" ]] || replace "$page" ">App</h1>" ">$name</h1>"
  done
  if [[ -f web/static/manifest.webmanifest ]]; then
    replace web/static/manifest.webmanifest 'name": "App"' "name\": \"$name\""
  fi
  if [[ -n "$icon" ]]; then
    cp "$icon" web/static/icons/icon.svg
  else
    # Another colour for each name, so that no two apps look the same until they have a real icon.
    replace web/static/icons/icon.svg "#fb923c" "hsl($(($(cksum <<<"$name" | cut -d ' ' -f 1) % 360)), 90%, 65%)"
  fi
fi

# What is only about the template.
find openspec/changes -mindepth 1 -maxdepth 1 ! -name archive -exec rm -r {} +
rm -rf ./openspec/changes/archive/2* ./scripts/eject ./scripts/eject.sh ./scripts/regions.sh ./scripts/init.sh \
  ./docs/template.md ./CHANGELOG.md ./.github/workflows/template.yml

if [[ -d crates ]]; then
  cargo fmt --all
  # The example had dependencies of its own.
  cargo update --quiet --workspace
fi
if [[ -d web ]]; then
  [[ ! -d crates/wasm ]] || cargo wasm
  pnpm exec vp fmt
  pnpm icons >/dev/null
fi

echo "Done. Look at it with git status, run mask check, and commit it. Then:"
echo "- Say in README.md what it does, and for whom."
[[ ! -d crates/desktop ]] || echo "- Say the same in shortDescription of crates/desktop/tauri.conf.json. Menus and installers show it."
[[ ! -d web || -n "$icon" ]] || echo "- Replace web/static/icons/icon.svg, and run: mask icons"
[[ ! -d crates/desktop ]] || echo "- Narrow the addresses in crates/desktop/capabilities/default.json to those the app calls."
