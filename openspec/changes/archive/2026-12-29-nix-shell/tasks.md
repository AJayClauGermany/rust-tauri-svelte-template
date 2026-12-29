# Tasks

## 1. The shell

- [x] 1.1 Add `shell.nix` and `nix/update.sh`. `mask setup`, `mask check`, `mask test`, `mask sql --check` and `mask e2e` pass in the imitation of NixOS.
- [x] 1.2 Let the desktop tests find WebKit's driver outside of `/usr/bin`, and work with WebKitGTK 2.54.
- [x] 1.3 Run it in CI on Linux and macOS, only when the Nix files change.

## 2. The rest of the template

- [x] 2.1 Make `mask sandbox` pass in the shell, and protect the Nix files. An agent cannot reach the daemon.
- [x] 2.2 Keep the shell working after `mask eject`. It has only the tools that each half needs.
- [x] 2.3 Explain it in `docs/nix.md`, README.md and AGENTS.md.
