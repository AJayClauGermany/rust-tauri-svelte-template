# Design

## Approach

`shell.nix` reads `mise.toml` and `.node-version`, and takes the tools they list from nixpkgs. `nix/pins.json` says which nixpkgs. rustup follows `rust-toolchain.toml`, and pnpm follows `package.json`, as they do elsewhere. `nix/update.sh` writes the pins.

`maskfile.md` stays as it is. Where it calls mise, a small replacement in the shell runs the same commands.

## Tried

Everything ran on Ubuntu, and in an imitation of NixOS where only `/nix`, `/bin/sh` and `/usr/bin/env` existed. `mask setup`, `mask check`, `mask test` and `mask sql --check` also ran on a Mac, in CI. No real NixOS was at hand.

- **Does a flake work?** No. This repository has SHA-256 commits, which Nix 2.36 cannot open. Lix 2.95 and a preview of Nix 2.37 can. `shell.nix` does not go through Git, so it does not matter.
- **Can nixpkgs' mise be used?** No. It was older than `min_version` in `mise.toml`.
- **What does not start on NixOS?** Fallow, archgate and the version of pnpm that pnpm downloads itself. They do with nix-ld. Fallow checks its signature, so changing the program is no option. Without nix-ld, the shell keeps pnpm from switching versions.
- **Can the shell use the Rust that is already there?** Not on Ubuntu. The linker of a toolchain that came from the usual rustup leaves out where the libraries are, and the desktop app did not start. The shell now has its own folder for toolchains.
- **Does the shell start on a Mac?** Not in CI. Without a channel for nixpkgs, `nix-shell` runs in Apple's Bash 3.2, which nixpkgs refuses. With `-I nixpkgs=nix`, it takes Bash from the nixpkgs in `nix/pins.json`.
- **Do the desktop tests work with a newer WebKitGTK?** Not at first. Version 2.54 refuses requests that are not marked as JSON. Now they are.
- **What if someone changes `mise.toml` without knowing about Nix?** A new tool was there at once. One that nixpkgs lacks was named, and the shell still started.
- **Does the sandbox start?** Not at first. fence did not know `/nix/store`, and forbidding `chroot` also forbade `cat`, because Nix has one program for both. Two settings in `fence.jsonc` solve this.
- **Does Nix open the sandbox?** Yes. Its daemon downloads for whoever asks, also from websites that fence forbids. `fence.jsonc` now hides it.

## Decisions

- **nixpkgs instead of the exact versions of `mise.toml`.** Exact ones would need a hash for each tool, which whoever changes `mise.toml` would have to update. Only cargo-nextest differed. varlock is the exception, because nixpkgs does not have it.
- **rustup instead of a toolchain from Nix**, so that a change to `rust-toolchain.toml` needs nothing else.
- **The address of the channel instead of GitHub**, whose download limit is easy to reach.
- **CI only runs when the Nix files change**, so that nobody's pull request fails because of Nix unless it is about Nix.

## Risks

- **A real NixOS is untested**, and on macOS so are the running app and the sandbox.
- **A change elsewhere can break the shell** without CI noticing, until someone with Nix uses it. That is the price of not involving anyone else.
- **An agent could change what the shell runs outside of the sandbox.** `shell.nix`, `nix/`, the toolchains and what direnv may run are therefore protected.

## Open questions

None
