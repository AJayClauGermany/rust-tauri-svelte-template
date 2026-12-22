# Rust + Tauri + Svelte template

A desktop app template that splits cleanly into a pure Rust project or a pure Svelte project.

```text
crates/core      application logic, no Tauri
crates/cli       command-line interface to the core
crates/desktop   Tauri shell around the core
web              SvelteKit single-page app
```

## Setup

You need [Rust](https://rustup.rs), [cargo-nextest](https://nexte.st), Node.js 24, [pnpm](https://pnpm.io) and [Tauri's system libraries](https://v2.tauri.app/start/prerequisites/).

```bash
pnpm install
```

```bash
pnpm desktop
```

`pnpm dev` runs only the frontend, in a browser. [AGENTS.md](AGENTS.md) lists the other commands and explains how to add a feature.

## Starting a project

1. In `crates/desktop/tauri.conf.json`, set `productName`, `identifier` and the window `title`. Set the page title in `web/src/app.html`.
2. Replace `crates/desktop/icon.svg` and run `pnpm --filter desktop icons`.
3. Replace the example feature: `greeting.rs` in the core, `greet` in the CLI, the desktop commands and `Backend`, and `web/src/lib/greeting`.

Only need half of it?

```bash
scripts/eject.sh rust
```

```bash
scripts/eject.sh web
```

CI runs both on every change, so the split cannot quietly break.

## What is included

- **Rust:** Clippy with `pedantic`, `nursery`, `cargo` and selected `restriction` lints, cargo-nextest, and cargo-deny for vulnerabilities and licences.
- **Web:** Vite+ for building, testing, formatting, strict type-aware linting and commit hooks. Svelte 5, SvelteKit, TypeScript 7, and Effect 4 with its own diagnostics.
- **In between:** a TypeScript client generated from the Rust commands with tauri-specta. A test fails when it is out of date.

`tauri-specta` and `specta` are release candidates, so their versions are pinned exactly.
