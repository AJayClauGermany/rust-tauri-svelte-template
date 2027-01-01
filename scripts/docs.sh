#!/usr/bin/env bash
# Documents changes and decisions. docs/README.md explains the levels.
#
#   scripts/docs.sh new prototype|feature|repair <name>   start a change
#   scripts/docs.sh next <name>                           say what to do next
#   scripts/docs.sh promote <name>                        turn a prototype into a feature
#   scripts/docs.sh finish <name>                         merge its specs and move it to the archive
#   scripts/docs.sh decide <domain> <title>               record a decision
#   scripts/docs.sh check                                 check all documents
set -euo pipefail
cd "$(dirname "$0")/.."

export PATH="$PWD/node_modules/.bin:$PATH"
export OPENSPEC_TELEMETRY=0 ARCHGATE_TELEMETRY=0

usage() {
  sed -n '4,9s/^# *//p' "$0" >&2
  exit 2
}

fail() {
  echo "error: $1" >&2
  exit 1
}

has_open_tasks() {
  grep -qE '^\s*([-*+]|[0-9]+[.)]) \[ *\]' "$1/tasks.md" 2>/dev/null
}

# Sets `change` to the folder of a change that is not finished.
find_change() {
  change="openspec/changes/$1"
  [[ -f "$change/.openspec.yaml" ]] || fail "there is no change called \"$1\" in openspec/changes"
}

# The first document that can be written now, or nothing if all exist.
next_document() {
  openspec status --change "$1" | sed -n 's/^\[ \] //p' | head -n 1
}

# Starts in `docs`, because archgate reads `.env.local` where it starts. The sandbox forbids that, and on
# macOS, archgate then stops without saying why. It finds the repository by itself. Without `/dev/null`,
# it takes piped input for a list of files, and may pass without running a single rule.
run_archgate() (
  cd docs && archgate "$@" </dev/null
)

check_rules() {
  local format=console
  [[ -z "${GITHUB_ACTIONS:-}" ]] || format=github
  # Git would only report the new name of a renamed file, which hides that the old one is gone.
  GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=diff.renames GIT_CONFIG_VALUE_0=false \
    run_archgate check --strict --output "$format"
}

# The archive is one folder deeper, so links that lead out of a change need another `../`.
correct_links() {
  local file folder up
  for folder in openspec/changes/archive/*-"$1"; do
    find "$folder" -name '*.md' | while read -r file; do
      # As many as lead from the file to the outside of the change.
      up="$(sed "s|[^/]*$||; s|[^/]*/|../|g" <<<"${file#"$folder"/}")../"
      sed -i.bak "s|](${up//./\\.}|](../$up|g" "$file"
      rm "$file.bak"
    done
  done
}

# OpenSpec demands specs from the start, but a design comes first. Until a change has them, this only
# says so, unless DOCS_COMPLETE is `true`, as in CI for everything but drafts.
check_changes() {
  local failed=0 metadata name
  for metadata in openspec/changes/*/.openspec.yaml; do
    [[ -f "$metadata" ]] || continue
    name="$(basename "$(dirname "$metadata")")"
    if [[ "${DOCS_COMPLETE:-}" != true && ! -d "openspec/changes/$name/specs" ]] &&
      ! grep -q '^skip_specs: true' "$metadata"; then
      echo "- change/$name has no specs yet. It needs them before the pull request is ready."
    else
      openspec validate "$name" --type change --strict || failed=1
    fi
  done
  return "$failed"
}

# Runs every check even if one fails, to show all problems at once.
check() {
  local failed=0
  openspec schema validate || failed=1
  openspec validate --specs --strict || failed=1
  check_changes || failed=1
  openspec validate --archived || failed=1
  check_rules || failed=1
  return "$failed"
}

case "${1:-} $#" in
  "new 3")
    [[ -d "openspec/schemas/$2" ]] || usage
    openspec new change "$3" --schema "$2" >/dev/null
    echo "Created openspec/changes/$3. Next: scripts/docs.sh next $3"
    ;;
  "next 2")
    find_change "$2"
    document="$(next_document "$2")"
    if has_open_tasks "$change"; then
      openspec instructions apply --change "$2"
    elif [[ -n "$document" ]]; then
      openspec instructions "$document" --change "$2"
    else
      echo "Everything is done. Next: scripts/docs.sh finish $2"
    fi
    ;;
  "promote 2")
    find_change "$2"
    grep -qx "schema: prototype" "$change/.openspec.yaml" || fail "$2 is not a prototype"
    sed -i.bak 's/^schema: .*/schema: feature/; /^skip_specs:/d' "$change/.openspec.yaml"
    rm "$change/.openspec.yaml.bak"
    # The feature gets its own tasks, after its design.
    [[ ! -f "$change/tasks.md" ]] || mv "$change/tasks.md" "$change/prototype-tasks.md"
    echo "Add \"## Capabilities\" to $change/proposal.md, and what you learned to the design."
    echo "Next: scripts/docs.sh next $2"
    ;;
  "finish 2")
    find_change "$2"
    ! has_open_tasks "$change" || fail "$change/tasks.md still has open tasks"
    document="$(next_document "$2")"
    [[ -z "$document" ]] || fail "$document is missing. Run: scripts/docs.sh next $2"
    # OpenSpec finishes a change whatever its documents say, so check them first.
    openspec validate "$2" --type change --strict
    check_rules
    openspec archive "$2" --yes
    correct_links "$2"
    openspec validate --specs --strict
    check_rules
    ;;
  "decide 3")
    run_archgate adr create --domain "$2" --title "$3" --body "$(cat docs/decision-template.md)"
    ;;
  "check 1") check ;;
  *) usage ;;
esac
