# Nix

Optional. `shell.nix` has the tools that `mise.toml` lists, for macOS on Apple silicon and for Linux, including NixOS. Nobody without Nix needs it, and nothing else reads it.

```bash
nix-shell
```

```bash
mask setup
```

From then on, every command in [maskfile.md](../maskfile.md) works as it does for everyone else, except `mask prove`: nixpkgs does not have Kani.

**On a Mac**, it may say that it does not support your version of Bash. Without a channel for nixpkgs, Nix uses the old one from Apple. This uses a newer one:

```bash
nix-shell -I nixpkgs=nix
```

**With [direnv](https://direnv.net)**, the shell starts when you enter the folder. Git ignores `.envrc`:

```bash
echo "watch_file mise.toml .node-version nix/pins.json; NIX_PATH=nixpkgs=\$PWD/nix use nix" > .envrc && direnv allow
```

**On NixOS**, `mask check` needs `programs.nix-ld.enable = true;` in your configuration, because Fallow and archgate are programs made for other distributions. Without it, the shell says so, and the rest still works. Tests in the browser need at least one font, which only a system without a desktop may lack.

## Updates

What the project pins arrives with `git pull`, because the shell reads the same files as everyone else:

| What                 | From                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Rust                 | `rust-toolchain.toml`, through rustup                                                      |
| Node.js              | `.node-version`, the newest release of that major version in nixpkgs                       |
| pnpm                 | `package.json`. pnpm downloads that version itself, except on NixOS without nix-ld         |
| npm packages, crates | `pnpm-lock.yaml` and `Cargo.lock`                                                          |
| varlock              | `mise.toml`. The shell says when it has a newer one, which the command below then installs |
| All other tools      | The list in `mise.toml`, but the versions of nixpkgs, which `nix/pins.json` pins           |

To get the newest tools, run this at any time. Nobody else notices:

```bash
nix/update.sh
```

It follows `nixpkgs-unstable`, which is usually some days behind the releases themselves. A tool can therefore be slightly older or newer than in `mise.toml`. Commit `nix/pins.json` if the checks pass.

## Good to know

- **Coming from another setup on Linux?** Run `cargo clean` once, because programs that were built without Nix do not start with it. The shell keeps its own Rust in `~/.rustup-nix`, so `~/.rustup` stays as it is.
- **Why not a flake?** This repository has SHA-256 commits. Nix cannot open those before version 2.37, so `nix develop` would fail.
- **Releases:** build them in CI. A program built in this shell looks for its libraries in `/nix/store`, which other computers do not have.
- **Mac with an Intel processor:** nixpkgs no longer supports it. Use mise.
- **`mise` in this shell** is a small replacement, which only does what `maskfile.md` asks of it.
