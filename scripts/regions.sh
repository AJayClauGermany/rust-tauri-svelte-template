#!/usr/bin/env bash
# Parts of files that not every project needs. `scripts/eject.sh` and `scripts/init.sh` use this, and
# docs/template.md lists the names.
#
#   scripts/regions.sh drop <name>...   remove these parts
#   scripts/regions.sh keep             remove the marks around all others
#
# A part is what stands between two comments, or one line that ends in a comment:
#
#   // #region example
#   mod greeting; // #example
#   // #endregion example
#
# In YAML, TOML and Bash, the comments start with `#`, and in Markdown and HTML with `<!--`.
set -euo pipefail
cd "$(dirname "$0")/.."

case "${1:-} $#" in
  "drop "[2-9]) names="${*:2}" ;;
  "keep 1") names="" ;;
  *)
    sed -n '5,6s/^# *//p' "$0" >&2
    exit 2
    ;;
esac

# What marks the parts, or explains how.
excluded=(':!scripts/eject*' ':!scripts/init.sh' ':!scripts/regions.sh' ':!docs/template.md' ':!openspec/changes')
temporary="$(mktemp)"
trap 'rm -f "$temporary"' EXIT

# Finding nothing is no mistake, and Git reports it as 1.
files="$(git grep --untracked -lIE '(//|#|<!--) #(region )?[a-z]+( -->|$)' -- . "${excluded[@]}" || [[ $? == 1 ]])"
while read -r file; do
  [[ -f "$file" ]] || continue
  names="$names" awk '
    BEGIN {
      count = split(ENVIRON["names"], list, " ")
      for (i = 1; i <= count; i++) dropped[list[i]] = 1
    }
    # The name in a comment such as `// #region example`, or nothing.
    function name_after(mark, text) {
      if (!match($0, "(//|#|<!--) #" mark "[a-z]+( -->|$)")) return ""
      text = substr($0, RSTART, RLENGTH)
      sub(/^(\/\/|#|<!--) #/, "", text)
      sub(/ -->$/, "", text)
      return substr(text, length(mark) + 1)
    }
    # Leaves no two empty lines in a row, and none at the start or the end.
    function show(line) {
      if (line ~ /^[ \t]*$/) {
        empty = shown
      } else {
        if (empty) print ""
        empty = 0
        shown = 1
        print line
      }
    }
    skipping {
      if (name_after("endregion ") == skipping) skipping = ""
      next
    }
    (region = name_after("region ")) != "" {
      if (region in dropped) { skipping = region; next }
      if (!count) next
    }
    name_after("endregion ") != "" && !count { next }
    (line_name = name_after("")) != "" {
      # Formatters like to move it, and then it would do nothing.
      if ($0 ~ /^[ \t]*(\/\/|#|<!--) #[a-z]+( -->)?$/) {
        print FILENAME ": #" line_name " stands alone, so mark the lines around it with #region" >"/dev/stderr"
        exit failed = 1
      }
      if (line_name in dropped) next
      if (!count) sub(/ *(\/\/|#|<!--) #[a-z]+( -->|$)/, "")
    }
    { show($0) }
    END {
      if (failed) exit 1
      if (skipping) { print FILENAME ": #region " skipping " has no end" >"/dev/stderr"; exit 1 }
    }
  ' "$file" >"$temporary"
  # Keeps the permissions of the file.
  cmp -s "$file" "$temporary" || cat "$temporary" >"$file"
done <<<"$files"
