# Proposal

## Why

mise does not suit people who use Nix. On NixOS, programs made for other distributions do not start, and there is no `apt`, so they would have to find the tools and libraries themselves.

## What Changes

- `nix-shell` starts a shell with the tools and libraries, on macOS and Linux. The commands in `maskfile.md` work in it.
- Versions that someone changes for everyone arrive in that shell with `git pull`.
- `nix/update.sh` gets the newest tools at any time, without changing them for anyone else.
- `mask agent` works in that shell.

## Left out

- Building the app with Nix. This is only for development.
- `mask prove`, because nixpkgs does not have Kani.
- Updating by schedule. It would open pull requests in every project made from this template.

## Question

Can the shell work on NixOS without anyone else having to maintain it?

## Capabilities

None. The app behaves as before.
