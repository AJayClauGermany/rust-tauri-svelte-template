# Rust + Tauri + Svelte template

A template for apps that run on the desktop and as an installable web app, from the same frontend. It also splits cleanly into a pure Rust project or a pure Svelte project.

```text
crates/core      application logic, no Tauri
crates/cli       command-line interface to the core, optionally with a terminal interface
crates/storage   key-value storage, as a JSON file or SQLite
crates/desktop   Tauri shell around the core
crates/wasm      the core as WebAssembly, for the browser
web              SvelteKit single-page app, installable as a PWA
```

## Setup

You need [Rust](https://rustup.rs), [cargo-nextest](https://nexte.st), [cargo-deny](https://embarkstudios.github.io/cargo-deny/), [cargo-shear](https://github.com/Boshen/cargo-shear), Node.js 24, [pnpm](https://pnpm.io) and [Tauri's system libraries](https://v2.tauri.app/start/prerequisites/).

```bash
pnpm install
```

```bash
pnpm desktop
```

`pnpm dev` runs the app in a browser, without Tauri. It needs only Rust, Node.js and pnpm. [AGENTS.md](AGENTS.md) lists the other commands and explains how to add a feature.

## Starting a project

1. In `crates/desktop/tauri.conf.json`, set `productName`, `identifier` and the window `title`. Set the page title in `web/src/app.html` and the names in `web/static/manifest.webmanifest`. The contract checks that name, so update it in `contract.ts` too.
2. Replace `crates/desktop/icon.svg` and run `pnpm --filter desktop icons`. Replace the web icons in `web/static/icons`.
3. Replace the example feature: `greeting.rs` in the core, `greet` in the CLI and its terminal interface, the desktop commands, the WebAssembly functions and `Backend`, `web/src/lib/greeting`, and its mocks and tests.
4. In `crates/desktop/capabilities/default.json`, narrow the allowed URLs to the servers you call.
5. The terminal interface (`cargo tui`) is left out of normal builds. To include it, add `default = ["tui"]` to the features in `crates/cli/Cargo.toml`.
6. Data is stored in a JSON file. For SQLite, add `default = ["sqlite"]` to the features in `crates/desktop/Cargo.toml`.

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
- **Same app everywhere:** one Rust core, through Tauri on the desktop and as WebAssembly on the web. Storage, HTTP and notifications are services with an implementation for each. One contract tests both.
- **Architecture as rules:** Fallow finds unused code, copies and forbidden imports in the frontend. cargo-deny and cargo-shear do the same for crates. [AGENTS.md](AGENTS.md) explains when to use a type, a rule or a test.
- **Slowness shows itself:** slow interactions and SQL are logged during development, and a profiling build works with samply.
- **No drift:** the TypeScript types come from the Rust types, with tauri-specta for the desktop and tsify for the web. SQL is checked against the migrations while compiling. Clippy keeps anything browsers lack out of the core.
- **Tests at every level:** cargo-nextest for Rust, Playwright for the web app without Tauri, and WebDriver for the real desktop app.

`tauri-specta` and `specta` are release candidates, so their versions are pinned exactly.

Releases are prepared but switched off: see [the draft workflow](.github/drafts/release.yml).
