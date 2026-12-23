---
id: ARCH-001
title: One Rust core for every platform
domain: architecture
rules: false
files: ["crates/**"]
---

## Context

The app runs on the desktop, in browsers and in a terminal. Logic that is written once for each of them drifts apart. Browsers have no files, processes, sockets, threads or system clock, and code that uses these still compiles for them, then fails when it is called.

Recorded in December 2026, from AGENTS.md and the history of the repository.

## Decision

All application logic lives in `crates/core`, which uses nothing that browsers lack. The desktop app calls it through Tauri commands, the browser calls it as WebAssembly, and the CLI calls it directly. Those crates contain no logic: each command or function is one line.

What only the desktop can do gets its own crate, like `crates/storage`, and a service in the frontend that every platform implements.

## Instead of

Unknown. The alternatives were not written down at the time.

## Consequences

- A feature is written and tested once, and quickest to try from the CLI.
- Crates for the core have to support browsers, which rules some out.
- Types that reach the frontend need derives for both ways to it.

## Enforced by

- `crates/core/clippy.toml` rejects those parts of the standard library.
- `deny.toml` limits which crates may depend on Tauri and on storage.
- `web/src/lib/platform/contract.ts` runs the same checks in a browser and in the desktop app.
