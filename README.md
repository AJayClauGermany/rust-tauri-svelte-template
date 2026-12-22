# Rust + Tauri + Svelte template

A template for apps that run on the desktop and as an installable web app, from the same frontend. It also splits cleanly into a pure Rust project or a pure Svelte project.

```text
crates/core      application logic, no Tauri
crates/cli       command-line interface to the core
crates/storage   key-value storage, as a JSON file or SQLite
crates/desktop   Tauri shell around the core
web              SvelteKit single-page app, installable as a PWA
contracts        cases that the Rust and web backends must both pass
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

1. In `crates/desktop/tauri.conf.json`, set `productName`, `identifier` and the window `title`. Set the page title in `web/src/app.html` and the names in `web/static/manifest.webmanifest`. The contract checks that name, so update it in `contract.ts` too.
2. Replace `crates/desktop/icon.svg` and run `pnpm --filter desktop icons`. Replace the web icons in `web/static/icons`.
3. Replace the example feature: `greeting.rs` in the core, `greet` in the CLI, the desktop commands and `Backend`, `web/src/lib/greeting`, its mocks and tests, and `contracts/greet.json`.
4. In `crates/desktop/capabilities/default.json`, narrow the allowed URLs to the servers you call.
5. Data is stored in a JSON file. For SQLite, add `default = ["sqlite"]` to the features in `crates/desktop/Cargo.toml`.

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
- **Web:** Vite+ for building, testing, formatting, strict type-aware linting and commit hooks. Svelte 5, SvelteKit, TypeScript 7, Tailwind 4, the shadcn-svelte registry without any components, and Effect 4 with its own diagnostics.
- **Same app everywhere:** storage, HTTP, notifications and the backend are services with a web and a desktop implementation. One contract tests both.
- **Tests that need only their own half:** Playwright for the frontend without Rust, cargo-nextest for Rust without Tauri, and WebDriver for the real desktop app.
- **In between:** a TypeScript client generated from the Rust commands with tauri-specta. A test fails when it is out of date.

`tauri-specta` and `specta` are release candidates, so their versions are pinned exactly.

Releases are prepared but switched off: see [the draft workflow](.github/drafts/release.yml).
