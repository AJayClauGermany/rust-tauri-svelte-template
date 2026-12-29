#!/usr/bin/env bash
# Moves the Nix shell to the newest tools that nixpkgs has, and to the varlock of `mise.toml`. Changes
# nothing for people without Nix. Commit `nix/pins.json` afterwards.
set -euo pipefail
cd "$(dirname "$0")/.."

# The channel only moves once its packages are built, so there is nothing to compile. It redirects to an
# address that keeps its content.
nixpkgs="$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.xz)"
varlock="$(sed -nE 's#^"github:dmno-dev/varlock" = \{ version = "([^"]+)".*#\1#p' mise.toml)"

nixpkgs_hash="$(nix-prefetch-url --unpack "$nixpkgs")"
varlock_hash="$(nix-prefetch-url "https://registry.npmjs.org/varlock/-/varlock-$varlock.tgz")"

cat >nix/pins.json <<EOF
{
  "nixpkgs": {
    "url": "$nixpkgs",
    "sha256": "$nixpkgs_hash"
  },
  "varlock": {
    "version": "$varlock",
    "sha256": "$varlock_hash"
  }
}
EOF
git --no-pager diff --stat -- nix/pins.json
